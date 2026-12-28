<?php
// A private directory outside the web root, shared by all PHP workers.
function activityRoot(): string {
    $dir = getenv('THRUNOX_ACTIVITY_DIR') ?: sys_get_temp_dir().'/thrunox-'.substr(hash('sha256',__DIR__),0,16);
    if (!is_dir($dir)) @mkdir($dir,0700,true);
    return $dir;
}
const DESK = ['Home','Templates','Login','Membership','E-stamp','Drafts','Prepare','E-sign','PDF tools','Convert','Optimize','OCR','Organize','Review','Security','Split PDF','Demo'];
const COMPANY = ['About','Services','Industries','Innovation','Careers','Contact','Support','Roadmap','Admin'];
function activityWrite(string $feature,string $action,string $source='Server',string $actor=''): bool {
    $dir=activityRoot();
    $site=in_array($feature,DESK,true)?'LegalDesk':'Thrunox';
    $visitor=$_COOKIE['thx_visit']??'';
    if (!is_string($visitor)||!preg_match('/^[a-f0-9]{24}$/D',$visitor)) {
        $visitor=bin2hex(random_bytes(12));
        if (!headers_sent()) setcookie('thx_visit',$visitor,['httponly'=>true,'samesite'=>'Lax','path'=>'/','secure'=>!empty($_SERVER['HTTPS'])]);
    }
    $ref=substr(hash('sha256',$visitor),0,12);
    $now=time();
    $ip=$_SERVER['REMOTE_ADDR']??'';
    $row=['time'=>$now,'visitor'=>$ref]+compact('site','feature','action','source','actor');
    if ($source==='Server') $row['ip']=$ip;
    $file=$dir.'/'.gmdate('Ymd').'.log';
    if ($source==='Browser' && (is_file($dir.'/paused') || @filesize($file)>16777216)) return false;
    if (random_int(1,200)===1) {
        foreach(glob($dir.'/????????.log')?:[] as $old)
            if (basename($old)<gmdate('Ymd',$now-6*86400).'.log') @unlink($old);
    }
    return @file_put_contents($file,json_encode($row)."\n",FILE_APPEND|LOCK_EX)!==false;
}
require_once __DIR__.'/review.php';

function activitySummary(?int $now=null): array {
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
    for($i=2;$i>=0;$i--){
        $path=$dir.'/'.gmdate('Ymd',$now-86400*$i).'.log';
        if (!is_file($path)) continue;
        if(filesize($path)>16777216)$limited=true;
        $fp=@fopen($path,'r');
        if (!$fp) { $invalid++; continue; }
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
    unset($s);
    foreach($sites as $site=>&$s){
        $s['events']=array_reverse(array_slice($s['events'],-500));
        foreach($windows[$site] as $key=>$window)$s[$key]=reviewTotals($window);
    }
    $load=function_exists('sys_getloadavg')?sys_getloadavg():false;
    return compact('sites','invalid','limited')+['load'=>$load?:null,'paused'=>is_file($dir.'/paused'),'writable'=>is_writable($dir),'time'=>$now];
}
