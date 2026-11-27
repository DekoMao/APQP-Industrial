const test = require('node:test');
const assert = require('node:assert/strict');
const model = require('../src/domain/programa');
const schedule = require('../src/components/cronograma').CronogramaAPQP;
const meta = {name:'Conector',customer:'Teste',part:'CJ-1',drawing:'A',lead:'Qualidade'};
const stamp = '2026-11-01T12:00:00.000Z';
function project() {return model.project('1'.repeat(32),meta,stamp);}
function record(p,start) {
  return model.append(p,{kind:'activity',code:'1.1',status:'em andamento',owner:'Engenharia',
    due:'2026-11-25',start:start,values:['','','']},'QE',stamp);
}
test('início opcional, datas válidas e intercâmbio do planejamento',()=>{
  const p=project();
  assert.throws(()=>record(p,'2026-11-26'));
  assert.throws(()=>record(p,'2026-02-30'));
  record(p,undefined);
  assert.equal(Object.hasOwn(model.restore(p).events[0],'start'),false);
  record(p,'2026-11-04');
  assert.equal(model.restore(p).events[1].start,'2026-11-04');
});
test('cronograma distingue atividades sem data, marcos, atraso e fase encerrada',()=>{
  const p=project();
  assert.equal(schedule.scale(schedule.projectRows(model,p,'2026-11-26')),null);
  record(p,undefined);
  const opts={mode:'gantt',today:'2026-11-26',term:'engenharia',phase:'1',status:''};
  assert.match(schedule.panel(model,p,opts),/1 de 52/);
  assert.match(schedule.panel(model,p,opts),/<path d=/);
  assert.match(schedule.panel(model,p,opts),/vencida/);
  record(p,'2026-11-04');
  assert.match(schedule.panel(model,p,opts),/<rect /);
  for(const mode of ['tabela','cards','gantt']){
    const content=schedule.panel(model,p,{...opts,mode});
    assert.match(content,/1\.1/);assert.match(content,/25\/11\/2026/);
    assert.doesNotMatch(content,/NaN/);
  }
  model.append(p,{kind:'drawing',drawing:'B',ref:'ECN Rev. B',note:'Simulação'},'QE',stamp);
  assert.equal(schedule.scale(schedule.projectRows(model,p,opts.today)),null);
});
