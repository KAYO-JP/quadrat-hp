/* QUADRAT — text "ink": paragraphs start light gray and turn to full black (white in dark mode) as they scroll up into view.
   Used on the HP About (.lead2) and about.html (.ab__pair, timeline). Replaces the old orange underline. */
(function(){
  var els=[].slice.call(document.querySelectorAll('.lead2 > p, .ab__pair > *, .ab__dl > div'));
  if(!els.length) return;
  els.forEach(function(e){e.classList.add('ink');});
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches){ els.forEach(function(e){e.style.setProperty('--ink','1');}); return; }
  var ticking=false;
  function update(){
    ticking=false;
    var vh=window.innerHeight||800;
    for(var i=0;i<els.length;i++){
      var r=els[i].getBoundingClientRect();
      var p=(vh*0.92 - r.top)/(vh*0.42);   /* gray below ~92% of the screen, black by ~50% */
      p=p<0?0:p>1?1:p;
      els[i].style.setProperty('--ink',p.toFixed(3));
    }
  }
  function req(){ if(!ticking){ticking=true;requestAnimationFrame(update);} }
  window.addEventListener('scroll',req,{passive:true});
  window.addEventListener('resize',req);
  window.addEventListener('load',req);
  update();
})();
