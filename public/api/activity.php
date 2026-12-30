<?php
require_once __DIR__.'/activity-store.php';
if ($_SERVER['REQUEST_METHOD']!=='POST'||($_SERVER['HTTP_X_THRUNOX']??'')!=='activity'||(int)($_SERVER['CONTENT_LENGTH']??0)>512) {
    http_response_code(400);
    exit;
}
$data=json_decode(file_get_contents('php://input',false,null,0,513),true);
$header=$_SERVER['HTTP_IDEMPOTENCY_KEY']??null;
$key=$data['eventId']??$header;
if($key!==null && (!is_string($key)||!preg_match('/^[A-Za-z0-9._:-]{1,128}$/D',$key)||
    ($header!==null && $key!==$header))){
    http_response_code(400);
    exit;
}
$feature=$data['feature']??null;
$action=$data['action']??null;
if (!in_array($feature,array_diff([...DESK,...COMPANY],['Admin']),true) ||
    !is_string($action)||!preg_match('/^(Page view( · [a-zA-Z ]{1,40})?|Heartbeat|Submit|Click( · [a-zA-Z0-9_-]{1,60})?|(Preview|Start|Reopen|Favorite|Unfavorite|Save|Download PDF) · [a-zA-Z0-9_-]{1,70})$/Du',$action)) {
    http_response_code(422);
    exit;
}
$tool=$data['tool']??'';
if (!in_array($tool,['Merge PDF', 'Split PDF', 'Rearrange', 'Extract Pages', 'Delete Pages', 'Rotate Pages', 'Pagination', 'Auto Index', 'Annexures', 'Bookmarks', 'Rebuild Index', 'Court Formatting', 'Image to PDF', 'PDF to Image', 'DOC to PDF', 'PDF to DOC', 'OCR', 'Searchable PDF', 'Protect PDF', 'Unlock PDF', 'Compress PDF', 'Watermark', 'Compare PDF', 'Verify File Hash'],true)) $tool='';
if(!activityWrite($feature,$action,'Browser','',$tool,$key)&&cloudEnabled()){
    try{if(!trackingPaused())cloudFail();}
    catch(Throwable $e){cloudFail();}
}
http_response_code(204);
