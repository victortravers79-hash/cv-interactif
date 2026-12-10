---
name: scroll-reveal
description: Raconte une page en quelques temps forts (trois en général) qui apparaissent au fil du défilement, une seule fois, avec IntersectionObserver — sans jamais masquer le contenu si JavaScript échoue, et avec une variante « séquence » pour une frise ou un graphique qui se dessine. Utilise ce skill quand on demande des apparitions au défilement, des sections qui arrivent en scrollant, une page « storytelling », une offre ou un parcours racontés en plusieurs temps, ou un « reveal on scroll ».
---

# Scroll reveal : la page racontée en trois temps

Faire apparaître **chaque** bloc au défilement est l'effet le plus répandu des sites générés : il ralentit la lecture et n'apprend rien au visiteur. Utilisé sur **trois temps forts** choisis, il devient un récit : par exemple « ce que j'ai fait » (parcours), « comment je travaille » (étude de cas), « ce que je vous propose » (exploration, contact).

## 1. Choisir les temps forts

Relis la page et choisis 2 à 4 blocs qui forment une histoire. Tout le reste reste immobile : titres de section secondaires, paragraphes, pied de page, formulaires. Le premier écran est géré par `headline-reveal`, pas ici.

Marque-les dans le HTML :

```html
<section class="timeline" data-reveal="steps">…</section>
<article class="case-study" data-reveal>…</article>
<nav class="explore" data-reveal>…</nav>
```

## 2. Ne jamais cacher le contenu sans JavaScript

L'état caché n'existe que si le script a démarré (classe `.reveal-ready` posée par le script lui-même). Si JavaScript échoue ou est désactivé, tout reste visible, y compris pour les moteurs de recherche.

```css
.reveal-ready [data-reveal]{transition:opacity .5s var(--ease-out),transform .5s var(--ease-out)}
.reveal-ready [data-reveal]:not(.is-revealed){opacity:0;transform:translateY(12px)}
@media print{.reveal-ready [data-reveal]{opacity:1!important;transform:none!important}}
```

## 3. L'observateur

```js
const root=document.documentElement;
if(root.classList.contains('motion')&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    const node=entry.target;io.unobserve(node); // une seule fois
    // Un bloc déjà visible au chargement attend la fin de l'arrivée du titre (classe .intro de headline-reveal).
    const wait=root.classList.contains('intro')?Math.max(0,800-performance.now()):0;
    setTimeout(()=>{
      node.classList.add('is-revealed');
      if(node.dataset.reveal==='steps')setTimeout(()=>node.classList.add('reveal-done'),1000);
    },wait);
  }),{rootMargin:'0px 0px -10% 0px',threshold:0});
  document.querySelectorAll('[data-reveal]').forEach(n=>io.observe(n));
  root.classList.add('reveal-ready'); // en dernier, dans le script de fin de <body> : avant le premier affichage
}
```

`threshold:0` avec une marge basse de 10 % déclenche dès que le haut du bloc entre à l'écran. Un seuil en pourcentage (`0.2`) sur une section très haute (une frise sur téléphone) laisserait le visiteur faire défiler un grand espace vide avant l'apparition.

## 4. Variante « séquence » (frise, graphique, étapes)

Pour un bloc qui se construit (axe qui se trace, colonnes qui descendent, cartes étape par étape), anime ses parties avec des délais, puis remets les délais à zéro (`reveal-done`) pour que les survols restent instantanés ensuite :

```css
@media(min-width:761px){
  .reveal-ready .timeline .axis{border-bottom-color:transparent}
  .reveal-ready .timeline .axis::after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:2px;background:currentColor;transform-origin:left center;transition:transform .5s var(--ease-in-out) .1s}
  .reveal-ready .timeline:not(.is-revealed) .axis::after{transform:scaleX(0)}
  .reveal-ready .timeline .item{transition:opacity .45s var(--ease-out),transform .45s var(--ease-out);transition-delay:calc(var(--step) * 40ms + .2s)}
  .reveal-ready .timeline:not(.is-revealed) .item{opacity:0;transform:translateY(10px)}
  .reveal-ready .timeline.reveal-done .item{transition:opacity var(--dur-mid) var(--ease-out);transition-delay:0s}
}
```

Sur téléphone, quand la frise devient une simple liste, garde seulement l'apparition du bloc entier : une cascade sur 15 cartes empilées serait invisible ou trop longue.

## Pièges connus

- Un élément en `display:none` (vue masquée) n'est pas observé comme visible : il se révélera quand sa vue s'affichera, c'est le comportement voulu.
- Une animation CSS (`@keyframes`) redémarre quand un élément masqué réapparaît ; une transition déclenchée par une classe (`is-revealed`) ne se rejoue pas. Préfère la classe pour les apparitions au défilement.
- Ne combine pas parallaxe, zoom et apparition : un seul mouvement, court (0,5 s au plus), sur une courte distance (12 px). Décalage entre éléments : 40 ms, et moins de 0,3 s au total pour toute une série.

## Vérifications

- Faire défiler jusqu'à chaque temps fort : il apparaît une fois, n'est jamais vide plus d'une fraction de seconde.
- JavaScript désactivé : tout est visible. Impression : tout est visible.
- Avec `prefers-reduced-motion: reduce` : rien n'est caché, rien ne bouge.
- Grand écran où le deuxième bloc est visible au chargement : il attend la fin de l'arrivée du titre.

Exemple en production : `index.html` du portfolio, attributs `data-reveal` de l'accueil (frise, étude de cas Auto-Mission, présentation, exploration) et bloc « V14 — Mouvement » (section 2).
