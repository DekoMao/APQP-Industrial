/* Mesmo contrato de domínio no navegador e no serviço HTTP. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./catalogo'),require('./planejamento'),require('./ciclo'));
  else root.ProgramaAPQP = factory(root.CatalogoAPQP,root.PlanejamentoAPQP,root.CicloAPQP);
}(this, function (catalog, planning, cycle) {
  'use strict';
  var tasks = {};
  catalog.tasks.forEach(function (t) { tasks[t.code] = t; });
  function fail(message) { throw new Error(message); }
  function string(value, name, max) {
    if (typeof value !== 'string' || !value.trim() || value.length > (max || 1000)) fail('Confira o campo ' + name + '.');
    return value.trim();
  }
  function isoDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10) !== value) fail('Data de prazo inválida.');
    return value;
  }
  function metadata(input) {
    return {name:string(input.name,'projeto',120), customer:string(input.customer,'cliente',100),
      part:string(input.part,'peça',80), drawing:string(input.drawing,'revisão',40), lead:string(input.lead,'líder',100)};
  }
  function measure(text) {
    if (!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(text)) fail('Informe um número decimal finito.');
    var n = Number(text.replace(',','.')); if (!Number.isFinite(n) || Math.abs(n)>1e12) fail('Valor fora da faixa numérica.');
    return n;
  }
  function result(code, values) {
    var a,b,n,avg,sd;
    function number(i) {return measure(values[i]);}
    function percent(value) {return value.toFixed(2).replace('.',',')+'%';}
    if (['4.1','5.2','5.3'].indexOf(code)>=0) {
      a=number(1); b=number(2);
      if (!Number.isInteger(a)||!Number.isInteger(b)||b>a) fail('As quantidades devem ser inteiras e o subconjunto deve caber no total.');
      if(code==='4.1') return 'Conformidade '+percent(100*b/a)+' · '+(60*a/number(3)).toFixed(2)+' peças/h';
      return (code==='5.2'?'Respostas favoráveis ':'Entregas no prazo ')+percent(100*b/a);
    }
    if(code==='1.13') return 'Saldo por turno: '+(number(2)-number(1))+' unidades';
    if(code==='5.1') return 'Redução da dispersão: '+percent(100*(1-number(2)/number(1)));
    if(code==='4.3') {
      a=number(1);b=number(2); if(b<=a) fail('O limite superior deve exceder o inferior.');
      var sample=values[3].split(/[;\n]/).map(function(x){return measure(x.trim());});
      n=sample.length;if(n<2 || n>500) fail('Informe 2 a 500 medições separadas por ponto e vírgula.');
      avg=sample.reduce(function(x,y){return x+y;},0)/n;
      sd=Math.sqrt(sample.reduce(function(x,y){return x+Math.pow(y-avg,2);},0)/(n-1));
      return sd===0?'Ppk indeterminado: dispersão amostral zero.':'Ppk preliminar: '+Math.min((b-avg)/(3*sd),(avg-a)/(3*sd)).toFixed(3)+' · n = '+n;
    }
    return '';
  }
  function project(id, meta, stamp) {
    if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id)) fail('Identificador de projeto inválido.');
    return {schema:1,id:id,meta:metadata(meta),created:stamp,events:[]};
  }
  function state(p) {
    var rows={},gates={},drawing=p.meta.drawing;
    p.events.forEach(function(e,index){
      if(e.kind==='drawing'){drawing=e.drawing;rows={};gates={};}
      else if(e.kind==='activity') {
        rows[e.code]=e;
        for(var g=Number(e.code.split('.')[0]);g<=5;g++) delete gates[g];
      } else if (e.kind==='gate') {
        gates[e.gate]={entry:e,revision:index+1};
        for(var i=e.gate+1;i<=5;i++) delete gates[i];
      }
    });
    return {rows:rows,gates:gates,drawing:drawing};
  }
  function activity(v) {
    var t=tasks[v.code]; if(!t || typeof v.code!=='string' || !Object.prototype.hasOwnProperty.call(tasks,v.code)) fail('Atividade desconhecida.');
    if(['pendente','em andamento','concluída','não aplicável'].indexOf(v.status)<0) fail('Situação inválida.');
    var generic=v.track==='projeto';
    if(v.track!==undefined&&!generic) fail('Tipo de entrega inválido.');
    var e={kind:'activity',code:t.code,status:v.status,owner:string(v.owner,'responsável',100),due:!v.due&&(generic||['pendente','em andamento'].includes(v.status))?'':isoDate(v.due),
      note:typeof v.note==='string'?v.note.trim():'',ref:typeof v.ref==='string'?v.ref.trim():'',values:[]};
    if(v.label||generic) e.label=string(v.label,'entrega',120);
    if (v.start !== undefined && v.start !== '') {
      e.start = isoDate(v.start);
      if (e.due && e.start > e.due) fail('O início planejado deve ser anterior ou igual ao prazo.');
    }
    if(e.note.length>1200 || e.ref.length>400) fail('Referência ou observação muito longa.');
    if(generic){
      e.track='projeto';e.objective=typeof v.objective==='string'?v.objective.trim():'';e.criterion=typeof v.criterion==='string'?v.criterion.trim():'';
      if(e.objective.length>1000||e.criterion.length>1000) fail('Ação ou critério muito longo.');
      if(e.status==='concluída'){string(e.objective,'ação ou resultado');string(e.criterion,'critério de aceite');string(e.ref,'evidência e revisão',400);}
      if(e.status==='não aplicável') string(e.note,'justificativa');
      return e;
    }
    if(e.status==='não aplicável') {string(e.note,'justificativa');return e;}
    if(!Array.isArray(v.values)||v.values.length!==t.fields.length) fail('Estrutura de campos incompatível.');
    e.values=t.fields.map(function(f,i){
      var s=v.values[i];if(typeof s!=='string'||s.length>(f.type==='series'?4000:1000)) fail('Valor inválido em '+f.label);
      s=s.trim();if(!s && e.status==='concluída') fail('Preencha '+f.label+'.');
      if(s && ['positive','nonnegative','number'].indexOf(f.type)>=0) {
        var n=measure(s);if((f.type==='positive'&&n<=0)||(f.type==='nonnegative'&&n<0)) fail('Valor fora da faixa em '+f.label+'.');
      }
      return s;
    });
    if(e.status==='concluída') string(e.ref,'evidência e revisão',400);
    if(e.values.every(function(x){return x!=='';})) e.result=result(t.code,e.values);
    return e;
  }
  function gateReadiness(snapshot, gate) {
    if (!Number.isInteger(gate) || gate < 0 || gate > 5) fail('Gate inválido.');
    var items = catalog.tasks.filter(function (task) {
      return Number(task.code.split('.')[0]) === gate;
    }).map(function (task) {
      var record = snapshot.rows[task.code];
      return {code:task.code, title:record&&record.label||task.title, status:record ? record.status : 'pendente',
        owner:record ? record.owner : '', due:record ? record.due : '',
        evidence:record ? record.ref : '', note:record ? record.note : ''};
    });
    var open = items.filter(function (item) {
      return item.status === 'pendente' || item.status === 'em andamento';
    });
    var previous = snapshot.gates[gate - 1];
    var reasons = [];
    if (gate > 0 && (!previous || previous.entry.decision !== 'aprovado')) {
      reasons.push('O gate anterior requer aprovação vigente.');
    }
    if (open.length) reasons.push('Há ' + open.length + ' atividades abertas nesta fase.');
    return {items:items, open:open, reasons:reasons};
  }
  function dossier(p, gate, revision) {
    if (revision === undefined) revision = p.events.length;
    if (!Number.isInteger(revision) || revision < 0 || revision > p.events.length) fail('Revisão de histórico inválida.');
    var snapshot = state({meta:p.meta, events:p.events.slice(0, revision)});
    var report = gateReadiness(snapshot, gate);
    report.drawing = snapshot.drawing;
    report.revision = revision;
    report.decision = snapshot.gates[gate] || null;
    return report;
  }
  function append(p,v,actor,at,replaying) {
    if (!v || typeof v!=='object') fail('Registro inválido.');
    var e;
    if(v.kind==='activity') e=activity(v);
    else if(v.kind==='drawing'){
      var drawing=string(v.drawing,'nova revisão',40);
      if(drawing===state(p).drawing) fail('A revisão deve mudar.');
      e={kind:'drawing',drawing:drawing,ref:string(v.ref,'documento de alteração',400),note:string(v.note,'motivo',1200)};
    } else if(v.kind==='gate') {
      var g=v.gate, s=state(p);
      if(!Number.isInteger(g)||g<0||g>5||['aprovado','retido'].indexOf(v.decision)<0) fail('Decisão inválida.');
      if(v.decision==='aprovado') {
        var reasons=gateReadiness(s,g).reasons;
        if(reasons.length) fail(reasons[0]);
      }
      e={kind:'gate',gate:g,decision:v.decision,note:string(v.note,'parecer',1200),ref:string(v.ref,'evidência da revisão',400)};
      if(v.workflow===3 || (!replaying && (p.schema===3 || v.doc!==undefined))){
        Object.assign(e,cycle.gate(p,v),{workflow:3});
      }
    } else if(cycle.has(v.kind)) e=cycle.validate(p,v);
    else if(planning.extended(v.kind)) e=planning.validate(p,v);
    else fail('Tipo de registro desconhecido.');
    e.actor=string(actor,'autor',100);
    if(typeof at!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(at)||!Number.isFinite(Date.parse(at))) fail('Data do registro inválida.');
    if(p.events.length>=20000) fail('Limite de revisões deste programa atingido.');
    e.at=at;if(cycle.has(e.kind)||e.workflow===3)p.schema=Math.max(p.schema,3);else if(planning.extended(e.kind))p.schema=Math.max(p.schema,2);if(e.kind==='activity'&&(e.status==='pendente'||!e.due||e.label))p.schema=4;p.events.push(e);return e;
  }
  function checkSize(doc) {
    // Mesmo um caractere BMP de 3 bytes cabe no limite HTTP de 8 MiB.
    if(JSON.stringify(doc).length>2000000) fail('Projeto atingiu o limite portátil de 2 milhões de caracteres.');
    return doc;
  }
  function restore(doc) {
    if(!doc||(doc.schema!==1 && doc.schema!==2 && doc.schema!==3 && doc.schema!==4)||!Array.isArray(doc.events)||doc.events.length>20000) fail('Formato de intercâmbio incompatível.');
    if(typeof doc.created!=='string'||!Number.isFinite(Date.parse(doc.created))) fail('Data de criação inválida.');
    checkSize(doc);
    var p=project(doc.id,doc.meta,doc.created);
    doc.events.forEach(function(e){append(p,e,e.actor,e.at,true);});
    if(p.schema!==doc.schema) fail('Versão incompatível com os eventos do projeto.');
    return p;
  }
  return {cycle:cycle,planning:planning,catalog:catalog,tasks:tasks,project:project,append:append,state:state,restore:restore,checkSize:checkSize,dossier:dossier};
}));
