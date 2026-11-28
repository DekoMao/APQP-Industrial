/* Programa fictício, restrito à demonstração até o usuário criar uma cópia. */
function exemploAPQP(){
  var d=ProgramaAPQP, stamp='2026-11-01T12:00:00.000Z';
  var p=d.project('00000000000000000000000000000001',{name:'Suporte do sensor de rotação',customer:'Cliente demonstrativo',part:'SUP-042',drawing:'C',lead:'Equipe de industrialização'},stamp);
  // Datas de planejamento fictícias, usadas apenas no exemplo inicial.
  var plans={'1.1':['2026-10-05','2026-10-09'],'1.7':['2026-10-09','2026-10-18'],
    '1.13':['2026-10-15','2026-10-28'],'2.6':['2026-10-18','2026-10-29'],
    '2.11':['2026-10-20','2026-10-30'],'3.3':['2026-10-25','2026-10-31'],
    '3.5':['2026-11-01','2026-11-30']};
  function add(code,values,ref,status){
    d.append(p,{kind:'activity',code:code,owner:'Engenharia',status:status||'concluída',start:plans[code][0],due:plans[code][1],values:values,ref:ref,note:''},'Equipe de industrialização',stamp);
  }
  d.append(p,{kind:'gate',gate:0,decision:'aprovado',note:'Conceito e recursos revistos pela equipe do programa simulado.',ref:'ATA-DEMO-01 Rev. A'},'Coordenação',stamp);
  add('1.1',['Fixar o sensor sem deslocamento','Reunião técnica com o cliente','Posição do furo conforme desenho SUP-042 C'],'VOC-01 Rev. A');
  add('1.7',['Controlar a posição do furo','Desvio de posição em mm','Conforme desenho C','Relatório dimensional'],'ENG-04 Rev. C');
  add('1.13',['Célula de usinagem','420','450'],'CAP-01 Rev. A');
  add('2.6',['SUP-042','C','Posição do furo do sensor','Parecer de engenharia'],'DES-042 Rev. C');
  add('2.11',['CE-01','Ajuste funcional do sensor','Conforme desenho C','OP-20 Furação'],'CE-01 Rev. B');
  add('3.3',['OP-20','Furação em dispositivo','Suporte usinado','Inspeção dimensional'],'FLX-01 Rev. A');
  add('3.5',['OP-20','Furo deslocado e perda de alinhamento','Folga no dispositivo','Verificar referência antes do lote'],'PFMEA-02 Minuta','em andamento');
  addControl();
  function addControl(){
    d.append(p,{kind:'activity',code:'3.6',owner:'Qualidade',status:'em andamento',start:'2026-11-02',due:'2026-12-02',
      values:['OP-20','Posição do furo conforme SUP-042 C','Medir posição no dispositivo','Segregar lote e avisar Engenharia'],ref:'PC-PL-02 Rev. A'},'Qualidade',stamp);
    var latest=d.planning.project(p.events).latest;
    d.append(p,{kind:'trace',operation:latest['3.3'],characteristic:latest['2.11'],failure:latest['3.5'],control:latest['3.6'],
      failureLine:'PF-20.1',controlLine:'PC-20.1'},'Equipe de industrialização',stamp);
    d.append(p,{kind:'baseline',ref:'ATA-PLAN-01 Rev. A'},'Coordenação',stamp);
    d.append(p,{kind:'dependency',before:'3.5',after:'3.6',enabled:true},'Qualidade',stamp);
    var change=Object.assign({},p.events[latest['3.6']-1],{due:'2026-12-04',ref:'PC-PL-02 Rev. B'});
    d.append(p,change,'Qualidade','2026-11-04T12:00:00.000Z');
  }
  d.append(p,{kind:'character',key:'CE-02',operation:'OP-20',tolerance:'Diâmetro 6,00 ±0,05 mm',owner:'Engenharia'},'Engenharia',stamp);
  d.append(p,{kind:'character',key:'CE-01',operation:'OP-20',tolerance:'Posição de 0,15 mm',owner:'Qualidade'},'Engenharia','2026-11-05T12:00:00.000Z');
  return p;
}
