const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const css=fs.readFileSync(require.resolve('../src/styles/estilo.css'),'utf8').split('}')[0];
const palette=Object.fromEntries([...css.matchAll(/--([a-z-]+): (#[a-f0-9]{6})/g)].map(m=>[m[1],m[2]]));
function light(hex){
  const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+.055)/1.055)**2.4);
  return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
}
function contrast(a,b){
  const pair=[light(palette[a]),light(palette[b])].sort((x,y)=>y-x);
  return (pair[0]+.05)/(pair[1]+.05);
}
test('paleta escura mantém contraste de texto, CTA, foco, controles e estados',()=>{
  for(const bg of ['canvas','surface','raised','sidebar','surface-high']){
    for(const fg of ['text','muted','accent'])assert.ok(contrast(fg,bg)>=4.5,fg+' / '+bg);
    assert.ok(contrast('control',bg)>=3);
  }
  for(const state of ['negative','positive','warning','info'])assert.ok(contrast(state,state+'-bg')>=4.5);
  for(const bg of ['accent','accent-hover'])assert.ok(contrast('ink',bg)>=7);
});
