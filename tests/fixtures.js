const D=require('../src/domain/programa');
const stamp='2026-11-26T12:00:00.000Z',meta={name:'Validação',customer:'Simulado',part:'P1',drawing:'A',lead:'QE'};
function project(){return D.project('a'.repeat(32),meta,stamp);}
function activity(code='1.1',values){
  const t=D.tasks[code];return {kind:'activity',code,status:'concluída',owner:'QE',due:'2026-11-26',ref:'Relatório R1',note:'',values:values||t.fields.map(f=>f.type==='text'?'Verificado':f.type==='series'?'1;2;3':'2')};
}
function gate(n){return {kind:'gate',gate:n,decision:'aprovado',note:'Evidências analisadas.',ref:'Ata 01'};}
module.exports={D,stamp,meta,project,activity,gate};
