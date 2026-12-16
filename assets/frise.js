/* V22 — Frise « plan de lignes » : filigrane, correspondances, tête de lecture et mini-carte des périodes.
   Chargé avant assets/motion.js, pour que ses éléments entrent dans l'animation d'apparition.
   Tout ce qui est ajouté est décoratif (aria-hidden), sauf la mini-carte : des boutons qui mènent à une période. */
(function(){
  'use strict';
  var sec=document.querySelector('.timeline');if(!sec)return;
  var box=sec.querySelector('.timeline-scroll'),grid=sec.querySelector('.timeline-grid'),nav=sec.querySelector('.timeline-nav');
  if(!box||!grid)return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cols=Array.prototype.slice.call(sec.querySelectorAll('.tl-cols span'));
  var whens=Array.prototype.slice.call(sec.querySelectorAll('.tl-when'));

  /* ---------- Années des périodes, lues dans les titres de la frise ---------- */
  var periods=whens.map(function(w){
    var c=w.cloneNode(true),sm=c.querySelector('small');if(sm)sm.remove();
    var label=c.textContent.replace(/\s+/g,' ').trim(),ys=label.match(/\d{4}/g)||[];
    var y0=+ys[0],y1=ys[1]?+ys[1]:y0+1;
    return {label:label,y0:y0,y1:y1,col:+(w.closest('.tl-period').style.getPropertyValue('--c'))||0};
  });
  var first=periods[0],last=periods[periods.length-1];

  /* ---------- Filigrane : de la première à la dernière année ---------- */
  if(first&&last){
    var wm=document.createElement('p');wm.className='tl-watermark';wm.setAttribute('aria-hidden','true');
    wm.innerHTML=first.y0+'<b>→</b>'+last.y1;
    sec.insertBefore(wm,sec.firstChild);
  }

  /* ---------- Correspondances : une alternance et la formation suivie en parallèle ---------- */
  Array.prototype.slice.call(grid.querySelectorAll('.tl-item.tl-pro')).forEach(function(pro){
    var place=pro.querySelector('.tl-place');if(!place||!/alternance/i.test(place.textContent))return;
    var s=pro.style.getPropertyValue('--s'),e=pro.style.getPropertyValue('--e');
    var form=Array.prototype.slice.call(grid.querySelectorAll('.tl-item.tl-formation')).filter(function(f){return f.style.getPropertyValue('--s')===s;})[0];
    if(!form)return;
    var link=document.createElement('span');link.className='tl-link';link.setAttribute('aria-hidden','true');
    link.style.gridColumn=s+' / '+e;
    grid.appendChild(link);
  });

  /* ---------- Tête de lecture ---------- */
  var head=document.createElement('div');head.className='tl-head';head.setAttribute('aria-hidden','true');
  head.innerHTML='<span class="tl-head-fill"></span><span class="tl-head-beam"></span><span class="tl-head-year"></span>';
  grid.appendChild(head);
  var yearEl=head.querySelector('.tl-head-year'),axis=sec.querySelector('.tl-axis-line');

  /* ---------- Mini-carte des périodes ---------- */
  var mapBtns=[];
  if(nav&&periods.length>2){
    var map=document.createElement('div');map.className='tl-map';map.setAttribute('role','group');map.setAttribute('aria-label','Aller à une période de la frise');
    periods.forEach(function(p,i){
      var b=document.createElement('button');b.type='button';b.textContent=p.label;
      if(i===periods.length-1)b.className='is-last';
      b.addEventListener('click',function(){goTo(i);});
      map.appendChild(b);mapBtns.push(b);
    });
    nav.appendChild(map);
  }
  function colBox(i){var c=cols[(periods[i].col||i+1)-1];return c?{left:c.offsetLeft,width:c.offsetWidth}:null;}
  function goTo(i){
    var c=colBox(i);if(!c)return;
    var max=Math.max(0,box.scrollWidth-box.clientWidth),left=Math.max(0,Math.min(max,c.left-24));
    // Frise épinglée (motion.js) : on fait défiler la page ; sinon, la frise elle-même.
    if(typeof sec.__tlGoTo==='function'&&sec.__tlGoTo(left))return;
    box.scrollTo({left:left,behavior:reduce?'auto':'smooth'});
  }

  /* ---------- Mise à jour : position de lecture → abscisse, année et période active ---------- */
  var raf=0;
  function update(){
    raf=0;
    if(!cols.length||!cols[0].offsetWidth){return;}
    var max=Math.max(0,box.scrollWidth-box.clientWidth),p=max?box.scrollLeft/max:0;
    var x=Math.max(box.scrollLeft+34,Math.min(box.scrollLeft+box.clientWidth-34,box.scrollLeft+p*box.clientWidth));
    var active=0;
    for(var i=0;i<periods.length;i++){var c=colBox(i);if(c&&x>=c.left-4)active=i;}
    var c=colBox(active),per=periods[active],t=c?Math.max(0,Math.min(1,(x-c.left)/c.width)):0;
    var year=Math.min(per.y1,Math.floor(per.y0+t*(per.y1-per.y0)));
    if(per===last&&year>per.y0)year=per.y0;
    grid.style.setProperty('--x',x.toFixed(1)+'px');
    if(axis)grid.style.setProperty('--axis-y',(axis.offsetTop+axis.offsetHeight/2-1.5).toFixed(1)+'px');
    if(yearEl.textContent!==String(year))yearEl.textContent=year;
    mapBtns.forEach(function(b,i){b.setAttribute('aria-current',i===active?'true':'false');});
  }
  function queue(){if(!raf)raf=requestAnimationFrame(update);}
  box.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  if('ResizeObserver' in window)new ResizeObserver(queue).observe(grid);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(queue);
  update();
})();
