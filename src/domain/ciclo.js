/* Registros controlados do programa. Os índices apontam para eventos imutáveis da peça. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./catalogo'));
  else root.CicloAPQP=factory(root.CatalogoAPQP);
}(this,function(catalog){
  'use strict';
  const labels={character:'Característica',pilotStart:'Início da identificação',pilotEnd:'Documentos identificados',impact:'Análise de impacto',evidence:'Evidência controlada',action:'Pendência do gate',
    execute:'Execução da ação',verify:'Verificação de eficácia',element:'Elemento PPAP',submit:'Submissão PPAP',
    verdict:'Parecer do cliente',launch:'Controle reforçado',lot:'Resultado do lote',exitLaunch:'Saída do Safe Launch'};
  const privileged=['verify','submit','verdict','exitLaunch'];
  function has(k){return Object.prototype.hasOwnProperty.call(labels,k);}
  function requireThat(ok,msg){if(!ok)throw Error(msg);}
  function words(v,label){requireThat(typeof v==='string'&&v.trim()&&v.length<=1200,'Informe '+label+'.');return v.trim();}
  function id(v){const key=words(v,'o identificador').toUpperCase();requireThat(/^[A-Z0-9][A-Z0-9._-]{0,63}$/.test(key),'Identificador inválido.');return key;}
  function index(v){const n=Number(v);requireThat(Number.isSafeInteger(n)&&n>0,'Selecione um registro válido.');return n;}
  function one(v,options){requireThat(options.includes(v),'Seleção inválida.');return v;}
  function date(v){requireThat(/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v,'Prazo inválido.');return v;}
  function empty(drawing){return {drawing,chars:new Map(),links:new Map(),impacts:[],docs:new Map(),actions:new Map(),
    elements:new Map(),packages:[],launches:new Map(),rows:new Map(),ops:new Map()};}
  function projection(p,limit=p.events.length){
    let s=empty(p.meta.drawing);
    function change(key,operation,tolerance,owner,n,e){
      const old=s.chars.get(key);
      if(old&&(old.tolerance!==tolerance||old.operation!==operation)){
        const affected=[...s.links.values()].filter(l=>l.char===key);
        s.impacts.push({n,key,old:old.tolerance,value:tolerance,oldOp:old.operation,operation,owner,at:e.at,affected:affected.map(l=>({...l})),review:null});
      }
      s.chars.set(key,{key,operation,tolerance,owner,n});
    }
    p.events.slice(0,limit).forEach((e,i)=>{
      const n=i+1;
      if(e.kind==='drawing'){s=empty(e.drawing);return;}
      if(e.kind==='activity'){
        const previous=p.events[s.rows.get(e.code)-1];
        const changed=!previous||JSON.stringify(previous.values)!==JSON.stringify(e.values);
        s.rows.set(e.code,n);
        if(e.code==='3.3'&&e.values[0])s.ops.set(e.values[0].toUpperCase(),n);
        if(e.code==='2.11'&&changed&&e.values[0]&&e.values[2]&&e.values[3])change(e.values[0].toUpperCase(),e.values[3].split(/\s/)[0].toUpperCase(),e.values[2],e.owner,n,e);
        if(['3.5','3.6','4.7'].includes(e.code)){
          for(const l of s.links.values()){
            const prev=p.events[l[e.code==='3.5'?'failure':'control']-1];
            if(prev.code===e.code && (prev.ref!==e.ref||JSON.stringify(prev.values)!==JSON.stringify(e.values)||e.status==='não aplicável'))l.current=false;
          }
        }
      }else if(e.kind==='character')change(e.key,e.operation,e.tolerance,e.owner,n,e);
      else if(e.kind==='trace'){
        const c=p.events[e.characteristic-1],key=c.values[0].toUpperCase(),operation=p.events[e.operation-1].values[0].toUpperCase();
        const l={n,char:key,operation,failure:e.failure,control:e.control,pf:e.failureLine,pc:e.controlLine,current:true};
        s.links.set(JSON.stringify([key,operation,l.pf,l.pc]),l);
      }else if(e.kind==='pilotStart'||e.kind==='pilotEnd'){
        const im=s.impacts.find(i=>i.n===e.target);im[e.kind]=e;
      }else if(e.kind==='impact'){
        const im=s.impacts.find(x=>x.n===e.target);if(im)im.review=e;
      }else if(e.kind==='evidence')s.docs.set(n,e);
      else if(e.kind==='gate'&&e.decision==='retido')s.actions.set(n,{n,gate:e.gate,owner:e.owner||e.actor,due:e.due||'',criterion:e.criterion||e.note,efficacy:e.efficacy||'sim',doc:e.doc,ref:e.ref,stage:'Aberta'});
      else if(e.kind==='action'){s.actions.set(n,{...e,n,stage:'Aberta'});}
      else if(e.kind==='execute'){const a=s.actions.get(e.target);a.execution=e;a.stage=a.efficacy==='sim'?'Verificar eficácia':'Encerrada';}
      else if(e.kind==='verify'){const a=s.actions.get(e.target);a.review=e;a.stage=e.result==='eficaz'?'Encerrada':'Aberta';}
      else if(e.kind==='element')s.elements.set(e.key,e);
      else if(e.kind==='submit')s.packages.push({n,items:e.items,note:e.note,customer:p.meta.customer,drawing:s.drawing});
      else if(e.kind==='verdict')s.packages.find(b=>b.n===e.target).verdict=e;
      else if(e.kind==='launch')s.launches.set(n,{n,plan:e,lots:[],exit:null});
      else if(e.kind==='lot')s.launches.get(e.target).lots.push(e);
      else if(e.kind==='exitLaunch')s.launches.get(e.target).exit=e;
    });
    return s;
  }
  function covered(s,key){return [...s.links.values()].some(l=>l.char===key&&l.operation===s.chars.get(key).operation&&l.current)&&!s.impacts.some(i=>i.key===key&&!i.review);}
  function gapCount(s){return [...s.chars.keys()].filter(k=>!covered(s,k)).length;}
  function validate(p,v){
    const s=projection(p),e={kind:v.kind};
    function field(k){return words(v[k],k);}
    function target(map,k='target'){e[k]=index(v[k]);const item=map.get(e[k]);requireThat(item,'Registro ausente nesta revisão.');return item;}
    function doc(){target(s.docs,'doc');}
    switch(v.kind){
      case 'character':
        e.key=id(v.key);e.operation=id(v.operation);requireThat(s.ops.has(e.operation),'Cadastre a operação na ficha 3.3.');
        e.tolerance=field('tolerance');e.owner=field('owner');break;
      case 'pilotStart':
      case 'pilotEnd':{
        e.target=index(v.target);const im=s.impacts.find(i=>i.n===e.target);requireThat(im&&!im.review,'Selecione um impacto aberto.');
        if(v.kind==='pilotStart')requireThat(!im.pilotStart,'Identificação já iniciada.');
        else {
          requireThat(im.pilotStart&&!im.pilotEnd,'Inicie a identificação.');
          const expected=[...new Set(im.affected.flatMap(l=>[p.events[l.failure-1].ref,p.events[l.control-1].ref]))].sort();
          const found=[...new Set(String(v.documents||'').split('\n').map(t=>t.trim()).filter(Boolean))].sort();
          requireThat(JSON.stringify(expected)===JSON.stringify(found),'Confira as referências PFMEA e Plano de Controle afetadas.');
          e.documents=found.join('\n');
        }
        break;}
      case 'impact':{
        e.target=index(v.target);const im=s.impacts.find(i=>i.n===e.target);requireThat(im&&!im.review,'Impacto já tratado ou ausente.');
        e.note=field('note');doc();break;}
      case 'evidence':{
        e.key=id(v.key);e.revision=field('revision');e.title=field('title');
        const url=new URL(field('url'));requireThat(url.protocol==='https:'&&!url.username&&!url.password,'Use endereço HTTPS do documento controlado.');
        e.url=url.href;requireThat(![...s.docs.values()].some(d=>d.key===e.key&&d.revision===e.revision),'Documento e revisão já cadastrados.');break;}
      case 'action':{
        e.target=index(v.target);const retention=p.events[e.target-1];
        requireThat(s.actions.has(e.target)&&retention.kind==='gate'&&retention.decision==='retido','Selecione um gate retido desta revisão.');
        e.gate=retention.gate;e.owner=field('owner');e.due=date(v.due);e.criterion=field('criterion');e.efficacy=one(v.efficacy,['sim','não']);doc();break;}
      case 'execute':{const a=target(s.actions);requireThat(a.stage==='Aberta','Ação fora de execução.');doc();e.note=field('note');break;}
      case 'verify':{const a=target(s.actions);requireThat(a.stage==='Verificar eficácia','Execute a ação antes da verificação.');doc();e.result=one(v.result,['eficaz','ineficaz']);e.note=field('note');break;}
      case 'element':
        e.key=id(v.key);e.title=field('title');e.applicable=one(v.applicable,['sim','não']);
        if(e.applicable==='sim'){doc();e.code=one(v.code,catalog.tasks.map(t=>t.code));}else e.note=field('note');break;
      case 'submit':{
        const last=s.packages.at(-1);requireThat(!last||last.verdict?.result==='devolvido','A submissão anterior deve estar devolvida.');
        requireThat([...s.elements.values()].some(x=>x.applicable==='sim'),'Configure ao menos um elemento aplicável.');
        e.note=field('note');
        e.items=[...s.elements.values()].map(x=>{
          if(x.applicable==='não')return {key:x.key,title:x.title,applicable:x.applicable,note:x.note};
          const row=s.rows.get(x.code);requireThat(row&&p.events[row-1].ref&&p.events[row-1].status!=='não aplicável','Falta evidência na atividade '+x.code+'.');
          return {key:x.key,title:x.title,applicable:x.applicable,code:x.code,row,doc:x.doc};
        });break;}
      case 'verdict':{const b=s.packages.at(-1);e.target=index(v.target);requireThat(b&&b.n===e.target&&!b.verdict,'Pacote indisponível para decisão.');
        e.result=one(v.result,['aprovado','devolvido']);e.note=field('note');doc();break;}
      case 'launch':{
        e.trace=index(v.trace);const l=[...s.links.values()].find(l=>l.n===e.trace);
        requireThat(l&&l.current&&covered(s,l.char),'Selecione vínculo vigente e trate impactos pendentes.');
        e.method=field('method');e.criterion=field('criterion');e.owner=field('owner');e.minimum=index(v.minimum);break;}
      case 'lot':{const l=target(s.launches);requireThat(!l.exit,'Plano já encerrado.');
        e.batch=field('batch');requireThat(!l.lots.some(b=>b.batch===e.batch),'Lote já registrado.');
        e.result=one(v.result,['conforme','desvio']);doc();e.note=field('note');
        if(e.result==='desvio'){e.containment=field('containment');e.disposition=field('disposition');}break;}
      case 'exitLaunch':{const l=target(s.launches);requireThat(!l.exit&&l.lots.length>=l.plan.minimum&&l.lots.slice(-l.plan.minimum).every(b=>b.result==='conforme'),'Faltam lotes conformes consecutivos para saída.');
        e.note=field('note');e.lesson=field('lesson');doc();break;}
      default:throw Error('Tipo de evento desconhecido.');
    }
    return e;
  }
  function gate(p,v){
    const s=projection(p);
    if(v.decision==='aprovado')requireThat(![...s.actions.values()].some(a=>a.gate===v.gate&&a.stage!=='Encerrada'),'Encerre as ações deste gate antes da aprovação.');
    if(v.decision!=='retido')return {};
    const doc=index(v.doc);requireThat(s.docs.has(doc),'Selecione uma evidência controlada.');
    return {doc,owner:words(v.owner,'responsável'),due:date(v.due),criterion:words(v.criterion,'critério de encerramento'),efficacy:one(v.efficacy,['sim','não'])};
  }
  return {labels,has,privileged,projection,covered,gapCount,validate,gate};
}));
