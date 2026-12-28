/* about.html など下層ページ用：TOPと同じ くるっとホバー＋四角カーソル（main.js から抜き出し） */
(function(){
  /* roll text on hover: letters flip up one by one */
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(!window.matchMedia('(hover:hover)').matches) return;   // phones: no hover, skip the work
  var sel='.site-header nav a,.site-header .theme,.svc__open,.svc__go,.svc__view,.posters__cta,.pill,.exit__list a,.exit__sns a,.modal__tab,.modal__x,.ab__links a,.ab__back a';
  function letters(t,cls){
    var w=document.createElement('span'); w.className=cls;
    [].slice.call(t).forEach(function(ch,i){var s=document.createElement('span'); s.className='roll__c'; s.style.transitionDelay=(i*22)+'ms'; s.textContent=ch===' '?'\u00a0':ch; w.appendChild(s);});
    return w;
  }
  [].slice.call(document.querySelectorAll(sel)).forEach(function(el){
    /* screen readers: read the label as one phrase, not letter by letter */
    if(!el.hasAttribute('aria-label')){var c=el.cloneNode(true);[].slice.call(c.querySelectorAll('[aria-hidden="true"]')).forEach(function(x){x.remove();});var lb=c.textContent.replace(/\s+/g,' ').trim();if(lb)el.setAttribute('aria-label',lb);}
    [].slice.call(el.childNodes).forEach(function(n){
      if(n.nodeType!==3||!n.textContent.trim()) return;
      var txt=n.textContent.replace(/\s+$/,'').replace(/^\s+/,'');
      var r=document.createElement('span'); r.className='roll';
      var a=letters(txt,'roll__a'), b=letters(txt,'roll__b'); b.setAttribute('aria-hidden','true');
      r.appendChild(a); r.appendChild(b);
      el.replaceChild(r,n);
    });
  });
})();
(function(){
  /* works modal (3 sets, tabs) */
  var m=document.getElementById('works'); if(!m) return;
  var opener=null, sets=[].slice.call(m.querySelectorAll('.modal__set')), tabs=[].slice.call(m.querySelectorAll('.modal__tab'));
  function show(i){
    var cur=null;
    sets.forEach(function(s){var on=(+s.dataset.set===i); s.hidden=!on; if(on)cur=s;});
    tabs.forEach(function(t){t.classList.toggle('is-on',+t.dataset.tab===i);t.setAttribute('aria-pressed',String(+t.dataset.tab===i));});
    m.classList.toggle('is-web',!!(cur&&cur.classList.contains('modal__set--web')));
    var sc=m.querySelector('.modal__in'); if(sc) m.scrollTop=0;
    sets.forEach(function(s){ if(s.classList.contains('modal__set--web')) s.scrollTop=0; });
  }
  function open(i){
    opener=document.activeElement; show(i); m.hidden=false; document.documentElement.style.overflow='hidden';
    requestAnimationFrame(function(){m.classList.add('is-open');});
    m.querySelector('.modal__x').focus();
  }
  function close(){
    m.classList.remove('is-open'); document.documentElement.style.overflow='';
    setTimeout(function(){m.hidden=true;},350); if(opener&&opener.focus)opener.focus();
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('.modal__tab'); if(t){show(+t.dataset.tab);return;}
    var b=e.target.closest&&e.target.closest('[data-work]'); if(b){open(+b.dataset.work);return;}
    if(m.hidden) return;
    if(e.target.closest('.modal__x')||e.target===m||e.target.classList.contains('modal__in')) close();
  });
  document.addEventListener('keydown',function(e){
    if(m.hidden) return;
    if(e.key==='Escape'){ close(); return; }
    if(!m.classList.contains('is-web')) return;
    var k=e.key, dn=(k==='ArrowDown'||k==='PageDown'), up=(k==='ArrowUp'||k==='PageUp');
    if(!dn&&!up) return;
    var s=m.querySelector('.modal__set--web'); if(!s) return;
    e.preventDefault(); s.scrollBy({top:(dn?1:-1)*s.clientHeight,behavior:'smooth'});
  });
})();

(function(){
  /* square cursor: follows pointer; grows into "View More" only over works / images (not over menus or text links, so they stay readable) */
  if(!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var el=document.querySelector('.cursor'); if(!el) return;
  var root=document.documentElement; root.classList.add('has-cursor');
  var x=innerWidth/2,y=innerHeight/2,cx=x,cy=y,size=14,tsize=14;
  window.addEventListener('mousemove',function(e){x=e.clientX;y=e.clientY;});
  document.addEventListener('mouseover',function(e){var on=e.target.closest&&e.target.closest('.posters__cta,.svc__open,.mk2__watch a,.mk2__read a,.modal__lk'); tsize=on?92:14; el.classList.toggle('is-link',!!on);});
  (function loop(){
    cx+=(x-cx)*.28; cy+=(y-cy)*.28; size+=(tsize-size)*.2;
    el.style.width=el.style.height=size+'px';
    el.style.transform='translate('+(cx-size/2)+'px,'+(cy-size/2)+'px)';
    requestAnimationFrame(loop);
  })();
})();
