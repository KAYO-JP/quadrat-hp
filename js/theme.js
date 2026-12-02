(function(){
  var root=document.documentElement, btn=document.querySelector('.theme');
  function label(){ if(btn) btn.setAttribute('aria-label', root.dataset.theme==='light' ? '黒背景に切り替え' : '白背景に切り替え'); }
  label();
  if(!btn) return;
  btn.addEventListener('click',function(){
    var next = root.dataset.theme==='light' ? 'dark' : 'light';
    root.dataset.theme=next;
    try{localStorage.setItem('q-theme',next);}catch(e){}
    label(); window.dispatchEvent(new Event('themechange'));
  });
})();
