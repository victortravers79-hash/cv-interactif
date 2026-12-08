---
name: animated-gallery
description: Fait entrer en scène une grille d'images ou de cartes, élément après élément — chaque carte arrive avec un léger décalage (60–80 ms) et son image se dévoile comme un rideau. Utilise ce skill pour les galeries, grilles de projets, catalogues, listes de cartes, résultats de recherche ou mosaïques d'images qu'on veut animer à l'apparition, faire apparaître en cascade ou rendre plus vivantes, même si le mot « galerie » n'est pas employé.
---

# Animated gallery : une grille qui entre en scène

Quand une grille apparaît d'un bloc, l'œil ne sait pas par où commencer. Une entrée en cascade **donne un ordre de lecture** (de gauche à droite, de haut en bas) et fait sentir que chaque carte est un élément distinct. L'effet doit rester court : la dernière carte doit être en place en moins d'une seconde.

## Quand la déclencher

- **À l'affichage de la grille**, pas au défilement, quand la grille est le contenu principal d'une vue qu'on vient d'ouvrir (catalogue, résultats).
- **Au défilement** (avec le skill `scroll-reveal`) quand la grille est une section parmi d'autres sur une longue page.
- **Pas au retour** d'une fiche vers sa liste : le visiteur connaît déjà ces cartes, les rejouer le ralentit.

## Le code

```css
@keyframes ag-fade-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes ag-wipe{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
.motion .gallery-enter>*{animation:ag-fade-up .5s var(--ease-out) both;animation-delay:calc(min(var(--i,0),8) * 70ms + 60ms)}
.motion .gallery-enter img{animation:ag-wipe .7s var(--ease-in-out) both;animation-delay:calc(min(var(--i,0),8) * 70ms + 160ms)}
```

`min(var(--i),8)` plafonne la cascade : au-delà de 8 éléments, les suivants arrivent ensemble, sinon une grande grille met plusieurs secondes à s'afficher.

```js
function playGallery(container){
  if(!container||!document.documentElement.classList.contains('motion'))return;
  [...container.children].forEach((child,i)=>child.style.setProperty('--i',i));
  // Retirer puis remettre la classe rejoue l'entrée sur une grille déjà construite.
  container.classList.remove('gallery-enter');void container.offsetWidth;container.classList.add('gallery-enter');
}
```

Appelle `playGallery(grille)` juste après avoir inséré les cartes (ou au moment où la grille devient visible), avec un paramètre pour l'éviter au retour :

```js
function showCards(animate=true){ /* … construire la grille … */ if(animate)playGallery(grid); }
// au retour d'une fiche : showCards(false)
```

## Bien choisir l'effet d'image

- **Rideau vertical** (`clip-path`) : sobre, ne déborde pas de la carte, fonctionne avec des illustrations comme avec des photos.
- **Léger zoom qui se pose** (`scale(1.06)` → `1`) : seulement si l'image est dans un conteneur `overflow:hidden`, sinon elle déborde sur le texte.
- Évite les rotations, les retournements de cartes et les apparitions en spirale : on regarde l'effet au lieu du contenu.

## Avec des transitions de page

Si la grille s'affiche pendant une transition View Transitions (skill `portfolio-showcase`), les deux se combinent : la page glisse pendant que les cartes arrivent. Garde la transition de page courte et discrète (fondu + 28 px) pour que la cascade reste lisible.

## Vérifications

- Capture à ~150 ms et ~250 ms après l'affichage : la première carte est presque en place, les suivantes arrivent dans l'ordre.
- La dernière carte est en place en moins d'une seconde.
- Retour depuis une fiche : pas de seconde cascade.
- Avec `prefers-reduced-motion: reduce` : grille affichée immédiatement (pas de classe `.motion`).
- Les cartes restent cliquables et focalisables pendant l'animation.

Exemple en production : `index.html` du portfolio, fonction `playGallery` (grille des thématiques, liste des réalisations, trois résultats de la sélection) et bloc « V14 — Mouvement » (section 3). Depuis la V15, ces cartes n'ont plus d'image : seule l'entrée décalée reste, ce qui montre que l'effet tient sans visuel. Le rideau d'image ne sert que si la carte porte une vraie image.
