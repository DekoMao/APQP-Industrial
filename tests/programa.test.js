const test=require('node:test'),assert=require('node:assert/strict');
const {D,stamp,project,activity,gate}=require('./fixtures');
const apply=(p,e)=>D.append(p,e,'QE',stamp);
test('52 códigos estáveis, 33 lacunas atendidas, todas as fichas graváveis',()=>{
 const p=project();assert.equal(D.catalog.tasks.length,52);assert.equal(D.catalog.tasks.filter(t=>!t.sourceModels).length,33);
 assert.deepEqual(D.catalog.phases.map((_,i)=>D.catalog.tasks.filter(t=>t.code.startsWith((i+1)+'.')).length),[17,13,10,8,4]);
 for(const t of D.catalog.tasks)apply(p,activity(t.code,t.code==='4.3'?['Diâmetro','0','10','2;4;6']:undefined));
 assert.equal(Object.keys(D.state(p).rows).length,52);assert.deepEqual(D.restore(p),p);
});
test('cada gate exige anterior e encerramento das atividades, revisão invalida os gates atingidos',()=>{
 const p=project();assert.throws(()=>apply(p,gate(1)),/anterior/);apply(p,gate(0));assert.throws(()=>apply(p,gate(1)),/abertas/);
 for(let i=1;i<=5;i++){for(const t of D.catalog.tasks.filter(t=>t.code.startsWith(i+'.')))apply(p,{...activity(t.code),status:'não aplicável',note:'Escopo documentado'});apply(p,gate(i));}
 assert.equal(Object.keys(D.state(p).gates).length,6);apply(p,activity('3.3'));assert.deepEqual(Object.keys(D.state(p).gates),['0','1','2']);assert.equal(p.events.filter(e=>e.kind==='gate').length,6);
});
test('troca de revisão preserva histórico e reabre atividades e gates',()=>{const p=project();apply(p,gate(0));apply(p,activity());apply(p,{kind:'drawing',drawing:'B',ref:'ECN-5',note:'Nova tolerância'});assert.deepEqual(D.state(p),{rows:{},gates:{},drawing:'B'});assert.equal(p.events.length,3);assert.deepEqual(D.restore(p),p);});
test('aceitação exige evidência, N/A exige justificativa, data deve existir',()=>{
 const p=project();for(const v of [{ref:''},{status:'não aplicável',note:''},{due:'2026-02-30'},{values:['X','','Y']}])assert.throws(()=>apply(p,{...activity(),...v}));assert.equal(p.events.length,0);
});
test('limites e cálculos dos formulários desenvolvidos',()=>{
 const p=project();assert.match(apply(p,activity('4.3',['Medida','0','4','1;2;3'])).result,/0.667/);
 assert.match(apply(p,activity('4.3',['Medida','0','4','2;2'])).result,/indeterminado/);
 assert.match(apply(p,activity('5.3',['Período','20','19','Revisão'])).result,/95,00%/);
 assert.match(apply(p,activity('1.13',['Linha','420','450'])).result,/30/);
 assert.match(apply(p,activity('5.1',['mm','2','1,5'])).result,/25,00%/);
 assert.match(apply(p,activity('4.1',['Lote','100','95','30'])).result,/200.00 peças/);
 assert.throws(()=>apply(p,activity('5.2',['Campo','20','21','Ação'])),/subconjunto/);
 assert.throws(()=>apply(p,activity('4.3',['Medida','4','0','1;2;3'])),/superior/);
});
test('intercâmbio v1 recupera valores, rejeita versão futura e gate inválido',()=>{const p=project();apply(p,activity());assert.deepEqual(D.restore(JSON.parse(JSON.stringify(p))),p);assert.throws(()=>D.restore({...p,schema:2}));assert.throws(()=>D.restore({...p,events:[{...gate(3),at:stamp,actor:'X'}]}));});
