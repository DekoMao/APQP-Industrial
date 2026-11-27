const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),D=require('../src/domain/programa');
test('contrato estável do catálogo v1 e orçamento de entrega',()=>{
 const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'catalogo-v1.json'),'utf8'));
 assert.deepEqual(D.catalog.tasks.map(t=>[t.code,...t.fields.map(f=>[f.label,f.type])]),baseline);
 function size(dir){return fs.readdirSync(dir,{withFileTypes:true}).reduce((sum,e)=>sum+(e.isDirectory()?size(path.join(dir,e.name)):fs.statSync(path.join(dir,e.name)).size),0);}
 assert.ok(size(path.join(__dirname,'../src'))<=128*1024);
});
