<?php
// Staging simulator. Each browser session owns three independent sample wallets.
header('Content-Type: application/json');
header('Cache-Control: no-store');
function failWallet(string $message, int $code = 400): never {
    http_response_code($code);
    exit(json_encode(['error'=>$message]));
}
$host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]);
if (!in_array($host, ['localhost','127.0.0.1','thrunox-website-staging.onrender.com'], true)) failWallet('Demo unavailable.',404);
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_NOX'] ?? '') !== 'wallet') failWallet('Invalid request.',403);
$data = json_decode(file_get_contents('php://input'), true);
$plans = [
    'normal'=>['name'=>'Normal','drafts'=>5,'custom'=>0,'batch'=>0],
    'premium'=>['name'=>'Premium','drafts'=>100,'custom'=>10,'batch'=>50],
    'agent'=>['name'=>'Agent','drafts'=>1000,'custom'=>100,'batch'=>500],
];
$packs = [25=>49,100=>179,500=>799];
$rates = ['docs'=>1,'ai'=>2,'batch'=>1];
session_name('NOXDEMO');
session_set_cookie_params(['httponly'=>true,'secure'=>$host==='thrunox-website-staging.onrender.com','samesite'=>'Lax']);
if (!session_start()) failWallet('Session unavailable.',503);
$action = $data['action'] ?? '';
if ($action === 'login') {
    $id = $data['role'] ?? '';
    if (!is_string($id) || !isset($plans[$id]) || ($data['pin'] ?? '') !== '1234') failWallet('Use the sample PIN 1234.');
    session_regenerate_id(true);
    $_SESSION['role'] = $id;
    $_SESSION['wallets'][$id] ??= ['balance'=>0,'history'=>[],'version'=>0];
} elseif ($action === 'logout') {
    unset($_SESSION['role']);
} elseif (!in_array($action,['state','buy','use'],true)) failWallet('Unknown action.');
$role = $_SESSION['role'] ?? '';
if ($action==='buy' || $action==='use') {
    if (!$role || $role!==($data['role'] ?? null)) failWallet('Account changed. Refresh before continuing.',409);
    $wallet = &$_SESSION['wallets'][$role];
    if (($data['version'] ?? null) !== $wallet['version']) failWallet('Balance changed. Check your wallet before retrying.',409);
    $count = $data['count'] ?? 1;
    if (!is_int($count) || $count<1) failWallet('Invalid quantity.');
    if ($action==='buy') {
        if (!isset($packs[$count])) failWallet('Choose a credit pack.');
        $delta = $count;
        $label = 'Test purchase · ₹'.$packs[$count];
    } else {
        $feature = $data['feature'] ?? '';
        if (!is_string($feature) || !isset($rates[$feature]) || $count > ($feature==='batch' ? $plans[$role]['batch'] : 1)) failWallet('Unavailable for this account.');
        $delta = -$rates[$feature]*$count;
        $label = ['docs'=>'Template start','ai'=>'AI suggestion','batch'=>'Bulk PDFs × '.$count][$feature];
        if ($wallet['balance'] + $delta < 0) failWallet('Insufficient credits. Top up your test wallet to continue.',402);
    }
    $wallet['balance'] += $delta;
    $wallet['version']++;
    array_unshift($wallet['history'],compact('delta','label')+['time'=>time()]);
    $wallet['history'] = array_slice($wallet['history'],0,20);
}
$account = $role ? $_SESSION['wallets'][$role] : null;
session_write_close();
echo json_encode(compact('plans','packs','rates','role','account'));
