(function(){
  var c = document.getElementById('load');
  if(!c) return;
  var ctx = c.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Profil de charge journalier : creux nocturne, plateau diurne, pointe du soir.
  function load(h){
    return 0.46
      + 0.10*Math.sin((h-8)/24*2*Math.PI)
      + 0.42*Math.exp(-Math.pow(h-19.5,2)/7.0)
      + 0.09*Math.exp(-Math.pow(h-12.5,2)/9.0);
  }

  var progress = 0, raf = null;

  function css(v){ return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }

  function draw(){
    var dpr = window.devicePixelRatio || 1;
    var w = c.clientWidth, h = c.clientHeight;
    c.width = w*dpr; c.height = h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);

    var padX = 14, padY = 14;
    var iw = w - padX*2, ih = h - padY*2;
    var rule = css('--rule'), copper = css('--copper'), signal = css('--signal');

    // Grille horaire discrète
    ctx.strokeStyle = rule; ctx.lineWidth = 1; ctx.globalAlpha = .55;
    for(var t=0;t<=24;t+=6){
      var x = padX + (t/24)*iw;
      ctx.beginPath(); ctx.moveTo(x,padY*0.4); ctx.lineTo(x,h-padY*0.4); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    var pts = [], N = 240;
    for(var i=0;i<=N;i++){
      var hr = (i/N)*24;
      var v = load(hr);
      pts.push([padX + (i/N)*iw, padY + ih - v*ih*0.94]);
    }

    var upto = Math.floor(pts.length * progress);
    if(upto < 2) return;

    // Aire sous la courbe
    ctx.beginPath();
    ctx.moveTo(pts[0][0], h-padY*0.4);
    for(var j=0;j<upto;j++) ctx.lineTo(pts[j][0],pts[j][1]);
    ctx.lineTo(pts[upto-1][0], h-padY*0.4);
    ctx.closePath();
    ctx.fillStyle = copper; ctx.globalAlpha = .09; ctx.fill(); ctx.globalAlpha = 1;

    // Trait
    ctx.beginPath();
    ctx.moveTo(pts[0][0],pts[0][1]);
    for(var k=1;k<upto;k++) ctx.lineTo(pts[k][0],pts[k][1]);
    ctx.strokeStyle = copper; ctx.lineWidth = 1.75;
    ctx.lineJoin='round'; ctx.lineCap='round';
    ctx.stroke();

    // Marqueur de pointe, une fois la courbe entièrement tracée
    if(progress >= 1){
      var pk = 0;
      for(var m=1;m<pts.length;m++) if(pts[m][1] < pts[pk][1]) pk = m;
      ctx.beginPath();
      ctx.arc(pts[pk][0],pts[pk][1],3.2,0,Math.PI*2);
      ctx.fillStyle = signal; ctx.fill();
      ctx.beginPath();
      ctx.setLineDash([2,3]);
      ctx.moveTo(pts[pk][0],pts[pk][1]+5);
      ctx.lineTo(pts[pk][0],h-padY*0.4);
      ctx.strokeStyle = signal; ctx.lineWidth = 1; ctx.globalAlpha=.7; ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha=1;
    }
  }

  function animate(){
    progress = Math.min(1, progress + 0.018);
    draw();
    if(progress < 1) raf = requestAnimationFrame(animate);
  }

  function start(){
    if(reduce){ progress = 1; draw(); return; }
    progress = 0;
    if(raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(animate);
  }

  window.addEventListener('resize', function(){ progress = 1; draw(); });
  if(document.fonts && document.fonts.ready){ document.fonts.ready.then(start); } else { start(); }

  // ── Bascule de thème ──
  // Le tracé lit ses couleurs dans les variables CSS au moment du rendu :
  // tout changement de thème doit donc redessiner, sinon la courbe garde
  // le cuivre de l'ancien thème sur le nouveau fond.
  var root = document.documentElement;
  var btn = document.getElementById('theme-toggle');

  function currentTheme(){
    var set = root.getAttribute('data-theme');
    if(set) return set;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  if(btn){
    btn.addEventListener('click', function(){
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try{ localStorage.setItem('theme', next); }catch(e){}
      progress = 1; draw();
    });
  }

  // Suit le réglage système tant que l'utilisateur n'a pas choisi lui-même.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(){
    if(!root.getAttribute('data-theme')){ progress = 1; draw(); }
  });
})();
