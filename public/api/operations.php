<?php
if (empty($is_authenticated)) { http_response_code(403); exit; }
require_once __DIR__.'/activity-store.php';
$root=activityRoot();
$token=$_SESSION['activity_token']??=bin2hex(random_bytes(24));
function rejectOperation(int $code=400): never {
    http_response_code($code);
    exit('{"success":false}');
}
if (isset($_GET['archive'])) {
    require_once __DIR__.'/audit-package.php';
    serveAuditPackage((string)$_GET['archive']);
}
if (isset($_GET['image'])) {
    $id=$_GET['image'];
    if (!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id)||!is_file("$root/$id.png")) rejectOperation(404);
    header('Content-Type: image/png');
    readfile("$root/$id.png");
    exit;
}
if ($_SERVER['REQUEST_METHOD']==='POST') {
    if (!hash_equals($token,$_SERVER['HTTP_X_ADMIN_TOKEN']??'')) rejectOperation(403);
    $op=$_POST['op']??'';
    if ($op==='pause'||$op==='resume') {
        $ok=$op==='pause'?touch("$root/paused"):(!is_file("$root/paused")||unlink("$root/paused"));
        if (!$ok) rejectOperation(503);
        logAuditEvent('tracking_'.$op,'OK','Browser activity collection');
    } elseif ($op==='improvement') {
        $item=updateImprovement($_POST);
        logAuditEvent('improvement_updated','OK',$item['id'].' '.$item['stage']);
    } elseif ($op==='evidence') {
        $hash=$_POST['hash']??'';
        $ip=$_POST['ip']??'';
        $kind=$_POST['kind']??'';
        $reference=trim((string)($_POST['reference']??''));
        if (!is_string($hash)||!preg_match('/^[a-f0-9]{40}$/D',$hash)||!in_array($kind,['Commit','Push'],true)
            || ($ip!==''&&!filter_var($ip,FILTER_VALIDATE_IP))||!$reference||strlen($reference)>140) rejectOperation();
        $image=null;
        if (isset($_FILES['shot']) && $_FILES['shot']['error']!==UPLOAD_ERR_NO_FILE) {
            $file=$_FILES['shot'];
            $info=@getimagesize($file['tmp_name']);
            if ($file['error']||$file['size']>5000000||!$info||$info[2]!==IMAGETYPE_PNG||$info[0]*$info[1]>16000000) rejectOperation();
            $image=bin2hex(random_bytes(16));
            if (!move_uploaded_file($file['tmp_name'],"$root/$image.png")) rejectOperation(503);
        }
        if (!$image && !$ip && $kind==='Commit') rejectOperation();
        $item=compact('hash','kind','ip','reference','image')+['time'=>time()];
        if (!file_put_contents("$root/evidence.log",json_encode($item,JSON_THROW_ON_ERROR)."\n",FILE_APPEND|LOCK_EX)) rejectOperation(503);
        logAuditEvent('evidence_added','OK',$kind.' '.$hash);
    } elseif ($op==='report') {
        logAuditEvent('pdf_download_requested','OK','Activity report');
    } else rejectOperation();
    exit('{"success":true}');
}
if(isset($_GET['journey'])){
    $visitor=$_GET['journey'];
    if (!is_string($visitor)||!preg_match('/^[a-f0-9]{12}$/D',$visitor)) rejectOperation();
    logAuditEvent('visitor_journey','OK','Viewed browser '.$visitor);
    session_write_close();
    exit(json_encode(activitySummary(null,$visitor),JSON_INVALID_UTF8_SUBSTITUTE));
}
$result=activitySummary();
$result['token']=$token;
$result['admin']=readAuditEvents();
$result['tasks']=improvements();
if (isset($_GET['history'])) {
    $result['changes']=require dirname(__DIR__).'/admin/recent.php';
    foreach(loadProtectedAuditDataset()['dataset']['entries'] as $e) {
        if ($e['type']!=='commit') continue;
        $result['changes'][]=[
            'hash'=>$e['hash'],'time'=>strtotime($e['timestamp_utc']),'author'=>$e['author'],
            'subject'=>$e['subject'],'paths'=>array_column($e['files'],'path'),
            'images'=>array_map(fn($s)=>['url'=>$s['url'],'caption'=>$s['caption'].' · '.$s['provenance_label']],$e['screenshots'])
        ];
    }
    $result['evidence']=is_file("$root/evidence.log")?array_values(array_filter(array_map(fn($line)=>json_decode($line,true),file("$root/evidence.log")))):[];
    logAuditEvent('operations_view','OK','Opened activity and repository history');
}
echo json_encode($result,JSON_INVALID_UTF8_SUBSTITUTE);
