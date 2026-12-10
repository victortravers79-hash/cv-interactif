---
name: headline-reveal
description: Crée une section d'accueil (hero) où l'image se dévoile et où le texte arrive par étapes — photo révélée comme un rideau, titre ligne par ligne, puis texte d'introduction, chiffres et boutons — en une seule séquence courte jouée une fois par visite. Utilise ce skill dès qu'on demande d'animer l'accueil, le hero, le premier écran, l'en-tête, l'arrivée sur la page, une animation au chargement ou un « reveal » de titre, même si le mot « headline » n'est pas prononcé (hero animation, page-load intro, title reveal).
---

# Headline reveal : l'accueil qui se dévoile par étapes

Le premier écran est lu en quelques secondes. L'animation doit donc **guider l'œil dans l'ordre de lecture** (image, titre, preuve, action) sans jamais retarder la lecture : tout le texte est lisible avant 1,2 s, et la séquence ne se rejoue pas à chaque retour sur l'accueil.

## Avant de coder

1. Repère les éléments du premier écran et leur ordre de lecture : image (portrait, visuel produit), titre principal, texte d'introduction, chiffres ou preuves, boutons d'action.
2. S'il n'y a pas d'image dans le hero, dévoile l'image la plus proche visible au chargement (photo de profil d'une colonne latérale, par exemple) ou ne garde que le texte : n'ajoute pas d'image décorative pour justifier l'effet.
3. Vérifie s'il existe déjà un socle d'animation (variables `--ease-out`, classe `.motion` sur `<html>`). Réutilise-le plutôt que d'en créer un second.

## Le socle (à poser une seule fois par site)

La classe doit être posée **dans le `<head>`, avant le premier affichage**, sinon le contenu s'affiche puis disparaît pour s'animer (flash). Si le visiteur a demandé moins d'animations, rien n'est posé et tout reste immobile.

```html
<script>(function(d){if(!window.matchMedia||!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion','intro')})(document.documentElement)</script>
```

```css
:root{--ease-out:cubic-bezier(.22,.7,.2,1);--ease-in-out:cubic-bezier(.65,0,.35,1);--dur-fast:.15s;--dur-mid:.25s;--dur-slow:.4s}
```

`.motion` = animations autorisées pour toute la visite. `.intro` = séquence d'arrivée en cours ; on la retire après ~1,2 s.

## La séquence

| Temps | Élément | Effet | Durée |
|---|---|---|---|
| 0 ms | image | rideau `clip-path` du haut vers le bas + léger zoom qui se pose | 0,5 s / 0,5 s |
| 100 ms | titre | lignes qui montent derrière un masque, 80 ms d'écart | 0,5 s par ligne |
| 250 ms | introduction | fondu + montée de 12 px | 0,5 s |
| 300 ms | chiffres | même effet, 40 ms d'écart entre chaque | 0,5 s |
| 450 ms | boutons | même effet | 0,5 s |

Tout est en place en moins d'une seconde (V16) : un recruteur lit l'accueil en quelques secondes, les boutons ne doivent pas se faire attendre.

Garde un seul « grand » geste (le titre). Les autres éléments arrivent discrètement : c'est ce contraste qui donne l'impression de mise en scène plutôt que de démonstration.

```css
@keyframes hr-unveil{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes hr-settle{from{transform:scale(1.08)}to{transform:none}}
@keyframes hr-rise{from{transform:translateY(105%)}to{transform:none}}
@keyframes hr-fade-up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}

.intro .hero-media{animation:hr-unveil .5s var(--ease-in-out) both}
.intro .hero-media img{animation:hr-settle .5s var(--ease-out) both}
/* Repli : si le titre n'est pas découpé en lignes, il arrive d'un bloc. */
.intro .hero h1{animation:hr-fade-up .5s var(--ease-out) .1s both}
.intro .hero h1.is-split{animation:none}
.hl-line{display:block;overflow:hidden;padding-bottom:.12em;margin-bottom:-.12em} /* marge pour ne pas couper les jambages (g, p) */
.hl-line>span{display:block;animation:hr-rise .5s var(--ease-out) both;animation-delay:calc(var(--i,0) * 80ms + 100ms)}
.intro .hero .lede{animation:hr-fade-up .5s var(--ease-out) .25s both}
.intro .hero .figures li{animation:hr-fade-up .5s var(--ease-out) both;animation-delay:calc(var(--i,0) * 40ms + .3s)}
.figures li:nth-child(2){--i:1}.figures li:nth-child(3){--i:2}.figures li:nth-child(4){--i:3}
.intro .hero .actions{animation:hr-fade-up .5s var(--ease-out) .45s both}
```

Le découpage du titre en lignes se fait en JavaScript, à la fin du `<body>` : on mesure la position de chaque mot, on regroupe par ligne, puis **on remet le HTML d'origine** une fois l'animation finie (le titre redevient du texte normal, qui se recompose si la fenêtre change de taille).

```js
(function revealHeadline(h){
  const root=document.documentElement;
  if(!h||!root.classList.contains('intro'))return;
  setTimeout(()=>root.classList.remove('intro'),1200);
  // Mesurer avec la police de secours donnerait de fausses lignes : sans la vraie police, on garde le repli en bloc.
  let fontReady=false;try{fontReady=!!document.fonts&&document.fonts.check(getComputedStyle(h).font);}catch{}
  if(!fontReady)return;
  const original=h.innerHTML;
  const words=h.textContent.split(/(\s+)/).filter(Boolean).map(part=>{const w=document.createElement('span');w.textContent=part;return w;});
  h.textContent='';words.forEach(w=>h.append(w));
  const lines=[];let top=null;
  words.forEach(w=>{
    const blank=/^\s+$/.test(w.textContent);
    if(!blank&&(top===null||Math.abs(w.offsetTop-top)>4)){lines.push('');top=w.offsetTop;}
    if(lines.length)lines[lines.length-1]+=w.textContent;
  });
  h.textContent='';
  lines.forEach((text,i)=>{const line=document.createElement('span');line.className='hl-line';const inner=document.createElement('span');inner.textContent=text.trim();inner.style.setProperty('--i',i);line.append(inner);h.append(line);});
  h.classList.add('is-split');
  const restore=()=>{if(!h.classList.contains('is-split'))return;h.innerHTML=original;h.classList.remove('is-split');};
  h.querySelector('.hl-line:last-child>span')?.addEventListener('animationend',restore,{once:true});
  setTimeout(restore,1100);
  window.addEventListener('resize',restore,{once:true});
})(document.querySelector('.hero h1'));
```

Le découpage ne garde que le texte : si le titre contient du balisage utile (lien, `<em>`), anime-le d'un bloc plutôt que de le découper.

## Pièges connus

- **La séquence se rejoue** quand le hero repasse de `display:none` à visible (site à vues masquées avec l'attribut `hidden`) : une animation CSS redémarre à chaque réaffichage. C'est pour cela que la classe `.intro` est retirée après la séquence.
- **Les autres blocs visibles au chargement** (section suivante sur grand écran) ne doivent pas apparaître en même temps que le titre : retarde-les jusqu'à ~1,1 s (voir le skill `scroll-reveal`).
- **Ne compte pas les chiffres** (0 → 4 800) : c'est lent à lire et c'est l'effet le plus générique qui soit.
- Le titre complet doit rester dans le HTML (référencement, lecteurs d'écran) : le découpage n'existe que pendant l'animation.

## Vérifications avant de livrer

- Capture à ~350 ms, ~750 ms et ~2,5 s : l'ordre de lecture est respecté et l'état final est identique à la page sans animation.
- `reducedMotion: 'reduce'` (Playwright) : aucune classe `.motion`, tout est visible immédiatement.
- JavaScript désactivé : tout est visible (la classe n'est jamais posée).
- Après la séquence, le `<h1>` contient de nouveau son HTML d'origine.
- Aucune erreur dans la console ; audit d'accessibilité inchangé.

Exemple en production : `index.html` du portfolio, bloc CSS « V14 — Mouvement » (section 1) et fonction `revealHeadline`.
