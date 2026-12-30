<?php
require __DIR__.'/../public/api/activity-store.php';
function verify($value,$why){
    if(!$value) throw new Exception($why);
}
function rejectOperation($code=400){throw new RuntimeException("Rejected",$code);}
$dir=sys_get_temp_dir().'/thrunox-review-'.bin2hex(random_bytes(8));
putenv('THRUNOX_ACTIVITY_DIR='.$dir);
activityRoot();
$now=time();
function emitTest($time,$visitor,$action,$feature='Templates',$site='LegalDesk',$source='Browser'){
    $record=compact('time','visitor','action','feature','site','source');
    file_put_contents(activityRoot().'/'.gmdate('Ymd',$time).'.log',json_encode($record)."\n",FILE_APPEND);
}
try{
    verify(activitySummary($now)['sites']['LegalDesk']['today']['rate']===null,'Empty denominator');
    emitTest($now-90000,'a','Start · nda');
    emitTest($now-89900,'a','Save · nda');
    emitTest($now-500,'b','Save · nda');
    emitTest($now-400,'b','Start · nda');
    emitTest($now-350,'b','Save · other');
    emitTest($now-300,'a','Start · nda');
    emitTest($now-250,'a','Save · nda');
    emitTest($now-240,'a','Save · nda');
    emitTest($now-230,'a','Click · check');
    emitTest($now-230,'a','Click · check');
    emitTest($now-225,'a','Click · check');
    emitTest($now-220,'a','Page view','Contact','Thrunox');
    emitTest($now-210,'a','Inquiry received','Contact','Thrunox','Server');
    emitTest($now-209,'a','login declined','Login','LegalDesk','Server');
    for($i=0;$i<505;$i++)emitTest($now-200,'a','Page view','Home');
    $report=activitySummary($now);
    $desk=$report['sites']['LegalDesk'];
    verify($desk['today']['rate']===50.0 && $desk['previous']['rate']===100.0,'Isolated time windows, ordered template matches');
    verify(count($desk['events'])===500 && $desk['counts']['Home']===505,'Feed limit must not truncate totals');
    verify($desk['today']['repeats']['Templates']===1 && $desk['today']['possibleCopies']===505,'Repeated actions');
    verify($desk['today']['failed']===1 && $report['sites']['Thrunox']['today']['rate']===100.0,'Site separation');
    $task=updateImprovement(['site'=>'LegalDesk','title'=>'Improve saving','owner'=>'Test','metric'=>'rate']);
    $release=updateImprovement($task);
    verify($release['stage']==='Measuring'&&$release['before']['rate']===50.0,'Baseline captured');
    try {updateImprovement($release+['note'=>'Too soon']);throw new Exception('Accepted early review');}
    catch(RuntimeException $ex){verify($ex->getCode()===400,'Early review');}
    $release['released']=$now-86401;
    file_put_contents($dir.'/improvements.log',json_encode($release)."\n",FILE_APPEND);
    $closed=updateImprovement($release+['note'=>'No change']);
    verify($closed['stage']==='Reviewed' && count(improvements())===1,'Review persisted once');
    $w=reviewWindow();
    $click=['visitor'=>'v','feature'=>'Templates','action'=>'Click','time'=>$now,'source'=>'Browser'];
    reviewEvent($w,$click+['eventId'=>'first']);
    reviewEvent($w,$click+['eventId'=>'second']);
    verify($w['possibleCopies']===0,'Separate clicks within one second');
    reviewEvent($w,$click+['eventId'=>'second']);
    verify($w['possibleCopies']===1,'Repeated event ID');
    echo "Review tests passed\n";
} finally {
    foreach(glob($dir.'/*.log') as $file) unlink($file);
    rmdir($dir);
}
