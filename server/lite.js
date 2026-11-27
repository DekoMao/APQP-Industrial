'use strict';
const D=require('../src/domain/programa');
function h(v){return String(v==null?'':v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
async function lite(store,url) {
  let body='';
  const id=url.searchParams.get('id');
  if(id){
    const p=await store.load(id),s=D.state(p);
    body='<h1>'+h(p.meta.name)+'</h1><p>Peça '+h(p.meta.part)+' · Rev. '+h(s.drawing)+'</p><table><tr><th>Atividade</th><th>Situação</th><th>Responsável</th><th>Evidência</th></tr>'+D.catalog.tasks.map(t=>{
      const e=s.rows[t.code]||{};return '<tr><td>'+h(t.code+' '+t.title)+'</td><td>'+h(e.status||'pendente')+'</td><td>'+h(e.owner)+'</td><td>'+h(e.ref)+'</td></tr>';
    }).join('')+'</table><h2>Gates</h2><ul>'+D.catalog.gates.map((g,i)=>'<li>B-'+i+' · '+h(g)+' · '+h(s.gates[i]?.entry.decision||'aguardando')+'</li>').join('')+'</ul>';
  }else{
    const offset=Number(url.searchParams.get('offset')||0);if(!Number.isSafeInteger(offset)||offset<0)throw Error('Página inválida.');
    const list=await store.list(offset);
    body='<h1>Projetos APQP</h1><ul>'+list.map(p=>'<li><a href="/lite?id='+h(p.id)+'">'+h(p.name)+'</a></li>').join('')+'</ul>'+(list.length===40?'<a href="/lite?offset='+(offset+40)+'">Próxima página</a>':'');
  }
  return '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>APQP · Consulta leve</title><body><nav><a href="/lite">Projetos</a> · <a href="/">Aplicação completa</a></nav>'+body+'</body></html>';
}
module.exports=lite;
