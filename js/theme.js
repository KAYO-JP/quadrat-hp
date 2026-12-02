(function(){
  var root=document.documentElement, btn=document.querySelector('.theme');
  function label(){ if(btn) btn.textContent = root.dataset.theme==='light' ? 'Black' : 'White'; }
  label();
  if(!btn) return;
  btn.addEventListener('click',function(){
    var next = root.dataset.theme==='light' ? 'dark' : 'light';
    root.dataset.theme=next;
    try{localStorage.setItem('q-theme',next);}catch(e){}
    label(); window.dispatchEvent(new Event('themechange'));
  });
})();
