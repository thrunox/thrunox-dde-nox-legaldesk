<?php
declare(strict_types=1);

namespace Nox\Leegality;

require_once __DIR__ . '/../server/leegality.php';

function expect(string $expected, string $actual): void
{
    if ($expected !== $actual) {
        throw new \RuntimeException("Expected $expected, received $actual");
    }
}

$never = static fn() => throw new \RuntimeException('No call expected');
expect('not_configured', checkSandbox('', $never));
expect('invalid_token_format', checkSandbox("test\r\nheader", $never));
expect('check_failed', checkSandbox('sample', $never));
foreach ([
    [0, null, 'transport_error'],
    [301, ['status'=>1], 'http_error'],
    [401, [], 'access_denied'],
    [403, [], 'access_denied'],
    [429, [], 'rate_limited'],
    [200, null, 'unexpected_response'],
    [200, [], 'unexpected_response'],
    [200, ['status'=>0], 'request_rejected'],
    [200, ['status'=>1, 'data'=>[]], 'connected'],
    [200, ['status'=>'1'], 'connected'],
] as [$code, $body, $expected]) {
    expect($expected, checkSandbox('sample', static fn() => [$code, $body]));
}
echo "Sandbox response tests passed\n";
