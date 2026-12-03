'use strict';
const {DatabaseSync} = require('node:sqlite');
const {mkdirSync} = require('node:fs');
const {dirname} = require('node:path');
const D = require('../src/domain/programa');
const schema = [
  'CREATE TABLE IF NOT EXISTS schema_version (version INTEGER PRIMARY KEY)',
  'CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, name TEXT NOT NULL, meta TEXT NOT NULL, created TEXT NOT NULL, revision INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS events (project TEXT NOT NULL REFERENCES projects(id), seq INTEGER NOT NULL, body TEXT NOT NULL, PRIMARY KEY(project,seq))',
  'CREATE INDEX IF NOT EXISTS project_list ON projects(created DESC,id)'
];
function conflict(message='Este projeto mudou. Reabra a atividade antes de salvar.') {return Object.assign(new Error(message),{status:409});}
function sqlite(file) {
  mkdirSync(dirname(file),{recursive:true});
  const db=new DatabaseSync(file);
  db.exec('PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL');
  const sql=(query,args=[])=>db.prepare(query).all(...args);
  // Cada transação é síncrona entre BEGIN e COMMIT. Nenhum await libera a conexão.
  function transaction(ops) {
    db.exec('BEGIN IMMEDIATE');
    try {const val=ops(sql);db.exec('COMMIT');return val;}
    catch(e){db.exec('ROLLBACK');throw e;}
  }
  return {sql,transaction,close:()=>db.close(),type:'sqlite'};
}
async function postgres(url) {
  const {Pool}=require('pg');
  const pool=new Pool({connectionString:url,max:Number(process.env.PG_POOL_SIZE||8)});
  function runner(client){return async (query,args=[])=>{
    let idx=0;return (await client.query(query.replace(/\?/g,()=>'$'+(++idx)),args)).rows;
  };}
  return {type:'postgres',sql:runner(pool),close:()=>pool.end(),async transaction(ops){
    const client=await pool.connect();
    try{await client.query('BEGIN');const val=await ops(runner(client));await client.query('COMMIT');return val;}
    catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
  }};
}
async function openStore(options) {
  const db=options.url?await postgres(options.url):sqlite(options.file);
  // Uma lista de operações conserva a mesma fronteira de transação nos dois motores.
  function batch(steps) {
    function step(sql,op){const rows=sql(op.q,op.a);function verify(r){if(op.check) op.check(r);return r;}return rows instanceof Promise?rows.then(verify):verify(rows);}
    return db.transaction(db.type==='sqlite'?sql=>steps.forEach(op=>step(sql,op)):async sql=>{for(const op of steps) await step(sql,op);});
  }
  await batch([{q:schema[0]}, {q:'INSERT INTO schema_version(version) VALUES (1) ON CONFLICT(version) DO NOTHING'},
    {q:'SELECT version FROM schema_version',check:r=>{if(r.length!==1||r[0].version!==1) throw new Error('Versão SQL incompatível.');}},
    ...schema.slice(1).map(q=>({q}))]);
  async function load(id){
    const rows=await db.sql('SELECT p.meta,p.created,e.body FROM projects p LEFT JOIN events e ON e.project=p.id WHERE p.id=? ORDER BY e.seq',[id]);
    if(!rows.length) throw Object.assign(new Error('Projeto não encontrado.'),{status:404});
    const events=rows.filter(r=>r.body).map(r=>JSON.parse(r.body));
    return {schema:events.some(e=>e.kind==='activity'&&(e.status==='pendente'||!e.due||e.label||e.track==='projeto'))?4:events.some(e=>D.cycle.has(e.kind)||e.workflow===3)?3:events.some(e=>D.planning.extended(e.kind))?2:1,id,meta:JSON.parse(rows[0].meta),created:rows[0].created,events};
  }
  function addEvent(id,seq,e){return {q:'INSERT INTO events(project,seq,body) VALUES (?,?,?)',a:[id,seq,JSON.stringify(e)]};}
  return {close:db.close,load,
    list:(offset=0)=>db.sql('SELECT id,name,created,revision FROM projects ORDER BY created DESC,id LIMIT 40 OFFSET ?',[offset]),
    async create(p) {
      await batch([{q:'INSERT INTO projects(id,name,meta,created,revision) VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING RETURNING id',
        a:[p.id,p.meta.name,JSON.stringify(p.meta),p.created,p.events.length],check:r=>{if(!r.length)throw conflict('Esse projeto já existe.');}},
        ...p.events.map((e,i)=>addEvent(p.id,i+1,e))]);return p;
    },
    async append(id,revision,v,actor) {
      const p=await load(id);
      if(p.events.length!==revision)throw conflict();
      const e=D.append(p,v,actor,new Date().toISOString());
      D.checkSize(p);
      await batch([{q:'UPDATE projects SET revision=revision+1 WHERE id=? AND revision=? RETURNING id',a:[id,revision],check:r=>{if(!r.length)throw conflict();}},
        addEvent(id,revision+1,e)]);return p;
    }
  };
}
module.exports={openStore};
