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
expect('UNKNOWN',signingStatus($pending));
expect('PENDING',signingStatus(['status'=>'PENDING'] + $pending));
if (completedPdf($pending,'signed') !== null) throw new \RuntimeException('Premature download');
$auditOnly = $pending + ['auditTrail'=>base64_encode($pdf)];
expect('UNKNOWN',signingStatus($auditOnly));
if (completedPdf($auditOnly,'audit') !== null) throw new \RuntimeException('Audit download without completion');
$done = ['status'=>'COMPLETED'] + $auditOnly;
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

$boxes = [['page'=>'2','x1'=>54,'y1'=>72,'x2'=>258,'y2'=>144]];
$custom = withPositions($payload, json_encode($boxes));
$person = $custom['invitees'][0];
if (isset($custom['profileId']) || $person['appearances'] !== $boxes || empty($payload['profileId'])
    || $person['emailNotification'] || $person['phoneNotification']) {
    throw new \RuntimeException('Wrong custom signing payload');
}
expect('VIRTUAL_SIGN',$person['signatures'][0]['type']);
expect($payload['file']['file'],$custom['file']['file']);
foreach (['bad','[]','{}',json_encode([['page'=>'0']+$boxes[0]]),
    json_encode([['y1'=>144]+$boxes[0]]),json_encode([['x1'=>-1]+$boxes[0]])] as $invalid) {
    try {
        withPositions($payload,$invalid);
        throw new \RuntimeException('Invalid placement accepted');
    } catch (\InvalidArgumentException) {}
}
$job = ['recipientHash'=>hash('sha256','tester@example.com')];
$matched = signingView($job,['requests'=>[$one+['email'=>'Tester@example.com']]]);
expect($link,$matched['signUrl']);
foreach ([$one,$one+['email'=>'other@example.com']] as $unverified) {
    $view = signingView($job,['requests'=>[$unverified]]);
    if (isset($view['recipientHash']) || isset($view['signUrl']) || empty($view['recipientUnverified'])) {
        throw new \RuntimeException('Unexpected signer accepted');
    }
}
echo "Custom placement tests passed\n";

$stamped = withStampSeries($custom, 'TEST_100', 'reserve');
expect('TEST_100', $stamped['stampSeries']);
expect('3', $stamped['invitees'][0]['appearances'][0]['page']);
expect('2', $custom['invitees'][0]['appearances'][0]['page']);
if (!$stamped['replicateStampCoordinates'] || isset($stamped['stampValue'])) throw new \RuntimeException('Wrong stamp mapping');
foreach ([[$payload,'TEST_100','reserve'],[$custom,'','reserve'],[$custom,'TEST_100',''],[$custom,'a b','reserve']] as $bad) {
    try {
        withStampSeries(...$bad);
        throw new \RuntimeException('Invalid stamp request accepted');
    } catch (\InvalidArgumentException) {}
}
echo "Sandbox stamp series tests passed\n";

$sampleSeries = ['seriesNumber'=>'01','state'=>'Delhi','denomination'=>100,'unused'=>0,
    'firstPartyName'=>'Example','legend'=>'Sample','privateField'=>'omit'];
$stock = inventoryRows(['status'=>1,'data'=>['seriesList'=>[$sampleSeries]]]);
expect('01', $stock[0]['seriesNumber']);
if ($stock[0]['unused'] !== 0 || $stock[0]['reserved'] !== null || isset($stock[0]['privateField'])) {
    throw new \RuntimeException('Incorrect inventory mapping');
}
if (inventoryRows(['status'=>1,'data'=>['seriesList'=>[]]]) !== []) throw new \RuntimeException();
foreach ([['status'=>0,'data'=>['seriesList'=>[]]],['status'=>1],['status'=>1,'data'=>['seriesList'=>[[]]]]] as $invalid) {
    try {
        inventoryRows($invalid);
    } catch (\RuntimeException) {
        continue;
    }
    throw new \RuntimeException('Invalid inventory accepted');
}
echo "Stamp inventory tests passed\n";
