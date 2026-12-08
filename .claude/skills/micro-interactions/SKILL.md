---
name: micro-interactions
description: Ajoute ou harmonise des micro-interactions sobres — une seule réaction par élément au survol, au focus ou au clic (flèche qui avance, couleur qui change, bouton qui s'enfonce, case qui se coche, compteur qui réagit, indicateur « en train d'écrire », panneau qui s'ouvre et se ferme, éléments liés mis en valeur). Utilise ce skill dès qu'on parle d'effets de survol, de hover, de retours visuels au clic, de boutons ou de cartes « plus vivants », d'interactions, ou d'harmoniser les transitions et animations d'un site, même sans le mot « micro-interaction ».
---

# Micro-interactions : une seule réaction par élément

Une micro-interaction répond à un geste du visiteur et lui dit **ce qui va se passer** (cet élément est cliquable, ce bouton a été pressé, ma sélection est prise en compte). Empiler plusieurs effets sur un même élément (soulèvement + ombre + zoom + couleur) brouille ce message et donne l'impression d'un modèle de site générique. D'où la règle : **une réaction par élément**, avec les mêmes durées partout.

## 1. Faire l'inventaire

Avant d'ajouter quoi que ce soit, liste les réactions existantes :

```bash
grep -oE "[^{}]*:hover[^{]*\{[^}]*\}" index.html styles/*.css | cut -c1-200
grep -oE "transition:[^;}]*" index.html | sort | uniq -c | sort -rn
```

Note pour chaque type d'élément ce qui change au survol. Si un élément cumule plusieurs effets, garde celui qui porte le sens et retire les autres. Si les durées varient (0,15 s, 0,16 s, 0,18 s…), remplace-les par les variables communes.

## 2. Le socle

```css
:root{--ease-out:cubic-bezier(.22,.7,.2,1);--dur-press:.1s;--dur-fast:.15s;--dur-mid:.25s;--dur-slow:.4s}
```

`--dur-press` pour l'enfoncement d'un bouton, `--dur-fast` pour un survol ou une couleur, `--dur-mid` pour un déplacement ou une ouverture, `--dur-slow` pour un changement de vue. N'anime que `transform`, `opacity`, `color`, `background-color` et `border-color` : ce sont les propriétés qui restent fluides.

## 3. Choisir la réaction

| Élément | Réaction unique | Pourquoi |
|---|---|---|
| Bouton | couleur de fond au survol ; léger enfoncement au clic (`scale:.97`) | le clic doit se sentir, le survol rester calme |
| Carte cliquable avec flèche | la flèche avance de 4–5 px (la bordure prend la couleur d'accent comme état) | montre la direction où l'on va |
| Lien dans un texte | le soulignement se renforce | reste lisible, ne bouge pas la mise en page |
| Case à cocher | petit rebond quand elle se coche | confirme que le choix est pris |
| Compteur de sélection | rebond à chaque changement | relie l'action à son résultat |
| Attente d'une réponse | trois points qui pulsent | montre que quelque chose se passe |
| Panneau (chat, menu) | s'ouvre depuis son bouton, se ferme plus vite | relie le panneau à ce qui l'a ouvert |
| Élément d'un groupe lié (frise, tableau) | les éléments liés restent nets, les autres s'estompent | révèle une relation dans les données |

```css
.btn{transition:background-color var(--dur-fast) var(--ease-out),color var(--dur-fast) var(--ease-out),scale var(--dur-press) var(--ease-out)}
.btn:active:not(:disabled){scale:.97}
@media(prefers-reduced-motion:reduce){.btn:active{scale:none}}
.card{transition:border-color var(--dur-mid) var(--ease-out)}
.card-arrow{display:inline-block;transition:transform var(--dur-mid) var(--ease-out)}
@media(hover:hover){ /* évite l'état « collé » après un appui sur écran tactile */
  .card:hover{border-color:var(--accent)}
  .card:hover .card-arrow{transform:translateX(5px)}
}
.card:focus-visible .card-arrow{transform:translateX(5px)} /* même retour au clavier */

@keyframes mi-pop{0%{transform:scale(.85)}60%{transform:scale(1.12)}100%{transform:none}}
.motion input[type=checkbox]:checked{animation:mi-pop .26s var(--ease-out)}
.motion .count.bump{animation:mi-pop .3s var(--ease-out)}
```

Utilise la propriété `scale` plutôt que `transform:scale()` pour l'enfoncement : elle s'ajoute à un éventuel `transform` déjà posé sur le bouton (centrage, animation d'entrée) au lieu de l'écraser.

Pour rejouer une animation sur le même élément (compteur), retire la classe, force un recalcul, puis remets-la :

```js
count.classList.remove('bump');void count.offsetWidth;count.classList.add('bump');
```

## 4. Indicateur d'attente (chatbot, formulaire)

Affiche-le seulement si l'attente est réelle (appel réseau), masque-le aux lecteurs d'écran et signale l'attente avec `aria-busy` sur la zone qui recevra la réponse :

```js
const typing=document.createElement('div');typing.className='typing';typing.setAttribute('aria-hidden','true');
for(let i=0;i<3;i++)typing.append(document.createElement('span'));
thread.append(typing);thread.setAttribute('aria-busy','true');
const stop=()=>{typing.remove();thread.removeAttribute('aria-busy');};
// appeler stop() dès la réponse reçue, en cas d'erreur et dans le finally
```

```css
@keyframes mi-dot{0%,80%,100%{opacity:.3;translate:0 0}40%{opacity:1;translate:0 -3px}}
.typing{display:inline-flex;gap:5px;padding:14px 16px}
.typing span{width:6px;height:6px;border-radius:50%;background:currentColor;animation:mi-dot 1s ease-in-out infinite}
.typing span:nth-child(2){animation-delay:.15s}.typing span:nth-child(3){animation-delay:.3s}
@media(prefers-reduced-motion:reduce){.typing span{animation:none;opacity:.6}}
```

## 5. Ouvrir et fermer un panneau

Un panneau masqué par `hidden` (donc `display:none`) peut s'animer dans les deux sens en CSS seul. `@starting-style` donne l'état de départ à l'ouverture, `transition-behavior:allow-discrete` (ici `display … allow-discrete`) garde le panneau affiché le temps de la fermeture. La fermeture est plus courte que l'ouverture : le visiteur a déjà décidé, il ne doit pas attendre.

```css
.panel{transform-origin:bottom right; /* le coin du bouton qui l'ouvre */
  transition:opacity 200ms var(--ease-out),translate 200ms var(--ease-out),scale 200ms var(--ease-out),display 200ms allow-discrete}
.panel[hidden]{opacity:0;translate:0 8px;scale:.98;transition-duration:150ms}
@starting-style{.panel{opacity:0;translate:0 8px;scale:.98}}
@media(prefers-reduced-motion:reduce){.panel,.panel[hidden]{transition:none}}
```

Cela fonctionne aussi avec une règle globale `[hidden]{display:none!important}` : dans la cascade, une transition en cours l'emporte sur `!important`. Vérifie-le quand même par une mesure (panneau encore affiché ~60 ms après la fermeture, masqué après ~300 ms). Les navigateurs sans `@starting-style` affichent et masquent le panneau sans animation.

## 6. Mettre en valeur des éléments liés (motif avancé)

Quand des éléments partagent une même période, catégorie ou ligne de données, le survol de l'un peut laisser nets ceux qui lui sont liés et estomper les autres. C'est une seule réaction (l'estompage), mais elle raconte quelque chose. Exemple avec des cartes placées par colonnes de grille `--s`/`--e` : deux cartes sont liées si leurs intervalles se chevauchent.

```js
const items=[...grid.querySelectorAll('.item')];
const range=n=>[parseFloat(n.style.getPropertyValue('--s')),parseFloat(n.style.getPropertyValue('--e'))];
const show=item=>{
  grid.classList.toggle('has-step',!!item);
  const [s,e]=item?range(item):[0,0];
  items.forEach(o=>{const [os,oe]=range(o);o.classList.toggle('is-step',!!item&&os<e&&s<oe);});
};
grid.addEventListener('pointerover',ev=>{if(ev.pointerType==='mouse')show(ev.target.closest('.item'));});
grid.addEventListener('pointerleave',()=>show(null));
grid.addEventListener('focusin',ev=>show(ev.target.closest('.item')));
grid.addEventListener('focusout',ev=>{if(!grid.contains(ev.relatedTarget))show(null);});
```

```css
@media(hover:hover){.grid .item{transition:opacity var(--dur-mid) var(--ease-out)}.grid.has-step .item:not(.is-step){opacity:.42}}
```

## À éviter

- Soulèvement + ombre + zoom sur la même carte ; effets de survol sur des éléments non cliquables.
- Animations en boucle permanentes (un appel à l'attention se limite à 2–3 répétitions, et **une fois par visite** : mémorise-le dans `sessionStorage` pour ne pas le rejouer à chaque page ou rechargement).

```js
try{if(sessionStorage.getItem('callSeen'))button.classList.add('is-seen');else sessionStorage.setItem('callSeen','1');}catch(e){}
```
```css
.launcher.is-seen::after{animation:none}
```

- Un champ de saisie en dessous de 16 px sur téléphone : iOS zoome sur la page à la prise de focus, ce qui casse la mise en page d'un panneau. Mets `font-size:16px` aux champs sous ~930 px.
- Curseurs personnalisés, effets « magnétiques », parallaxe au survol.

## Vérifications

- Chaque élément cliquable a exactement une réaction au survol, la même au focus clavier (`:focus-visible`).
- Sur écran tactile (`hover:none`), rien ne reste bloqué dans l'état survolé.
- Avec `prefers-reduced-motion: reduce`, les mouvements disparaissent ; les changements de couleur peuvent rester.
- Audit d'accessibilité inchangé (contraste des états survolés compris).

Exemple en production : `index.html` du portfolio, bloc « V14 — Mouvement » (section 4), fonction `stepHighlight` et indicateur d'attente de `chatbot/chat.js`.
