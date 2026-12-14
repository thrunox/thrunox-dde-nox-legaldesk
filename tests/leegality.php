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

require_once __DIR__.'/../server/signing.php';
$pdf = "%PDF-1.7\n%%EOF";
$payload = signingPayload('testProfile', 'Tester', 'tester@example.com', $pdf, 'test-ref');
expect('testProfile', $payload['profileId']);
expect('tester@example.com', $payload['invitees'][0]['email']);
expect(base64_encode($pdf), $payload['file']['file']);
foreach ([['invalid', $pdf], ['test@example.com', 'invalid']] as [$email,$bytes]) {
    try {
        signingPayload('testProfile', 'Tester', $email, $bytes, 'test-ref');
        throw new \RuntimeException('Invalid input accepted');
    } catch (\InvalidArgumentException) {}
}
$pending = ['files'=>[base64_encode($pdf)]];
expect('PENDING',signingStatus($pending));
if (completedPdf($pending,'signed') !== null) throw new \RuntimeException('Premature download');
$done = $pending + ['auditTrail'=>base64_encode($pdf)];
expect('COMPLETED',signingStatus($done));
expect($pdf, completedPdf($done,'signed'));
expect($pdf, completedPdf($done,'audit'));
expect('EXPIRED',signingStatus(['status'=>'expired']));
echo "Sandbox signing tests passed\n";

$link = 'https://sandbox.leegality.com/test-only';
foreach (['invitees','requests','invitations'] as $key) {
    expect($link, signingLink([$key=>[['signUrl'=>$link]]]));
}
foreach (['http://sandbox.leegality.com/test','https://leegality.com.invalid/test',
    'https://leegality.com@invalid.example/test','javascript:void(0)'] as $bad) {
    if (signingLink(['requests'=>[['signUrl'=>$bad]]]) !== null) throw new \RuntimeException('Invalid signing URL');
}
$one = ['signUrl'=>$link];
foreach ([['requests'=>[$one,$one]],['requests'=>[$one+['signed'=>true]]],
    ['requests'=>[$one+['active'=>false]]],$done+['requests'=>[$one]]] as $case) {
    if (signingLink($case) !== null) throw new \RuntimeException('Unexpected signing link');
}
echo "Signing link tests passed\n";
