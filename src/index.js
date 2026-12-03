(function(){
  'use strict';
  var D=ProgramaAPQP,C=D.catalog,db,p,demo=true,view='painel',currentCode='1.1',filterPhase='',filterStatus='',search='',offset=0,listSeq=0;
  var main=document.getElementById('conteudo'),alertBox=document.getElementById('alert');
  var cyclePages={matrix:'Matriz e impacto',evidence:'Evidências e ações',ppap:'PPAP',safe:'Safe Launch'};
  var pages={painel:'Visão geral',cronograma:'Cronograma',plan:'Controle do cronograma',traces:'Risco e controle',atividades:'Atividades',gates:'Gates',historico:'Histórico',dados:'Portabilidade'};
  Object.assign(pages,cyclePages);
  function cycleScreens(limit,readonly){return telasCiclo(D,p,{h:h,field:field,title:title,action:act,actor:formActor,role:readonly?'leitura':db.user.role,demo:readonly?false:demo},limit);}
  var glyph={matrix:'▦',evidence:'▤',ppap:'◇',safe:'◎',painel:'▦',cronograma:'▤',plan:'≡',traces:'◎',atividades:'☷',gates:'◇',historico:'◷',dados:'⇅'};
  function h(s){return String(s==null?'':s).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
  function msg(s,tone){alertBox.dataset.tone=tone||'info';alertBox.textContent=s||'';if(s)alertBox.focus();}
  function error(e){msg(e.message||String(e),'error');}
  function act(key,label,cls,value){return '<button type="button" class="'+(cls||'subtle')+'" data-act="'+key+'" data-value="'+h(value)+'">'+h(label)+'</button>';}
  function badge(s){return '<span class="badge '+(['aprovado','concluída','vigente'].indexOf(s)>=0?'ok':['em andamento','retido','revisar vínculo'].indexOf(s)>=0?'warn':'')+'">'+h(s)+'</span>';}
  function title(label,name){return '<div class="pagehead"><div class="eyebrow">'+h(label)+'</div><h1>'+h(name)+'</h1></div>';}
  function field(name,label,value,opts){opts=opts||{};var req=opts.req?' required':'',id=opts.id||'f-'+name;
    return '<label class="'+(opts.wide?'wide':'')+'" for="'+id+'">'+h(label)+(opts.area?
      '<textarea id="'+id+'" name="'+name+'" maxlength="'+(opts.max||1200)+'"'+req+'>'+h(value)+'</textarea>':
      '<input id="'+id+'" name="'+name+'" type="'+(opts.type||'text')+'" maxlength="'+(opts.max||1000)+'" value="'+h(value)+'"'+req+'>')+'</label>';}
  function select(name,label,options,value){return '<label>'+h(label)+'<select name="'+name+'" id="'+name+'">'+options.map(function(a){return '<option value="'+h(a[0])+'"'+(a[0]===value?' selected':'')+'>'+h(a[1])+'</option>';}).join('')+'</select></label>';}
  function controls(label){if(demo)return '<div class="actions">'+act('copy','Criar cópia editável','gold')+'</div>';return '<div class="actions"><button class="solid" type="submit">'+h(label)+'</button></div>';}
  function formActor(kind){return db.user.name&&db.user.name!=='Local'?'':field('actor','Autor do registro',p.meta.lead,{req:true,max:100,id:'f-actor'+(kind?'-'+kind:'')});}
  function nav(){document.getElementById('nav').innerHTML=Object.keys(pages).map(function(k){var on=(view==='edit'?'atividades':view)===k;return '<a href="#'+k+'" class="'+(on?'active':'')+'"'+(on?' aria-current="page"':'')+'><span aria-hidden="true">'+glyph[k]+'</span>'+pages[k]+'</a>';}).join('');
    document.getElementById('crumb').textContent=pages[view]||({new:'Novo projeto',projects:'Projetos',edit:'Registro da atividade',gate:'Revisão de gate',dossier:'Dossiê de gate'})[view]||'Programa';}
  function track(count,total){var out='<div class="track" aria-hidden="true">';for(var i=0;i<total;i++)out+='<i class="'+(i<count?'':'empty')+'"></i>';return out+'</div>';}
  function typeLabel(e){if(D.cycle.has(e.kind))return D.cycle.labels[e.kind]+' · '+(e.key||e.batch||e.note||e.title||('#'+(e.target||e.trace||'')));if(e.kind==='trace')return 'Vínculo PFMEA '+e.failureLine+' · Plano '+e.controlLine;
    if(e.kind==='baseline')return 'Linha de base aprovada';
    if(e.kind==='dependency')return 'Dependência '+(e.enabled?'adicionada':'removida')+' · '+e.before+' / '+e.after;
    if(e.kind==='drawing')return 'Revisão do desenho · '+e.drawing;return e.kind==='gate'?'Gate B-'+e.gate+' · '+e.decision:e.code+' · '+(e.label||D.tasks[e.code].title);}
  function recent(){return '<ul class="timeline">'+p.events.slice(-4).reverse().map(function(e){return '<li><small>'+h(e.actor)+' · '+h(e.at.slice(0,10))+'</small><strong>'+h(typeLabel(e))+'</strong></li>';}).join('')+'</ul>';}
  function overview(){
    var s=D.state(p),rows=Object.keys(s.rows).map(function(k){return s.rows[k];}),closed=rows.filter(function(r){return ['concluída','não aplicável'].includes(r.status);}).length;
    var g=Object.keys(s.gates).filter(function(k){return s.gates[k].entry.decision==='aprovado';}).length;
    var progress='<div class="hero"><div class="eyebrow">Programa de qualidade</div><h1>'+h(p.meta.name)+'</h1><div class="metarow"><span class="tag">'+(demo?'DEMONSTRAÇÃO':'PROJETO')+'</span><span>Peça '+h(p.meta.part)+'</span><span>Rev. '+h(s.drawing)+'</span><span>'+h(p.meta.customer)+'</span></div></div>';
    function metric(label,value){return '<div class="metric"><span class="metric-label">'+label+'</span><strong>'+value+'</strong></div>';}
    progress+='<div class="sc-entry">'+act('schedule','Abrir cronograma da peça','solid')+'</div>';
    progress+='<div class="metrics">'+metric('Atividades encerradas',closed+' <small>/ 52</small>')+metric('Em andamento',rows.filter(function(r){return r.status==='em andamento';}).length)+metric('Gates aprovados',g+' <small>/ 6</small>')+metric('Registros',p.events.length)+'</div>';
    return progress+'<div class="columns"><section class="panel"><div class="panelhead"><h2>Progresso por fase</h2>'+act('activities','Ver atividades','textbutton')+'</div>'+C.phases.map(function(n,i){
      var ts=C.tasks.filter(function(t){return Number(t.code.split('.')[0])===i+1;}),done=ts.filter(function(t){var e=s.rows[t.code];return e&&['concluída','não aplicável'].includes(e.status);}).length;
      return '<button class="phase" data-act="phase" data-value="'+(i+1)+'"><span class="num">0'+(i+1)+'</span><span class="phaseinfo">'+h(n)+track(done,ts.length)+'</span><span class="phasenum">'+done+'/'+ts.length+'</span></button>';
    }).join('')+'</section><section class="panel"><div class="panelhead"><h2>Últimos registros</h2>'+act('history','Histórico','textbutton')+'</div>'+(p.events.length?recent():'<p class="empty">O histórico começa no primeiro registro.</p>')+'</section></div>'+(demo?'<div class="actions">'+act('copy','Usar este exemplo','solid')+'<span class="footnote">Dados fictícios para explorar o fluxo.</span></div>':'<div class="actions">'+act('drawing','Registrar revisão do desenho')+'</div>');
  }
  var sched={mode:window.matchMedia && window.matchMedia('(max-width:760px)').matches?'cards':'gantt',term:'',phase:'',status:''};
  var editOrigin='atividades';
  function planningScreens(){return TelasPlanejamento.panels(D,p,{esc:h,field:field,select:select,action:act,
    title:title,badge:badge,actor:formActor,role:db.user.role,demo:demo});}
  function backFromEdit(){return editOrigin.indexOf('dossie-')===0?'dossier':editOrigin;}
  function editReturn(){
    if(backFromEdit()==='dossier')return act('return-dossier','Voltar ao dossiê B-'+currentGate,'textbutton');
    return editOrigin==='cronograma'?act('schedule','Voltar ao cronograma','textbutton'):'';
  }
  function scheduleBody(){
    sched.today=new Date().toISOString().slice(0,10);
    return CronogramaAPQP.panel(D,p,sched);
  }
  function schedulePage(){
    var st=D.state(p);
    var gateKeys=Object.keys(st.gates).filter(function(k){return st.gates[k].entry.decision==='aprovado';});
    var approval=gateKeys.length?st.gates[gateKeys[gateKeys.length-1]].entry:null;
    var signoff=approval?'B-'+approval.gate+' · '+approval.actor+' · '+approval.at.slice(0,10):'Sem gate aprovado';
    return '<section class="sc-page"><div class="sc-head"><div class="eyebrow">Cronograma da peça · '+h(p.meta.part)+' · Rev. '+h(st.drawing)+'</div><h1>'+h(p.meta.name)+'</h1><p>Líder · '+h(p.meta.lead)+' &nbsp; / &nbsp; Cliente · '+h(p.meta.customer)+'</p><p>Último gate aprovado · '+h(signoff)+'</p></div>'+
      '<div class="sc-tools">'+CronogramaAPQP.switcher(sched.mode)+'<label>Buscar no cronograma<input id="sched-search" placeholder="Atividade, código ou responsável" value="'+h(sched.term)+'"></label>'+
      select('sched-phase','Fase',[['','Todas']].concat(C.phases.map(function(n,i){return [String(i+1),n];})),sched.phase)+
      select('sched-status','Situação',[['','Todas'],['pendente','Pendente'],['em andamento','Em andamento'],['concluída','Concluída'],['não aplicável','Não aplicável']],sched.status)+'</div>'+
      (sched.mode==='gantt'?'<p class="sc-key">Barra · período planejado &nbsp; ◆ · prazo único</p>':'')+
      act('plan','Comparar planejamento e dependências','textbutton')+'<div id="sched-body">'+scheduleBody()+'</div></section>';
  }
  function matches(text,term){return text.toLowerCase().indexOf(term.trim().toLowerCase())>=0;}
  function tasklist(){
    var s=D.state(p),ts=C.tasks.filter(function(t){var e=s.rows[t.code],status=e?e.status:'pendente';return (!filterPhase||t.code.split('.')[0]===filterPhase)&&(!filterStatus||status===filterStatus)&&matches(t.code+' '+t.title+' '+(e&&e.label||''),search);});
    return '<div class="panelhead"><h2>Registros da fase</h2><span class="toolcount">'+ts.length+' atividades</span></div><div class="rows">'+ts.map(function(t){return '<button class="rowlink" data-act="edit" data-value="'+t.code+'"><span class="smallcode">'+t.code+'</span><span class="rowtitle">'+h(s.rows[t.code]&&s.rows[t.code].label||t.title)+'</span>'+badge(s.rows[t.code]?s.rows[t.code].status:'pendente')+'</button>';}).join('')+(ts.length?'':'<p class="empty">Nenhuma atividade corresponde ao filtro.</p>')+'</div>';
  }
  function activities(){return title(p.meta.name,'Atividades')+'<div class="toolbar"><label class="search">Buscar atividade<input id="search" value="'+h(search)+'" placeholder="Nome ou código"></label>'+select('phasefilter','Fase',[['','Todas']].concat(C.phases.map(function(n,i){return [String(i+1),n];})),filterPhase)+select('statusfilter','Situação',[['','Todas'],['pendente','Pendente'],['em andamento','Em andamento'],['concluída','Concluída'],['não aplicável','Não aplicável']],filterStatus)+'</div><section class="panel" id="tasklist">'+tasklist()+'</section>';}
  function edit(){
    var t=D.tasks[currentCode],e=D.state(p).rows[t.code]||{values:[],status:'em andamento',owner:p.meta.lead};
    var generic=e.track==='projeto',technical=generic?field('objective','Ação ou resultado',e.objective,{wide:true,area:true,max:1000})+field('criterion','Critério de aceite',e.criterion,{wide:true,area:true,max:1000}):t.fields.map(function(f,i){
        return field('v'+i,f.label+(f.type==='series'?' (separar por ponto e vírgula)':''),e.values[i],{area:f.type==='text'||f.type==='series',max:f.type==='series'?4000:1000});
      }).join('');
    return editReturn()+title('Fase '+t.code.split('.')[0]+'  /  Atividade '+t.code,e.label||t.title)+'<form class="formpane" data-kind="activity"><p>Atividade APQP: '+h(t.title)+'</p><div class="panelhead"><h2>Registro de engenharia</h2>'+badge(e.status)+'</div><div class="fields">'+field('label',generic?'Entrega do projeto':'Entrega do projeto (opcional)',e.label,{wide:true,max:120,req:generic})+
      select('status','Situação',['pendente','em andamento','concluída','não aplicável'].map(function(x){return [x,x];}),e.status)+field('owner','Responsável',e.owner,{req:true,max:100})+field('start','Início planejado (opcional)',e.start,{type:'date'})+field('due','Prazo',e.due,{type:'date'})+'<p class="footnote">'+(generic?'Prazo opcional.':'Prazo opcional enquanto a atividade estiver aberta.')+'</p>'+formActor()+'</div><fieldset class="fieldgroup" id="technical"><legend>Dados da atividade</legend><div class="fields">'+technical+'</div></fieldset><div class="fields">'+field('ref','Documento de evidência e revisão',e.ref,{wide:true,max:400})+field('note','Observação ou justificativa de inaplicabilidade',e.note,{wide:true,area:true})+'</div><div class="result" id="calc" aria-live="polite">'+h(e.result)+'</div>'+controls('Salvar revisão')+'</form>';
  }
  function gates(){var st=D.state(p);return title(p.meta.name,'Gates de aprovação')+C.gates.map(function(g,i){var record=st.gates[i];return '<section class="panel gate"><div class="titleline"><div><span class="smallcode">B-'+i+'</span><h2>'+h(g)+'</h2></div>'+badge(record?record.entry.decision:'aguardando revisão')+'</div>'+(record?'<p>'+h(record.entry.note)+'</p><small>'+h(record.entry.actor)+' · Registro '+record.revision+'</small>':'')+'<div>'+act('gate','Revisar gate','textbutton',i)+' · '+act('dossier','Ver dossiê','textbutton',i)+'</div></section>';}).join('');}
  var currentGate=0;
  var historicalRevision;
  function readinessPanel(report) {
    return '<section class="panel gate"><h2>Prontidão para decisão</h2>'+
      (report.reasons.length ? '<ul>'+report.reasons.map(function (reason) {return '<li>'+h(reason)+'</li>';}).join('')+'</ul>'
      : '<p>Pré-requisitos atendidos. A decisão cabe à pessoa autorizada.</p>')+
      act('dossier','Consultar dossiê completo','textbutton',currentGate)+'</section>';
  }
  function dossierPage() {
    var r=D.dossier(p,currentGate,historicalRevision), historical=historicalRevision!==undefined;
    var entry=r.decision && r.decision.entry;
    var comparisonDay=historical?p.events[historicalRevision-1].at.slice(0,10):new Date().toISOString().slice(0,10);
    var lines=r.items.map(function(item){
      var late=item.status==='em andamento' && item.due && item.due<comparisonDay;
      var status=item.status+(late?' · vencida':'');
      var evidence=h(item.evidence||'—');
      if(item.status==='não aplicável') evidence+='<br>'+h(item.note);
      var label=item.code+' · '+item.title;
      var name=!historical && ['pendente','em andamento'].indexOf(item.status)>=0?act('dossier-edit',label,'textbutton',item.code):h(label);
      return '<tr><th scope="row">'+name+'</th><td>'+h(status)+'</td><td>'+
        h(item.owner||'Sem atribuição')+'<br>'+h(item.due||'Sem prazo')+'</td><td>'+evidence+'</td></tr>';
    });
    var table=lines.length?'<div class="tablewrap"><table class="gateitems"><thead><tr><th>Entrega</th><th>Situação</th><th>Responsável e prazo</th><th>Evidência ou justificativa</th></tr></thead><tbody>'+lines.join('')+'</tbody></table></div>':
      '<p>O B-0 registra a análise do conceito do programa. A matriz de atividades começa na fase 1.</p>';
    return title(historical?'Dossiê histórico · registro '+r.revision:'Dossiê atual · registro '+r.revision,'B-'+currentGate+' · '+C.gates[currentGate])+
      '<section class="panel dossier"><h2>'+h(p.meta.name)+'</h2><p>'+h(p.meta.customer)+' · Peça '+h(p.meta.part)+' · Rev. '+h(r.drawing)+'</p>'+
      '<p><strong>Decisão registrada</strong> · '+h(entry?entry.decision:'aguardando revisão')+'</p>'+
      (entry?'<p>'+h(entry.actor)+' · '+h(entry.at)+' · '+h(entry.ref)+'</p><p>'+h(entry.note)+'</p>':'')+
      '<p><strong>Atividades abertas</strong> · '+r.open.length+' de '+r.items.length+'</p>'+
      r.reasons.map(function(x){return '<p>'+h(x)+'</p>';}).join('')+table+'<h2>Cobertura na revisão examinada</h2>'+cycleScreens(r.revision).matrix()+
      '<h2>Ações deste gate</h2>'+cycleScreens(r.revision).actionTable(currentGate)+
      '<p class="footnote">Referência de prazo em UTC: '+h(comparisonDay)+'.</p><div class="actions">'+act('print','Imprimir ou salvar PDF','solid')+'</div></section>';
  }
  function gateForm(){return title('Gate B-'+currentGate,C.gates[currentGate])+readinessPanel(D.dossier(p,currentGate))+'<form data-kind="gate" class="formpane"><div class="fields">'+select('decision','Decisão',[['retido','Reter'],['aprovado','Aprovar']],'retido')+formActor()+field('ref','Evidência analisada e revisão','',{wide:true,req:true,max:400})+field('note','Parecer e pendências','',{wide:true,area:true,req:true})+'</div>'+'<fieldset id="retention"><legend>Ação da retenção</legend><div class="fields">'+cycleScreens().gateFields()+'</div><p>Cadastre o documento em Evidências e ações.</p></fieldset>'+controls('Registrar decisão')+'</form>';}
  function history(){
    function pair(k,v){return v?'<dt>'+h(k)+'</dt><dd>'+h(v)+'</dd>':'';}
    return title(p.meta.name,'Histórico de revisões')+'<section class="panel">'+(p.events.length?p.events.map(function(e,i){
      return '<details><summary>#'+(i+1)+' · '+h(typeLabel(e))+'</summary><dl>'+pair('Data e autor',e.at+' · '+e.actor)+pair('Situação',e.status||e.decision)+pair('Responsável e prazo',e.owner?e.owner+' · '+e.due:'')+(e.kind==='trace'?Object.keys(D.planning.traceFields).map(function(k){var r=p.events[e[k]-1];return pair(r.code+' · registro #'+e[k],r.ref+' · '+r.values.join(' / '));}).join(''):'')+(D.cycle.has(e.kind)?Object.entries(e).filter(([k])=>!['kind','actor','at','note','items'].includes(k)).map(([k,v])=>pair(({key:'Identificador',target:'Registro vinculado',doc:'Registro documental',criterion:'Critério',disposition:'Decisão sobre PFMEA e plano',lesson:'Lição',tolerance:'Tolerância',operation:'Operação',owner:'Responsável',result:'Resultado',revision:'Revisão',url:'Endereço',containment:'Contenção'})[k]||k,String(v))).join(''):'')+(e.kind==='submit'?pair('Pacote congelado',e.items.map(x=>{const doc=p.events[x.doc-1],r=p.events[x.row-1];return x.key+' · '+x.title+' · '+(doc?doc.key+' '+doc.revision+' · '+r.ref:'N/A · '+x.note);}).join(' | ')):'')+pair('Ação ou resultado',e.objective)+pair('Critério de aceite',e.criterion)+pair('Evidência',e.ref)+pair('Observação',e.note)+(e.values||[]).map(function(v,j){return pair(D.tasks[e.code].fields[j].label,v);}).join('')+pair('Cálculo registrado',e.result)+'</dl>'+(e.kind==='gate'?act('pastgate','Ver dossiê desta decisão','textbutton',i+1):'')+'</details>';}).reverse().join(''):'<p class="empty">Nenhuma revisão registrada.</p>')+'</section>';
  }
  function drawing(){return title(p.meta.name,'Nova revisão do desenho')+'<form class="formpane" data-kind="drawing"><p>Ao registrar uma revisão, as atividades e os gates passam por nova análise. Os registros da revisão anterior ficam disponíveis no histórico.</p><div class="fields">'+field('drawing','Nova revisão','',{req:true,max:40})+formActor()+field('ref','Documento de alteração e revisão','',{wide:true,req:true,max:400})+field('note','Motivo e impacto','',{wide:true,req:true,area:true})+'</div>'+controls('Registrar revisão')+'</form>';}
  function transfer(){return title('Dados do programa','Portabilidade')+'<div class="transfer"><section class="panel"><h2>Exportar projeto</h2><p>O arquivo JSON inclui a identificação, as atividades, as referências de evidência e todas as decisões de gate.</p><div class="actions">'+act('export','Baixar JSON','solid')+'</div></section><form class="panel" data-kind="import"><h2>Restaurar projeto</h2><p>Selecione uma exportação. O identificador deve ser novo neste ambiente.</p><div class="fields"><label class="wide">Arquivo JSON<input type="file" name="file" accept=".json,application/json" required></label></div><button type="submit">Importar projeto</button></form></div>';}
  function create(){return title('Cadastro','Novo projeto')+'<form class="formpane" data-kind="new"><div class="fields">'+[['name','Nome do projeto',120],['customer','Cliente',100],['part','Código da peça',80],['drawing','Revisão do desenho',40],['lead','Líder do programa',100]].map(function(f){return field(f[0],f[1],'',{req:true,max:f[2]});}).join('')+'</div><button type="submit" class="solid">Criar projeto</button></form>';}
  function projects(){var seq=++listSeq;db.list(offset).then(function(rows){if(view!=='projects'||seq!==listSeq)return;
    document.getElementById('projects').innerHTML=(rows.map(function(r){return '<button class="rowlink" data-act="open" data-value="'+h(r.id)+'"><span class="rowtitle">'+h(r.name)+'</span><span class="smallcode">'+r.revision+' registros</span></button>';}).join('')||'<p class="empty">Nenhum projeto nesta página.</p>')+'<div class="actions">'+(offset?act('prev','Anterior'):'')+(rows.length===40?act('next','Próxima'):'')+'</div>';}).catch(error);
    return title('Portfólio','Projetos')+'<div class="panel" id="projects">Consultando…</div>';}
  function display(){nav();var f={matrix:()=>cycleScreens().characteristics(),evidence:()=>cycleScreens().evidence(),ppap:()=>cycleScreens().ppap(),safe:()=>cycleScreens().safe(),traces:function(){return planningScreens().traces();},plan:function(){return planningScreens().plan();},painel:overview,cronograma:schedulePage,atividades:activities,gates:gates,historico:history,dados:transfer,new:create,projects:projects,drawing:drawing,gate:gateForm,edit:edit,dossier:dossierPage};main.innerHTML=(f[view]||overview)();
    main.querySelectorAll('form[data-kind=element]').forEach(syncElement);
    document.querySelectorAll('.planning-form select').forEach(function(el){el.required=true;});
    if(view==='gate')syncRetention();
    if(view==='edit'){
      syncForm();
      if(demo) Array.prototype.forEach.call(main.querySelectorAll('input,select,textarea'),function(el){el.disabled=true;});
    }
    if((view==='edit'||view==='gate')&&!demo&&(db.user.role==='leitura'||(view==='gate'&&db.user.role!=='aprovação'))){main.querySelector('button[type=submit]').disabled=true;}
  }
  var routeTicket=0;
  var snapshot='', activeAddress='', position=Number((window.history.state||{}).apqpPosition)||0;
  function formValues(){
    var forms=main.querySelectorAll('form[data-kind]');
    var values=[];
    Array.prototype.forEach.call(forms,function(f){
      Array.prototype.forEach.call(f.elements,function(el){if(el.name)values.push(el.value);});
    });
    return JSON.stringify(values);
  }
  function dirty(){return !!snapshot && snapshot!==formValues();}
  function leave(){return !dirty() || window.confirm('Descartar as alterações não salvas e sair desta tela?');}
  window.addEventListener('beforeunload',function(ev){if(dirty()){ev.preventDefault();ev.returnValue='';}});
  function remember(){activeAddress=location.hash;snapshot=formValues();}
  function push(hash){
    if(location.hash!==hash){position++;window.history.pushState({apqpPosition:position},'',hash);}
  }
  window.history.replaceState({apqpPosition:position},'',location.href);
  function address(v){
    var key=demo?'demo':p.id;
    if(v==='dossier')return [v,key,currentGate,historicalRevision===undefined?'atual':historicalRevision].join('/');
    if(v==='gate')return [v,key,currentGate].join('/');
    if(v==='edit')return [v,key,currentCode,editOrigin].join('/');
    return v;
  }
  function go(v){
    routeTicket++;msg('');view=v;
    var dest='#'+address(v);
    push(dest);display();remember();
  }
  function restoreAddress(){
    var url=location.hash.slice(1)||'painel', parts=url.split('/'), destination=parts[0];
    var ticket=++routeTicket;
    function invalid(){
      view='missing';msg('');nav();main.innerHTML='<h1>Registro indisponível</h1><p>Confira o projeto, o gate ou a revisão no histórico.</p>';remember();
    }
    if(url===address(view)){remember();return;}
    if(parts.length===1){
      if(pages[url]||['new','projects','drawing'].indexOf(url)>=0){view=url;msg('');display();remember();}else invalid();
      return;
    }
    if(['dossier','edit','gate'].indexOf(destination)<0 || !/^(demo|[a-f0-9]{32})$/.test(parts[1])){invalid();return;}
    var key=parts[1],loadProject=key==='demo'?Promise.resolve(exemploAPQP()):db.load(key);
    loadProject.then(function(project){
      if(ticket!==routeTicket)return;
      if(destination==='edit'){
        if(parts.length!==4||!Object.prototype.hasOwnProperty.call(D.tasks,parts[2])||
          !(/^(cronograma|atividades)$/.test(parts[3]) || parts[3]==='dossie-'+parts[2].split('.')[0])){invalid();return;}
        currentCode=parts[2];editOrigin=parts[3];if(backFromEdit()==='dossier'){currentGate=Number(parts[2].split('.')[0]);historicalRevision=undefined;}
      }else{
        if(!/^[0-5]$/.test(parts[2])||parts.length!==(destination==='gate'?3:4)){invalid();return;}
        var g=Number(parts[2]),rev;
        if(destination==='dossier'&&parts[3]!=='atual'){
          if(!/^[1-9][0-9]*$/.test(parts[3])){invalid();return;}
          rev=Number(parts[3]);var e=project.events[rev-1];
          if(!e||e.kind!=='gate'||e.gate!==g){invalid();return;}
        }
        currentGate=g;historicalRevision=rev;
      }
      p=project;demo=key==='demo';view=destination;
      try{if(demo)sessionStorage.removeItem('apqp-current');else sessionStorage.setItem('apqp-current',key);}catch(ignore){}
      msg('');display();remember();
    }).catch(function(){if(ticket===routeTicket)invalid();});
  }
  function use(pr){sched.term='';sched.phase='';sched.status='';editOrigin='atividades';p=pr;demo=false;try{sessionStorage.setItem('apqp-current',p.id);}catch(ignore){}go('painel');}
  var copying=false;
  function reopen(next){if(demo){go(next);return;}var ticket=++routeTicket;db.load(p.id).then(function(fresh){if(ticket===routeTicket){p=fresh;go(next);}}).catch(error);}
  function copy(){if(copying)return;copying=true;var ex=exemploAPQP();var bytes=new Uint8Array(16);crypto.getRandomValues(bytes);ex.id=Array.prototype.map.call(bytes,function(n){return ('0'+n.toString(16)).slice(-2);}).join('');var target=view,origin=editOrigin;db.restore(ex).then(function(pr){if(['edit','plan','traces'].includes(target)||cyclePages[target]){p=pr;demo=false;editOrigin=origin;try{sessionStorage.setItem('apqp-current',p.id);}catch(ignore){}go(target);}else use(pr);}).catch(error).then(function(){copying=false;});}
  function syncForm(){var f=main.querySelector('form'),na=f.elements.status.value==='não aplicável',complete=f.elements.status.value==='concluída';document.getElementById('technical').disabled=na;
    f.elements.ref.required=complete;f.elements.note.required=na;f.elements.due.required=!f.elements.objective&&(complete||na);
    if(f.elements.objective){f.elements.objective.required=complete;f.elements.criterion.required=complete;return;}
    D.tasks[currentCode].fields.forEach(function(x,i){f.elements['v'+i].required=complete;});
    var vals=D.tasks[currentCode].fields.map(function(x,i){return f.elements['v'+i].value;});var el=document.getElementById('calc');el.textContent='';
    if(na||!vals.every(function(x){return x.trim();}))return;
    try{var tmp=D.project(p.id,p.meta,p.created);var e=D.append(tmp,{kind:'activity',code:currentCode,status:'em andamento',owner:'Prévia',due:'2000-01-01',ref:'',note:'',values:vals},'Prévia',new Date().toISOString());el.textContent=e.result||'';}catch(err){el.textContent=err.message;}
  }
  function syncElement(f){var applicable=f.elements.applicable.value!=='não';
    ['doc','code'].forEach(function(n){f.elements[n].disabled=!applicable;});f.elements.note.required=!applicable;}
  function syncRetention(){var el=main.querySelector('#retention');el.hidden=el.disabled=main.querySelector('[name=decision]').value!=='retido';}
  function readFile(f){return new Promise(function(ok,no){var r=new FileReader();r.onerror=function(){no(Error('Falha na leitura do arquivo.'));};r.onload=function(){try{ok(JSON.parse(r.result));}catch(e){no(Error('Arquivo JSON inválido.'));}};r.readAsText(f);});}
  document.addEventListener('click',function(e){
    var link=e.target.closest('a[href^="#"]');
    if(link && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){
      var dest=link.hash.slice(1);
      if(dest==='conteudo'){e.preventDefault();main.focus();return;}
      if(db&&p&&pages[dest]){e.preventDefault();if(leave())go(dest);return;}
    }
    var b=e.target;while(b&&b!==document&&!b.getAttribute('data-act'))b=b.parentNode;if(!b||b===document||!db)return;var k=b.getAttribute('data-act'),v=b.getAttribute('data-value');
    if(!leave())return;
    if(k==='schedule'){go('cronograma');}
    else if(k==='plan')go('plan');
    else if(k==='return-dossier')reopen('dossier');
    else if(k==='dossier-edit'){editOrigin='dossie-'+currentGate;currentCode=v;reopen('edit');}
    else if(k==='schedule-mode'){sched.mode=v;display();var selected=main.querySelector('.sc-switch [aria-pressed="true"]');if(selected)selected.focus();}
    else if(k==='schedule-edit'){editOrigin='cronograma';currentCode=v;reopen('edit');}
    else if(k==='print')window.print();else if(k==='dossier'){currentGate=Number(v);historicalRevision=undefined;reopen('dossier');}else if(k==='pastgate'){historicalRevision=Number(v);currentGate=p.events[historicalRevision-1].gate;go('dossier');}else if(k==='drawing')reopen('drawing');else if(k==='new'||k==='projects'){offset=0;go(k);}else if(k==='copy')copy();else if(k==='history')go('historico');else if(k==='export'){
      var url=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:'application/json'}));var a=document.createElement('a');a.href=url;a.download='APQP-'+p.id+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},2000);
    }else if(k==='phase'||k==='activities'){filterPhase=k==='phase'?v:'';filterStatus='';search='';go('atividades');}else if(k==='edit'){editOrigin='atividades';currentCode=v;reopen('edit');}else if(k==='gate'){currentGate=Number(v);reopen('gate');}else if(k==='open')db.load(v).then(use).catch(error);else if(k==='next'||k==='prev'){offset+=k==='next'?40:-40;display();}
  });
  main.addEventListener('input',function(e){if(e.target.id==='sched-search'){sched.term=e.target.value;document.getElementById('sched-body').innerHTML=scheduleBody();}else if(e.target.id==='search'){search=e.target.value;document.getElementById('tasklist').innerHTML=tasklist();}else if(view==='edit')syncForm();});
  main.addEventListener('change',function(e){if(e.target.name==='applicable')syncElement(e.target.form);else if(view==='gate'&&e.target.name==='decision')syncRetention();else if(e.target.id==='sched-phase'||e.target.id==='sched-status'){sched.phase=document.getElementById('sched-phase').value;sched.status=document.getElementById('sched-status').value;document.getElementById('sched-body').innerHTML=scheduleBody();}else if(e.target.id==='phasefilter'||e.target.id==='statusfilter'){filterPhase=document.getElementById('phasefilter').value;filterStatus=document.getElementById('statusfilter').value;document.getElementById('tasklist').innerHTML=tasklist();}else if(view==='edit')syncForm();});
  main.addEventListener('submit',function(ev){ev.preventDefault();var f=ev.target,k=f.getAttribute('data-kind'),btn=f.querySelector('button[type=submit]');if(!btn||btn.disabled)return;
    var idle=btn.textContent;BotaoAPQP.lock(btn,true,idle);msg('');function v(n){return f.elements[n]?f.elements[n].value:'';}
    Promise.resolve().then(function(){
      if(k==='new')return db.create({name:v('name'),customer:v('customer'),part:v('part'),drawing:v('drawing'),lead:v('lead')}).then(use);
      if(k==='import'){var file=f.elements.file.files[0];if(file.size>8*1024*1024)throw Error('Limite de importação: 8 MiB.');return readFile(file).then(db.restore).then(use);}
      if(demo)throw Error('Crie uma cópia editável para registrar alterações.');
      var event=D.cycle.has(k)?Object.assign(Object.fromEntries(new FormData(f)),{kind:k}):k==='dependency'?{kind:k,before:v('before'),after:v('after'),enabled:v('change')==='add'}:
        k==='baseline'?{kind:k,ref:v('ref')}:
        k==='trace'?{kind:k,operation:Number(v('operation')),characteristic:Number(v('characteristic')),failure:Number(v('failure')),
          control:Number(v('control')),failureLine:v('failureLine'),controlLine:v('controlLine')}:
        k==='drawing'?{kind:'drawing',drawing:v('drawing'),ref:v('ref'),note:v('note')}:k==='gate'?{kind:'gate',workflow:3,gate:currentGate,decision:v('decision'),ref:v('ref'),note:v('note'),doc:v('doc'),owner:v('owner'),due:v('due'),criterion:v('criterion'),efficacy:v('efficacy')}:{kind:'activity',code:currentCode,label:v('label'),start:v('start'),status:v('status'),owner:v('owner'),due:v('due'),ref:v('ref'),note:v('note'),values:D.tasks[currentCode].fields.map(function(x,i){return v('v'+i);})};
      if(k==='activity'&&f.elements.objective){event.track='projeto';event.objective=v('objective');event.criterion=v('criterion');}
      return db.append(p,event,v('actor')||db.user.name).then(function(saved){p=saved;go(D.cycle.has(k)?view:k==='drawing'?'painel':k==='gate'?'gates':k==='trace'?'traces':k==='baseline'||k==='dependency'?'plan':backFromEdit());msg('Revisão registrada.','success');});
    }).catch(error).then(function(){BotaoAPQP.lock(btn,false,idle);});
  });
  window.addEventListener('popstate',function(ev){
    if(!db||!p)return;
    var next=ev.state && ev.state.apqpPosition;
    if(location.hash===activeAddress && next===position)return;
    if(!leave()){
      if(typeof next==='number' && next!==position)window.history.go(position-next);
      else window.history.replaceState({apqpPosition:position},'',activeAddress||'#painel');
      return;
    }
    position=typeof next==='number'?next:position+1;
    window.history.replaceState({apqpPosition:position},'',location.href);
    restoreAddress();
  });
  APQPStorage.connect().then(function(s){db=s;document.getElementById('mode').textContent=db.mode;return db.list(0);}).then(function(rows){
    var last;try{last=sessionStorage.getItem('apqp-current');}catch(ignore){}
    if(last||rows.length)return db.load(last||rows[0].id).then(function(pr){p=pr;demo=false;},function(){if(rows.length)return db.load(rows[0].id).then(function(pr){p=pr;demo=false;});});
  }).then(function(){if(!p)p=exemploAPQP();display();remember();restoreAddress();}).catch(error);
}());
