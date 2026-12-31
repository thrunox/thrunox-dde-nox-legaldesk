<?php
// Session-only simulator. No payment provider or real credentials.
header('Content-Type: application/json');
header('Cache-Control: no-store');
require_once __DIR__.'/activity-store.php';
function failWallet(string $message, int $code = 400): never {
    if (in_array($GLOBALS['action']??'', ['login','order','payment','buy','use'],true))
        activityWrite($GLOBALS['action']==='login'?'Login':'Membership',$GLOBALS['action'].' declined');
    http_response_code($code);
    exit(json_encode(['error'=>$message]));
}
$host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]);
if (!in_array($host, ['localhost','127.0.0.1','thrunox-website-staging.onrender.com'], true)) failWallet('Demo unavailable.',404);
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_NOX'] ?? '') !== 'wallet') failWallet('Invalid request.',403);
$data = json_decode(file_get_contents('php://input'), true);
$plans = [
    'normal'=>['name'=>'Essential','drafts'=>5,'custom'=>0,'batch'=>0,'price'=>0,'included'=>0,'bonus'=>0],
    'premium'=>['name'=>'Professional','drafts'=>100,'custom'=>10,'batch'=>50,'price'=>299,'included'=>150,'bonus'=>15],
    'agent'=>['name'=>'Business Partner','drafts'=>1000,'custom'=>100,'batch'=>500,'price'=>999,'included'=>600,'bonus'=>30],
];
$packs = [25=>49,100=>179,500=>799];
$rates = ['docs'=>1,'ai'=>2,'batch'=>1];
session_name('NOXDEMO');
session_set_cookie_params(['httponly'=>true,'secure'=>$host==='thrunox-website-staging.onrender.com','samesite'=>'Lax']);
if (!session_start()) failWallet('Session unavailable.',503);
$action = $data['action'] ?? '';
unset($_SESSION['shared_city']);
if ($action === 'test-code') {
    $id = $data['user'] ?? '';
    if (!is_string($id) || !preg_match('/^mobile_[a-f0-9]{16}$/D', $id)) failWallet('Invalid demo profile.');
    $code = (string)random_int(100000,999999);
    $_SESSION['challenge'] = [$id,$code,time()+180];
    exit(json_encode(['testCode'=>$code]));
}
if ($action === 'verify-test') {
    [$id,$code,$expires] = $_SESSION['challenge'] ?? ['', '', 0];
    unset($_SESSION['challenge']);
    if ($expires < time() || $id !== ($data['user']??null) || $code !== ($data['code']??null))
        failWallet('Invalid or expired demo code. Request a new code.');
    $action='login';
    $data['pin']='1234';
} elseif ($action === 'login' && is_string($data['user']??null) && str_starts_with(strtolower($data['user']), 'mobile_')) {
    failWallet('Use the mobile sign-in option.');
}
if ($action === 'login') {
    $name = $data['user'] ?? '';
    if (!is_string($name) || !preg_match('/^[a-zA-Z][a-zA-Z0-9_-]{2,23}$/D',$name)) failWallet('Enter a demo name of 3–24 letters, digits, underscores or hyphens, starting with a letter.');
    if (($data['pin'] ?? '') !== '1234') failWallet('Use the demo PIN 1234.');
    $name = strtolower($name);
    session_regenerate_id(true);
    unset($_SESSION['order'],$_SESSION['shared_city']);
    $_SESSION['user'] = $name;
    // Preserve the original Normal demo wallet for the default login.
    $prior = $name==='demo' ? ($_SESSION['wallets']['normal'] ?? []) : [];
    $_SESSION['profiles'][$name] ??= $prior + ['role'=>'normal','balance'=>0,'history'=>[],'version'=>0,'spent'=>0];
} elseif ($action === 'logout') {
    activityWrite('Login','Demo logout','Server',$_SESSION['user']??'');
    unset($_SESSION['user'],$_SESSION['order'],$_SESSION['shared_city']);
} elseif (!in_array($action,['state','order','payment','buy','use'],true)) failWallet('Unknown action.');
$user = $_SESSION['user'] ?? '';
$role = $_SESSION['profiles'][$user]['role'] ?? '';
$order = null;
if (in_array($action,['order','payment','buy','use'],true)) {
    if (!$role || $user!==($data['user'] ?? null) || $role!==($data['role'] ?? null)) failWallet('Account changed. Refresh before continuing.',409);
    $wallet = &$_SESSION['profiles'][$user];
    if (($data['version'] ?? null) !== $wallet['version']) failWallet('Balance changed. Refresh before retrying.',409);
    if ($action==='order') {
        $target = $data['target'] ?? '';
        if (!is_string($target) || !isset($plans[$target]) || $plans[$target]['price'] <= $plans[$role]['price']) failWallet('Choose a higher membership.');
        $order = $_SESSION['order'] = ['id'=>bin2hex(random_bytes(16)), 'target'=>$target,'price'=>$plans[$target]['price'],'version'=>$wallet['version'],'expires'=>time()+600];
    } elseif ($action==='payment') {
        // Only a matching, unused mock checkout can change membership.
        $pending = $_SESSION['order'] ?? null;
        if (!$pending || $pending['id']!==($data['id']??null) || $pending['expires']<time() || $pending['version']!==$wallet['version']) failWallet('Checkout expired. Start a new upgrade.',409);
        unset($_SESSION['order']);
        if (($data['outcome']??'')==='success') {
            $role = $wallet['role'] = $pending['target'];
            $delta = $plans[$role]['included'];
            $label = $plans[$role]['name'].' membership · ₹'.$pending['price'];
        } elseif (($data['outcome']??'')!=='cancel') failWallet('Test payment failed. Your plan and credits are unchanged.',402);
    } else {
        $count = $data['count'] ?? 1;
        if (!is_int($count) || $count<1) failWallet('Invalid quantity.');
        if ($action==='buy') {
            if (!isset($packs[$count])) failWallet('Choose a credit pack.');
            $delta = $count + intdiv($count*$plans[$role]['bonus'],100);
            $label = 'Test purchase · ₹'.$packs[$count];
        } else {
            $feature = $data['feature'] ?? '';
            if (!is_string($feature) || !isset($rates[$feature]) || $count > ($feature==='batch' ? $plans[$role]['batch'] : 1)) failWallet('Unavailable for this account.');
            $delta = -$rates[$feature]*$count;
            $label = ['docs'=>'Template start','ai'=>'AI suggestion','batch'=>'Bulk PDFs × '.$count][$feature];
            if ($wallet['balance'] + $delta < 0) failWallet('Insufficient credits. Top up your test wallet to continue.',402);
            $wallet['spent'] -= $delta;
        }
    }
    if (isset($delta)) {
        $wallet['balance'] += $delta;
        $wallet['version']++;
        array_unshift($wallet['history'],compact('delta','label')+['time'=>time()]);
        $wallet['history'] = array_slice($wallet['history'],0,50);
    }
}
$city=$_SESSION['shared_city']??'';
$account = $role ? $_SESSION['profiles'][$user] : null;
session_write_close();
if ($action==='login') activityWrite('Login','Demo login succeeded','Server',$user);
if (isset($delta) || $order || $action==='payment')
    activityWrite('Membership',($feature??'')==='docs'?'Template credit used':$label??($order?'Test order created':'Test checkout cancelled'),'Server',$user);
echo json_encode(compact('plans','packs','rates','role','user','account','order','city'));
