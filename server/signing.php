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

function sandboxRequest(string $token, array|string $request): array
{
    $send = is_array($request);
    $url = 'https://sandbox.leegality.com/api/' . ($send
        ? 'v3.0/sign/request' : 'v2.1/sign/request?documentId=' . rawurlencode($request));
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
    if (!empty($data['auditTrail']) || $status === 'COMPLETED') return 'COMPLETED';
    return 'PENDING';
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
    return $job;
}
