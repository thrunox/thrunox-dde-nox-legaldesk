<?php
declare(strict_types=1);

namespace Nox\Leegality;

// Keep the destination fixed. Never forward the token through redirects.
const SEARCH = 'https://sandbox.leegality.com/api/v2.1/sign/request/list';

function searchSandbox(string $token): array
{
    $url = SEARCH . '?max=1&q=noxcheck' . bin2hex(random_bytes(16));
    $client = curl_init($url);
    curl_setopt_array($client, [
        CURLOPT_HTTPGET => true,
        CURLOPT_HTTPHEADER => ['Accept: application/json', 'X-Auth-Token: ' . $token],
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 7,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_MAXFILESIZE => 1048576,
    ]);
    $body = curl_exec($client);
    $code = curl_getinfo($client, CURLINFO_RESPONSE_CODE);
    if ($body === false) {
        return [0, null];
    }
    return [$code, json_decode($body, true)];
}

function checkSandbox(string $token, callable $search): string
{
    if ($token === '') {
        return 'not_configured';
    }
    if (preg_match('/[^!-~]/', $token)) {
        return 'invalid_token_format';
    }
    try {
        [$code, $body] = $search($token);
        if ($code === 0) return 'transport_error';
        if ($code === 401 || $code === 403) return 'access_denied';
        if ($code === 429) return 'rate_limited';
        if ($code !== 200) return 'http_error';
        if (!is_array($body)) return 'unexpected_response';
        return match ($body['status'] ?? null) {
            1, '1' => 'connected',
            0, '0' => 'request_rejected',
            default => 'unexpected_response',
        };
    } catch (\Throwable) {
        return 'check_failed';
    }
}
