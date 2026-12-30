<?php
// Optional only for local development. Render staging must never silently revert to temporary files.
function cloudEnabled(): bool {
    return (bool)getenv('THRUNOX_AUDIT_KEY') || getenv('RENDER_SERVICE_ID')==='srv-dc8o9qmi0phs73dbrkd0';
}
function cloudCall(array $params,?string $body=null): string {
    $key=getenv('THRUNOX_AUDIT_KEY');
    if (!is_string($key)||!preg_match('/^[a-f0-9]{64}$/D',$key)||!function_exists('curl_init')) throw new RuntimeException('Storage configuration missing');
    $url='https://dmhfqyisovemzfvqeyry.supabase.co/functions/v1/staging-audit?'.http_build_query($params);
    $ch=curl_init($url);
    $headers=['x-audit-key: '.$key,'Content-Type: application/octet-stream','Expect:'];
    curl_setopt_array($ch,[CURLOPT_HTTPHEADER=>$headers,CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>4,
        CURLOPT_TIMEOUT=>isset($params['file'])?40:10,CURLOPT_ENCODING=>'']);
    if($body!==null)curl_setopt($ch,CURLOPT_POSTFIELDS,$body);
    $result=curl_exec($ch);
    $status=curl_getinfo($ch,CURLINFO_HTTP_CODE);
    curl_close($ch);
    if($result===false||$status<200||$status>=300)throw new RuntimeException('Private storage unavailable',$status);
    return $result;
}
function cloudAdd(string $kind,array $payload,?string $id=null): bool {
    $event_id=$id??bin2hex(random_bytes(16));
    $body=json_encode(compact('event_id','payload'),JSON_THROW_ON_ERROR|JSON_INVALID_UTF8_SUBSTITUTE);
    try {cloudCall(compact('kind'),$body);return true;}
    catch(RuntimeException $e){error_log('Private write failed '.$kind.' '.$e->getCode());return false;}
}
function cloudList(string $kind,int $limit=500,array $filter=[]): array {
    $out=[];
    do {
        $size=min(1000,$limit-count($out));
        $page=json_decode(cloudCall(['kind'=>$kind,'limit'=>$size]+$filter),true,32,JSON_THROW_ON_ERROR);
        foreach($page as $item)$out[]=$item['payload'];
        if(count($page)<$size)break;
        $filter['before']=end($page)['seq'];
    }while(count($out)<$limit);
    return $out;
}
function cloudCsv(string $kind){
    $fp=fopen('php://temp','w+');
    fputcsv($fp,$kind==='inquiry'?['Timestamp','Source Channel','Full Name','Organisation','Business Email','Phone','Area of Interest','Preferred Method','Description']:['Timestamp','Visitor_ID','Section','Dwell_Time_Seconds','Device','Referrer']);
    foreach(array_reverse(cloudList($kind,10000)) as $row)fputcsv($fp,$row);
    rewind($fp);
    return $fp;
}
// An immutable, checksum-verified read cache. Only the bucket is authoritative.
function cloudPart(string $name,string $hash): string {
    if(!preg_match('/^[a-f0-9]{64}$/D',$hash))throw new RuntimeException('Invalid digest');
    $path=activityRoot().'/cache-'.$hash;
    if(is_file($path)&&hash_file('sha256',$path)===$hash)return $path;
    // Avoid duplicate downloads when the gallery requests adjacent images together.
    $lock=fopen($path.'.lock','c');
    if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('Cache lock unavailable');
    try{
    clearstatcache(true,$path);
    if(is_file($path)&&hash_file('sha256',$path)===$hash)return $path;
    $bytes=cloudCall(['file'=>$name]);
    if(!hash_equals($hash,hash('sha256',$bytes)))throw new RuntimeException('Invalid data');
    $tmp=tempnam(activityRoot(),'cache');
    if(!$tmp||file_put_contents($tmp,$bytes)!==strlen($bytes)||!rename($tmp,$path))throw new RuntimeException('Cache unavailable');
    return $path;
    }finally{fclose($lock);}
}
function cloudFail(): never {
    http_response_code(503);
    header('Content-Type: application/json');
    exit('{"success":false,"error":"Private storage unavailable. Please retry."}');
}
