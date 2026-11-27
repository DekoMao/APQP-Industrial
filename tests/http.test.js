const test=require('node:test'),assert=require('node:assert/strict'),{once}=require('node:events');
const {startApp}=require('../server/http'),{openStore}=require('../server/store'),{meta,gate,activity}=require('./fixtures');
test('fluxo HTTP com perfis, controle de origem, concorrência e restauração',async()=>{
 const store=await openStore({file:':memory:'}),pwd='teste-local-isolado';
 const app=startApp(store,{users:{qa:{password:pwd,role:'aprovação'},qe:{password:pwd,role:'engenharia'},leitor:{password:pwd,role:'leitura'}}});app.listen(0,'127.0.0.1');await once(app,'listening');
 const url='http://127.0.0.1:'+app.address().port;
 function call(path,actor,data,extra={}){return fetch(url+path,{method:data===undefined?'GET':'POST',headers:{...(actor?{Authorization:'Basic '+Buffer.from(actor+':'+pwd).toString('base64')} :{}),'Content-Type':'application/json',...extra},body:data===undefined?undefined:JSON.stringify(data)});}
 try{
  assert.equal((await call('/',null)).status,401);assert.equal((await call('/','qe')).status,200);
  assert.equal((await call('/api/v1/projects','leitor',{meta})).status,403);
  assert.equal((await call('/api/v1/projects','qe',{meta},{Origin:'https://other.invalid'})).status,403);
  const r=await call('/api/v1/projects','qe',{meta});assert.equal(r.status,201);const p=await r.json();
  assert.match(await (await call('/lite?id='+p.id,'leitor')).text(),/Voz do Cliente/);
  const route='/api/v1/projects/'+p.id+'/events';assert.equal((await call(route,'qe',{revision:0,event:gate(0)})).status,403);
  assert.equal((await call(route,'qe',{revision:0,event:{kind:'baseline',ref:'ATA'}})).status,403);
  assert.equal((await call(route,'qa',{revision:0,event:gate(0),actor:'outro'})).status,200);
  assert.equal((await call(route,'qa',{revision:0,event:gate(0)})).status,409);
  const saved=await (await call(route,'qe',{revision:1,event:activity()})).json();assert.equal(saved.events[0].actor,'qa');
  assert.equal((await call('/api/v1/import','qa',saved)).status,409);saved.id='c'.repeat(32);
  assert.equal((await call('/api/v1/import','qa',saved)).status,201);
  assert.deepEqual(await (await call('/api/v1/projects/'+saved.id,'leitor')).json(),saved);
 }finally{app.closeAllConnections();await new Promise(r=>app.close(r));await store.close();}
});
