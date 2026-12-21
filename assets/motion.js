/* V19 — « Salle des marchés du risque » : mise en mouvement de la page d'accueil.
   GSAP 3 + ScrollTrigger + SplitText, copiés dans assets/vendor/gsap (aucune étape de build).
   Principes :
   - rien n'est caché sans JavaScript : l'état de départ est posé ici, en style en ligne ;
   - sous prefers-reduced-motion: reduce, aucune animation n'est créée (gsap.matchMedia) ;
   - aucun texte n'est réécrit : les découpages (SplitText) et les compteurs rendent le HTML d'origine à la fin. */
(function(){
  'use strict';
  var docEl=document.documentElement;
  function unstage(){docEl.classList.remove('stage');}
  if(!window.gsap||!window.ScrollTrigger){unstage();return;}
  var gsap=window.gsap,ST=window.ScrollTrigger,Split=window.SplitText||null;
  gsap.registerPlugin(ST);if(Split)gsap.registerPlugin(Split);

  var $=function(s,root){return (root||document).querySelector(s);};
  var $$=function(s,root){return Array.prototype.slice.call((root||document).querySelectorAll(s));};
  var EASE='power3.out',EASE_IO='power2.inOut';
  var pinBusy=false; // vrai tant que la frise est épinglée à l'écran

  /* ---------- Barre de progression de lecture (toujours active : elle suit le défilement, sans mouvement autonome) ---------- */
  var bar=document.createElement('div');bar.className='vt-progress';bar.setAttribute('aria-hidden','true');document.body.prepend(bar);
  ST.create({start:0,end:'max',onUpdate:function(self){bar.style.transform='scaleX('+self.progress.toFixed(4)+')';}});

  var mm=gsap.matchMedia();
  var REDUCE='(prefers-reduced-motion: reduce)';

  var MOTION='(prefers-reduced-motion: no-preference)';
  var DESKTOP=MOTION+' and (min-width: 1025px)',NARROW=MOTION+' and (max-width: 1024px)';

  // Mouvements réduits demandés : on montre simplement la page.
  mm.add(REDUCE,function(){unstage();});

  // Socle, joué une fois : arrivée de l'accueil, titres, apparitions, compteurs.
  mm.add(MOTION,function(ctx){
    guard(function(){
      heroIntro(ctx);
      navOnScroll();
      headings();
      timelineReveal();
      highlights();
      reveals();
      if(window.matchMedia('(pointer: fine)').matches)magnetic();
      focusReveal();
    });
    return unstage;
  });
  // Grand écran : la frise défile à l'horizontale et l'étude de cas se raconte en écrans, sections épinglées.
  mm.add(DESKTOP,function(){
    var undo=[];
    guard(function(){undo.push(timelinePin(),featuredStory());});
    return function(){undo.forEach(function(f){f&&f();});};
  });
  mm.add(NARROW,function(){guard(featuredSimple);});

  function guard(fn){
    try{fn();}catch(err){
      // Au moindre incident, on rend la page dans son état normal plutôt que de laisser un bloc invisible.
      if(window.console)console.warn('[motion] animations désactivées :',err);
      gsap.set($$('[data-vt-anim]'),{clearProps:'all'});unstage();
    }
  }

  /* ---------- 1. Arrivée de l'accueil ---------- */
  function heroIntro(ctx){
    var hero=$('#accueil');if(!hero)return;
    var top=$('.hero-top',hero),title=$('#welcomeTitle'),photo=$('.hero-photo',hero),caption=$('.hero-id figcaption',hero);
    var desc=$('.hero-desc',hero),figs=$$('.proof-figures li',hero),contact=$('.hero-contact',hero),nav=$('.topnav');
    var chart=marketChart(top);
    var parts=[nav,caption,desc,contact].concat(figs).filter(Boolean);
    mark(parts.concat([title,photo]));
    gsap.set(parts,{opacity:0,y:26});
    gsap.set(title,{opacity:0});
    if(photo)gsap.set(photo,{clipPath:'inset(100% 0% 0% 0%)'});
    unstage();

    var tl=gsap.timeline({defaults:{ease:EASE},delay:.05});
    if(nav)tl.to(nav,{opacity:1,y:0,duration:.6},0);
    // Le titre attend ses polices (au plus 0,7 s) pour se découper en lignes justes.
    var fontsReady=Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),new Promise(function(r){setTimeout(r,700);})]);
    fontsReady.then(function(){ctx.add(function(){
      if(Split&&title){
        var split=Split.create(title,{type:'lines',mask:'lines',linesClass:'vt-line'});
        gsap.set(title,{opacity:1});
        tl.from(split.lines,{yPercent:105,duration:.95,stagger:.11,ease:'expo.out',onComplete:function(){split.revert();}},.1);
      }else tl.to(title,{opacity:1,y:0,duration:.8},.1);
      if(photo)tl.to(photo,{clipPath:'inset(0% 0% 0% 0%)',duration:1.1,ease:'expo.inOut'},.2);
      if(caption)tl.to(caption,{opacity:1,y:0,duration:.6},.75);
      if(chart)tl.add(chart,.35);
      if(desc)tl.to(desc,{opacity:1,y:0,duration:.7},.5);
      tl.to(figs,{opacity:1,y:0,duration:.7,stagger:.09},.65);
      tl.add(function(){figs.forEach(function(li,i){countUp($('b',li),i*.09);});},.7);
      if(contact)tl.to(contact,{opacity:1,y:0,duration:.6},.9);
      tl.add(function(){gsap.set(parts.concat([title,photo]).filter(Boolean),{clearProps:'transform,opacity,clipPath'});});
    });});
  }

  // Courbe décorative derrière le titre : un tracé de marché qui se dessine (aria-hidden, aucun contenu).
  function marketChart(host){
    if(!host||$('.vt-chart',host))return null;
    var NS='http://www.w3.org/2000/svg';
    var svg=document.createElementNS(NS,'svg');
    svg.setAttribute('class','vt-chart');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    svg.setAttribute('viewBox','0 0 1000 300');svg.setAttribute('preserveAspectRatio','none');
    svg.innerHTML='<defs><linearGradient id="vtChartStroke" x1="0" x2="1"><stop offset="0" stop-color="#f4f1ea" stop-opacity=".12"/><stop offset=".55" stop-color="#f4f1ea" stop-opacity=".45"/><stop offset="1" stop-color="#ff5a4e"/></linearGradient>'+
      '<linearGradient id="vtChartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a4e" stop-opacity=".12"/><stop offset="1" stop-color="#ff5a4e" stop-opacity="0"/></linearGradient></defs>';
    // Série pseudo-aléatoire mais fixe : même courbe à chaque visite.
    var pts=[],y=230,seed=7;
    for(var i=0;i<=40;i++){seed=(seed*9301+49297)%233280;y+=((seed/233280)-.58)*34;y=Math.max(40,Math.min(270,y));pts.push([i*25,Math.round(y)]);}
    var d='M'+pts.map(function(p){return p[0]+' '+p[1];}).join(' L');
    var area=document.createElementNS(NS,'path');area.setAttribute('class','vt-chart-area');area.setAttribute('d',d+' L1000 300 L0 300 Z');
    var line=document.createElementNS(NS,'path');line.setAttribute('class','vt-chart-line');line.setAttribute('d',d);
    svg.append(area,line);host.prepend(svg);
    var len=line.getTotalLength();
    gsap.set(line,{strokeDasharray:len,strokeDashoffset:len});gsap.set(area,{opacity:0});
    var tl=gsap.timeline();
    tl.to(line,{strokeDashoffset:0,duration:2.2,ease:'power2.out'}).to(area,{opacity:1,duration:1.2},'-=1.4');
    // La courbe glisse doucement quand on quitte l'accueil (parallaxe).
    gsap.to(svg,{yPercent:18,ease:'none',scrollTrigger:{trigger:host,start:'top top',end:'bottom top',scrub:true}});
    return tl;
  }

  // Compteur : chaque nombre du chiffre-clé monte jusqu'à sa valeur, puis le HTML d'origine est remis tel quel.
  function countUp(b,delay){
    if(!b)return;
    var original=b.innerHTML,walker=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),nodes=[],n;
    while((n=walker.nextNode()))nodes.push(n);
    var jobs=[];
    nodes.forEach(function(node){
      var text=node.nodeValue,re=/\d{1,3}(?: \d{3})+|\d+/g,m,last=0,frag=document.createDocumentFragment(),found=false;
      while((m=re.exec(text))){
        found=true;
        frag.append(text.slice(last,m.index));
        var span=document.createElement('span');span.className='vt-count';
        var target=parseInt(m[0].replace(/ /g,''),10),grouped=m[0].indexOf(' ')>-1;
        span.textContent=format(0,grouped);frag.append(span);
        jobs.push({span:span,target:target,grouped:grouped});
        last=m.index+m[0].length;
      }
      if(!found)return;
      frag.append(text.slice(last));node.replaceWith(frag);
    });
    if(!jobs.length)return;
    var state={p:0};
    gsap.to(state,{p:1,duration:1.6,delay:delay||0,ease:'power2.out',
      onUpdate:function(){jobs.forEach(function(j){j.span.textContent=format(Math.round(j.target*state.p),j.grouped);});},
      onComplete:function(){b.innerHTML=original;}});
  }
  function format(v,grouped){
    var s=String(v);
    return grouped?s.replace(/\B(?=(\d{3})+(?!\d))/g,' '):s;
  }

  /* ---------- 2. Navigation : se range quand on descend, revient dès qu'on remonte ---------- */
  function navOnScroll(){
    var nav=$('.topnav');if(!nav)return;
    var wide=window.matchMedia('(min-width: 761px)');
    ST.create({start:160,end:'max',onUpdate:function(self){
      if(!wide.matches){nav.classList.remove('is-hidden');return;}
      // Pendant que la frise est épinglée, la barre reste rangée : elle masquerait les flèches de la frise.
      if(pinBusy){nav.classList.add('is-hidden');return;}
      if(nav.contains(document.activeElement)){nav.classList.remove('is-hidden');return;}
      nav.classList.toggle('is-hidden',self.direction===1);
    },onLeaveBack:function(){nav.classList.remove('is-hidden');}});
    nav.addEventListener('focusin',function(){nav.classList.remove('is-hidden');});
    // Après chaque recalcul (chargement, redimensionnement), la barre est visible en haut de page.
    ST.addEventListener('refresh',function(){if(window.scrollY<160&&!pinBusy)nav.classList.remove('is-hidden');});
  }

  /* ---------- 3. Titres de section : les lignes montent derrière un masque ---------- */
  function headings(){
    if(!Split)return;
    $$('#careerHeading,#aboutHeading,#contactHeading').forEach(function(h){
      mark([h]);gsap.set(h,{opacity:0});
      ST.create({trigger:h,start:'top 88%',once:true,onEnter:function(){
        var split=Split.create(h,{type:'lines',mask:'lines',linesClass:'vt-line'});
        gsap.set(h,{opacity:1});
        gsap.from(split.lines,{yPercent:105,duration:.9,stagger:.1,ease:'expo.out',onComplete:function(){split.revert();gsap.set(h,{clearProps:'opacity'});}});
      }});
    });
  }

  /* ---------- 4. Frise 2016-2026 : sur grand écran, elle défile à l'horizontale pendant qu'on descend ---------- */
  function timelineReveal(){
    var section=$('.timeline');if(!section)return;
    var items=$$('.tl-when,.tl-item',section),axis=$('.tl-axis-line',section);
    // V22 : les trois lignes se tracent, puis les correspondances et le filigrane apparaissent.
    var tracks=$$('.tl-track',section),extras=$$('.tl-link,.tl-watermark,.tl-head',section);
    mark(tracks.concat(extras));
    gsap.set(tracks,{scaleX:0,transformOrigin:'0 50%'});gsap.set(extras,{opacity:0});
    mark(items.concat([axis]));
    gsap.set(items,{opacity:0,y:34});
    if(axis)gsap.set(axis,{scaleX:0,transformOrigin:'0 50%'});
    ST.create({trigger:section,start:'top 75%',once:true,onEnter:function(){
      var tl=gsap.timeline({defaults:{ease:EASE}});
      if(axis)tl.to(axis,{scaleX:1,duration:1.1,ease:EASE_IO},0);
      tl.to(items,{opacity:1,y:0,duration:.7,stagger:.045},.15);
      if(tracks.length)tl.to(tracks,{scaleX:1,duration:1.3,stagger:.18,ease:EASE_IO},.1);
      if(extras.length)tl.to(extras,{opacity:1,duration:.8,stagger:.1},.7);
      tl.add(function(){gsap.set(items.concat([axis],tracks,extras).filter(Boolean),{clearProps:'transform,opacity'});});
    }});
  }
  function timelinePin(){
    var section=$('.timeline'),box=section&&$('.timeline-scroll',section);if(!box)return null;
    var navBar=$('.timeline-nav',section),shell=$('.timeline-shell',section);
    var ac=new AbortController(),st=null,lastSet=-1,syncing=null,scrollTween=null,resizeT=null;
    var max=function(){return Math.max(0,box.scrollWidth-box.clientWidth);};
    // Hauteur du bloc épinglé : flèches + frise. Il doit tenir dans l'écran, sinon on garde le défilement horizontal classique.
    function blockHeight(){return (navBar?navBar.offsetHeight+18:0)+shell.offsetHeight;}
    function offsetTop(){
      // Distance entre le haut de la section et le haut des flèches.
      return (navBar||shell).getBoundingClientRect().top-section.getBoundingClientRect().top;
    }
    function build(){
      section.classList.add('is-scrubbed');
      if(blockHeight()>window.innerHeight-24){section.classList.remove('is-scrubbed');return;}
      st=ST.create({
        trigger:section,
        // Le bloc « flèches + frise » s'arrête centré dans l'écran ; le titre de section a déjà défilé au-dessus.
        start:function(){return 'top+='+Math.round(offsetTop()-Math.max(12,(window.innerHeight-blockHeight())/2))+' top';},
        // Moitié de la largeur à parcourir : la frise avance deux fois plus vite que la page, elle ne retient pas le lecteur trop longtemps.
        end:function(){return '+='+Math.round(max()*0.5);},
        pin:true,anticipatePin:1,invalidateOnRefresh:true,
        onToggle:function(self){
          pinBusy=self.isActive;
          var nav=$('.topnav');if(!nav||ST.isRefreshing)return;
          if(pinBusy)nav.classList.add('is-hidden');else if(self.direction<0)nav.classList.remove('is-hidden');
        },
        onUpdate:function(self){lastSet=Math.round(self.progress*max());box.scrollLeft=lastSet;},
        onRefresh:function(self){lastSet=Math.round(self.progress*max());box.scrollLeft=lastSet;}
      });
    }
    function destroy(){if(st){st.kill(true);st=null;}section.classList.remove('is-scrubbed');box.scrollLeft=0;}
    build();
    // Mini-carte de la frise (frise.js) : aller à une période en faisant défiler la page quand la frise est épinglée.
    section.__tlGoTo=function(left){if(!st)return false;scrollPage(yFor(Math.max(0,Math.min(max(),left))),true);return true;};
    // Position de la page qui correspond à un décalage horizontal donné de la frise.
    function yFor(left){var m=max();return st.start+(m?left/m:0)*(st.end-st.start);}
    function scrollPage(y,smooth){
      if(scrollTween)scrollTween.kill();
      if(!smooth){window.scrollTo(0,y);return;}
      var o={y:window.scrollY};
      scrollTween=gsap.to(o,{y:y,duration:.9,ease:'power2.inOut',onUpdate:function(){window.scrollTo(0,o.y);}});
    }
    // Les flèches gardent leur rôle : elles avancent la frise… en faisant défiler la page.
    navBar&&navBar.addEventListener('click',function(e){
      var btn=e.target.closest('.timeline-prev,.timeline-next');if(!st||!btn||btn.disabled)return;
      e.stopPropagation();e.preventDefault();
      var dir=btn.classList.contains('timeline-prev')?-1:1;
      var left=Math.max(0,Math.min(max(),box.scrollLeft+dir*Math.round(box.clientWidth*.6)));
      scrollPage(yFor(left),true);
    },{capture:true,signal:ac.signal});
    // Si la frise bouge d'elle-même (tabulation vers une carte, pavé tactile), la page suit pour rester cohérente.
    box.addEventListener('scroll',function(){
      if(!st||Math.abs(box.scrollLeft-lastSet)<3)return;
      clearTimeout(syncing);
      syncing=setTimeout(function(){
        if(!st||Math.abs(box.scrollLeft-lastSet)<3)return;
        var left=box.scrollLeft;lastSet=left;scrollPage(yFor(left),false);
      },60);
    },{passive:true,signal:ac.signal});
    // Fenêtre redimensionnée (hauteur surtout) : on vérifie à nouveau que la frise tient dans l'écran.
    window.addEventListener('resize',function(){
      clearTimeout(resizeT);
      resizeT=setTimeout(function(){
        section.classList.add('is-scrubbed');
        var fits=blockHeight()<=window.innerHeight-24;
        if(!st)section.classList.remove('is-scrubbed');
        if(fits&&!st){build();ST.refresh();}else if(!fits&&st){destroy();ST.refresh();}
      },250);
    },{signal:ac.signal});
    return function(){ac.abort();clearTimeout(syncing);clearTimeout(resizeT);if(scrollTween)scrollTween.kill();destroy();};
  }

  /* ---------- 5. Étude de cas : elle se compose à l'arrivée à l'écran ---------- */
  function featuredStory(){
    var art=$('.featured-study'),h=$('#featuredStudyHeading');if(!art||!h||!Split)return featuredSimple();
    var kicker=$('.featured-kicker',art),rest=$$('p:not(.featured-kicker),.btn',art);
    var split=Split.create(h,{type:'words',wordsClass:'vt-word'});
    var chart=studyChart(art);
    mark([kicker].concat(rest));
    gsap.set(split.words,{opacity:.16});
    gsap.set(rest,{opacity:0,y:30});
    if(kicker)gsap.set(kicker,{opacity:0,x:-20});
    // Animation jouée une fois, en 1,5 s environ, dès que l'étude arrive à l'écran : pas d'épinglage, rien à « faire défiler » pour lire.
    var tl=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
    if(kicker)tl.to(kicker,{opacity:1,x:0,duration:.4});
    tl.to(split.words,{opacity:1,duration:.35,stagger:.05},'>-.2');
    tl.to(rest[0],{opacity:1,y:0,duration:.5},'>-.25');
    tl.to(rest.slice(1),{opacity:1,y:0,duration:.45},'>-.25');
    // En parallèle, à droite : un tableau de bord se construit (barres, puis courbe des KPI).
    tl.from(chart.bars,{scaleY:0,transformOrigin:'50% 100%',duration:.6,stagger:.08},.2);
    tl.to(chart.line,{strokeDashoffset:0,duration:1,ease:'power1.inOut'},'<.3');
    tl.from(chart.dots,{scale:0,transformOrigin:'50% 50%',duration:.25,stagger:.06},'<.3');
    ST.create({trigger:art,start:'top 80%',once:true,onEnter:function(){tl.play();}});
    return function(){split.revert();chart.svg.remove();};
  }
  // Tableau de bord décoratif de l'étude de cas (aria-hidden, aucun texte).
  function studyChart(art){
    var NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');
    svg.setAttribute('class','vt-study-chart');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    svg.setAttribute('viewBox','0 0 400 300');
    var vals=[120,165,140,200,185,240],bars=[],dots=[],pts=[];
    var html='';
    [60,120,180,240].forEach(function(y){html+='<line class="vt-sc-grid" x1="0" x2="400" y1="'+y+'" y2="'+y+'"/>';});
    svg.innerHTML=html;
    vals.forEach(function(v,i){
      var x=20+i*64,r=document.createElementNS(NS,'rect');
      r.setAttribute('class','vt-sc-bar'+(i===vals.length-1?' is-last':''));
      r.setAttribute('x',x);r.setAttribute('y',300-v);r.setAttribute('width',40);r.setAttribute('height',v);r.setAttribute('rx',4);
      svg.append(r);bars.push(r);pts.push([x+20,300-v-38]);
    });
    var line=document.createElementNS(NS,'path');line.setAttribute('class','vt-sc-line');
    line.setAttribute('d','M'+pts.map(function(p){return p.join(' ');}).join(' L'));svg.append(line);
    pts.forEach(function(p){var c=document.createElementNS(NS,'circle');c.setAttribute('class','vt-sc-dot');c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1]);c.setAttribute('r',5);svg.append(c);dots.push(c);});
    art.append(svg);
    var len=line.getTotalLength();gsap.set(line,{strokeDasharray:len,strokeDashoffset:len});
    return {svg:svg,bars:bars,line:line,dots:dots};
  }
  function featuredSimple(){
    var art=$('.featured-study');if(!art)return null;
    revealGroup($$('.featured-kicker,#featuredStudyHeading,p:not(.featured-kicker),.btn',art));
    return null;
  }

  /* ---------- 6. « Ce que je peux apporter » : les mots-clés se surlignent au passage ---------- */
  function highlights(){
    var strongs=$$('.about strong');if(!strongs.length)return;
    mark(strongs);
    gsap.set(strongs,{'--hl':'0%'});
    ST.batch(strongs,{start:'top 85%',once:true,onEnter:function(batch){
      gsap.to(batch,{'--hl':'100%',duration:.8,stagger:.12,ease:EASE_IO});
    }});
  }

  /* ---------- 7. Apparitions en cascade ---------- */
  function reveals(){
    revealGroup($$('.timeline-intro,.timeline-nav,.timeline-foot'));
    revealGroup($$('.about>p,.about-points>li'));
    revealGroup($$('.journey-card'));
    revealGroup($$('.contact-text>*:not(h2)'));
    var photo=$('.contact-photo'),fig=$('#contactFigure');
    if(photo){mark([photo]);gsap.set(photo,{clipPath:'inset(0% 0% 100% 0%)'});
      ST.create({trigger:photo,start:'top 85%',once:true,onEnter:function(){gsap.to(photo,{clipPath:'inset(0% 0% 0% 0%)',duration:1.2,ease:'expo.inOut',onComplete:function(){gsap.set(photo,{clearProps:'clipPath'});}});}});}
    if(fig)revealGroup([fig]);
    aboutPhoto();
    journeyArt();
    watchViews();
  }
  // V20 — Photo de « Ce que je peux apporter » : dévoilée comme un rideau, puis une légère parallaxe ; le cadre corail glisse en place.
  function aboutPhoto(){
    var fig=$('.about-photo'),img=fig&&$('img',fig);if(!img)return;
    mark([img]);
    gsap.set(img,{clipPath:'inset(100% 0% 0% 0%)'});
    ST.create({trigger:fig,start:'top 85%',once:true,onEnter:function(){
      gsap.to(img,{clipPath:'inset(0% 0% 0% 0%)',duration:1.3,ease:'expo.inOut',onComplete:function(){gsap.set(img,{clearProps:'clipPath'});}});
    }});
    gsap.fromTo(img,{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:{trigger:fig,start:'top bottom',end:'bottom top',scrub:true}});
  }
  // V20 — Cartes d'entrée : les quatre illustrations arrivent l'une après l'autre, la grille de compétences se coche.
  function journeyArt(){
    var imgs=$$('.journey-art-themes img'),boxes=$$('.journey-skills .js-box.is-on,.journey-skills .js-tick'),target=$$('.journey-skills .js-target,.journey-skills .js-target-core');
    var host=$('.journey-grid');if(!host||(!imgs.length&&!boxes.length))return;
    gsap.set(imgs,{yPercent:30,opacity:0});
    gsap.set(boxes,{scale:0,transformOrigin:'50% 50%'});
    gsap.set(target,{scale:.4,opacity:0,transformOrigin:'50% 50%'});
    ST.create({trigger:host,start:'top 85%',once:true,onEnter:function(){
      var tl=gsap.timeline({delay:.3,defaults:{ease:EASE}});
      tl.to(imgs,{yPercent:0,opacity:1,duration:.7,stagger:.1},0);
      tl.to(target,{scale:1,opacity:1,duration:.8,stagger:.1,ease:'back.out(1.6)'},.2);
      tl.to(boxes,{scale:1,duration:.4,stagger:.15,ease:'back.out(2)'},.5);
      tl.add(function(){gsap.set(imgs.concat(boxes,target),{clearProps:'transform,opacity'});});
    }});
  }
  function revealGroup(els,trigger){
    els=els.filter(Boolean);if(!els.length)return;
    mark(els);gsap.set(els,{opacity:0,y:34});
    ST.batch(els,{start:'top 90%',once:true,onEnter:function(batch){
      gsap.to(batch,{opacity:1,y:0,duration:.8,stagger:.09,ease:EASE,overwrite:true,
        onComplete:function(){gsap.set(batch,{clearProps:'transform,opacity'});}});
    }});
  }

  // Vues (thématiques, fiches, sélection) : les cartes arrivent en cascade à chaque affichage.
  function watchViews(){
    var main=$('main')||document.body,pending=null;
    var SEL='.theme-card,.catalogue-button,.project-card,.detail-panel,.research-case,.kpi-axis,.metric,.education-card';
    var seen=new WeakSet();
    function run(){
      pending=null;
      ST.refresh();
      var fresh=$$(SEL,main).filter(function(n){return !seen.has(n)&&n.offsetParent!==null;});
      fresh.forEach(function(n){seen.add(n);});
      if(!fresh.length)return;
      var top=fresh.filter(function(n){return n.getBoundingClientRect().top<window.innerHeight;});
      var below=fresh.filter(function(n){return top.indexOf(n)<0;});
      if(top.length)gsap.fromTo(top,{opacity:0,y:28},{opacity:1,y:0,duration:.6,stagger:.06,ease:EASE,clearProps:'transform,opacity'});
      if(below.length)revealGroup(below);
    }
    // Les cartes déjà là au chargement sont marquées vues ; seules les suivantes s'animent.
    $$(SEL,main).forEach(function(n){if(n.offsetParent===null)return;seen.add(n);});
    new MutationObserver(function(list){
      // Une vue qui se cache ou s'affiche, ou des cartes ajoutées : on recalcule une fois, à la frame suivante.
      // Les compteurs et les découpages de titres modifient aussi le DOM : on ne retient que l'ajout de vraies cartes.
      var relevant=list.some(function(m){
        if(m.type==='attributes')return true;
        return Array.prototype.some.call(m.addedNodes,function(n){return n.nodeType===1&&(n.matches(SEL)||!!n.querySelector(SEL));});
      });
      if(relevant&&!pending)pending=requestAnimationFrame(run);
    }).observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
    // Quand on revient à l'accueil, une ancre (#contact…) doit encore tomber juste malgré les zones épinglées.
    window.addEventListener('load',function(){ST.refresh();var id=location.hash.slice(1),t=id&&document.getElementById(id);if(t&&/^(contact|parcours-professionnel|accueil)$/.test(id))t.scrollIntoView();});
  }

  /* ---------- 8. Boutons principaux légèrement « aimantés » par le pointeur ---------- */
  function magnetic(){
    $$('.hero-contact-mail,.featured-study .btn-primary,.contact .btn-primary,.nav-cta').forEach(function(btn){
      var xTo=gsap.quickTo(btn,'x',{duration:.4,ease:'power3'}),yTo=gsap.quickTo(btn,'y',{duration:.4,ease:'power3'});
      btn.addEventListener('pointermove',function(e){
        var r=btn.getBoundingClientRect();
        xTo((e.clientX-r.left-r.width/2)*.22);yTo((e.clientY-r.top-r.height/2)*.3);
      });
      btn.addEventListener('pointerleave',function(){xTo(0);yTo(0);});
    });
  }

  // Clavier : un élément qui reçoit le focus avant son apparition se montre aussitôt, avec ses parents encore en attente.
  function focusReveal(){
    document.addEventListener('focusin',function(e){
      var n=e.target,pending=[];
      for(;n&&n!==document.body;n=n.parentElement){
        if(n.hasAttribute&&n.hasAttribute('data-vt-anim')&&parseFloat(getComputedStyle(n).opacity)<1)pending.push(n);
      }
      if(pending.length)gsap.to(pending,{opacity:1,x:0,y:0,clipPath:'inset(0% 0% 0% 0%)',duration:.2,overwrite:true});
    });
  }
  function mark(els){els.forEach(function(el){el&&el.setAttribute('data-vt-anim','');});}
})();
