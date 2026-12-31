// Run against a local PHP server with a fresh session.
const assert=require('node:assert/strict');
const url=(process.env.NOX_TEST_URL||'http://127.0.0.1:8000')+'/api/nox-wallet.php';
let cookie='';
async function call(action,data={},status=200){
  const response=await fetch(url,{method:'POST',headers:{'X-Nox':'wallet',Cookie:cookie},
    body:JSON.stringify({action,user:'demo',...data})});
  cookie=response.headers.getSetCookie().find(c=>c.startsWith('NOXDEMO='))?.split(';')[0]||cookie;
  const result=await response.json();
  assert.equal(response.status,status,JSON.stringify(result));
  return result.order||result.account;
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
  const ctx={role,version:2};
  await call('payment',{...ctx,id:'invalid',outcome:'success'},409);
  const order=await call('order',{...ctx,target:'agent'});
  await call('payment',{...ctx,id:order.id,outcome:'failed'},402);
  await call('payment',{...ctx,id:order.id,outcome:'success'},409);
  assert.equal((await call('state')).balance,23);
  const premium=await call('order',{...ctx,target:'premium'});
  const pay={...ctx,id:premium.id,outcome:'success'};
  assert.equal((await call('payment',pay)).balance,173);
  await call('payment',pay,409);
  await call('order',{role:'premium',version:3,target:'premium'},400);
  assert.equal((await call('buy',{role:'premium',version:3,count:100})).balance,288);
  await call('use',{role:'premium',feature:'batch',version:4,count:51},400);
  assert.equal((await call('use',{role:'premium',feature:'batch',version:4,count:25})).balance,263);
  await call('logout');
  await call('use',{role,version:2,feature:'docs'},409);
  const alternate=await call('login',{user:'agent',role:'agent',pin});
  assert.equal(alternate.role,'normal');
  assert.equal(alternate.balance,0);
  await call('buy',{role,version:0,count:25},409);
  const agent={user:'agent',role:'normal',version:0};
  const direct=await call('order',{...agent,target:'agent'});
  assert.equal((await call('payment',{...agent,id:direct.id,outcome:'success'})).balance,600);
  assert.equal((await call('buy',{user:'agent',role:'agent',version:1,count:100})).balance,730);
  assert.equal((await call('login',{role,pin})).balance,263);
  console.log('Wallet and payment tests passed.');
})()
