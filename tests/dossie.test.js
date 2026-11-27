const test=require('node:test'),assert=require('node:assert/strict');
const {D,project,stamp,activity,gate}=require('./fixtures');
function add(p,e){D.append(p,e,'QE',stamp);}
test('dossiê antecipa a mensagem de aprovação e identifica os itens que bloqueiam o gate',()=>{
  const p=project();add(p,gate(0));add(p,activity('1.1'));
  const r=D.dossier(p,1);assert.equal(r.items.length,17);assert.equal(r.open.length,16);
  assert.equal(r.items[0].evidence,'Relatório R1');assert.equal(r.items[1].owner,'');
  assert.throws(()=>add(p,gate(1)),e=>e.message===r.reasons[0]);assert.equal(D.dossier(p,0).items.length,0);
});
test('parecer histórico conserva a justificativa e o desenho após nova revisão',()=>{
  const p=project();add(p,gate(0));
  for(const t of D.catalog.tasks.filter(t=>t.code.startsWith('1.')))add(p,{...activity(t.code),status:'não aplicável',note:'Escopo aprovado A'});
  add(p,gate(1));const rev=p.events.length;
  add(p,{kind:'drawing',drawing:'B',ref:'ECN-02',note:'Mudança de interface'});
  const old=D.dossier(p,1,rev),current=D.dossier(p,1);
  assert.equal(old.drawing,'A');assert.equal(old.decision.entry.actor,'QE');assert.equal(old.open.length,0);
  assert.equal(old.items[0].note,'Escopo aprovado A');assert.equal(current.drawing,'B');assert.equal(current.open.length,17);
  assert.equal(current.decision,null);assert.throws(()=>D.dossier(p,1,-1));assert.throws(()=>D.dossier(p,6));
});
