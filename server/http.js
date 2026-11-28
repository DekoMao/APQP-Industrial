'use strict';
const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const D=require('../src/domain/programa'), {openStore}=require('./store');
const root=path.resolve(__dirname,'../src');
function problem(status,message){return Object.assign(new Error(message),{status});}
async function body(req) {
  if((req.headers['content-type']||'').split(';')[0]!=='application/json') throw problem(415,'Envie JSON.');
  const parts=[];let bytes=0;
  for await (const p of req){bytes+=p.length;if(bytes>8*1024*1024)throw problem(413,'Limite de 8 MiB por requisição.');parts.push(p);}
  try{return JSON.parse(Buffer.concat(parts).toString());}catch{throw problem(400,'JSON inválido.');}
}
function startApp(store,config) {
  const {users,origin}=config;
  const auth=Object.entries(users||{}).map(([name,u])=>{
    if(!name||name.includes(':')||!u||!['leitura','engenharia','aprovação'].includes(u.role)||typeof u.password!=='string'||u.password.length<12) throw Error('Confira APQP_USERS.');
    return {name,role:u.role,digest:crypto.createHash('sha256').update(name+':'+u.password).digest()};
  });
  if(origin && !auth.length)throw Error('Modo web requer usuários.');
  return http.createServer(async(req,res)=>{
    const json=(code,value)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
    try{
      res.setHeader('X-Content-Type-Options','nosniff');
      res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'");
      const base=origin||('http://'+req.headers.host);
      if(origin ? req.headers.host!==new URL(origin).host : !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host||''))throw problem(403,'Host inesperado.');
      let user={name:'Local',role:'aprovação'};
      if(auth.length){
        const header=req.headers.authorization||'';
        const digest=crypto.createHash('sha256').update(Buffer.from(header.slice(6),'base64')).digest();
        user=header.startsWith('Basic ')&&auth.find(u=>crypto.timingSafeEqual(digest,u.digest));
        if(!user){res.setHeader('WWW-Authenticate','Basic realm="APQP Industrial", charset="UTF-8"');throw problem(401,'Identificação necessária.');}
      }
      const u=new URL(req.url,base),route=u.pathname;
      if(req.method==='GET'&&route==='/lite'){
        const html=await require('./lite')(store,u);res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(html);return;
      }
      if(req.method==='POST' && req.headers.origin && req.headers.origin!==base)throw problem(403,'Origem inválida.');
      if(req.method==='GET' && route==='/config.js'){
        res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'});res.end('window.APQP_MODE="server";');return;
      }
      if(route.startsWith('/api/v1/')) {
        if(req.method==='GET'&&route==='/api/v1/session')return json(200,{name:user.name,role:user.role});
        if(req.method==='GET'&&route==='/api/v1/projects'){
          const n=Number(u.searchParams.get('offset')||0);if(!Number.isSafeInteger(n)||n<0)throw problem(400,'Página inválida.');
          return json(200,await store.list(n));
        }
        if(req.method==='POST'&&user.role==='leitura')throw problem(403,'Perfil somente leitura.');
        if(req.method==='POST'&&route==='/api/v1/projects'){
          const v=await body(req);if(!v||!v.meta)throw problem(400,'Projeto inválido.');
          return json(201,await store.create(D.project(crypto.randomBytes(16).toString('hex'),v.meta,new Date().toISOString())));
        }
        if(req.method==='POST'&&route==='/api/v1/import'){
          if(user.role!=='aprovação')throw problem(403,'Restauração requer perfil de aprovação.');
          return json(201,await store.create(D.restore(await body(req))));
        }
        const match=/^\/api\/v1\/projects\/([a-f0-9]{32})(\/events)?$/.exec(route);
        if(match&&req.method==='GET'&&!match[2])return json(200,await store.load(match[1]));
        if(match&&req.method==='POST'&&match[2]) {
          const v=await body(req);if(!v||!v.event||!Number.isSafeInteger(v.revision))throw problem(400,'Informe evento e revisão.');
          if(['gate','baseline',...D.cycle.privileged].includes(v.event.kind)&&user.role!=='aprovação') throw problem(403,'Decisão requer perfil de aprovação.');
          return json(200,await store.append(match[1],v.revision,v.event,auth.length?user.name:v.actor||'Local'));
        }
        throw problem(404,'Rota não encontrada.');
      }
      if(req.method!=='GET'||!/^\/(?:index\.html|index\.js|config\.js|storage\.js|demo\.js|styles\/estilo\.css|domain\/(catalogo|programa|planejamento|ciclo)\.js|components\/(botao|cronograma|planejamento|ciclo)\.js)?$/.test(route))throw problem(404,'Página não encontrada.');
      const f=path.join(root,route==='/'?'index.html':route.slice(1));
      const type={'.js':'text/javascript','.css':'text/css','.html':'text/html'}[path.extname(f)];
      res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-cache'});res.end(fs.readFileSync(f));
    }catch(e){
      const internal=/SQLITE|^23|^08|ECONN/.test(e.code||'')||e instanceof TypeError;
      json(e.status||(internal?500:400),{error:internal?'Falha ao processar a operação.':e.message});
    }
  });
}
module.exports={startApp};
if(require.main===module)(async()=>{
  const host=process.env.HOST||'127.0.0.1',origin=process.env.APQP_ORIGIN||'';
  if(!['127.0.0.1','localhost','::1'].includes(host)&&!origin)throw Error('Para escutar na rede configure APQP_ORIGIN e APQP_USERS.');
  if(origin&&(!origin.startsWith('https://')||new URL(origin).origin!==origin))throw Error('APQP_ORIGIN deve ser uma origem HTTPS sem barra final.');
  const store=await openStore({file:process.env.APQP_DB||'data/apqp.sqlite',url:process.env.DATABASE_URL});
  const app=startApp(store,{users:JSON.parse(process.env.APQP_USERS||'{}'),origin});
  app.listen(Number(process.env.PORT||8080),host,()=>console.log('APQP Industrial · '+(origin||('http://'+host+':'+app.address().port))));
  function close(){app.close(async()=>{await store.close();});}process.once('SIGTERM',close);process.once('SIGINT',close);
})().catch(e=>{console.error(e.message);process.exit(1);});
