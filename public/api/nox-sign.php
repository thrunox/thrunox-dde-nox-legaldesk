<?php
declare(strict_types=1);

namespace Nox\Leegality;

ini_set('display_errors', '0');
require '/opt/nox/server/signing.php';
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Content-Type: application/json');

function respond(array $data, int $code = 200): never
{
    if (in_array($GLOBALS['action']??'', ['send','unlock','stampInventory'],true)) {
        require_once __DIR__.'/activity-store.php';
        activityWrite($GLOBALS['inventory']?'E-stamp':'E-sign',$GLOBALS['action'].' · HTTP '.$code);
    }
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function field(string $key): string
{
    return is_string($_POST[$key] ?? null) ? trim($_POST[$key]) : '';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_NOX_SANDBOX'] ?? '') !== '1'
    || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin') respond(['error'=>'forbidden'],403);

$token = (string)getenv('LEEGALITY_SANDBOX_AUTH_TOKEN');
$profile = (string)getenv('LEEGALITY_SANDBOX_WORKFLOW_ID');
$pin = (string)getenv('STAGING_ADMIN_PIN');
if ((field('action') !== 'stampInventory' && $profile !== '2ZAhFRa') || $pin === '' || !preg_match('/^[!-~]+$/D', $token)) respond(['error'=>'config'],503);

session_name('NOXSandbox');
session_start(['cookie_secure'=>true, 'cookie_httponly'=>true, 'cookie_samesite'=>'Strict',
    'cookie_path'=>'/api/nox-sign.php', 'use_strict_mode'=>1, 'use_only_cookies'=>1]);
if (session_status() !== PHP_SESSION_ACTIVE) respond(['error'=>'session'],503);
$action = field('action');
$inventory = $action === 'stampInventory';
if (!$inventory) {
    $key = $digest = field('digest');
    if ($key === 'resume' ? ($action !== 'unlock' && field('resumeId') === '') : !preg_match('/^[a-f0-9]{64}$/D', $key)) respond(['error'=>'input'],400);

    // Use a separate session slot per invitation. The digest validates the PDF only.
    if ($key !== 'resume') {
        $attempt = field('attempt');
        if (!preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/D', $attempt)) respond(['error'=>'input'],400);
        // The active sandbox session permits one submitted attempt per PDF digest.
        $key = $_SESSION['documentAttempts'][$digest] ?? ($digest . ':' . $attempt);
    }
}
if ($action === 'unlock' || $inventory) {
    // Per-instance cap on failed attempts, including attempts with fresh cookies.
    $lock = fopen(sys_get_temp_dir().'/nox-pin-attempts', 'c+');
    if (!$lock || !flock($lock, LOCK_EX)) respond(['error'=>'session'],503);
    $attempts = array_filter(explode(',', stream_get_contents($lock)), fn($t)=>(int)$t>time()-300);
    if (count($attempts)>=6) respond(['error'=>'limited'],429);
    if (!hash_equals($pin, field('pin'))) {
        $attempts[] = time();
        rewind($lock);
        ftruncate($lock, 0);
        fwrite($lock, implode(',', $attempts));
        respond(['error'=>'pin'],403);
    }
    fclose($lock);
    if ($inventory) {
        // A stock lookup never unlocks signing or changes an invitation.
        session_write_close();
        try {
            respond(['series'=>sandboxInventory($token)]);
        } catch (\Throwable) {
            respond(['error'=>'inventory'],502);
        }
    }
    if (($_SESSION['until'] ?? 0) <= time() && !session_regenerate_id(true)) respond(['error'=>'session'],503);
    $_SESSION['until'] = time()+1200;
    $existing = $_SESSION['jobs'][$key] ?? ['status'=>'READY','stampSeriesSupported'=>true];
    unset($existing['recipientHash']);
    respond($existing);
}
if (($_SESSION['until'] ?? 0) <= time()) respond(['error'=>'session'],401);
$job = $_SESSION['jobs'][$key] ?? null;
try {
    if ($action === 'send') {
        if ($key === 'resume') respond(['error'=>'input'],400);
        if ($job) {
            unset($job['recipientHash']);
            respond($job);
        }
        $tmp = $_FILES['pdf']['tmp_name'] ?? '';
        if (field('consent') !== 'yes' || !is_string($tmp) || !is_uploaded_file($tmp)
            || filesize($tmp)>MAX_PDF || hash_file('sha256',$tmp)!==$digest) respond(['error'=>'input'],400);
        $irn = 'NOX-'.bin2hex(random_bytes(10));
        $payload = signingPayload($profile, field('name'), field('email'), file_get_contents($tmp), $irn);
        if (array_key_exists('appearances',$_POST)) {
            try {
                $payload = withPositions($payload, field('appearances'));
            } catch (\InvalidArgumentException) {
                respond(['error'=>'placement'],400);
            }
        }
        if (array_key_exists('stampSeries',$_POST) || array_key_exists('stampConsent',$_POST)) {
            try {
                $payload = withStampSeries($payload, field('stampSeries'), field('stampConsent'));
            } catch (\InvalidArgumentException) {
                respond(['error'=>'stamp'],400);
            }
        }
        if (isset($payload['stampSeries'])) {
            $expected = json_decode(field('stampExpected'), true, 8);
            if (!is_array($expected)) respond(['error'=>'stampDetails'],400);
            try {
                $rows = sandboxInventory($token);
            } catch (\Throwable) {
                $rows = null;
            }
            $stockError = verifyStampStock($rows, $payload['stampSeries'], $expected, field('manualStock') === 'verified');
            if ($stockError !== null) respond(['error'=>$stockError],409);
        }
        // Reserve the attempt before sending to the provider. Never retry an ambiguous send.
        $_SESSION['documentAttempts'][$digest] = $key;
        $_SESSION['jobs'][$key] = ['status'=>'UNKNOWN','irn'=>$irn];
        if (!session_write_close()) respond(['error'=>'session'],503);
        $data = sandboxRequest($token,$payload);
        if (!preg_match('/^[A-Za-z0-9_-]{1,100}$/D',$data['documentId'])
            || (isset($data['irn']) && $data['irn'] !== $irn)) throw new \RuntimeException();
        session_start();
        $job = ['status'=>'PENDING','irn'=>$irn,'id'=>$data['documentId'],
            'recipientHash'=>hash('sha256',strtolower(field('email')))];
        if (isset($payload['stampSeries'])) $job['stampSeries'] = $payload['stampSeries'];
        $_SESSION['jobs'][$key] = $job;
        respond(signingView($job, $data));
    }
    // Recovery reads the original NOX request without associating it with a local PDF.
    if ($key === 'resume') {
        $id = field('resumeId');
        $irn = field('irn');
        if (!in_array($action,['resume','status','signed','audit'],true)
            || !preg_match('/^[A-Za-z0-9_-]{1,100}$/D',$id)
            || !preg_match('/^NOX-[a-f0-9]{20}$/D',$irn)) respond(['error'=>'reference'],400);
        $job = ['id'=>$id, 'irn'=>$irn, 'resumed'=>true];
        foreach ($_SESSION['jobs'] ?? [] as $prior) {
            if (($prior['id'] ?? null) === $id && isset($prior['recipientHash'])) {
                $job['recipientHash'] = $prior['recipientHash'];
                if (isset($prior['stampSeries'])) $job['stampSeries'] = $prior['stampSeries'];
                break;
            }
        }
    }
    if (!isset($job['id']) || !in_array($action,['resume','status','signed','audit'],true)) respond(['error'=>'input'],400);
    if ($action !== 'resume' && field('expectedId') !== $job['id']) respond(['error'=>'reference'],409);
    session_write_close();
    $data = sandboxRequest($token,$job['id']);
    if (!is_string($data['irn'] ?? null) || !hash_equals($data['irn'],$job['irn'])) respond(['error'=>'reference'],404);
    if ($action === 'status' || $action === 'resume') respond(signingView($job,$data));
    $pdf = completedPdf($data,$action);
    if ($pdf === null) respond(['error'=>'unavailable'],409);
    header('X-NOX-Document: '.$job['id']);
    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="NOX-'.$action.'-'.$job['id'].'.pdf"');
    echo $pdf;
} catch (\InvalidArgumentException) {
    respond(['error'=>'input'],400);
} catch (\DomainException) {
    if ($action === 'send') {
        session_start();
        $_SESSION['jobs'][$key] = ['status'=>'REJECTED','irn'=>$irn];
    }
    respond(['error'=>isset($payload['stampSeries'])?'stampRejected':'rejected','irn'=>$irn ?? ''],422);
} catch (\Throwable) {
    if ($action === 'send') respond(['status'=>'UNKNOWN','irn'=>$irn ?? '']);
    respond(['error'=>'provider'],502);
}
