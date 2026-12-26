// Run against a local PHP server with a fresh session.
const assert=require('node:assert/strict');
const url=(process.env.NOX_TEST_URL||'http://127.0.0.1:8000')+'/api/nox-wallet.php';
let cookie='';
async function call(action,data={},status=200){
  const response=await fetch(url,{method:'POST',headers:{'X-Nox':'wallet',Cookie:cookie},
    body:JSON.stringify({action,...data})});
  cookie=response.headers.get('set-cookie')?.split(';')[0]||cookie;
  const result=await response.json();
  assert.equal(response.status,status,JSON.stringify(result));
  return result.account;
}
(async()=>{
  const role='normal',pin='1234';
  await call('login',{role,pin:'0000'},400);
  await call('login',{role,pin});
  await call('use',{role,version:0,feature:'docs'},402);
  await call('buy',{role,version:0,count:-1},400);
  const pack={role,version:0,count:25};
  assert.equal((await call('buy',pack)).balance,25);
  await call('buy',pack,409);
  await call('use',{role,version:1,feature:'batch'},400);
  await call('use',{role,version:1,feature:'docs',count:2},400);
  assert.equal((await call('use',{role,version:1,feature:'ai'})).balance,23);
  await call('logout');
  await call('use',{role,version:2,feature:'docs'},409);
  assert.equal((await call('login',{role:'premium',pin})).balance,0);
  await call('buy',{...pack,role:'premium'});
  await call('use',{role:'premium',feature:'batch',version:1,count:51},400);
  await call('use',{role:'premium',feature:'batch',version:1,count:26},402);
  assert.equal((await call('use',{role:'premium',feature:'batch',version:1,count:25})).balance,0);
  assert.equal((await call('login',{role,pin})).balance,23);
  console.log('Wallet tests passed.');
})()
