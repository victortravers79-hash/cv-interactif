
(() => {
  'use strict';
  const suggestions=[
    'Que pouvez-vous me dire de votre expérience en souscription ?',
    'Comment avez-vous mené l’audit d’un produit d’assurance auto ?',
    'Quelle est votre expérience juridique ?',
    'Comment avez-vous développé votre réseau LinkedIn ?'
  ];
  const demos=[{"match": "auto-mission|auto mission|audit|mobilit|offre auto|produit auto", "reply": "À la MAIF, j’ai réalisé l’audit complet d’un produit d’assurance auto destiné aux associations : marché, rentabilité, sinistralité, portefeuille, distribution et parcours de souscription, croisés avec les retours d’une dizaine d’interlocuteurs. Mes recommandations ont été approuvées par le comité de direction et mes indicateurs repris pour piloter le contrat. Le projet s’est poursuivi après mon alternance : je n’en revendique ni le déploiement ni les résultats."}, {"match": "souscri|groupama|appels? d.offres?|risque", "reply": "Chez Groupama, j’ai analysé les demandes de souscription, les risques et les garanties, ainsi que la gestion et les modifications de contrats pour des collectivités et associations. J’ai étudié une dizaine de dossiers d’appels d’offres et apporté du conseil au réseau commercial. J’intervenais dans le processus d’acceptation ou de refus selon les règles du service."}, {"match": "sinistr|corporel|mapa|indemnis", "reply": "À la MAPA, j’ai suivi un portefeuille de sinistres corporels : accueil et conseil aux assurés, ouverture et instruction, analyse des pièces, suivi proactif et coordination des intervenants. Chez Groupama, je recueillais environ 20 déclarations de sinistres automobiles par jour. J’ai également travaillé sur la gestion de dossiers en assurance de personnes chez MAIF VIE."}, {"match": "linkedin|audience|contenu|publication|reseau social", "reply": "J’ai construit une ligne éditoriale sur les enjeux de l’assurance, en partie alimentée par ma veille automatisée : l’IA prépare certains brouillons, que je relis et valide avant publication. Mon réseau LinkedIn est passé d’environ 300 à 4 800 relations en dix-huit mois, avec environ quatre publications par semaine."}, {"match": "jurid|droit|reglement|memoire|march[eé]s publics|contrat", "reply": "Je suis titulaire d’un master en droit des assurances et j’ai consacré mon mémoire à l’assurabilité des collectivités territoriales au regard des marchés publics. J’ai mobilisé ces connaissances en souscription chez Groupama et en gestion de contrats chez MAIF VIE. Cela ne constitue pas une expérience de consultation juridique indépendante."}, {"match": "vie|epargne|prevoyance|beneficiaire|fiscal", "reply": "Chez MAIF VIE, j’ai traité des opérations de gestion en assurance de personnes : vérification des pièces, analyse des situations contractuelles, application de règles fiscales et demandes liées aux clauses bénéficiaires. C’est une expérience concrète de l’articulation entre technicité des contrats et accompagnement des bénéficiaires."}, {"match": "equipe|coord|transvers|cooper|collectif", "reply": "Pour l’audit d’un produit d’assurance auto de la MAIF, j’ai travaillé avec une dizaine d’interlocuteurs : réseau commercial, souscription, sinistres, data, actuariat et chefs de marché. Au Challenge S.M.A.R.T., j’ai été le facilitateur de mon équipe, puis je l’ai relancée pour poursuivre le projet. J’ai aussi coordonné onze bénévoles comme vice-président du Rotaract."}, {"match": "ia|automatis|veille|make|tech", "reply": "J’ai conçu en no code une chaîne de veille : des scénarios Make collectent les actualités du secteur, l’IA les classe en quatre rubriques et les résume, je sélectionne les sujets utiles dans une base de veille, puis l’IA prépare des brouillons de posts LinkedIn et d’articles que je relis et valide avant publication. Une analyse hebdomadaire des performances complète le dispositif."}, {"match": "smart|challenge|france assureurs", "reply": "Lors du Challenge S.M.A.R.T. de France Assureurs en 2025, j’ai été le facilitateur d’une équipe de trois étudiants qui a conçu un jeu de société d’éducation financière en 36 heures : un plateau où l’on tient son budget sur une année et où l’on choisit de s’assurer ou non avant de tomber sur des imprévus, puis à sa présentation devant un jury de dix professionnels. Notre équipe a terminé deuxième sur six. J’ai ensuite testé ce jeu en atelier à la MAIF, avec cinq lycéens de seconde en stage."}, {"match": "newsletter|ouverture|clic", "reply": "À la MAIF, j’ai conçu une newsletter envoyée deux fois par mois à plus de 200 collaborateurs commerciaux. Je sélectionnais les informations utiles, les structurais pour le réseau et suivais les performances : 60 % d’ouverture et 15 % de clics selon les données documentées."}, {"match": "cv|disponib|contact|telephone|mail|recrut", "reply": "Je recherche un poste de chargé de projets ou d’études marketing en assurance, avec un intérêt particulier pour le marché des associations et des collectivités. Vous pouvez consulter mon CV PDF ou me contacter à victortravers79@gmail.com et au 06 69 23 03 03."}];
  const API_BASE=(typeof window.CV_CHAT_API==='string'?window.CV_CHAT_API.trim().replace(/\/$/,''):'');
  const $=id=>document.getElementById(id), panel=$('aiPanel'),launcher=$('aiLauncher'),thread=$('aiThread');
  let mode='demo',history=[],busy=false;
  const knownExperienceIds=new Set(['studies','portfolio','auto','newsletter','social','underwriting','claims_mapa','claims_groupama','claims_life','memoire','automation','smart','rotaract']);
  const msg=(content,type,sources=[])=>{
    const b=document.createElement('div');b.className='ai-bubble'+(type==='me'?' me':type==='error'?' error':'');b.textContent=content;
    const associated=sources.filter(s=>s&&knownExperienceIds.has(s.id)&&typeof s.title==='string').slice(0,3);
    if(associated.length){
      const nav=document.createElement('nav');nav.className='ai-sources';nav.setAttribute('aria-label','Expériences documentées en rapport avec votre question');
      const label=document.createElement('strong');label.textContent='Expériences à consulter :';nav.append(label);
      associated.forEach(s=>{
        const a=document.createElement('a');a.href='#projet-'+s.id;a.textContent=s.title;
        a.setAttribute('aria-label','Consulter la fiche détaillée : '+s.title);
        a.addEventListener('click',()=>closePanel(false));
        nav.append(a);
      });
      b.append(nav);
    }
    thread.append(b);thread.scrollTop=thread.scrollHeight;
  };
  function reset(){thread.textContent='';history=[];msg('Bonjour ! Je vous invite à découvrir mon parcours en marketing, droit des assurances, souscription, sinistres et veille stratégique. Quelle expérience souhaitez-vous approfondir ?');}
  function makeSuggestions(){const container=$('aiSuggestions');suggestions.forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.addEventListener('click',()=>send(q));container.append(b);});}
  function demoReply(question){const q=question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const found=demos.find(x=>new RegExp(x.match,'i').test(q));return found?.reply||"L’assistant IA est momentanément indisponible. Je peux tout de même répondre aux questions suggérées, et les fiches détaillées de mes réalisations restent consultables.";}
  // Le serveur peut ne pas répondre à la première tentative (réseau mobile instable, serveur Cloudflare en cours de réveil).
  // On réessaie donc plusieurs fois au chargement, puis à nouveau à l'ouverture du chatbot et avant chaque question :
  // une panne passagère ne bloque plus le chatbot en réponses guidées pour toute la visite.
  const canReach=()=>!!API_BASE&&location.protocol!=='file:';
  async function ping(){
    if(!canReach())return false;
    const ctrl=('AbortController' in window)?new AbortController():null;const timer=ctrl&&setTimeout(()=>ctrl.abort(),6000);
    try{const res=await fetch(API_BASE+'/api/status',{cache:'no-store',signal:ctrl?.signal});const data=res.ok?await res.json():{};return !!data.available;}
    catch{return false;}finally{if(timer)clearTimeout(timer);}
  }
  let pinging=null;
  // Une seule vérification à la fois ; renvoie vrai si l'assistant IA est joignable.
  function recheck(){if(mode==='online')return Promise.resolve(true);if(!pinging)pinging=ping().then(ok=>{pinging=null;if(ok)setMode('online');return ok;});return pinging;}
  async function detect(){
    if(!canReach())return setMode('demo');
    for(const wait of [0,1500,4000]){if(wait)await new Promise(r=>setTimeout(r,wait));if(await recheck())return;}
    if(mode!=='online')setMode('demo');
  }
  function setMode(next){mode=next;$('aiMode').textContent=next==='online'?'Assistant IA actif · Réponses à partir de mon parcours documenté':'Réponses guidées · L’assistant IA est momentanément indisponible';$('aiPrivacy').textContent=next==='online'?'Vos questions sont transmises à Cloudflare pour générer une réponse. Aucun historique n’est conservé sur ce site.':'Aucune question transmise à l’IA.';}
  async function send(text){const question=String(text||'').trim();if(busy||question.length<3)return;
    msg(question,'me');$('aiQuestion').value='';busy=true;$('aiSend').disabled=true;const oldHistory=history.slice(-4);
    // En réponses guidées, on retente de joindre l'assistant IA avant de répondre.
    if(mode!=='online'&&canReach())await recheck();
    // Trois points pendant la rédaction de la réponse ; masqués aux lecteurs d'écran, qui reçoivent aria-busy.
    const typing=document.createElement('div');typing.className='ai-bubble ai-typing';typing.setAttribute('aria-hidden','true');
    for(let i=0;i<3;i++)typing.append(document.createElement('span'));
    const stopTyping=()=>{typing.remove();thread.removeAttribute('aria-busy');};
    if(mode==='online'){thread.append(typing);thread.setAttribute('aria-busy','true');thread.scrollTop=thread.scrollHeight;}
    try{
      if(mode==='online'){
        const response=await fetch(API_BASE+'/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question,history:oldHistory}),cache:'no-store'});
        const result=await response.json();stopTyping();if(!response.ok)throw new Error((result.error||'Service indisponible.')+(result.code?' [Diagnostic : '+result.code+']':''));
        msg(result.reply,'bot',Array.isArray(result.sources)?result.sources:[]);history.push({role:'user',content:question},{role:'assistant',content:result.reply});
      }else{const reply=demoReply(question);msg(reply,'bot');history.push({role:'user',content:question},{role:'assistant',content:reply});}
    }catch(err){stopTyping();msg(err?.message||'Une erreur est survenue, veuillez réessayer.','error');}
    finally{stopTyping();busy=false;$('aiSend').disabled=false;$('aiQuestion').focus({preventScroll:true});}
  }
  const narrowScreen=window.matchMedia('(max-width:930px)');
  const updateCompact=()=>launcher.classList.toggle('is-compact',panel.hidden&&narrowScreen.matches);
  let opener=launcher;
  function closePanel(restoreFocus=true){
    panel.hidden=true;launcher.setAttribute('aria-expanded','false');launcher.classList.remove('is-open');
    updateCompact();if(restoreFocus)opener.focus({preventScroll:true});opener=launcher;
  }
  launcher.addEventListener('click',()=>{
    panel.hidden=!panel.hidden;launcher.setAttribute('aria-expanded',String(!panel.hidden));
    launcher.classList.toggle('is-open',!panel.hidden);launcher.classList.remove('is-tucked');updateCompact();
    if(!panel.hidden){$('aiQuestion').focus({preventScroll:true});if(mode!=='online'&&canReach())recheck();}
  });
  $('aiClose').addEventListener('click',()=>closePanel());
  document.querySelectorAll('[data-open-chat]').forEach(btn=>btn.addEventListener('click',()=>{
    if(panel.hidden){launcher.click();opener=btn;}else $('aiQuestion').focus({preventScroll:true});
  }));
  narrowScreen.addEventListener?.('change',updateCompact);
  updateCompact();
  // Sur téléphone, le bouton rond s'efface quand on descend dans la lecture et revient dès qu'on remonte :
  // il ne couvre jamais durablement une ligne de texte.
  // V16 — Il reste aussi effacé tant que l'en-tête de l'accueil est à l'écran : il y masquait le 4e chiffre,
  // et l'accueil a déjà son propre bouton « Poser une question au chatbot IA ».
  const phone=window.matchMedia('(max-width:760px)');let lastY=window.scrollY,tuckTick=false,heroInView=false;
  const setTuck=hide=>launcher.classList.toggle('is-tucked',phone.matches&&panel.hidden&&document.activeElement!==launcher&&hide);
  const tuck=()=>{tuckTick=false;const y=window.scrollY,dy=y-lastY;if(Math.abs(dy)<8)return;lastY=y;
    setTuck(heroInView||(dy>0&&y>240));};
  window.addEventListener('scroll',()=>{if(!tuckTick){tuckTick=true;requestAnimationFrame(tuck);}},{passive:true});
  const heroParts=document.querySelectorAll('.hero-entry .hero-top,.hero-entry .proof-figures,.hero-entry .hero-contact');
  if(heroParts.length&&'IntersectionObserver' in window){
    const seen=new Set();
    const io=new IntersectionObserver(entries=>{
      entries.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));
      heroInView=seen.size>0;if(heroInView)setTuck(true);
    });
    heroParts.forEach(part=>io.observe(part));
  }
  phone.addEventListener?.('change',()=>launcher.classList.remove('is-tucked'));
  // Signal d'appel une seule fois par visite (stockage de session du navigateur : ni cookie, ni suivi).
  try{if(sessionStorage.getItem('aiCallSeen'))launcher.classList.add('is-seen');else sessionStorage.setItem('aiCallSeen','1');}catch(e){}
  $('aiReset').addEventListener('click',reset);
  $('aiForm').addEventListener('submit',e=>{e.preventDefault();send($('aiQuestion').value);});
  $('aiQuestion').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send($('aiQuestion').value);}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();closePanel();}});
  makeSuggestions();reset();detect();
})();