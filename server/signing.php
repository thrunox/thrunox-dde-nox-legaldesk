<?php
declare(strict_types=1);

namespace Nox\Leegality;

const MAX_PDF = 15000000;

function signingPayload(string $profile, string $name, string $email, string $pdf, string $irn): array
{
    if (!preg_match('/^[a-zA-Z0-9_-]{1,100}$/D', $profile)
        || $name === '' || strlen($name) > 160 || preg_match('/[\x00-\x1f]/', $name)
        || !filter_var($email, FILTER_VALIDATE_EMAIL)
        || strlen($pdf) > MAX_PDF || !str_starts_with($pdf, '%PDF-')
        || !str_contains(substr($pdf, -4096), '%%EOF')) {
        throw new \InvalidArgumentException();
    }
    return [
        'profileId' => $profile, 'irn' => $irn,
        'file' => ['name' => $irn . '.pdf', 'file' => base64_encode($pdf)],
        'invitees' => [['name' => $name, 'email' => $email]],
    ];
}

// The caller can supply only page numbers and rectangles. Signing options,
// notifications and the provider endpoint stay under server control.
function withPositions(array $payload, string $json): array
{
    $boxes = json_decode($json, true, 5);
    if (!is_array($boxes) || !array_is_list($boxes) || !$boxes || count($boxes)>300) {
        throw new \InvalidArgumentException();
    }
    $positions = [];
    foreach ($boxes as $box) {
        if (!is_array($box) || !is_string($box['page'] ?? null)
            || !preg_match('/^[1-9][0-9]{0,2}$/D', $box['page']) || (int)$box['page']>300) {
            throw new \InvalidArgumentException();
        }
        $position = ['page'=>$box['page']];
        foreach (['x1','y1','x2','y2'] as $axis) {
            if (!is_int($box[$axis] ?? null) || $box[$axis]<0 || $box[$axis]>14400) {
                throw new \InvalidArgumentException();
            }
            $position[$axis] = $box[$axis];
        }
        if ($position['x1'] >= $position['x2'] || $position['y1'] >= $position['y2']) {
            throw new \InvalidArgumentException();
        }
        $positions[] = $position;
    }
    unset($payload['profileId']);
    $payload['invitees'][0] += [
        'emailNotification'=>false, 'phoneNotification'=>false,
        'appearances'=>$positions,
        'signatures'=>[['type'=>'VIRTUAL_SIGN','config'=>['allowDraw'=>true,'allowChoose'=>true]]],
    ];
    return $payload;
}

// A single pre-procured series determines the state and denomination.
// With replicateStampCoordinates enabled, page 1 represents all stamp sheets.
// Leave it unsigned and keep NOX boxes on the original agreement pages.
function withStampSeries(array $payload, string $series, string $consent): array
{
    if ($consent !== 'reserve' || !preg_match('/^[A-Za-z0-9_-]{1,100}$/D', $series)
        || isset($payload['profileId']) || empty($payload['invitees'][0]['appearances'])) {
        throw new \InvalidArgumentException();
    }
    $payload['stampSeries'] = $series;
    $payload['replicateStampCoordinates'] = true;
    foreach ($payload['invitees'][0]['appearances'] as $i=>$position) {
        $payload['invitees'][0]['appearances'][$i]['page'] = (string)((int)$position['page'] + 1);
    }
    return $payload;
}

function inventoryRows(array $body): array
{
    $list = $body['data']['seriesList'] ?? null;
    if (!in_array($body['status'] ?? null, [1,'1'], true) || !is_array($list) || !array_is_list($list)) {
        throw new \RuntimeException();
    }
    $rows = [];
    foreach ($list as $item) {
        if (!is_array($item) || !is_string($item['seriesNumber'] ?? null)
            || trim($item['seriesNumber']) === '' || !is_string($item['state'] ?? null)
            || trim($item['state']) === '' || !is_numeric($item['denomination'] ?? null)
            || $item['denomination'] <= 0) continue;
        $row = ['seriesNumber'=>$item['seriesNumber'], 'state'=>$item['state'],
            'denomination'=>(float)$item['denomination']];
        foreach (['unused','reserved'] as $count) {
            $value = $item[$count] ?? null;
            $row[$count] = is_int($value) && $value >= 0 ? $value : null;
        }
        foreach (['purpose','firstPartyName','secondPartyName','legend'] as $key) {
            $row[$key] = is_string($item[$key] ?? null) ? trim($item[$key]) : '';
        }
        $rows[] = $row;
    }
    if ($list && !$rows) throw new \RuntimeException();
    return $rows;
}

// Comparison inputs are for NOX preflight only and stay out of the provider payload.
function verifyStampStock(?array $rows, string $id, array $expected, bool $manual): ?string
{
    $normalize = static fn(string $text): string => strtolower(preg_replace('/\s+/', ' ', trim($text)));
    foreach (['state','denomination','purpose','firstPartyName','secondPartyName'] as $key) {
        if (!is_string($expected[$key] ?? null) || trim($expected[$key]) === '' || strlen($expected[$key]) > 480) return 'stampDetails';
    }
    if (!is_numeric($expected['denomination']) || (float)$expected['denomination'] <= 0
        || (float)$expected['denomination'] > 100000000) return 'stampDetails';
    if ($rows === null) return $manual ? null : 'stockUnavailable';
    $matches = array_values(array_filter($rows, static fn(array $row): bool => $row['seriesNumber'] === $id));
    if (count($matches) !== 1) return 'stockMissing';
    $row = $matches[0];
    foreach (['state','purpose','firstPartyName','secondPartyName'] as $key) {
        if ($row[$key] !== '' && $normalize($row[$key]) !== $normalize($expected[$key])) return 'stockMismatch';
    }
    if ((float)$row['denomination'] !== (float)$expected['denomination']) return 'stockMismatch';
    if ($row['unused'] === 0) return 'stockEmpty';
    if (!is_int($row['unused']) || $row['unused'] < 1) return 'stockUnknown';
    return null;
}

function sandboxInventory(string $token): array
{
    $client = curl_init('https://sandbox.leegality.com/api/v3.1/series/list'
        . '?firstPartyName=true&secondPartyName=true&purpose=true&legend=true&reserved=true&unused=true');
    curl_setopt_array($client, [
        CURLOPT_HTTPGET=>true, CURLOPT_RETURNTRANSFER=>true,
        CURLOPT_HTTPHEADER=>['Accept: application/json','X-Auth-Token: '.$token],
        CURLOPT_FOLLOWLOCATION=>false, CURLOPT_SSL_VERIFYPEER=>true, CURLOPT_SSL_VERIFYHOST=>2,
        CURLOPT_CONNECTTIMEOUT=>4, CURLOPT_TIMEOUT=>12, CURLOPT_MAXFILESIZE=>2097152,
    ]);
    $raw = curl_exec($client);
    if ($raw === false || curl_getinfo($client, CURLINFO_RESPONSE_CODE) !== 200) throw new \RuntimeException();
    return inventoryRows(json_decode($raw, true, 32, JSON_THROW_ON_ERROR));
}

function sandboxRequest(string $token, array|string $request): array
{
    $send = is_array($request);
    $version = $send && isset($request['profileId']) ? 'v3.0' : 'v2.1';
    $url = 'https://sandbox.leegality.com/api/'.$version.'/sign/request';
    if (!$send) $url .= '?documentId=' . rawurlencode($request);
    $client = curl_init($url);
    $options = [
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json', 'X-Auth-Token: ' . $token],
        CURLOPT_FOLLOWLOCATION => false, CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 25, CURLOPT_RETURNTRANSFER => true,
        CURLOPT_MAXFILESIZE => 40000000,
    ];
    if ($send) {
        $options[CURLOPT_POST] = true;
        $options[CURLOPT_POSTFIELDS] = json_encode($request, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
    }
    curl_setopt_array($client, $options);
    $raw = curl_exec($client);
    $code = curl_getinfo($client, CURLINFO_RESPONSE_CODE);
    if ($raw === false || $code < 200 || $code >= 300) throw new \RuntimeException();
    $body = json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
    if (in_array($body['status'] ?? null, [0,'0'], true)) throw new \DomainException();
    $data = $body['data'] ?? null;
    if (!in_array($body['status'] ?? null, [1,'1'], true) || !is_string($data['documentId'] ?? null)
        || $data['documentId'] === '' || (!$send && $data['documentId'] !== $request)) {
        throw new \RuntimeException();
    }
    return $data;
}

function signingStatus(array $data): string
{
    $status = strtoupper((string)($data['status'] ?? ''));
    if (in_array($status, ['EXPIRED','DECLINED','REJECTED','CANCELLED','FAILED'], true)) return $status;
    if ($status === 'COMPLETED') return 'COMPLETED';
    $people = $data['requests'] ?? $data['invitees'] ?? $data['invitations'] ?? [];
    if (is_array($people) && count($people) === 1 && is_array($people[0] ?? null)) {
        foreach (['expired'=>'EXPIRED','declined'=>'DECLINED','rejected'=>'REJECTED','cancelled'=>'CANCELLED'] as $flag=>$state) {
            if (filter_var($people[0][$flag] ?? false, FILTER_VALIDATE_BOOLEAN)) return $state;
        }
        // A signed invitee alone does not establish document completion.
        if ($status === '' && !filter_var($people[0]['signed'] ?? false, FILTER_VALIDATE_BOOLEAN)
            && filter_var($people[0]['active'] ?? false, FILTER_VALIDATE_BOOLEAN)) return 'PENDING';
    }
    return $status === 'PENDING' ? 'PENDING' : 'UNKNOWN';
}

function completedPdf(array $data, string $action): ?string
{
    if (signingStatus($data) !== 'COMPLETED') return null;
    $encoded = $action === 'audit' ? ($data['auditTrail'] ?? '') : ($data['files'][0] ?? '');
    $pdf = is_string($encoded) ? base64_decode($encoded, true) : false;
    return $pdf !== false && str_starts_with($pdf, '%PDF-') ? $pdf : null;
}

function signingLink(array $data): ?string
{
    if (signingStatus($data) !== 'PENDING') return null;
    $people = $data['requests'] ?? $data['invitees'] ?? $data['invitations'] ?? [];
    if (!is_array($people) || count($people) !== 1 || !is_array($people[0] ?? null)) return null;
    $person = $people[0];
    foreach (['signed','rejected','expired','declined','cancelled'] as $flag) {
        if (filter_var($person[$flag] ?? false, FILTER_VALIDATE_BOOLEAN)) return null;
    }
    if (isset($person['active']) && !filter_var($person['active'], FILTER_VALIDATE_BOOLEAN)) return null;
    $url = $person['signUrl'] ?? $person['signURL'] ?? null;
    if (!is_string($url) || !filter_var($url, FILTER_VALIDATE_URL)
        || !preg_match('~^https://(?:[a-z0-9-]+\.)*leegality\.com/~iD', $url)
        || str_contains($url, '\\')) return null;
    return $url;
}

function signingView(array $job, array $data): array
{
    $job['status'] = signingStatus($data);
    $job['signUrl'] = signingLink($data);
    $job['artifacts'] = [
        'signed'=>completedPdf($data, 'signed') !== null,
        'audit'=>completedPdf($data, 'audit') !== null,
    ];
    if (isset($job['recipientHash'])) {
        $people = $data['requests'] ?? $data['invitees'] ?? $data['invitations'] ?? [];
        $email = $people[0]['email'] ?? null;
        if ($job['status'] === 'PENDING' && (!is_string($email) || !is_array($people)
            || count($people)!==1 || !hash_equals($job['recipientHash'], hash('sha256',strtolower(trim($email)))))) {
            $job['signUrl'] = null;
            $job['recipientUnverified'] = true;
        }
        unset($job['recipientHash']);
    }
    return $job;
}
