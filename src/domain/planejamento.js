/* Projeções da revisão de desenho e validação dos eventos de planejamento. */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./catalogo'));
  else root.PlanejamentoAPQP = factory(root.CatalogoAPQP);
}(this, function(catalog) {
  'use strict';
  var codes = catalog.tasks.map(function(t){ return t.code; });
  function extended(kind) { return ['trace','dependency','baseline'].indexOf(kind) >= 0; }
  function project(events) {
    var result;
    function reset() { result = {latest:{}, traces:[], edges:{}, baseline:null}; }
    reset();
    events.forEach(function(e,i){
      if (e.kind === 'drawing') reset();
      if (e.kind === 'activity') result.latest[e.code] = i+1;
      if (e.kind === 'trace') result.traces.push(e);
      if (e.kind === 'dependency') {
        var key = e.before+'>'+e.after;
        if (e.enabled) result.edges[key] = e;
        else delete result.edges[key];
      }
      if (e.kind === 'baseline') result.baseline = {event:e, revisions:Object.assign({},result.latest)};
    });
    return result;
  }
  function required(value, name) {
    if (typeof value !== 'string' || !value.trim() || value.length>400) throw Error('Confira '+name+'.');
    return value.trim();
  }
  function dependency(v, edges) {
    if (codes.indexOf(v.before)<0 || codes.indexOf(v.after)<0 || v.before===v.after ||
      typeof v.enabled!=='boolean') throw Error('Selecione duas atividades diferentes.');
    var key=v.before+'>'+v.after;
    if (!!edges[key]===v.enabled) throw Error(v.enabled?'Dependência já registrada.':'Dependência ausente.');
    var links=Object.keys(edges).map(function(k){return edges[k];}), visited={};
    function reaches(code) {
      if (code===v.before) return true;
      if (visited[code]) return false;
      visited[code]=true;
      return links.some(function(link){return link.before===code && reaches(link.after);});
    }
    if (v.enabled && reaches(v.after)) throw Error('Essa dependência criaria um ciclo.');
    return {kind:'dependency',before:v.before,after:v.after,enabled:v.enabled};
  }
  var traceFields={operation:['3.3'],characteristic:['2.11'],failure:['3.5'],control:['3.6','4.7']};
  function trace(p,v,s) {
    var record={kind:'trace',failureLine:required(v.failureLine,'a linha da PFMEA'),controlLine:required(v.controlLine,'a linha do plano')};
    Object.keys(traceFields).forEach(function(field){
      var n=v[field], entry=p.events[n-1];
      if (!Number.isSafeInteger(n) || !entry || traceFields[field].indexOf(entry.code)<0 ||
        s.latest[entry.code]!==n || entry.status==='não aplicável' || !entry.ref || !entry.values[0] ||
        ((field==='control'||field==='failure') && !entry.values[1])) throw Error('Selecione fichas vigentes com identificação, conteúdo e evidência.');
      record[field]=n;
    });
    var op=p.events[record.operation-1].values[0].trim().toLowerCase();
    function sameOperation(label){
      var name=(label||'').trim().toLowerCase();
      return name===op || name.indexOf(op+' ')===0;
    }
    if (!sameOperation(p.events[record.failure-1].values[0]) || !sameOperation(p.events[record.control-1].values[0]) ||
        !sameOperation(p.events[record.characteristic-1].values[3])) throw Error('As fichas devem identificar a mesma operação do fluxo.');
    if (s.traces.some(function(t){return Object.keys(record).every(function(k){return record[k]===t[k];});})) throw Error('Vínculo já registrado.');
    return record;
  }
  function validate(p,v) {
    var s=project(p.events);
    if (v.kind==='dependency') return dependency(v,s.edges);
    if (v.kind==='trace') return trace(p,v,s);
    if (v.kind!=='baseline') throw Error('Evento de planejamento inválido.');
    if (s.baseline) throw Error('A linha de base original desta revisão já foi aprovada.');
    if (!Object.keys(s.latest).some(function(code){return p.events[s.latest[code]-1].due;})) throw Error('Planeje ao menos um prazo antes de aprovar a linha de base.');
    return {kind:'baseline',ref:required(v.ref,'a referência da aprovação')};
  }
  function delta(original,current) {
    if (!original || !current) return null;
    return (Date.parse(current)-Date.parse(original))/86400000;
  }
  return {project:project,extended:extended,validate:validate,delta:delta,traceFields:traceFields};
}));
