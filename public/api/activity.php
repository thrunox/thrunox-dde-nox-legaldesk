<?php
require_once __DIR__.'/activity-store.php';
if ($_SERVER['REQUEST_METHOD']!=='POST'||($_SERVER['HTTP_X_THRUNOX']??'')!=='activity'||(int)($_SERVER['CONTENT_LENGTH']??0)>512) {
    http_response_code(400);
    exit;
}
$data=json_decode(file_get_contents('php://input',false,null,0,513),true);
$feature=$data['feature']??null;
$action=$data['action']??null;
if (!in_array($feature,array_diff([...DESK,...COMPANY],['Admin']),true) ||
    !is_string($action)||!preg_match('/^(Page view( · [a-zA-Z ]{1,40})?|Heartbeat|Submit|Click( · [a-zA-Z0-9_-]{1,60})?|(Preview|Start|Reopen|Favorite|Unfavorite|Save|Download PDF) · [a-zA-Z0-9_-]{1,70})$/Du',$action)) {
    http_response_code(422);
    exit;
}
activityWrite($feature,$action,'Browser');
http_response_code(204);
