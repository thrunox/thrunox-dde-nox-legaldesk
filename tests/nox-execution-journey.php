<?php
declare(strict_types=1);
namespace Nox\Leegality;
require __DIR__.'/../server/signing.php';

function expectSame(mixed $expected, mixed $actual): void {
    if ($actual !== $expected) throw new \RuntimeException(json_encode([$expected,$actual]));
}
$expected = ['state'=>'Karnataka','denomination'=>'100','purpose'=>'Design services',
    'firstPartyName'=>'Asha Rao','secondPartyName'=>'Ravi Sen'];
$row = ['seriesNumber'=>'01','unused'=>1] + $expected;
expectSame(null,verifyStampStock([$row],'01',$expected,false));
expectSame('stockMismatch',verifyStampStock([array_replace($row,['state'=>'Delhi'])],'01',$expected,true));
expectSame('stockMissing',verifyStampStock([],'01',$expected,true));
expectSame('stockEmpty',verifyStampStock([array_replace($row,['unused'=>0])],'01',$expected,true));
expectSame('stockUnknown',verifyStampStock([array_replace($row,['unused'=>null])],'01',$expected,true));
expectSame('stockUnavailable',verifyStampStock(null,'01',$expected,false));
expectSame(null,verifyStampStock(null,'01',$expected,true));
expectSame('stampDetails',verifyStampStock(null,'01',[],true));

$pdf = base64_encode("%PDF-1.7\n%%EOF");
expectSame('UNKNOWN',signingStatus(['auditTrail'=>$pdf]));
expectSame('PENDING',signingStatus(['status'=>'PENDING','auditTrail'=>$pdf]));
expectSame('EXPIRED',signingStatus(['requests'=>[['expired'=>true]]]));
expectSame(null,completedPdf(['status'=>'PENDING','files'=>[$pdf]],'signed'));
$view = signingView(['id'=>'fixture'],['status'=>'COMPLETED','files'=>[$pdf],'auditTrail'=>'broken']);
expectSame(['signed'=>true,'audit'=>false],$view['artifacts']);
$payload=signingPayload('fixture','Test','test@example.com',"%PDF-1.7\n%%EOF",'NOX-fixture');
$placed=withPositions($payload,'[{"page":"2","x1":10,"x2":120,"y1":20,"y2":80}]');
expectSame('2',$placed['invitees'][0]['appearances'][0]['page']);
expectSame('3',withStampSeries($placed,'01','reserve')['invitees'][0]['appearances'][0]['page']);
echo "NOX stock, status, artifacts and stamp page offsets passed\n";
