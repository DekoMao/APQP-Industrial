(function(root){
  var api={label:function(busy,idle){return busy?'Salvando…':idle;},lock:function(el,busy,idle){el.disabled=busy;el.textContent=api.label(busy,idle);}};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.BotaoAPQP=api;
}(this));
