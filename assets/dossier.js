/* V21 — « Dossier numérique » : animations et sommaire des pages de réalisations.
   Le contenu est toujours dans le HTML : ce script n'ajoute que des éléments décoratifs (aria-hidden)
   et un sommaire de navigation construit à partir des titres existants.
   Sans GSAP, ou avec « réduire les animations », tout reste affiché à l'état final. */
(function(){
  'use strict';
  var d=document.documentElement;
  function unstage(){d.classList.remove('stage');}
  var page=document.querySelector('main.page');
  if(!page){unstage();return;}
  var $=function(s,c){return (c||document).querySelector(s);},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));};
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isProject=!!$('.dossier-head',page),tocLinks=[];

  /* ---------- Éléments décoratifs, avec ou sans animation ---------- */
  buildBackground();
  if(isProject){buildToc();buildSparks();shieldTrack();}

  if(!window.gsap||!window.ScrollTrigger){unstage();return;}
  gsap.registerPlugin(ScrollTrigger);
  if(window.SplitText)gsap.registerPlugin(SplitText);

  var mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)',function(){unstage();});
  mm.add('(prefers-reduced-motion: no-preference)',function(){
    progress();
    if(isProject){intro();steps();sections();sparks();shieldScroll();network();}
    else{listIntro();sections();}
    focusReveal();
  });
  if(reduce)unstage();
  tocSpy();

  /* ---------- Fond : réseau de données ---------- */
  function buildBackground(){
    var w=1440,h=820,ns='http://www.w3.org/2000/svg',seed=7;
    function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
    var pts=[];
    // les points évitent la colonne de lecture (environ 24 % à 76 % de la largeur)
    while(pts.length<30){var x=Math.round(rnd()*w),y=Math.round(rnd()*h*.9);if(x<w*.24||x>w*.76)pts.push([x,y]);}
    var svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('preserveAspectRatio','xMidYMin slice');
    var links=document.createElementNS(ns,'g'),nodes=document.createElementNS(ns,'g');
    pts.forEach(function(p,i){
      // chaque point se relie à ses deux voisins les plus proches
      var near=pts.map(function(q,j){return [j,Math.hypot(p[0]-q[0],p[1]-q[1])];}).filter(function(x){return x[0]!==i;})
        .sort(function(a,b){return a[1]-b[1];}).slice(0,2);
      near.forEach(function(n){
        if(n[0]<i)return;
        var l=document.createElementNS(ns,'line');
        l.setAttribute('x1',p[0]);l.setAttribute('y1',p[1]);l.setAttribute('x2',pts[n[0]][0]);l.setAttribute('y2',pts[n[0]][1]);
        l.setAttribute('class','bg-link');links.appendChild(l);
      });
      var c=document.createElementNS(ns,'circle');
      var hot=i%5===0&&p[0]>w*.76;
      c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1]);c.setAttribute('r',hot?3.2:2.2);
      c.setAttribute('class','bg-node'+(hot?' is-hot':''));nodes.appendChild(c);
    });
    svg.appendChild(links);svg.appendChild(nodes);
    var bg=document.createElement('div');bg.className='dossier-bg';bg.setAttribute('aria-hidden','true');
    bg.appendChild(svg);
    var scan=document.createElement('div');scan.className='dossier-scan';bg.appendChild(scan);
    document.body.insertBefore(bg,document.body.firstChild);
  }

  /* ---------- Sommaire latéral : reprend les titres de la page ---------- */
  function buildToc(){
    var heads=$$(':scope > section > h2',page);
    if(heads.length<3)return;
    var nav=document.createElement('nav');nav.className='dossier-toc';nav.setAttribute('aria-label','Sommaire de la page');
    var title=document.createElement('p');title.className='toc-title';title.textContent='Sommaire';title.setAttribute('aria-hidden','true');
    var ol=document.createElement('ol');
    heads.forEach(function(h,i){
      var sec=h.parentElement;
      if(!sec.id)sec.id='partie-'+(i+1);
      var li=document.createElement('li'),a=document.createElement('a');
      a.href='#'+sec.id;
      var num=document.createElement('span');num.setAttribute('aria-hidden','true');num.textContent=String(i+1).padStart(2,'0');
      a.appendChild(num);a.appendChild(document.createTextNode(h.textContent.trim()));
      li.appendChild(a);ol.appendChild(li);tocLinks.push({a:a,sec:sec});
    });
    nav.appendChild(title);nav.appendChild(ol);
    page.insertBefore(nav,page.firstChild);
  }
  function tocSpy(){
    if(!tocLinks.length)return;
    function update(){
      var y=window.innerHeight*.35,current=tocLinks[0];
      tocLinks.forEach(function(t){if(t.sec.getBoundingClientRect().top<y)current=t;});
      tocLinks.forEach(function(t){
        var on=t===current;t.a.classList.toggle('is-active',on);
        if(on)t.a.setAttribute('aria-current','location');else t.a.removeAttribute('aria-current');
      });
    }
    var raf=0;
    window.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;update();});},{passive:true});
    update();
  }

  /* ---------- Chiffres clés : petite courbe de tableau de bord ---------- */
  function buildSparks(){
    var ns='http://www.w3.org/2000/svg';
    $$('.metrics > div',page).forEach(function(box,k){
      var seed=11+k*17;
      function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
      var pts=[],n=9;
      for(var i=0;i<n;i++){var t=i/(n-1);pts.push([Math.round(t*300),Math.round(38-(t*24+rnd()*10))]);}
      var line=pts.map(function(p,i){return (i?'L':'M')+p[0]+' '+p[1];}).join(' ');
      var svg=document.createElementNS(ns,'svg');svg.setAttribute('class','metric-spark');svg.setAttribute('aria-hidden','true');
      svg.setAttribute('viewBox','0 0 300 44');svg.setAttribute('preserveAspectRatio','none');
      var area=document.createElementNS(ns,'path');area.setAttribute('class','ms-area');area.setAttribute('d',line+' L300 44 L0 44 Z');
      var path=document.createElementNS(ns,'path');path.setAttribute('class','ms-line');path.setAttribute('d',line);path.setAttribute('vector-effect','non-scaling-stroke');
      svg.appendChild(area);svg.appendChild(path);box.appendChild(svg);
    });
  }

  /* ---------- Bouclier : un tracé de fond, le contour se remplit au fil de la lecture ---------- */
  function shieldTrack(){
    var out=$('.dossier-shield .ds-outline');
    if(!out)return;
    var track=out.cloneNode();track.setAttribute('class','ds-track');
    out.parentNode.insertBefore(track,out);
  }

  /* ---------- Barre de progression ---------- */
  function progress(){
    var bar=document.createElement('div');bar.className='vt-progress';bar.setAttribute('aria-hidden','true');
    document.body.appendChild(bar);
    gsap.to(bar,{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});
  }

  /* ---------- Entrée de page ---------- */
  function intro(){
    var head=$('.dossier-head',page),tag=$(':scope > .tag',page),h1=$(':scope > h1',page),lede=$(':scope > .lede',page),
        metrics=$$('.metrics > div',page),shield=$('.dossier-shield',page);
    var split=null;
    if(window.SplitText&&h1){split=new SplitText(h1,{type:'lines',mask:'lines',linesClass:'vt-line'});}
    unstage();
    var tl=gsap.timeline({defaults:{ease:'power3.out'},onComplete:function(){split&&split.revert();}});
    if(head)tl.from(head.children,{opacity:0,x:-14,duration:.5,stagger:.08});
    if(tag)tl.from(tag,{opacity:0,y:10,duration:.45},'-=.3');
    if(split)tl.from(split.lines,{yPercent:105,duration:.8,stagger:.09},'-=.25');
    else if(h1)tl.from(h1,{opacity:0,y:20,duration:.6},'-=.25');
    if(lede)tl.from(lede,{opacity:0,y:14,duration:.55},'-=.45');
    if(metrics.length){
      tl.from(metrics,{opacity:0,y:18,duration:.5,stagger:.1},'-=.3');
      tl.add(function(){metrics.forEach(function(m,i){countUp($('dd',m),i*.1);});},'<');
    }
    if(shield){
      var wide=window.matchMedia('(min-width:1240px)').matches,outline=$('.ds-outline',shield);
      var paths=$$(wide?'.ds-inner,.ds-net path':'.ds-outline,.ds-inner,.ds-net path',shield);
      paths.forEach(function(p){var L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;});
      tl.set(shield,{opacity:''},0);
      tl.to(paths,{strokeDashoffset:0,duration:1.4,stagger:.15,ease:'power2.inOut',
        onComplete:function(){paths.forEach(function(p){if(!p.classList.contains('ds-outline')){p.style.strokeDasharray='';p.style.strokeDashoffset='';}});}},.2);
      if(wide&&outline){
        // grand écran : le contour corail indique la part de la page déjà lue
        var L=outline.getTotalLength(),max=ScrollTrigger.maxScroll(window)||1;
        outline.style.strokeDasharray=L;outline.style.strokeDashoffset=L;
        tl.to(outline,{strokeDashoffset:L*(1-Math.max(.12,window.scrollY/max)),duration:1.2,ease:'power2.inOut'},.3);
      }
      tl.from($$('.ds-nodes circle',shield),{scale:0,transformOrigin:'50% 50%',duration:.4,stagger:.05,ease:'back.out(2)'},.9);
    }
  }
  function listIntro(){
    unstage();
    $$('.theme',page).forEach(function(theme){
      var cs=$$('.cards li',theme);
      gsap.from(cs,{opacity:0,y:24,duration:.55,stagger:.07,ease:'power3.out',
        scrollTrigger:{trigger:theme,start:'top 80%',once:true}});
      cs.forEach(mark);
    });
  }

  /* ---------- Méthode : le circuit se remplit au fil du défilement ---------- */
  function steps(){
    $$('.steps',page).forEach(function(ol){
      var items=$$('li',ol);
      function paint(p){
        // p de 0 à 1 : la première étape s'allume d'abord, puis chaque trait se remplit jusqu'à l'étape suivante
        var span=Math.max(1,items.length-1),pos=p*span;
        items.forEach(function(li,i){
          li.classList.toggle('is-done',p>0&&pos>=i-.001);
          li.style.setProperty('--seg',Math.min(1,Math.max(0,pos-i)).toFixed(3));
        });
      }
      paint(0);
      ScrollTrigger.create({trigger:ol,start:'top 70%',end:'bottom 60%',
        onUpdate:function(self){paint(self.progress);},onRefresh:function(self){paint(self.progress);}});
    });
  }

  /* ---------- Sections : apparition douce (opacité seulement, pour rester accessibles au clavier) ---------- */
  function sections(){
    var els=$$(':scope > section, :scope > .actions',page);
    els.forEach(function(el){
      if(el.getBoundingClientRect().top<window.innerHeight*.9)return;
      mark(el);
      gsap.from(el,{opacity:0,y:28,duration:.7,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
      var inner=$$('.axis, .traits li, .more li',el);
      if(inner.length)gsap.from(inner,{opacity:0,y:14,duration:.45,stagger:.06,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 80%',once:true}});
    });
  }

  /* ---------- Courbes des chiffres clés ---------- */
  function sparks(){
    $$('.metric-spark',page).forEach(function(svg,i){
      var line=$('.ms-line',svg),area=$('.ms-area',svg);
      var L=line.getTotalLength();
      gsap.fromTo(line,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:1.4,delay:.6+i*.12,ease:'power2.inOut'});
      gsap.from(area,{opacity:0,duration:1,delay:1.1+i*.12});
    });
  }

  /* ---------- Bouclier : le contour suit la progression de lecture ---------- */
  function shieldScroll(){
    var out=$('.dossier-shield .ds-outline');
    if(!out||!window.matchMedia('(min-width:1240px)').matches)return;
    var L=out.getTotalLength();
    ScrollTrigger.create({start:0,end:'max',onUpdate:function(self){
      if(gsap.isTweening(out))return;
      out.style.strokeDasharray=L;out.style.strokeDashoffset=(L*(1-Math.max(.12,self.progress))).toFixed(1);
    }});
    gsap.fromTo('.dossier-shield .ds-core',{scale:1},{scale:1.35,delay:1.6,transformOrigin:'50% 50%',duration:1.1,repeat:-1,yoyo:true,ease:'sine.inOut'});
  }

  /* ---------- Fond : quelques nœuds s'allument tour à tour ---------- */
  function network(){
    var hot=$$('.dossier-bg .bg-node.is-hot');
    hot.forEach(function(n,i){gsap.to(n,{opacity:.25,duration:1.6,repeat:-1,yoyo:true,delay:i*.4,ease:'sine.inOut'});});
    gsap.to('.dossier-bg svg',{yPercent:12,ease:'none',scrollTrigger:{start:0,end:900,scrub:true}});
  }

  /* ---------- Compteurs (même principe que l'accueil : le texte d'origine est remis à la fin) ---------- */
  function countUp(b,delay){
    if(!b)return;
    var original=b.innerHTML,walker=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),nodes=[],n;
    while((n=walker.nextNode()))nodes.push(n);
    var jobs=[];
    nodes.forEach(function(node){
      var text=node.nodeValue,re=/\d{1,3}(?: \d{3})+|\d+/g,m,last=0,frag=document.createDocumentFragment(),found=false;
      while((m=re.exec(text))){
        if(/^(19|20)\d\d$/.test(m[0]))continue; // une année ne « compte » pas
        found=true;frag.append(text.slice(last,m.index));
        var span=document.createElement('span'),target=parseInt(m[0].replace(/ /g,''),10),grouped=m[0].indexOf(' ')>-1;
        span.textContent=format(0,grouped);frag.append(span);jobs.push({span:span,target:target,grouped:grouped});
        last=m.index+m[0].length;
      }
      if(!found)return;
      frag.append(text.slice(last));node.replaceWith(frag);
    });
    if(!jobs.length)return;
    var state={p:0};
    gsap.to(state,{p:1,duration:1.5,delay:delay||0,ease:'power2.out',
      onUpdate:function(){jobs.forEach(function(j){j.span.textContent=format(Math.round(j.target*state.p),j.grouped);});},
      onComplete:function(){b.innerHTML=original;}});
  }
  function format(v,g){var s=String(v);return g?s.replace(/\B(?=(\d{3})+(?!\d))/g,' '):s;}

  /* ---------- Clavier : un élément qui reçoit le focus avant son apparition se montre aussitôt ---------- */
  function focusReveal(){
    document.addEventListener('focusin',function(e){
      for(var n=e.target;n&&n!==document.body;n=n.parentElement){
        if(n.hasAttribute&&n.hasAttribute('data-vt-anim')&&parseFloat(getComputedStyle(n).opacity)<1)gsap.to(n,{opacity:1,y:0,duration:.2,overwrite:true});
      }
    });
  }
  function mark(el){el&&el.setAttribute('data-vt-anim','');}
})();
