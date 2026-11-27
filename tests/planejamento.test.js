const test=require('node:test');
const assert=require('node:assert/strict');
const {D,project,activity,stamp,gate}=require('./fixtures');
const {openStore}=require('../server/store');
const apply=(p,v)=>D.append(p,v,'QE',stamp);
const edge=(before,after,enabled=true)=>({kind:'dependency',before,after,enabled});
const baseline={kind:'baseline',ref:'Ata original A'};
function example(){
  const p=project();
  for(const [code,values] of [
    ['3.3',['OP-20','Furar','Bruto','Usinado']],['2.11',['CE-01','Ajuste','Desenho','OP-20 Furar']],
    ['3.5',['OP-20','Furo deslocado','Folga','Verificação']],['3.6',['OP-20','Posição','Medir','Conter']]
  ])apply(p,activity(code,values));
  return p;
}
const link={kind:'trace',operation:1,characteristic:2,failure:3,control:4,failureLine:'PF-1',controlLine:'PC-5'};
test('vínculo fixa linhas e versões, exige operação coerente e rejeita registros antigos',()=>{
  const p=example();
  assert.throws(()=>apply(p,{...link,operation:2}));
  apply(p,link);assert.throws(()=>apply(p,link),/já registrado/);
  apply(p,activity('3.6',['OP-200','Posição','Medir','Conter']));
  assert.throws(()=>apply(p,{...link,control:6}),/mesma operação/);
  assert.throws(()=>apply(p,{...link,controlLine:'PC-2'}),/vigentes/);
  assert.equal(p.events[D.planning.project(p.events).traces[0].control-1].values[0],'OP-20');
  assert.deepEqual(D.restore(p),p);
  apply(p,{kind:'drawing',drawing:'B',ref:'ECN-1',note:'Revisão'});
  assert.equal(D.planning.project(p.events).traces.length,0);
  assert.throws(()=>apply(p,link),/vigentes/);
});
test('dependências rejeitam ciclos transitivos e permitem remoção auditável',()=>{
  const p=project();
  apply(p,edge('1.1','2.1'));apply(p,edge('2.1','3.1'));
  for(const e of [edge('3.1','1.1'),edge('2.1','2.1'),edge('1.1','2.1'),edge('0','2.1')])assert.throws(()=>apply(p,e));
  apply(p,edge('2.1','3.1',false));apply(p,edge('3.1','1.1'));
  assert.deepEqual(Object.keys(D.planning.project(p.events).edges),['1.1>2.1','3.1>1.1']);
  assert.deepEqual(D.restore(p),p);assert.throws(()=>D.restore({...p,schema:1}));
});
test('a primeira linha de base é imutável por revisão, com sinais de avanço e atraso',()=>{
  const p=project();assert.throws(()=>apply(p,baseline));
  apply(p,activity());apply(p,gate(0));apply(p,baseline);
  apply(p,{...activity(),due:'2026-11-28'});assert.throws(()=>apply(p,baseline),/já foi aprovada/);
  let rev=D.planning.project(p.events).baseline.revisions['1.1'];
  assert.equal(rev,1);assert.equal(D.planning.delta(p.events[rev-1].due,D.state(p).rows['1.1'].due),2);
  assert.equal(D.planning.delta('2026-12-01','2026-11-30'),-1);assert.equal(D.planning.delta('','2026-11-30'),null);
  assert.equal(D.dossier(p,0).decision.entry.decision,'aprovado');
  apply(p,{kind:'drawing',drawing:'B',ref:'ECN',note:'Mudança'});
  assert.equal(D.planning.project(p.events).baseline,null);
  apply(p,activity());apply(p,baseline);assert.deepEqual(D.restore(p),p);
});
test('intercâmbio do projeto entre SQLite e arquivo reproduz dados e versões',async()=>{
  const store=await openStore({file:':memory:'});
  try {
    const p=example();await store.create(p);
    const saved=await store.append(p.id,p.events.length,link,'QE');
    assert.equal(saved.schema,2);assert.deepEqual(D.restore(await store.load(p.id)),saved);
    assert.throws(()=>D.restore({...saved,schema:3}));
    assert.equal(D.restore(example()).schema,1);
  } finally { await store.close(); }
});
