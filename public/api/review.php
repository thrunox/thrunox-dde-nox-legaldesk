<?php
// Private admin calculations. Process in time order and count each browser once per journey.
function reviewWindow(): array {
    return ['visitors'=>[], 'steps'=>[], 'clicks'=>[], 'repeats'=>[], 'failed'=>0, 'success'=>0,
        'browser'=>0,'server'=>0,'last'=>0,'inquiries'=>0,'saves'=>0,'views'=>0,'possibleCopies'=>0,'seen'=>[]];
}
function reviewEvent(array &$w,array $r): void {
    $v=$r['visitor']; $a=$r['action']; $f=$r['feature']; $t=$r['time'];
    $w['last']=max($w['last'],$t);
    $w['visitors'][$v]=true;
    $browser=$r['source']==='Browser';
    $w[$browser?'browser':'server']++;
    $key=$v.'|'.$f.'|'.$a;
    if (($w['second']??null)!==$t) {
        $w['second']=$t;
        $w['seen']=[];
    }
    $copyKey=$r['eventId']??$key;
    if (isset($w['seen'][$copyKey])) $w['possibleCopies']++;
    $w['seen'][$copyKey]=true;
    if(str_starts_with($a,'Page view')) $w['views']++;
    if ($browser && str_starts_with($a,'Click · ')) {
        if (($w['pruned']??0)<$t-5) {
            $w['clicks']=array_filter($w['clicks'],static fn($times)=>end($times)>=$t-5);
            $w['pruned']=$t;
        }
        $prev=$w['clicks'][$key]??[];
        if (count($prev)===2 && $t-$prev[0]<=5) $w['repeats'][$f][$v]=true;
        $w['clicks'][$key]=$prev?[end($prev),$t]:[$t];
    }
    if(!$browser && $f==='Login'){
        if($a==='login declined')$w['failed']++;
        if($a==='Demo login succeeded')$w['success']++;
    }
    if ($f==='Templates' && $browser){
        if(str_starts_with($a,'Save · ')) $w['saves']++;
        if (preg_match('/^(Start|Save) · (.+)$/u',$a,$parts)){
            if($parts[1]==='Start') $w['steps'][$v]['starts'][$parts[2]]=true;
            elseif(isset($w['steps'][$v]['starts'][$parts[2]])) $w['steps'][$v]['done']=true;
        }
    }
    if($f==='Contact'){
        if($browser && in_array($a,['Page view','Click · quick-inquiry'],true)) $w['steps'][$v]['starts']=true;
        if(!$browser && $a==='Inquiry received'){
            $w['inquiries']++;
            if(isset($w['steps'][$v])) $w['steps'][$v]['done']=true;
        }
    }
}
function reviewTotals(array $w): array {
    $started=count($w['steps']);
    $done=count(array_filter($w['steps'],fn($row)=>isset($row['done'])));
    $w['visitors']=count($w['visitors']);
    $w['repeats']=array_map('count',$w['repeats']);
    arsort($w['repeats']);
    unset($w['steps'],$w['clicks'],$w['seen'],$w['pruned'],$w['second']);
    return $w+['started'=>$started,'done'=>$done,'rate'=>$started?round(100*$done/$started,1):null];
}
function improvementRows($fp): array {
    $items=[];
    rewind($fp);
    while(($line=fgets($fp))!==false){
        $row=json_decode($line,true);
        if(isset($row['id'])) $items[$row['id']]=$row;
    }
    return array_reverse(array_values($items));
}
function improvements(): array {
    if(cloudEnabled()){
        $items=[];
        foreach(cloudList('improvement',3000) as $row)$items[$row['id']]??=$row;
        return array_values($items);
    }
    $path=activityRoot().'/improvements.log';
    if(!file_exists($path))return [];
    $fp=fopen($path,'r');
    if(!$fp || !flock($fp,LOCK_SH)) throw new RuntimeException('Cannot read improvements');
    try {return improvementRows($fp);} finally {fclose($fp);}
}
function updateImprovement(array $input): array {
    $site=$input['site']??'';
    if(!in_array($site,['LegalDesk','Thrunox'],true))rejectOperation();
    $fp=@fopen(activityRoot().'/improvements.log','a+');
    if(!$fp || !flock($fp,LOCK_EX))rejectOperation(503);
    try {
        $items=cloudEnabled()?improvements():improvementRows($fp);
        $now=time();
        $id=$input['id']??'';
        if ($id===''){
            $title=trim((string)($input['title']??''));
            $owner=trim((string)($input['owner']??''));
            $metric=$input['metric']??'';
            if(!$title||strlen($title)>450||!$owner||strlen($owner)>150||
                !in_array($metric,['rate','failed','repeated','visitors'],true)||
                ($site==='Thrunox'&&$metric==='failed'))rejectOperation();
            foreach($items as $old) if($old['site']===$site && $old['stage']!=='Reviewed' && strcasecmp($old['title'],$title)===0)rejectOperation(409);
            $row=compact('site','title','owner','metric')+['id'=>bin2hex(random_bytes(10)),'stage'=>'Planned','created'=>$now];
        }else{
            $row=null;
            foreach($items as $item)if($item['id']===$id && $item['site']===$site)$row=$item;
            if(!$row||$row['stage']!==($input['stage']??'')||$row['stage']==='Reviewed')rejectOperation(409);
            if($row['stage']==='Planned'){
                $row['stage']='Measuring';
                $row['released']=$now;
                $summary=activitySummary();
                $row['before']=$summary['sites'][$site]['today'];
                $row['beforeIssue']=$summary['paused']||$summary['invalid']||$summary['limited'];
            }else{
                $note=trim((string)($input['note']??''));
                if(!$note||strlen($note)>800||$now<$row['released']+86400)rejectOperation();
                $summary=activitySummary();
                $row['after']=$summary['sites'][$site]['today'];
                $row['afterIssue']=$summary['paused']||$summary['invalid']||$summary['limited'];
                $row['note']=$note;
                $row['stage']='Reviewed';
                $row['reviewed']=$now;
            }
        }
        if(cloudEnabled()){
            if(!cloudAdd('improvement',$row))rejectOperation(503);
            return $row;
        }
        $line=json_encode($row,JSON_THROW_ON_ERROR)."\n";
        if(fwrite($fp,$line)!==strlen($line)||!fflush($fp))rejectOperation(503);
        return $row;
    }finally{fclose($fp);}
}
