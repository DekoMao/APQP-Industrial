/* Cronograma por peça. Todas as visualizações usam a mesma projeção do domínio. */
(function (root) {
  'use strict';
  var day = 86400000;
  var formats = [['gantt','Gantt'],['tabela','Tabela'],['cards','Cartões']];
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function fold(value) {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  }
  function date(value) { return value ? value.split('-').reverse().join('/') : '—'; }
  function ordinal(value) { return Date.parse(value+'T00:00:00Z') / day; }
  function projectRows(model, project, today) {
    var snapshot=model.state(project);
    return model.catalog.tasks.map(function(t) {
      var r=snapshot.rows[t.code] || {};
      return {code:t.code, title:r.label||t.title, phase:Number(t.code.split('.')[0]), owner:r.owner||'',
        start:r.start||'', due:r.due||'', status:r.status||'pendente',
        late:!!r.due && r.status==='em andamento' && r.due<today};
    });
  }
  function scale(rows) {
    var ends=rows.filter(function(r){return r.due;});
    if (!ends.length) return null;
    var low=Math.min.apply(null,ends.map(function(r){return ordinal(r.start||r.due);}));
    var high=Math.max.apply(null,ends.map(function(r){return ordinal(r.due);}));
    // Pelo menos quatro dias de separação mantêm as cinco marcas distintas.
    var step=Math.max(1,Math.ceil((high-low)/4));
    return {low:low,span:4*step,ticks:[0,1,2,3,4].map(function(i){
      return date(new Date((low+i*step)*day).toISOString().slice(0,10));
    })};
  }
  function status(r) {
    var tone=r.late?'late':r.status==='concluída'?'done':r.status==='em andamento'?'active':'neutral';
    return '<span class="sc-status '+tone+'">'+esc(r.status)+(r.late?' · vencida':'')+'</span>';
  }
  function open(r) {
    return '<button type="button" class="sc-task" data-act="schedule-edit" data-value="'+esc(r.code)+'"><span>'+
      esc(r.code)+'</span> '+esc(r.title)+'</button>';
  }
  function interval(r) {
    if (!r.due) return 'Sem prazo';
    return r.start ? date(r.start)+' – '+date(r.due) : 'Prazo '+date(r.due);
  }
  function chart(r,axis) {
    if (!r.due) return '<span class="sc-missing">Sem prazo</span>';
    function pos(d) {return 2+96*(ordinal(d)-axis.low)/axis.span;}
    var x=pos(r.start||r.due),end=pos(r.due);
    var cls=r.late?'late':r.status==='concluída'?'done':'active';
    var shape=r.start && x<end ? '<rect x="'+x+'" y="7" width="'+(end-x)+'" height="10" rx="2"/>' :
      '<path d="M '+end+' 4 l .9 8 -.9 8 -.9 -8 Z"/>';
    return '<svg class="sc-bar '+cls+'" aria-hidden="true" viewBox="0 0 100 24" preserveAspectRatio="none">'+shape+'</svg>';
  }
  function row(r,type,axis) {
    var owner=esc(r.owner||'Sem atribuição');
    if (type==='cards') return '<article class="sc-card">'+open(r)+status(r)+'<p>'+owner+'</p><p>'+interval(r)+'</p></article>';
    if (type==='tabela') return '<tr><th scope="row">'+open(r)+'</th><td>'+owner+'</td><td>'+date(r.start)+'</td><td>'+date(r.due)+'</td><td>'+status(r)+'</td></tr>';
    return '<div class="sc-row"><div>'+open(r)+'<small>'+owner+' · '+interval(r)+'</small></div><div class="sc-track">'+chart(r,axis)+'</div><div>'+status(r)+'</div></div>';
  }
  function panel(model,p,options) {
    var rows=projectRows(model,p,options.today),axis=scale(rows);
    var term=fold(options.term.trim());
    var filtered=rows.filter(function(r){
      return (!options.phase || String(r.phase)===options.phase) &&
        (!options.status || r.status===options.status) &&
        (!term || fold(r.code+' '+r.title+' '+r.owner).indexOf(term)>=0);
    });
    var type=options.mode,groups=model.catalog.phases.map(function(title,i){
      var all=rows.filter(function(r){return r.phase===i+1;});
      var list=filtered.filter(function(r){return r.phase===i+1;});
      if (!list.length) return '';
      list.sort(function(a,b){return Number(!a.due)-Number(!b.due);});
      var closed=all.filter(function(r){return r.status==='concluída'||r.status==='não aplicável';}).length;
      var summary='<summary><span>Fase '+(i+1)+' · '+esc(title)+'</span><span>'+closed+'/'+all.length+' encerradas</span></summary>';
      var values=list.map(function(r){return row(r,type,axis);}).join('');
      if(type==='tabela')values='<div class="sc-scroll"><table><thead><tr><th>Atividade</th><th>Responsável</th><th>Início</th><th>Prazo</th><th>Situação</th></tr></thead><tbody>'+values+'</tbody></table></div>';
      if(type==='cards')values='<div class="sc-cards">'+values+'</div>';
      if(type==='gantt'){
        var dated=list.filter(function(r){return r.due;});
        var undated=list.filter(function(r){return !r.due;});
        var queue='';
        if(undated.length){
          var expand=(term||options.phase||options.status)?' open':'';
          queue='<details class="sc-queue"'+expand+'><summary>Atividades sem prazo ('+undated.length+')</summary>'+
            undated.map(function(r){return row(r,type,axis);}).join('')+'</details>';
        }
        values=dated.map(function(r){return row(r,type,axis);}).join('')+queue;
        var scaleText=axis ? axis.ticks.map(function(t){return '<span>'+t+'</span>';}).join('') : 'Aguardando datas';
        values='<div class="sc-scroll"><div class="sc-grid"><div class="sc-row sc-axis"><span>Atividade e responsável</span><div>'+scaleText+'</div><span>Situação</span></div>'+values+'</div></div>';
      }
      return '<details class="sc-phase" open>'+summary+values+'</details>';
    }).join('');
    return '<p class="sc-count" role="status">'+filtered.length+' de '+rows.length+' atividades</p>'+
      (groups||'<p class="empty">Nenhuma atividade corresponde aos filtros.</p>');
  }
  function switcher(mode) {
    return '<div class="sc-switch" role="group" aria-label="Visualização do cronograma">'+formats.map(function(f){
      return '<button type="button" data-act="schedule-mode" data-value="'+f[0]+'" aria-pressed="'+(mode===f[0])+'">'+f[1]+'</button>';
    }).join('')+'</div>';
  }
  root.CronogramaAPQP={panel:panel,switcher:switcher,projectRows:projectRows,scale:scale};
}(this));
