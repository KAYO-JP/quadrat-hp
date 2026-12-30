(function(){
  /* Making: latest YouTube videos + note magazine "アートと生活" (with thumbnails). Static cards stay if a fetch fails. */
  if(!window.fetch) return;
  function render(ul,list,label,ok){
    var items=(Array.isArray(list)?list:[]).filter(function(a){return a&&typeof a.title==='string'&&typeof a.url==='string'&&ok(a.url);});
    if(!items.length) return;
    ul.textContent='';
    items.forEach(function(a){
      var li=document.createElement('li'), l=document.createElement('a'), box=document.createElement('span'), t=document.createElement('span'), m=document.createElement('span'), d=document.createElement('time'), n=document.createElement('span');
      l.href=a.url; l.target='_blank'; l.rel='noopener';
      box.className='mk__img';
      if(typeof a.thumb==='string'&&/^https:\/\/(assets\.st-note\.com|i\.ytimg\.com)\//.test(a.thumb)){
        var img=document.createElement('img'); img.src=a.thumb; img.alt=''; img.loading='lazy'; img.decoding='async'; box.appendChild(img);
      } else { box.className+=' mk__img--none'; }
      t.className='mk__t'; t.textContent=a.title;
      m.className='mk__m'; d.textContent=a.date||''; n.textContent=label+' \u2192'; m.appendChild(d); m.appendChild(n);
      l.appendChild(box); l.appendChild(t); l.appendChild(m); li.appendChild(l); ul.appendChild(li);
    });
    if(window.ScrollTrigger) ScrollTrigger.refresh();
  }
  function load(id,src,label,ok){
    var ul=document.getElementById(id); if(!ul) return;
    fetch(src,{credentials:'same-origin'}).then(function(r){return r.ok?r.json():[];}).then(function(list){render(ul,list,label,ok);}).catch(function(){});
  }
  load('noteList','api/note.php','note',function(u){return u.indexOf('https://note.com/')===0;});
  load('movieList','api/youtube.php','YouTube',function(u){return u.indexOf('https://www.youtube.com/watch?v=')===0;});
})();
(function(){var v=document.querySelector('.vid__v');if(v&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause();}})();
(function(){
  /* roll text on hover: letters flip up one by one */
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(!window.matchMedia('(hover:hover)').matches) return;   // phones: no hover, skip the work
  var sel='.site-header nav a,.site-header .theme,.svc__open,.svc__go,.svc__view,.posters__cta,.pill,.exit__list a,.exit__sns a,.modal__tab,.modal__x';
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
  document.addEventListener('mouseover',function(e){var on=e.target.closest&&e.target.closest('.posters__cta,.try-room,.poster__lk,.svc__open,.mk2__watch a,.mk2__read a,.modal__lk'); tsize=on?92:14; el.classList.toggle('is-link',!!on);});
  (function loop(){
    cx+=(x-cx)*.28; cy+=(y-cy)*.28; size+=(tsize-size)*.2;
    el.style.width=el.style.height=size+'px';
    el.style.transform='translate('+(cx-size/2)+'px,'+(cy-size/2)+'px)';
    requestAnimationFrame(loop);
  })();
})();
/* 2026-12-28: start the motion after the first paint, so the catch copy is on screen at once */
(function(start){
  requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(start,0);});});
})(function(){
  var root=document.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!window.gsap||!window.ScrollTrigger){return;}   // static layout stays
  root.classList.remove('is-static');
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- scene 1: mark → entrance ---------- */
  var svg=document.querySelector('.hero__mark svg');
  var rings=[].slice.call(svg.querySelectorAll('path')).filter(function(p){return /C/.test(p.getAttribute('d')||'');});
  rings.sort(function(a,b){return a.getBoundingClientRect().width-b.getBoundingClientRect().width;});
  var inner=rings[0];
  function geom(){
    var sr=svg.getBoundingClientRect(), r=inner.getBoundingClientRect();
    return {cx:r.left+r.width/2-sr.left, cy:r.top+r.height/2-sr.top, rad:r.width/2};
  }
  function targetScale(){
    var g=geom(); var need=Math.hypot(innerWidth,innerHeight)/2;
    return (need/(g.rad*0.74))*1.06;
  }
  /* the entrance fade of the mark is in style.css (heroIn / heroFade) */

  /* 制作の動画：ロゴの輪のなかから、拡大にあわせて広がる */
  var hvw=document.querySelector('.hero__vid'), hv=document.querySelector('.hero__vidv'), ring={x:0,y:0,r:0};
  /* video: load only after the page is ready (small file on phones) */
  function loadVid(){ if(!hv||hv.src) return; if(hv.dataset.poster) hv.poster=hv.dataset.poster; hv.src=(innerWidth<=700&&hv.dataset.srcSp)?hv.dataset.srcSp:hv.dataset.src; hv.preload='auto'; var pl=hv.play(); if(pl&&pl.catch) pl.catch(function(){}); }
  /* poster after load; the video itself only when the visitor starts to scroll */
  function setPoster(){ if(hv&&!hv.poster&&hv.dataset.poster) hv.poster=hv.dataset.poster; }
  if(document.readyState==='complete') setPoster(); else window.addEventListener('load',setPoster);
  window.addEventListener('scroll',loadVid,{once:true,passive:true});
  window.addEventListener('touchstart',loadVid,{once:true,passive:true});
  window.addEventListener('wheel',loadVid,{once:true,passive:true});
  function clipVid(){
    if(!hvw) return;
    var r=ring.r*gsap.getProperty(svg,'scale');
    hvw.style.clipPath=(r>Math.hypot(innerWidth,innerHeight))?'none':'circle('+r+'px at '+ring.x+'px '+ring.y+'px)';
  }
  var t1=gsap.timeline({scrollTrigger:{trigger:'#s1',start:'top top',end:'+=340%',scrub:.6,pin:true,pinSpacer:'.hero-pin',anticipatePin:1,invalidateOnRefresh:true,
    onRefreshInit:function(){gsap.set(svg,{scale:1,opacity:1});var g=geom();svg.style.transformOrigin=g.cx+'px '+g.cy+'px';
      var sr=svg.getBoundingClientRect(), hr=document.getElementById('s1').getBoundingClientRect();
      ring.x=sr.left-hr.left+g.cx; ring.y=sr.top-hr.top+g.cy; ring.r=g.rad*0.74; clipVid();}}});
  t1.to(svg,{scale:targetScale,ease:'power3.in',duration:1,onUpdate:clipVid},0)
    .fromTo('.hero__vid',{opacity:0},{opacity:1,duration:.25,ease:'none',immediateRender:false},.2)
    .to(svg,{opacity:0,duration:.12,ease:'none'},.9)
    .fromTo('.hero .meta,.hero__scroll',{opacity:1},{opacity:0,duration:.18,ease:'none',immediateRender:false},0)
    .fromTo('.hero__copy',{opacity:1},{opacity:0,duration:.15,ease:'none',immediateRender:false},.6)
    .fromTo('.hero__cap',{opacity:0,y:16},{opacity:1,y:0,duration:.2,ease:'power2.out',immediateRender:false},.85)
    .to({},{duration:.7});   // 動画を見せたまま止める

  /* ---------- scene 2: fine grid builds, then a few cells move at random ---------- */
  var cv=document.querySelector('.structure__grid'), ctx=cv.getContext('2d');
  var G={p:0,w:0,h:0,cell:26,cols:0,rows:0,dpr:1}, live=[], inView=false, lastSpawn=0;
  function clamp(v){return v<0?0:v>1?1:v;}
  function resize(){
    G.dpr=Math.min(2,window.devicePixelRatio||1); G.w=cv.clientWidth; G.h=cv.clientHeight;
    cv.width=Math.round(G.w*G.dpr); cv.height=Math.round(G.h*G.dpr); ctx.setTransform(G.dpr,0,0,G.dpr,0,0);
    G.cell=Math.max(22,G.w/(G.w<700?16:56)); G.cols=Math.ceil(G.w/G.cell); G.rows=Math.ceil(G.h/G.cell); draw();
  }
  function draw(){
    ctx.clearRect(0,0,G.w,G.h);
    ctx.lineWidth=1; var fg=document.documentElement.dataset.theme==='light'?'38,38,38':'255,255,255'; ctx.strokeStyle='rgba('+fg+',.15)'; ctx.beginPath();
    for(var i=0;i<=G.cols;i++){var x=Math.round(i*G.cell)+.5, lp=clamp(G.p*1.7-(i/G.cols)*.7); if(lp>0){ctx.moveTo(x,0);ctx.lineTo(x,G.h*lp);}}
    for(var j=0;j<=G.rows;j++){var y=Math.round(j*G.cell)+.5, lp2=clamp(G.p*1.7-(j/G.rows)*.7); if(lp2>0){ctx.moveTo(0,y);ctx.lineTo(G.w*lp2,y);}}
    ctx.stroke();
    for(var k=0;k<live.length;k++){var c=live[k]; ctx.fillStyle='rgba('+fg+','+c.a+')'; ctx.fillRect((c.c+c.dx)*G.cell+1,(c.r+c.dy)*G.cell+1,G.cell-1,G.cell-1);}
  }
  function spawn(){
    var c={c:Math.floor(Math.random()*G.cols),r:Math.floor(Math.random()*G.rows),dx:0,dy:0,a:0};
    live.push(c);
    var tl=gsap.timeline({onComplete:function(){var ix=live.indexOf(c); if(ix>-1)live.splice(ix,1);}});
    tl.to(c,{a:1,duration:.14,ease:'none'});
    if(Math.random()<.55){ var horiz=Math.random()<.5, step=Math.random()<.5?-1:1;
      tl.to(c,horiz?{dx:step,duration:.55,ease:'power3.inOut'}:{dy:step,duration:.55,ease:'power3.inOut'},'+=' + (0.15+Math.random()*.5)); }
    tl.to(c,{a:0,duration:.9+Math.random()*.8,ease:'power2.out'},'+=' + (.1+Math.random()*.7));
  }
  gsap.ticker.add(function(t){
    if(!inView||G.p<.97) return;
    if(t-lastSpawn>.42){ lastSpawn=t; if(live.length<14){var n=2+Math.floor(Math.random()*3); while(n--)spawn();} }
    if(live.length) draw();
  });
  window.addEventListener('themechange',draw); window.addEventListener('resize',resize); resize();

  gsap.set('.structure__word span',{yPercent:112});
  gsap.set('.structure .meta',{opacity:0});

  var t2=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#s2',start:'top top',end:'+=240%',scrub:.6,pin:true,anticipatePin:1,onToggle:function(s){inView=s.isActive;},
    /* 2026-12-16: header logo is always visible (no fade-in on scroll) */
    }});
  t2.to(G,{p:1,duration:1.6,ease:'power1.inOut',onUpdate:draw},0)
    .to('.structure__word span',{yPercent:0,stagger:.07,duration:.7,ease:'power3.out'},1.5)
    .to('.structure .meta',{opacity:1,duration:.5},2.7)
    .to({}, {duration:1.6});   // hold — cells keep moving while pinned

  /* ---------- scene 3: poster flip ---------- */
  var ps=gsap.utils.toArray('.poster'), n=ps.length;
  var cur=document.querySelector('.posters__count b'), cap=document.querySelector('.posters__cap b');
  ps.forEach(function(p,i){
    gsap.set(p,{zIndex:n-i,transformOrigin:'0% 50%',rotation:(i===0?0:gsap.utils.random(-2.4,2.4)),y:i*2,scale:1-Math.min(i,4)*.012});
  });
  /* only the poster on top can be clicked (flipped ones are invisible but still lie above it) */
  var lks=ps.map(function(p){return p.querySelector('.poster__lk');}), onTop=-2, ends=gsap.utils.toArray('.posters__cta,.try-room');
  function setTop(t){var i=t>n-.5?-1:Math.round(t); if(i===onTop) return; onTop=i;
    var k0=i<0?n-1:i; cur.textContent=String(k0+1).padStart(2,'0'); cap.textContent=ps[k0].dataset.year;
    /* the last screen's links work only while it is showing (also when scrolling back up) */
    ends.forEach(function(a){a.style.pointerEvents=i<0?'auto':'none'; a.tabIndex=i<0?0:-1;});
    lks.forEach(function(a,k){if(!a) return; a.style.pointerEvents=k===i?'auto':'none'; a.tabIndex=k===i?0:-1;});}
  ps.forEach(function(p){p.style.pointerEvents='none';});
  setTop(0);
  var t3=gsap.timeline({onUpdate:function(){setTop(this.time());},defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:'#s3',start:'top top',end:'+='+((n+1)*26)+'%',scrub:.9,pin:true,anticipatePin:1}});
  gsap.set('.posters__cta,.posters__goal,.try-room',{opacity:0});
  /* entrance: the stack rises and settles while the section scrolls in (smoothed) */
  gsap.fromTo('.posters__stage',{opacity:0,y:120,scale:.92},{opacity:1,y:0,scale:1,ease:'power2.out',immediateRender:true,
    scrollTrigger:{trigger:'#s3',start:'top 100%',end:'top top',scrub:1}});
  gsap.fromTo('.posters__title,.posters__lead,.posters__count',{opacity:0,y:40},{opacity:1,y:0,ease:'power2.out',immediateRender:true,
    scrollTrigger:{trigger:'#s3',start:'top 70%',end:'top 10%',scrub:1}});
  for(var i=0;i<n-1;i++){(function(i){
    t3.to(ps[i],{rotationY:-150,xPercent:-12,opacity:0,duration:1},i)
      .to(ps[i+1],{rotation:0,y:0,scale:1,duration:1},i);
    for(var k=i+2;k<Math.min(n,i+5);k++){t3.to(ps[k],{scale:1-(k-i-1)*.012,y:(k-i-1)*2,duration:1},i);}
  })(i);}
  t3.to(ps[n-1],{rotationY:-150,xPercent:-12,opacity:0,duration:1},n-1)
    .fromTo('.posters__goal,.posters__cta,.try-room',{opacity:0,y:40},{opacity:1,y:0,duration:.9},n-.2)
    .to({}, {duration:.6});


  /* ---------- about / service: text emerges from the column line ---------- */
  gsap.utils.toArray('.rvw').forEach(function(w){
    var s=w.querySelector('.rv'); if(!s) return;
    gsap.set(s,{xPercent:-104});
    gsap.to(s,{xPercent:0,ease:'power3.out',scrollTrigger:{trigger:w,start:'top 92%',end:'top 62%',scrub:.7}});
  });

  /* ---------- service: black swells from the inside ---------- */
  (function(){
    var sec=document.querySelector('.service'), bg=sec&&sec.querySelector('.service__bg'); if(!bg) return;
    var o={p:0};
    function clip(){
      var W=sec.offsetWidth,H=sec.offsetHeight,vh=window.innerHeight,p=o.p;
      var l0=W*.36,t0=vh*.1,b0=H-(vh*.1+vh*.42);
      var e=function(a){return a*(1-p)+'px';};
      bg.style.clipPath='inset('+e(t0)+' '+e(l0)+' '+e(b0)+' '+e(l0)+')';
    }
    clip();
    gsap.to(o,{p:1,ease:'power2.inOut',onUpdate:clip,scrollTrigger:{trigger:sec,start:'top 100%',end:'top 38%',scrub:.8,invalidateOnRefresh:true,onRefresh:clip}});
  })();

  function hhh(){var h=document.querySelector('.site-header');if(!h)return 60;/* SPはヘッダーが画面の下なので、上のよけ幅は0 */return h.getBoundingClientRect().top>10?0:h.offsetHeight;}
  function setHH(){document.documentElement.style.setProperty('--hh',hhh()+'px');}
  setHH(); window.addEventListener('resize',setHH);
  /* ---------- about: pinned headline goes pale ---------- */
  (function(){
    var hd=document.querySelector('.about__head'); if(!hd) return;
    gsap.to(hd,{opacity:.06,ease:'none',scrollTrigger:{trigger:hd,start:function(){return 'top '+(hhh()+40)+'px';},end:'+=45%',scrub:.6}});
  })();

  /* ---------- service: pinned headline goes pale ---------- */
  (function(){
    var hd=document.querySelector('.service__head'); if(!hd) return;
    gsap.to(hd,{opacity:.13,ease:'none',scrollTrigger:{trigger:hd,start:function(){return 'top '+(hhh()+40)+'px';},end:'+=45%',scrub:.6}});
  })();

  /* ---------- contact: photo grows out of an oval, then shrinks back ---------- */
  (function(){
    var sec=document.querySelector('.contact'); if(!sec) return;
    var ph=sec.querySelector('.contact__photo'), ui=sec.querySelector('.contact__ui');
    var img=ph.querySelector('img');
    /* one smooth ellipse grows / shrinks (no corner jumps); the photo zooms gently inside it */
    /* square: a small square in the middle grows to the full screen */
    var sq={p:0};   // 0 = small square in the middle, 1 = full screen
    function clipSq(){var W=sec.offsetWidth||innerWidth,H=sec.offsetHeight||innerHeight,q=Math.min(W,H)*.2,k=1-sq.p,t=(H-q)/2*k,l=(W-q)/2*k;ph.style.clipPath='inset('+t.toFixed(1)+'px '+l.toFixed(1)+'px '+t.toFixed(1)+'px '+l.toFixed(1)+'px)';}
    function base(){return window.innerWidth<=700?1.5:1.14;}   // keeps the face cropped out (SP crops more)
    function zoom(){return base()*1.22;}
    /* v2.6: no square — black screen, photo fades up out of the dark, then sinks back */
    ph.style.clipPath='none'; gsap.set(ph,{opacity:.35});   /* 2026-12-27: never fully dark, so there is no empty screen */ gsap.set(img,{scale:zoom}); gsap.set(ui,{opacity:0,y:28});
    var tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sec,start:'top top',end:'+=300%',pin:true,scrub:1.2,anticipatePin:1,invalidateOnRefresh:true}});
    tl.fromTo(ph,{opacity:.35},{opacity:1,duration:1.2,ease:'power1.inOut',immediateRender:false},0)
      .fromTo(img,{scale:zoom},{scale:base,duration:1.2,ease:'power2.out',immediateRender:false},0)
      .to(ui,{opacity:1,y:0,duration:.4,ease:'power2.out'},.95)
      .to({}, {duration:.5})
      .to(ui,{opacity:0,y:-28,duration:.35,ease:'power2.in'},1.85)
      .fromTo(ph,{opacity:1},{opacity:.35,duration:1.2,ease:'power1.inOut',immediateRender:false},2.0)
      .fromTo(img,{scale:base},{scale:zoom,duration:1.2,ease:'power2.in',immediateRender:false},2.0)
      .to({}, {duration:.85});   // tail: Note slides up over the contact while this runs
  })();

  /* ---------- about: orange line follows the text ---------- */
  gsap.utils.toArray('.lead2 .hl').forEach(function(s){
    gsap.fromTo(s,{backgroundSize:'0% 2px'},{backgroundSize:'100% 2px',ease:'none',immediateRender:true,scrollTrigger:{trigger:s.closest('.lead2'),start:'top 80%',end:'bottom 40%',scrub:.6}});
  });

  /* ---------- pale → dark text ---------- */
  gsap.utils.toArray('.fadein').forEach(function(p){
    var s=p.querySelector('.fi'); if(!s) return;
    var txt=s.textContent; s.textContent='';
    var chars=[].slice.call(txt).map(function(ch){var e=document.createElement('span'); e.textContent=ch; e.style.opacity=.12; s.appendChild(e); return e;});
    gsap.to(chars,{opacity:1,ease:'none',stagger:.5/chars.length,scrollTrigger:{trigger:p,start:'top 88%',end:'bottom 42%',scrub:.6}});
  });

  /* links such as index.html#service: the pinned scenes add height above the target, so go there again */
  var y0=window.scrollY;
  function settle(){
    ScrollTrigger.refresh();
    var id=location.hash.slice(1), el=id&&document.getElementById(id);
    if(el&&Math.abs(window.scrollY-y0)<4) el.scrollIntoView();
  }
  if(document.readyState==='complete') settle(); else window.addEventListener('load',settle);
});

(function(){
  /* elevator: shows which section you are on, click a square to go there */
  var nav=document.getElementById('lift'); if(!nav) return;
  var btns=[].slice.call(nav.querySelectorAll('button[data-to]'));
  var no=nav.querySelector('.lift__no span');
  var secs=btns.map(function(b){return document.getElementById(b.dataset.to);});
  var starts=[], cur=-1, idle=null;
  function pinOf(el){
    if(!window.ScrollTrigger) return null;
    var all=ScrollTrigger.getAll();
    for(var i=0;i<all.length;i++){ if(all[i].pin===el) return all[i]; }
    return null;
  }
  function startOf(el){
    var st=pinOf(el); if(st) return st.start;
    return el.getBoundingClientRect().top+window.scrollY;
  }
  function measure(){ starts=secs.map(function(el){return el?startOf(el):Infinity;}); update(); }
  function target(i){
    var el=secs[i], st=pinOf(el);
    if(i===0) return 0;
    if(el&&el.id==='contact'&&st) return st.start+(st.end-st.start)*.34;   // land on the full photo, not the tiny oval
    return starts[i]+1;
  }
  function set(i){
    if(i===cur) return;
    var up=i>cur; cur=i;
    btns.forEach(function(b,k){ b.classList.toggle('is-on',k===i); if(k===i) b.setAttribute('aria-current','location'); else b.removeAttribute('aria-current'); });
    no.textContent=String(i+1).padStart(2,'0');
    if(no.animate) no.animate([{transform:'translateY('+(up?'100%':'-100%')+')'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
  }
  function update(){
    var y=window.scrollY+window.innerHeight*.35, i=0;
    for(var k=0;k<starts.length;k++){ if(starts[k]<=y) i=k; }
    set(i);
  }
  window.addEventListener('scroll',function(){
    update(); nav.classList.add('is-moving');
    clearTimeout(idle); idle=setTimeout(function(){nav.classList.remove('is-moving');},1100);
  },{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('load',function(){setTimeout(measure,60);});
  if(window.ScrollTrigger) ScrollTrigger.addEventListener('refresh',measure);
  btns.forEach(function(b,i){
    b.addEventListener('click',function(){
      var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({top:target(i),behavior:reduce?'auto':'smooth'});
    });
  });
  measure();
})();

(function(){
  /* SP menu: "Menu" button -> fullscreen list */
  var btn=document.querySelector('.menu-btn'), m=document.getElementById('spmenu'); if(!btn||!m) return;
  var root=document.documentElement, t=null;
  function open(){
    clearTimeout(t); m.hidden=false; root.classList.add('is-menu'); root.style.overflow='hidden';
    btn.setAttribute('aria-expanded','true'); btn.setAttribute('aria-label','メニューを閉じる');
    requestAnimationFrame(function(){m.classList.add('is-open');var f=m.querySelector('a');if(f)f.focus({preventScroll:true});});
  }
  function close(){
    if(m.hidden) return;
    m.classList.remove('is-open'); root.classList.remove('is-menu'); root.style.overflow='';
    btn.setAttribute('aria-expanded','false'); btn.removeAttribute('aria-label');
    t=setTimeout(function(){m.hidden=true;},500);
  }
  btn.addEventListener('click',function(){ if(m.classList.contains('is-open')) close(); else open(); });
  m.addEventListener('click',function(e){ if(e.target.closest('a')) close(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!m.hidden){close();btn.focus();} });
  window.matchMedia('(max-width:700px)').addEventListener('change',function(q){ if(!q.matches) close(); });
})();

/* 2026-12-21: let iOS Safari apply :active on tap */
document.addEventListener('touchstart',function(){},{passive:true});
