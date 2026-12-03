const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const D=require('../src/domain/programa');
const schedule=require('../src/components/cronograma').CronogramaAPQP;
const {openStore}=require('../server/store');
const stamp='2026-12-03T03:00:00.000Z';
const meta={name:'Projeto de software',customer:'Uso pessoal',part:'APP-01',drawing:'SDD 0.1',lead:'Coordenação'};
function project(){return D.project('abcdef0123456789abcdef0123456789',meta,stamp);}
function event(data={}){return {kind:'activity',code:'1.1',status:'pendente',owner:'A definir',due:'',label:'Definir arquitetura',note:'Aguardando planejamento',ref:'SDD 0.1',values:['','',''],...data};}
function add(p,e){return D.append(p,e,'Planejamento',stamp);}

test('entrega pendente sem prazo mantém rótulo, não fecha gate e sobrevive ao intercâmbio',()=>{
 const p=project();add(p,event());assert.equal(p.schema,4);
 const restored=D.restore(JSON.parse(JSON.stringify(p)));
 assert.deepEqual(restored,p);assert.equal(D.state(restored).rows['1.1'].label,'Definir arquitetura');
 const item=D.dossier(restored,1).items.find(x=>x.code==='1.1');
 assert.equal(item.status,'pendente');assert.equal(item.title,'Definir arquitetura');
 assert.ok(D.dossier(restored,1).open.some(x=>x.code==='1.1'));
 assert.throws(()=>add(p,{kind:'baseline',ref:'Planejamento'}),/ao menos um prazo/);
});

test('atividade em andamento sem prazo não aparece vencida; encerramento mantém regras',()=>{
 const p=project();add(p,event({status:'em andamento',start:'2026-12-03'}));
 const row=schedule.projectRows(D,p,'2027-01-01').find(x=>x.code==='1.1');
 assert.equal(row.due,'');assert.equal(row.late,false);assert.equal(row.title,'Definir arquitetura');
 assert.match(schedule.panel(D,p,{today:'2027-01-01',term:'arquitetura',phase:'1',status:'',mode:'cards'}),/Sem prazo/);
 assert.throws(()=>add(p,event({status:'concluída'})),/Data de prazo inválida/);
 assert.throws(()=>add(p,event({due:'2026-02-30'})),/Data de prazo inválida/);
 assert.throws(()=>add(p,event({label:'a'.repeat(121)})),/entrega/);
});

test('schema 4 sobrevive a evento posterior e à restauração em SQLite sem sobrescrever outro projeto',async()=>{
 const p=project();add(p,event());add(p,{kind:'evidence',key:'SDD-TIPTAH',revision:'0.1',title:'SDD',url:'https://example.org/sdd'});
 assert.equal(p.schema,4);assert.deepEqual(D.restore(p),p);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'apqp-plan-'));const db=await openStore({file:path.join(dir,'db.sqlite')});
 try{
   await db.create(D.restore(p));const reloaded=await db.load(p.id);assert.deepEqual(reloaded,p);
   await assert.rejects(db.create(D.restore(p)),err=>err.status===409);
   const updated=await db.append(p.id,p.events.length,event({status:'em andamento'}),'Engenharia');
   assert.equal(updated.schema,4);assert.deepEqual(await db.load(p.id),updated);
 }finally{await db.close();fs.rmSync(dir,{recursive:true,force:true});}
});

test('entrega de projeto possui ação, critério e evidência próprios e não exige campos industriais',()=>{
 const p=project(), task=event({track:'projeto',objective:'Definir arquitetura do aplicativo',criterion:'Decisões e fluxo documentados',values:[]});
 const pending=add(p,task);assert.deepEqual(pending.values,[]);assert.equal(pending.track,'projeto');
 assert.throws(()=>add(p,{...task,status:'concluída',criterion:''}),/critério de aceite/);
 assert.throws(()=>add(p,{...task,status:'concluída',ref:''}),/evidência/);
 const done=add(p,{...task,status:'concluída'});assert.equal(done.due,'');assert.equal(done.criterion,'Decisões e fluxo documentados');
 assert.deepEqual(D.restore(JSON.parse(JSON.stringify(p))),p);
});
