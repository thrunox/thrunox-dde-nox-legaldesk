<?php
// Only byte-for-byte copies of this release's pre-approved archive can be installed.
require_once __DIR__.'/activity-store.php';
function auditPackage(): array {
    $spec=require __DIR__.'/audit-release.php';
    return [$spec,activityRoot().'/audit-'.$spec['id']];
}
function readAuditRange(string $dir,int $offset,int $length,callable $write): void {
    [$spec]=auditPackage();
    while($length>0){
        $file=intdiv($offset,$spec['size']);
        $start=$offset%$spec['size'];
        $take=min($length,$spec['size']-$start);
        $hash=$spec['parts'][$file];
        $path=cloudEnabled()?cloudPart('archive/'.$hash.'.bin',$hash):"$dir/$file.bin";
        $bytes=file_get_contents($path,false,null,$start,$take);
        if($bytes===false||strlen($bytes)!==$take)throw new RuntimeException('Incomplete package');
        $write($bytes);
        $length-=$take;
        $offset+=$take;
    }
}
function serveAuditPackage(string $asset): never {
    [$spec,$dir]=auditPackage();
    if(!cloudEnabled())foreach($spec['parts'] as $n=>$hash)if(!is_file("$dir/$n.bin"))rejectOperation(404);
    $json='';
    readAuditRange($dir,0,$spec['index'],function($chunk)use(&$json){$json.=$chunk;});
    $index=json_decode($json,true,16,JSON_THROW_ON_ERROR);
    if($asset==='index'){
        logAuditEvent('development_gallery','OK','Viewed private audit collection');
        header('Content-Type: application/json');
        exit($json);
    }
    $mode='inline';
    if($asset==='pdf'||$asset==='download'){
        $record=$index['report'];
        if($asset==='download')$mode='attachment';
        logAuditEvent('development_'.$asset,'OK',$index['pdf']);
        header("Content-Disposition: $mode; filename=Thrunox-development-audit.pdf");
    }else{
        $record=null;
        foreach($index['images'] as $item)if($item['hash']===$asset){$record=$item;break;}
        if(!$record)rejectOperation(404);
    }
    if(session_status()===PHP_SESSION_ACTIVE)session_write_close();
    header('Content-Type: '.$record['mime']);
    $start=0;
    $length=$record['length'];
    if($record['mime']==='application/pdf'){
        set_time_limit(180);
        header('Accept-Ranges: bytes');
        $range=$_SERVER['HTTP_RANGE']??'';
        if(preg_match('/^bytes=(\d+)-(\d*)$/D',$range,$matches)){
            $start=(int)$matches[1];
            $end=$matches[2]===''?$length-1:min($length-1,(int)$matches[2]);
            if($start>$end){header("Content-Range: bytes */$length");http_response_code(416);exit;}
            http_response_code(206);
            header("Content-Range: bytes $start-$end/$length");
            $length=$end-$start+1;
        }
    }
    header('Content-Length: '.$length);
    header('Cache-Control: private, no-store');
    readAuditRange($dir,$spec['index']+$record['offset']+$start,$length,static function($bytes){echo $bytes;});
    exit;
}
// Installation uses a separate, release-specific token. No filenames or PHP content are accepted.
if(realpath($_SERVER['SCRIPT_FILENAME']??'')===__FILE__){
    header('Cache-Control: no-store');
    [$spec,$dir]=auditPackage();
    if($_SERVER['REQUEST_METHOD']!=='POST'||!hash_equals($spec['token'],hash('sha256',$_SERVER['HTTP_X_ARCHIVE_TOKEN']??''))){
        http_response_code(403);exit;
    }
    if(cloudEnabled()){http_response_code(409);exit;}
    $part=filter_var($_GET['part']??null,FILTER_VALIDATE_INT);
    if($part===false||!isset($spec['parts'][$part])||(int)($_SERVER['CONTENT_LENGTH']??0)>$spec['size']){
        http_response_code(400);exit;
    }
    $body=file_get_contents('php://input',false,null,0,$spec['size']+1);
    if(!hash_equals($spec['parts'][$part],hash('sha256',$body))){http_response_code(422);exit;}
    if(!is_dir($dir)&&!@mkdir($dir,0700,true)&&!is_dir($dir)){http_response_code(503);exit;}
    $target="$dir/$part.bin";
    if(!is_file($target)||hash_file('sha256',$target)!==$spec['parts'][$part]){
        $tmp=tempnam($dir,'chunk');
        if(!$tmp||file_put_contents($tmp,$body)!==strlen($body)||!rename($tmp,$target)){
            if($tmp)@unlink($tmp);
            http_response_code(503);exit;
        }
    }
    header('Content-Type: application/json');
    echo json_encode(['stored'=>hash_file('sha256',$target)]);
}
