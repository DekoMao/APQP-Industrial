const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const {openStore}=require('../server/store'),{project,activity}=require('./fixtures');
async function contract(db){
 const p=project();p.id=crypto.randomBytes(16).toString('hex');await db.create(p);
 await assert.rejects(db.create(p),e=>e.status===409);
 const results=await Promise.allSettled([db.append(p.id,0,activity(),'QA'),db.append(p.id,0,activity(),'QE')]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(results.find(r=>r.status==='rejected').reason.status,409);
 assert.equal((await db.load(p.id)).events.length,1);assert.ok((await db.list()).some(r=>r.id===p.id));return p.id;
}
test('SQLite transacional e reabertura em disco',async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'apqp-'));const options={file:path.join(dir,'test.sqlite')};let db=await openStore(options);try{const id=await contract(db);await db.close();db=await openStore(options);assert.equal((await db.load(id)).events.length,1);}finally{await db.close();fs.rmSync(dir,{recursive:true,force:true});}});
test('PostgreSQL usa o mesmo contrato de persistência',{skip:!process.env.TEST_DATABASE_URL},async()=>{const db=await openStore({url:process.env.TEST_DATABASE_URL});try{await contract(db);}finally{await db.close();}});
