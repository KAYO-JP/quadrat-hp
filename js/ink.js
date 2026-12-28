/* QUADRAT — text "ink": text starts pale gray and turns black (white in dark mode) one character at a time,
   at about reading speed, as the paragraph scrolls up through the screen.
   Used on the HP About (.lead2) and about.html (.ab__pair, timeline). */
(function(){
  var EN='.ab__en, .lead2__en';   /* 英語は対象外（濃いめのグレーで固定） */
  var els=[].slice.call(document.querySelectorAll('.lead2 > p, .ab__pair > *, .ab__dl > div')).filter(function(e){return !e.matches(EN);});
  if(!els.length) return;
  var reduce=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  els.forEach(function(e){e.classList.add('ink');});
  if(reduce){ els.forEach(function(e){e.classList.add('ink--done');}); return; }

  /* 文字を1文字ずつ <span class="ch"> に包む（リンクなどの中の文字も） */
  var items=els.map(function(el){
    var tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null), nodes=[], n;
    while((n=tw.nextNode())) if(n.nodeValue.trim() && !n.parentNode.closest(EN)) nodes.push(n);
    var chs=[];
    [].slice.call(el.querySelectorAll('a')).forEach(function(a){if(!a.dataset.evLabel)a.dataset.evLabel=a.textContent.trim();});   /* GA4 label */
    nodes.forEach(function(t){
      var f=document.createDocumentFragment();
      Array.from(t.nodeValue).forEach(function(c){
        if(/\s/.test(c)){ f.appendChild(document.createTextNode(c)); return; }
        var s=document.createElement('span'); s.className='ch'; s.textContent=c; f.appendChild(s); chs.push(s);
      });
      /* screen readers get the whole sentence once; the split letters are hidden from them */
      var sr=document.createElement('span'), vis=document.createElement('span');
      sr.className='sr'; sr.textContent=t.nodeValue; vis.setAttribute('aria-hidden','true'); vis.appendChild(f);
      var p=t.parentNode; p.insertBefore(sr,t); p.replaceChild(vis,t);
    });
    return {el:el,chs:chs,lit:0};
  });

  var ticking=false;
  function update(){
    ticking=false;
    var vh=window.innerHeight||800;
    for(var i=0;i<items.length;i++){
      var it=items[i], r=it.el.getBoundingClientRect();
      /* 段落の上端が画面の85%に来たら始まり、下端が画面の45%を過ぎたら全部黒 */
      var start=vh*0.85, end=vh*0.45;
      var p=(start - r.top)/((start - end) + r.height);
      p=p<0?0:p>1?1:p;
      var lit=Math.round(p*it.chs.length);
      if(lit===it.lit) continue;
      if(lit>it.lit){ for(var k=it.lit;k<lit;k++) it.chs[k].classList.add('on'); }
      else { for(var k2=lit;k2<it.lit;k2++) it.chs[k2].classList.remove('on'); }
      it.lit=lit;
    }
  }
  function req(){ if(!ticking){ticking=true;requestAnimationFrame(update);} }
  window.addEventListener('scroll',req,{passive:true});
  window.addEventListener('resize',req);
  window.addEventListener('load',req);
  update();
})();
