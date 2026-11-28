const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {D,stamp}=require('./fixtures');
const {openStore}=require('../server/store');
function fixture(){
  const scope={ProgramaAPQP:D,Uint8Array};
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/demo'),'utf8'),scope);
  return D.restore(JSON.parse(JSON.stringify(scope.exemploAPQP())));
}
function append(p,e,at=stamp){D.append(p,e,'Engenharia',at);return p.events.length;}
function evidence(p,rev='A'){return append(p,{kind:'evidence',key:'REL-01',title:'Relatório dimensional',revision:rev,url:'https://example.org/relatorio/'+rev});}
const project=p=>D.cycle.projection(p);
test('SUP-042: prazo isolado, impacto atribuído, lacuna e fotografia histórica da tolerância',()=>{
  const p=fixture(),s=project(p),im=s.impacts[0];assert.equal(s.impacts.length,1);assert.equal(im.key,'CE-01');assert.equal(im.owner,'Qualidade');
  assert.deepEqual(im.affected.map(l=>[l.operation,l.pf,l.pc]),[['OP-20','PF-20.1','PC-20.1']]);
  assert.equal(D.cycle.covered(s,'CE-02'),false);assert.equal(D.cycle.projection(p,im.n-1).chars.get('CE-01').tolerance,'Conforme desenho C');
  const row=p.events[s.rows.get('3.5')-1];append(p,{...row,due:'2026-12-10'});assert.equal(project(p).impacts.length,1);
  append(p,{kind:'pilotStart',target:im.n});assert.throws(()=>append(p,{kind:'pilotEnd',target:im.n,documents:'Errado'}));
  append(p,{kind:'pilotEnd',target:im.n,documents:im.affected.map(l=>[p.events[l.failure-1].ref,p.events[l.control-1].ref].join('\n')).join('\n')},'2026-11-26T12:00:08.000Z');
  assert.equal(Date.parse(project(p).impacts[0].pilotEnd.at)-Date.parse(project(p).impacts[0].pilotStart.at),8000);
});
test('retenção, execução, eficácia, parecer e cópia histórica',()=>{
  const p=fixture(),doc=evidence(p);const gate={kind:'gate',gate:0,decision:'retido',ref:'ATA A',note:'Conferir posição',owner:'Qualidade',due:'2026-12-01',criterion:'Repetir medição',efficacy:'sim',doc};
  const n=append(p,gate),release={...gate,decision:'aprovado',note:'Critério verificado'};
  assert.throws(()=>append(p,release),/ações/);append(p,{kind:'execute',target:n,doc,note:'Medição repetida'});assert.throws(()=>append(p,release),/ações/);
  append(p,{kind:'verify',target:n,doc,result:'ineficaz',note:'Reabrir'});
  append(p,{kind:'execute',target:n,doc,note:'Ajuste final'});append(p,{kind:'verify',target:n,doc,result:'eficaz',note:'Posição aprovada'});
  append(p,release);assert.equal(D.dossier(p,0,n).decision.entry.decision,'retido');
  assert.equal(D.cycle.projection(p,n).actions.get(n).stage,'Aberta');assert.deepEqual(D.restore(p),p);
});
test('PPAP por revisão preserva documentos, devolução, diferenças e restauração SQL',async()=>{
  const p=fixture(),doc=evidence(p),el={kind:'element',key:'DIM',title:'Dimensional',applicable:'sim',code:'2.6',doc};
  append(p,el);const a=append(p,{kind:'submit',note:'Inicial'});assert.throws(()=>append(p,{kind:'submit',note:'Duplicata'}));
  append(p,{kind:'verdict',target:a,result:'devolvido',note:'Atualizar dimensional',doc});
  const b=evidence(p,'B');append(p,{...el,doc:b});append(p,{kind:'submit',note:'Correção'});
  assert.deepEqual(project(p).packages.map(x=>x.items[0].doc),[doc,b]);
  const store=await openStore({file:':memory:'});try{await store.create(p);assert.deepEqual(D.restore(await store.load(p.id)),p);}finally{await store.close();}
});
test('Safe Launch associa o desvio à linha de origem, exige contenção e só encerra após critério',()=>{
  const p=fixture(),doc=evidence(p),im=project(p).impacts[0];append(p,{kind:'impact',target:im.n,note:'Revisão documentada',doc});
  const old=p.events.find(e=>e.kind==='trace');const t=append(p,{...old,control:project(p).rows.get('3.6')});
  const target=append(p,{kind:'launch',trace:t,minimum:1,method:'Inspeção por lote',criterion:'Um lote conforme',owner:'Qualidade'});
  const b={kind:'lot',target,batch:'L01',result:'desvio',note:'Furo deslocado',doc};assert.throws(()=>append(p,b));
  append(p,{...b,containment:'Segregar lote',disposition:'Revisar PF-20.1 e PC-20.1'});
  const close={kind:'exitLaunch',target,note:'Verificada estabilidade',lesson:'Conferir dispositivo',doc};assert.throws(()=>append(p,close));
  append(p,{...b,batch:'L02',result:'conforme'});append(p,close);assert.deepEqual(D.restore(p),p);
});
