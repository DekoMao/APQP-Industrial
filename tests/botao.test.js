const test=require('node:test'),assert=require('node:assert/strict'),btn=require('../src/components/botao');
test('botão impede duplo envio e restaura o rótulo',()=>{const b={};btn.lock(b,true,'Salvar');assert.deepEqual(b,{disabled:true,textContent:'Salvando…'});btn.lock(b,false,'Salvar');assert.equal(b.disabled,false);});
