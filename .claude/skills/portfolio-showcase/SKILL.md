---
name: portfolio-showcase
description: Enchaîne les projets d'un portfolio (accueil → liste → thème → fiche → retour) avec des transitions fluides grâce à l'API View Transitions — la page glisse dans le sens de la navigation et le titre de la carte cliquée devient celui de la fiche ouverte. Utilise ce skill pour tout site, portfolio ou application d'une page où l'on veut des transitions entre vues ou entre pages, un effet de carte qui « s'ouvre », un passage fluide d'un projet à l'autre, ou rendre une navigation « moins sèche », même si l'utilisateur ne cite pas View Transitions.
---

# Portfolio showcase : des projets enchaînés sans coupure

Quand un clic remplace un bloc par un autre d'un coup, le visiteur perd le fil : d'où vient cette page, suis-je allé plus loin ou revenu en arrière ? Une transition répond à ces deux questions : **la direction** (on avance vers la droite, on revient vers la gauche) et **la continuité** (le titre de la carte cliquée devient celui de la fiche).

L'API View Transitions fait le travail : le navigateur photographie l'état avant, applique la modification, puis anime entre les deux. Sans prise en charge, le changement reste instantané, sans rien casser.

## 1. Repérer les changements de vue

Liste toutes les fonctions qui changent ce qui est affiché : changement de vue (`setView`), ouverture d'une fiche (`showDetail`), retour, affichage de résultats, navigation par l'historique (`popstate`, `hashchange`). Chacune doit passer par **un seul** utilitaire.

Pour un site à plusieurs pages HTML (pas une application d'une page), une seule règle CSS suffit sur chaque page, au lieu de ce qui suit :

```css
@view-transition{navigation:auto}
```

## 2. L'utilitaire

```js
const docEl=document.documentElement;
let instantScroll=false;
const motionOn=()=>docEl.classList.contains('motion'); // posée dans le <head> si les animations sont autorisées
function runViewTransition(update,{dir='forward',from=null,to=null}={}){
  if(!document.startViewTransition||!motionOn()){update();return;}
  docEl.dataset.navDir=dir;docEl.classList.add('vt-active');
  if(from)from.style.viewTransitionName='vt-title';          // l'élément de départ du morphing
  const t=document.startViewTransition(()=>{
    if(from)from.style.removeProperty('view-transition-name');
    instantScroll=true;
    try{update();}finally{instantScroll=false;}
    const target=typeof to==='function'?to():to;            // l'élément d'arrivée n'existe qu'après la mise à jour
    if(target)target.style.viewTransitionName='vt-title';
  });
  t.ready.catch(()=>{});
  t.finished.catch(()=>{}).finally(()=>{
    docEl.classList.remove('vt-active');delete docEl.dataset.navDir;
    document.querySelectorAll('[style*="view-transition-name"]').forEach(n=>n.style.removeProperty('view-transition-name'));
  });
}
```

Le défilement vers la nouvelle vue doit être **instantané pendant la mise à jour**, sinon le navigateur photographie l'état avant la fin du défilement. Attention : si la page a `scroll-behavior:smooth`, `behavior:'auto'` reste doux ; il faut `'instant'` :

```js
function goTo(node){node.scrollIntoView({block:'start',behavior:instantScroll?'instant':matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}
```

## 3. La direction

Donne une profondeur à chaque vue (accueil 0, liste 1, thème 2, fiche 3) et compare avec la précédente : plus profond = `forward`, moins profond = `back`, égal = `lateral` (simple fondu).

```js
let lastDepth=null;
function setView(view,focus){
  const depth=navDepth(view),previous=lastDepth;lastDepth=depth;
  if(focus&&previous!==null)runViewTransition(()=>applyView(view,focus),{dir:depth>previous?'forward':depth<previous?'back':'lateral'});
  else applyView(view,focus); // chargement initial : pas de transition
}
```

## 4. Le style des transitions

Les éléments qui ne doivent pas glisser (navigation, colonne latérale, boutons flottants, fenêtre de chat ouverte) reçoivent leur propre nom **seulement pendant la transition** : ils restent immobiles pendant que la page glisse.

```css
@keyframes vt-out-left{to{opacity:0;transform:translateX(-8px)}}
@keyframes vt-in-right{from{opacity:0;transform:translateX(8px)}}
@keyframes vt-out-right{to{opacity:0;transform:translateX(8px)}}
@keyframes vt-in-left{from{opacity:0;transform:translateX(-8px)}}
@keyframes vt-fade-out{to{opacity:0}}
@keyframes vt-fade-in{from{opacity:0}}
.vt-active .topnav{view-transition-name:vt-nav}
@media(min-width:931px){.vt-active .sidebar{view-transition-name:vt-sidebar}} /* seulement quand elle est une colonne fixe */
.vt-active .floating-button{view-transition-name:vt-floating}
::view-transition-old(root){animation:vt-out-left .25s var(--ease-out) both}
::view-transition-new(root){animation:vt-in-right .25s var(--ease-out) both}
html[data-nav-dir="back"]::view-transition-old(root){animation-name:vt-out-right}
html[data-nav-dir="back"]::view-transition-new(root){animation-name:vt-in-left}
html[data-nav-dir="lateral"]::view-transition-old(root){animation-name:vt-fade-out}
html[data-nav-dir="lateral"]::view-transition-new(root){animation-name:vt-fade-in}
::view-transition-group(vt-title){animation-duration:.25s;animation-timing-function:var(--ease-out)}
```

Garde des durées courtes et identiques dans les deux sens : 0,25 s pour la sortie comme pour l'entrée, avec un glissement de 8 px (V16, échelle transitions.dev). Un changement de page côte à côte se lit comme un seul geste réversible : on ne sépare pas sortie et entrée. Au-delà de 0,35 s, une navigation répétée paraît lente.

## 5. Le morphing de la carte

À l'ouverture : `from` = titre de la carte cliquée, `to` = titre de la fiche. Au retour, l'inverse.

```js
button.addEventListener('click',()=>runViewTransition(()=>showDetail(p),{dir:'forward',from:button.querySelector('.card-title'),to:()=>detailRoot.querySelector('h2')}));
```

## Pièges connus

- **`popstate` et `hashchange` arrivent tous les deux** pour un même lien d'ancre : deux transitions démarrent, la seconde annule la première et rien ne s'anime. Ignore une mise à jour si le hash n'a pas changé depuis la dernière (`lastSyncedHash`), et mets cette valeur à jour aussi après chaque `pushState` ou `replaceState`.
- **Deux éléments portant le même nom** font échouer la transition (la mise à jour s'applique quand même, sans animation) : retire toujours le nom de l'élément de départ dans la mise à jour, et nettoie tous les noms à la fin.
- **Une colonne latérale qui défile avec la page sur téléphone** ne doit pas être nommée sur ce format : elle resterait figée par-dessus la nouvelle vue. Place son nom dans la même media query que la mise en page à colonne fixe.
- **Ne nomme pas de grandes zones de contenu** : leur capture commence en haut de l'élément, pas à l'endroit où le visiteur regardait. Fais glisser la racine (`root`), qui correspond à l'écran visible.
- **La gestion du focus ne change pas** : continue de placer le focus sur le titre de la nouvelle vue, dans la fonction de mise à jour.
- Ne rejoue pas l'entrée en cascade des cartes au retour d'une fiche (voir `animated-gallery`) : le retour doit être plus calme que l'aller.

## Vérifications

- Captures à ~120 ms après chaque clic : la page glisse dans le bon sens, la colonne latérale ne bouge pas (sur grand écran), le titre passe de la carte à la fiche.
- Après la transition : aucun `view-transition-name` résiduel, focus sur le bon titre, bonne adresse (hash).
- Un lien d'ancre ne déclenche qu'une seule transition ; le bouton « précédent » du navigateur part dans le sens « retour ».
- Avec `reducedMotion: 'reduce'` et dans un navigateur sans l'API : changement instantané, aucune erreur.

Exemple en production : `index.html` du portfolio, fonctions `runViewTransition`, `navDepth`, `setView` et bloc « V14 — Mouvement » (section 5). Depuis la V15, le fil d'Ariane (`renderBreadcrumb`) est reconstruit dans la même mise à jour que la vue : il fait partie de l'état « après » photographié par le navigateur, et il remplace les boutons de retour empilés.
