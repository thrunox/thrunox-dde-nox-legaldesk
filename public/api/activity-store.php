<?php
require_once __DIR__.'/cloud.php';
function trackingPaused(): bool {
    if(!cloudEnabled())return is_file(activityRoot().'/paused');
    $path=activityRoot().'/tracking-cache';
    if(is_file($path)&&filemtime($path)>time()-5)return file_get_contents($path)==='1';
    $paused=cloudList('control',1)[0]['paused']??false;
    @file_put_contents($path,$paused?'1':'0',LOCK_EX);
    return $paused;
}
// A private directory outside the web root, shared by all PHP workers.
function activityRoot(): string {
    $dir = getenv('THRUNOX_ACTIVITY_DIR') ?: sys_get_temp_dir().'/thrunox-'.substr(hash('sha256',__DIR__),0,16);
    if (!is_dir($dir)) @mkdir($dir,0700,true);
    return $dir;
}
const DESK = ['Home','Templates','Login','Membership','E-stamp','Drafts','Prepare','E-sign','PDF tools','Convert','Optimize','OCR','Organize','Review','Security','Split PDF','Demo'];
const COMPANY = ['About','Services','Industries','Innovation','Careers','Contact','Support','Roadmap','Admin'];
// Read the existing demo session without creating one for anonymous visitors.
function activityIdentity(): array {
    if (session_name()!=='NOXDEMO' || !isset($_SESSION)) {
        if (session_status()!==PHP_SESSION_NONE || headers_sent() ||
            !is_string($_COOKIE['NOXDEMO']??null) ||
            !preg_match('/^[a-zA-Z0-9,-]{16,128}$/D',$_COOKIE['NOXDEMO'])) return [];
        session_name('NOXDEMO');
        if (!@session_start(['read_and_close'=>true,'use_strict_mode'=>true,'cache_limiter'=>''])) return [];
    }
    $name=$_SESSION['user']??'';
    if (!$name || !isset($_SESSION['profiles'][$name])) return [];
    return ['actor'=>$name,'city'=>$_SESSION['shared_city']??''];
}

function activityWrite(string $feature,string $action,string $source='Server',string $actor='',string $tool='',?string $key=null): bool {
    $dir=activityRoot();
    $site=in_array($feature,DESK,true)?'LegalDesk':'Thrunox';
    $visitor=$_COOKIE['thx_visit']??'';
    if (!is_string($visitor)||!preg_match('/^[a-f0-9]{24}$/D',$visitor)) {
        // A retry of the first page may arrive without the original Set-Cookie response.
        $visitor=$key===null ? bin2hex(random_bytes(12)) :
            substr(hash_hmac('sha256','first-visit:'.$key,getenv('THRUNOX_AUDIT_KEY')?:$dir),0,24);
        $_COOKIE['thx_visit']=$visitor;
        if (!headers_sent()) setcookie('thx_visit',$visitor,['httponly'=>true,'samesite'=>'Lax','path'=>'/','secure'=>!empty($_SERVER['HTTPS'])]);
    }
    $ref=substr(hash('sha256',$visitor),0,12);
    $now=time();
    $ip=$_SERVER['REMOTE_ADDR']??'';
    $row=['time'=>$now,'visitor'=>$ref]+compact('site','feature','action','source','actor');
    $eventId=null;
    if($key!==null){
        // Namespace by browser and action. Never use timestamps as click identity.
        $eventId=hash('sha256',json_encode(['activity-v1',$visitor,$source,$feature,$action,$tool,$key],JSON_THROW_ON_ERROR));
        $row['eventId']=$eventId;
    }
    if ($action!=='Heartbeat') {
        if ($tool!=='') $row['tool']=$tool;
        $identity=activityIdentity();
        if ($actor==='') $row['actor']=$identity['actor']??'';
        if ($row['actor']!=='' && $row['actor']===($identity['actor']??null) && !empty($identity['city'])) {
            $row['city']=$identity['city'];
            $row['locationSource']='Shared by user';
        } elseif (!empty($_SERVER['GEOIP_CITY']) && is_string($_SERVER['GEOIP_CITY'])) {
            // Optional server GeoIP module. Never trust client-supplied forwarding headers.
            $row['city']=$_SERVER['GEOIP_CITY'];
            $row['locationSource']='Approximate network location';
        }
        if (filter_var($ip,FILTER_VALIDATE_IP)) $row['ip']=$ip;
    }
    if(cloudEnabled()){
        try {
            if($source==='Browser'&&trackingPaused())return false;
            return cloudAdd('activity',$row,$eventId);
        }catch(Throwable $e){return false;}
    }
    $file=$dir.'/'.gmdate('Ymd').'.log';
    if ($source==='Browser' && (is_file($dir.'/paused') || @filesize($file)>16777216)) return false;
    if (random_int(1,200)===1) {
        foreach(glob($dir.'/????????.log')?:[] as $old)
            if (basename($old)<gmdate('Ymd',$now-6*86400).'.log') @unlink($old);
    }
    if($eventId!==null){
        // Local preview only. Serialize the check and append across PHP workers.
        $fp=@fopen($file,'a+');
        if(!$fp)return false;
        try{
            if(!flock($fp,LOCK_EX))return false;
            rewind($fp);
            while(($line=fgets($fp))!==false){
                if(str_contains($line,$eventId))return true;
            }
            $line=json_encode($row,JSON_THROW_ON_ERROR).PHP_EOL;
            return fwrite($fp,$line)===strlen($line)&&fflush($fp);
        }finally{fclose($fp);}
    }
    return @file_put_contents($file,json_encode($row)."\n",FILE_APPEND|LOCK_EX)!==false;
}
require_once __DIR__.'/review.php';

function activitySummary(?int $now=null,?string $visitor=null): array {
    $journey=[];
    $dir=activityRoot();
    $now??=time();
    $invalid=0;
    $limited=false;
    $windows=[];
    $sites=[];
    foreach(['LegalDesk'=>DESK,'Thrunox'=>COMPANY] as $name=>$features){
        $sites[$name]=['features'=>$features,'active'=>[],'events'=>[],'views'=>array_fill(0,15,0),'counts'=>[]];
        $windows[$name]=['today'=>reviewWindow(),'previous'=>reviewWindow()];
    }
    $remote=cloudEnabled();
    for($i=$remote?0:($visitor===null?2:1);$i>=0;$i--){
        if($remote){
            $query=['since'=>gmdate('c',$now-($visitor===null?172800:86400))];
            if($visitor!==null)$query['visitor']=$visitor;
            $cap=$visitor===null?10000:3000;
            $rows=cloudList('activity',$cap,$query);
            $limited=count($rows)===$cap;
            $fp=fopen('php://temp','w+');
            foreach(array_reverse($rows) as $record)fwrite($fp,json_encode($record).PHP_EOL);
            unset($rows);
            rewind($fp);
        }else{
        $path=$dir.'/'.gmdate('Ymd',$now-86400*$i).'.log';
        if (!is_file($path)) continue;
        if(filesize($path)>16777216)$limited=true;
        $fp=@fopen($path,'r');
        if (!$fp) { $invalid++; continue; }
        }
        while(($line=fgets($fp))!==false){
            $row=json_decode($line,true);
            if(!is_int($row['time']??null)||!is_string($row['site']??null)||!isset($sites[$row['site']])||
                !in_array($row['feature']??null,$sites[$row['site']]['features'],true)||
                !is_string($row['action']??null)||!is_string($row['visitor']??null)||
                !in_array($row['source']??null,['Browser','Server'],true)||$row['time']>$now){
                $invalid++;
                continue;
            }
            $age=$now-$row['time'];
            if($age>=172800)continue;
            if ($visitor!==null) {
                if ($age<86400 && $row['visitor']===$visitor && $row['action']!=='Heartbeat') {
                    $journey[]=$row;
                    if(count($journey)>4000){$limited=true;$journey=array_slice($journey,-2000);}
                }
                continue;
            }
            $site=$row['site'];
            $s=&$sites[$site];
            if ($age<300) $s['active'][$row['visitor']]=$row['feature'];
            if($row['action']==='Heartbeat')continue;
            reviewEvent($windows[$site][$age<86400?'today':'previous'],$row);
            if ($age>=86400)continue;
            if (str_starts_with($row['action'],'Page view') && $age<900) $s['views'][14-intdiv($age,60)]++;
            $key=$row['feature'];
            $s['counts'][$key]=($s['counts'][$key]??0)+1;
            $s['events'][]=$row;
            if(count($s['events'])>1000)$s['events']=array_slice($s['events'],-500);
        }
        fclose($fp);
    }
    if ($visitor!==null) return ['events'=>array_slice($journey,-2000),'limited'=>$limited||count($journey)>2000||$invalid>0];
    unset($s);
    foreach($sites as $site=>&$s){
        $s['events']=array_reverse(array_slice($s['events'],-500));
        foreach($windows[$site] as $key=>$window)$s[$key]=reviewTotals($window);
    }
    $load=function_exists('sys_getloadavg')?sys_getloadavg():false;
    return compact('sites','invalid','limited')+['load'=>$load?:null,'paused'=>trackingPaused(),'writable'=>$remote||is_writable($dir),'storage'=>$remote?'Supabase':'Local','time'=>$now];
}
