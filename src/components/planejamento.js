/* Telas de rastreabilidade e comparação de datas, alimentadas pelo histórico da peça. */
(function(root){
  'use strict';
  function panels(D,p,ui) {
    var s=D.planning.project(p.events), esc=ui.esc, task=D.tasks;
    function event(rev){return p.events[rev-1];}
    function record(code){return event(s.latest[code])||{};}
    function name(code){return record(code).label||task[code].title;}
    function heading(name){return ui.title(p.meta.part+' · Desenho '+D.state(p).drawing,name);}
    function pad(content){return '<section class="panel workpanel">'+content+'</section>';}
    function form(kind,body,label,approve){
      if(ui.demo) return '<div class="actions">'+ui.action('copy','Criar cópia editável','solid')+'</div>';
      if(ui.role==='leitura'||(approve&&ui.role!=='aprovação'))return '<p class="footnote">Consulta disponível para este perfil.</p>';
      return '<form class="planning-form" data-kind="'+kind+'"><div class="fields">'+body+ui.actor(kind)+'</div><button type="submit" class="solid">'+esc(label)+'</button></form>';
    }
    function tracePicker(field,label){
      var opts=[['','Selecione a revisão']];
      D.planning.traceFields[field].forEach(function(code){
        var r=record(code);
        if(r.ref && r.status!=='não aplicável')opts.push([String(s.latest[code]),code+' · '+r.ref+' · #'+s.latest[code]]);
      });
      return ui.select(field,label,opts,'');
    }
    function traceCard(t){
      var f=event(t.failure),c=event(t.control), op=event(t.operation),ch=event(t.characteristic);
      var current=Object.keys(D.planning.traceFields).every(function(k){return s.latest[event(t[k]).code]===t[k];});
      function item(label,revision,line,detail){
        var e=event(revision);
        return '<div><dt>'+label+'</dt><dd><strong>'+esc(detail)+'</strong><small>'+esc(e.ref)+' · registro #'+revision+(line?' · linha '+esc(line):'')+'</small></dd></div>';
      }
      return '<article class="trace-card"><div class="panelhead"><h3>'+esc(op.values[0])+' · '+esc(ch.values[0])+'</h3>'+ui.badge(current?'vigente':'revisar vínculo')+'</div><dl>'+
        item('Operação',t.operation,'',op.values.slice(0,2).join(' · '))+item('Característica',t.characteristic,'',ch.values[0]+' · '+ch.values[2])+
        item('Modo de falha · PFMEA',t.failure,t.failureLine,f.values[1])+item('Plano de Controle',t.control,t.controlLine,c.values[1]+' · '+c.values[2])+
        '</dl><small>Registrado por '+esc(t.actor)+' · '+esc(t.at.slice(0,10))+'</small></article>';
    }
    function traces(){
      var fields=tracePicker('operation','Fluxo de processo · 3.3')+tracePicker('characteristic','Característica · 2.11')+
        tracePicker('failure','PFMEA · 3.5')+ui.field('failureLine','Identificador da linha da PFMEA','',{req:true,max:400})+
        tracePicker('control','Plano de Controle · 3.6 ou 4.7')+ui.field('controlLine','Identificador da linha do plano','',{req:true,max:400});
      return heading('Risco e controle')+pad('<h2>Vínculos da revisão</h2>'+
        (s.traces.length?s.traces.slice().reverse().map(traceCard).join(''):'<p>Nenhum vínculo registrado para este desenho.</p>'))+
        pad('<h2>Vincular risco ao controle</h2><p>Selecione fichas da mesma operação. Informe os identificadores das linhas nos documentos de origem.</p>'+form('trace',fields,'Registrar vínculo'));
    }
    function dates(original,current){
      var days=D.planning.delta(original,current);
      if(days===null)return original?'Data retirada':current?'Data acrescentada':'Sem data';
      return days===0?'Mantida':Math.abs(days)+' d '+(days>0?'depois':'antes');
    }
    function baseline(){
      if(!s.baseline)return '<p>Registre a aprovação para fixar as datas planejadas desta revisão de desenho.</p>'+
        form('baseline',ui.field('ref','Documento de aprovação e revisão','',{req:true,max:400}),'Aprovar linha de base',true);
      var base=s.baseline,rows=Object.keys(task).filter(function(code){return base.revisions[code]||s.latest[code];}).map(function(code){
        var old=event(base.revisions[code])||{},now=record(code);
        function compare(label,a,b){return '<td data-label="'+label+'">'+esc(a||'—')+' / '+esc(b||'—')+'<small>'+dates(a,b)+'</small></td>';}
        return '<tr><th scope="row">'+esc(code+' · '+name(code))+'</th>'+compare('Início',old.start,now.start)+compare('Prazo',old.due,now.due)+'</tr>';
      }).join('');
      return '<p>Aprovada por <strong>'+esc(base.event.actor)+'</strong> · '+esc(base.event.at.slice(0,10))+' · '+esc(base.event.ref)+'</p>'+
        '<div class="tablewrap"><table class="gateitems comparison"><caption>Datas originais / atuais · desvio em dias corridos</caption><thead><tr><th>Atividade</th><th>Início</th><th>Prazo</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
    }
    function dependencies(){
      var opts=[['','Selecione a atividade']].concat(Object.keys(task).map(function(code){return [code,code+' · '+name(code)];}));
      var list=Object.keys(s.edges).map(function(k){
        var l=s.edges[k], a=record(l.before),b=record(l.after);
        var status=['concluída','não aplicável'].indexOf(a.status)>=0?'Predecessora encerrada':'Aguardando predecessora';
        var timing=a.due&&b.start&&a.due>b.start?' · Sobreposição de datas':'';
        return '<li><strong>'+esc(l.before+' · '+name(l.before))+'</strong> precede <strong>'+esc(l.after+' · '+name(l.after))+'</strong><small>'+status+timing+'</small></li>';
      }).join('');
      return (list?'<ul class="dependencies">'+list+'</ul>':'<p>Nenhuma dependência registrada para esta revisão.</p>')+
        form('dependency',ui.select('before','Predecessora',opts,'')+ui.select('after','Sucessora',opts,'')+
        ui.select('change','Alteração',[['add','Adicionar dependência'],['remove','Remover dependência']],'add'),'Registrar dependência');
    }
    return {traces:traces,plan:function(){return heading('Controle do cronograma')+pad('<h2>Linha de base original</h2>'+baseline())+
      pad('<h2>Dependências entre entregas</h2><p>A predecessora deve terminar antes do início da sucessora. A equipe decide como tratar as sobreposições.</p>'+dependencies());}};
  }
  root.TelasPlanejamento={panels:panels};
}(this));
