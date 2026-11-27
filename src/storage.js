(function(root){
  'use strict';
  var D=root.ProgramaAPQP;
  function id(){var bytes=new Uint8Array(16);crypto.getRandomValues(bytes);return Array.prototype.map.call(bytes,function(x){return ('0'+x.toString(16)).slice(-2);}).join('');}
  function remote(method,route,payload){
    return new Promise(function(resolve,reject){var x=new XMLHttpRequest();x.open(method,'/api/v1/'+route);
      x.onload=function(){try{var value=JSON.parse(x.responseText);if(x.status<200||x.status>=300)throw Error(value.error||'Falha HTTP');resolve(value);}catch(e){reject(e);}};
      x.onerror=function(){reject(Error('Servidor indisponível. As alterações ainda não foram salvas.'));};
      if(payload!==undefined)x.setRequestHeader('Content-Type','application/json');x.send(payload===undefined?null:JSON.stringify(payload));});
  }
  function connect(){
    if(root.APQP_MODE==='server')return remote('GET','session').then(function(user){return {
      user:user,mode:'Servidor SQL',list:function(n){return remote('GET','projects?offset='+n);},load:function(k){return remote('GET','projects/'+k);},
      create:function(m){return remote('POST','projects',{meta:m});},restore:function(p){return remote('POST','import',p);},
      append:function(p,e,actor){return remote('POST','projects/'+p.id+'/events',{event:e,actor:actor,revision:p.events.length});}};});
    return new Promise(function(resolve,reject){
      var open=indexedDB.open('apqp-industrial-v1',1);
      open.onupgradeneeded=function(){var db=open.result;db.createObjectStore('projects',{keyPath:'id'});db.createObjectStore('summaries',{keyPath:'id'}).createIndex('order',['created','id']);};
      open.onerror=function(){reject(Error('Armazenamento do navegador indisponível.'));};
      open.onsuccess=function(){
        var db=open.result;
        function run(names,mode,work){return new Promise(function(ok,no){
          var tr=db.transaction(names,mode),answer,reason;
          function fail(e){reason=e;tr.abort();}
          tr.oncomplete=function(){ok(answer);};tr.onabort=function(){no(reason||tr.error||Error('Gravação cancelada.'));};
          work(tr,function(v){answer=v;},fail);
        });}
        function save(tr,p,method){D.checkSize(p);tr.objectStore('projects')[method](p);tr.objectStore('summaries').put({id:p.id,name:p.meta.name,created:p.created,revision:p.events.length});}
        function insert(p){return run(['projects','summaries'],'readwrite',function(tr,done,fail){
          var q=tr.objectStore('projects').get(p.id);q.onsuccess=function(){if(q.result){fail(Error('Esse projeto já existe.'));return;}save(tr,p,'add');done(p);};
        });}
        resolve({mode:'Neste navegador',user:{name:'',role:'aprovação'},
          list:function(offset){return run(['summaries'],'readonly',function(tr,done){var items=[],first=true,q=tr.objectStore('summaries').index('order').openCursor(null,'prev');q.onsuccess=function(){var cursor=q.result;if(!cursor||items.length===40){done(items);return;}if(first&&offset){first=false;cursor.advance(offset);return;}items.push(cursor.value);cursor.continue();};});},
          load:function(k){return run(['projects'],'readonly',function(tr,done,fail){var q=tr.objectStore('projects').get(k);q.onsuccess=function(){if(!q.result)fail(Error('Projeto ausente.'));else done(q.result);};});},
          create:function(m){return insert(D.project(id(),m,new Date().toISOString()));},restore:function(p){return insert(D.restore(p));},
          append:function(old,e,actor){return run(['projects','summaries'],'readwrite',function(tr,done,fail){
            var q=tr.objectStore('projects').get(old.id);q.onsuccess=function(){try{var p=q.result;if(!p||old.events.length!==p.events.length)throw Error('Revisão desatualizada. Reabra a atividade.');
              D.append(p,e,actor,new Date().toISOString());save(tr,p,'put');done(p);}catch(err){fail(err);}};
          });}
        });
      };
    });
  }
  root.APQPStorage={connect:connect};
}(window));
