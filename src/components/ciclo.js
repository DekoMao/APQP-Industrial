/* O mesmo relatório atende à consulta atual e à fotografia histórica do gate. */
function telasCiclo(D,p,ui,limit){
  const s=D.cycle.projection(p,limit),h=ui.h;
  const entry=n=>p.events[n-1];
  const options=list=>list.map(value=>[value,value]);
  const records=(list,fn)=>list.map(x=>[x.n,fn(x)]);
  const docs=[...s.docs].map(([n,d])=>[n,d.key+' · '+d.revision+' · '+d.title]);
  const impacts=records(s.impacts.filter(i=>!i.review),i=>i.key+' · '+i.old+' → '+i.value);
  const page=name=>ui.title(p.meta.customer+' · '+p.meta.part+' · Rev. '+s.drawing,name);
  const panel=(title,body)=>'<section class="panel workpanel"><h2>'+h(title)+'</h2>'+body+'</section>';
  const note=t=>'<p>'+h(t)+'</p>';
  function table(headers,rows,empty){
    if(!rows.length)return note(empty);
    return '<div class="tablewrap"><table class="gateitems"><thead><tr>'+headers.map(k=>'<th>'+h(k)+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  const ref=n=>{const d=s.docs.get(n);return d?'<a href="'+h(d.url)+'" target="_blank" rel="noopener noreferrer">'+h(d.key+' · '+d.revision)+'</a>':'—';};
  const row=(key,label,type='text')=>({key,label,type});
  function fields(kind,items){
    return items.map(({key,label,type})=>{
      const ident='c-'+kind+'-'+key;
      if(Array.isArray(type))return '<label for="'+ident+'">'+h(label)+'<select id="'+ident+'" name="'+key+'" required><option value="">Selecione</option>'+
        type.map(([value,name])=>'<option value="'+h(value)+'">'+h(name)+'</option>').join('')+'</select></label>';
      return ui.field(key,label,'',{id:ident,req:type!=='optional',type:type==='optional'||type==='area'?'text':type,area:type==='area'||key==='documents',max:1200});
    }).join('');
  }
  function form(kind,items,button){
    if(ui.demo||ui.role==='leitura'||(D.cycle.privileged.includes(kind)&&ui.role!=='aprovação'))return '';
    return '<details><summary>'+h(button)+'</summary><form data-kind="'+kind+'"><div class="fields">'+fields(kind,items)+ui.actor(kind)+'</div><button type="submit" class="solid">'+h(button)+'</button></form></details>';
  }
  function copy(){return ui.demo?ui.action('copy','Criar cópia editável','solid'):'';}
  function matrix(){
    const rows=[...s.chars.values()].map(c=>{
      const links=[...s.links.values()].filter(l=>l.char===c.key);
      return [h(c.key),h(c.operation),h(c.tolerance),h(links.map(l=>l.pf+' / '+l.pc).join(', ')||'Sem vínculo'),
        h(D.cycle.covered(s,c.key)?'Controle vigente':links.length?'Revisão necessária':'Sem controle'),h(c.owner)];
    });
    return note(D.cycle.gapCount(s)+' de '+s.chars.size+' características cadastradas sem controle vigente.')+
      table(['Característica','Operação','Tolerância','PFMEA / Plano','Cobertura','Responsável'],rows,'Nenhuma característica cadastrada.');
  }
  function impactList(){
    return table(['Alteração','Documentos afetados','Responsável','Análise','Tempo de identificação'],s.impacts.map(i=>[
      h(i.key+' · '+i.oldOp+' / '+i.old+' → '+i.operation+' / '+i.value),
      i.affected.map(l=>h(l.pf+' · '+entry(l.failure).ref+' / '+l.pc+' · '+entry(l.control).ref)).join('<br>')||'Sem vínculo',
      h(i.owner),i.review?h(i.review.note)+' · '+ref(i.review.doc):'Aberta',
      i.pilotEnd?h(Math.round((Date.parse(i.pilotEnd.at)-Date.parse(i.pilotStart.at))/1000)+' s'):i.pilotStart?'Em medição':'Sem medição'
    ]),'Nenhuma alteração técnica nesta revisão.');
  }
  const docField=row('doc','Documento e revisão',docs);
  function characteristics(){
    return page('Matriz e impacto')+panel('Cobertura por característica',matrix()+form('character',[
      row('key','Identificador da característica'),row('operation','Operação',options([...s.ops.keys()])),row('tolerance','Tolerância ou especificação'),row('owner','Responsável pelo impacto')],'Registrar característica ou alterar tolerância'))+
      panel('Impacto técnico',impactList()+form('pilotStart',[row('target','Impacto',impacts)],'Iniciar medição da identificação')+
      form('pilotEnd',[row('target','Impacto',impacts),row('documents','Referências identificadas, uma por linha (vazio se sem vínculo)','optional')],'Confirmar documentos identificados')+
      form('impact',[row('target','Impacto',impacts),docField,row('note','Parecer da análise')],'Registrar análise'))+copy();
  }
  function actionTable(gate){
    return table(['Gate / ação','Responsável e prazo','Critério e evidência','Execução','Eficácia','Estado'],
      [...s.actions.values()].filter(a=>gate===undefined||a.gate===gate).map(a=>[
      'B-'+a.gate+' / #'+a.n,h(a.owner)+'<br>'+h(a.due||'Prazo não informado'),h(a.criterion)+'<br>'+(a.doc?ref(a.doc):h(a.ref)),
      a.execution?h(a.execution.note)+' · '+ref(a.execution.doc):'—',a.review?h(a.review.result+' · '+a.review.note)+' · '+ref(a.review.doc):h(a.efficacy==='sim'?'Requer verificação':'Dispensada'),h(a.stage)]),'Nenhuma ação de retenção.');
  }
  function evidence(){
    const actions=[...s.actions.values()];
    return page('Evidências e ações')+panel('Documentos controlados',table(['Documento','Título'],[...s.docs].map(([n,d])=>[ref(n),h(d.title)]),'Nenhum documento registrado.')+
      form('evidence',[row('key','Código do documento'),row('revision','Revisão'),row('title','Título'),row('url','Endereço HTTPS da revisão','url')],'Cadastrar evidência'))+
      panel('Ações de gate',actionTable()+form('action',[row('target','Parecer de retenção',records(actions.filter(a=>entry(a.n).kind==='gate'),a=>'B-'+a.gate+' · #'+a.n)),docField,
        row('owner','Responsável'),row('due','Prazo','date'),row('criterion','Critério de encerramento'),row('efficacy','Exige eficácia?',options(['sim','não']))],'Adicionar pendência ao gate')+form('execute',[row('target','Ação aberta',records(actions.filter(a=>a.stage==='Aberta'),a=>'B-'+a.gate+' · '+a.criterion)),docField,row('note','Resultado da execução')],'Registrar execução')+
      form('verify',[row('target','Ação executada',records(actions.filter(a=>a.stage==='Verificar eficácia'),a=>'B-'+a.gate+' · '+a.criterion)),row('result','Eficácia',options(['eficaz','ineficaz'])),docField,row('note','Justificativa e resultado')],'Verificar eficácia'))+copy();
  }
  function gateFields(){return fields('retention',[docField,row('owner','Responsável pela ação'),row('due','Prazo da ação','date'),
    row('criterion','Critério de encerramento'),row('efficacy','Exige verificação de eficácia?',options(['sim','não']))]);}
  function itemText(i){return i.applicable==='sim'?h(i.code+' · registro #'+i.row+' · '+entry(i.row).ref)+' · '+ref(i.doc):h('Não aplicável · '+i.note);}
  function ppap(){
    const history=s.packages.map((b,idx)=>{
      const old=new Map((s.packages[idx-1]?.items||[]).map(x=>[x.key,x]));
      const rows=b.items.map(i=>{const before=old.get(i.key);return [h(i.key+' · '+i.title),before?itemText(before):'—',itemText(i),
        h(!before?'Incluído':JSON.stringify(before)===JSON.stringify(i)?'Mantido':'Alterado')];});
      return panel('Submissão '+(idx+1)+' · '+b.customer+' · '+b.drawing,note(b.note)+table(['Elemento','Submissão anterior','Nesta submissão','Comparação'],rows,'')+
        (b.verdict?note(b.verdict.result+' · '+b.verdict.note)+ref(b.verdict.doc):note('Aguardando parecer do cliente.')));
    }).reverse().join('');
    return page('PPAP por cliente')+panel('Elementos aplicáveis a esta peça',table(['Elemento','Aplicabilidade','Origem'],[...s.elements.values()].map(e=>[h(e.key+' · '+e.title),h(e.applicable),e.applicable==='sim'?h(e.code)+' · '+ref(e.doc):h(e.note)]),'Configure os elementos exigidos pelo cliente.')+
      form('element',[row('key','ID do elemento'),row('title','Nome do elemento'),row('applicable','Aplicável?',options(['sim','não'])),
        row('code','Atividade de origem',D.catalog.tasks.map(t=>[t.code,t.code+' · '+t.title])),docField,row('note','Justificativa se não aplicável','optional')],'Configurar elemento')+
      form('submit',[row('note','Identificação ou motivo da submissão')],'Congelar submissão')+
      form('verdict',[row('target','Pacote',records(s.packages.filter(b=>!b.verdict),b=>'Registro #'+b.n)),row('result','Parecer',options(['aprovado','devolvido'])),row('note','Decisão e pendências do cliente'),docField],'Registrar parecer do cliente'))+history+copy();
  }
  function safe(){
    const open=[...s.launches.values()].filter(l=>!l.exit);
    return page('Safe Launch')+panel('Controles reforçados',[...s.launches.values()].map(l=>{
      const t=entry(l.plan.trace),c=entry(t.characteristic);
      return '<h3>'+h(c.values[0]+' · '+t.failureLine+' / '+t.controlLine)+'</h3>'+note(entry(t.failure).values[1]+' · '+entry(t.control).ref)+
        note(l.plan.method+' · '+l.plan.owner+' · Saída: '+l.plan.criterion+' · '+l.plan.minimum+' lotes conformes consecutivos')+
        table(['Lote','Resultado','Contenção / decisão PFMEA e plano','Evidência'],l.lots.map(b=>[h(b.batch),h(b.result+' · '+b.note),h([b.containment,b.disposition].filter(Boolean).join(' / ')||'—'),ref(b.doc)]),'Aguardando primeiro lote.')+
        (l.exit?note('Encerrado · '+l.exit.note+' · Lição: '+l.exit.lesson)+ref(l.exit.doc):'');
    }).join('')+form('launch',[row('trace','Característica e risco',records([...s.links.values()].filter(l=>l.current&&D.cycle.covered(s,l.char)),l=>l.char+' · '+l.pf+' / '+l.pc)),
      row('method','Controle reforçado'),row('owner','Responsável'),row('criterion','Critério de saída'),row('minimum','Lotes conformes consecutivos','number')],'Abrir Safe Launch')+
      form('lot',[row('target','Plano aberto',records(open,l=>l.plan.method)),row('batch','Identificação do lote'),row('result','Resultado',options(['conforme','desvio'])),
        row('note','Resultado observado'),docField,row('containment','Contenção para desvio','optional'),row('disposition','Decisão sobre revisão da PFMEA e do plano','optional')],'Registrar lote')+
      form('exitLaunch',[row('target','Plano aberto',records(open,l=>l.plan.method)),row('note','Verificação do critério de saída'),row('lesson','Lição aprendida'),docField],'Aprovar saída'))+copy();
  }
  return {characteristics,evidence,ppap,safe,gateFields,actionTable,matrix,impactList};
}
