# CV interactif — Victor Travers · V16

**Site public :** https://victortravers79-hash.github.io/cv-interactif/

Version **V10.9**, destinée à permettre aux recruteurs de découvrir les expériences professionnelles de Victor Travers (marketing, droit des assurances, souscription, sinistres, veille et IA).

## Accueil dynamique (décembre 2026)

Le site a désormais deux entrées :

- **`index.html` — l’accueil dynamique.** Page de présentation animée : titre à mots tournants, bandeau défilant (compétences en grand, entreprises du parcours en petit), quatre réalisations phares en cartes qui s’empilent au défilement, expertises dépliables menant aux 14 pages, frise du parcours en trois bandes (la même que celle du portfolio interactif), puis contact et chatbot. Défilement fluide avec Lenis (`assets/vendor/lenis/`, licence MIT) ; animations GSAP et ScrollTrigger déjà présents dans `assets/vendor/gsap/`. Sous « réduire les animations », tout reste immobile et lisible.
- **`interactif.html` — le portfolio interactif (ancien accueil).** Sélection par critères, vue Formation, catalogue et fiches `#projet-…`. Son contenu est inchangé ; seuls l’adresse canonique et le titre de l’onglet ont changé. Les liens « Voir dans le portfolio interactif » des pages de réalisations, le lien « Formation » de leur menu et les liens du chatbot y mènent.

`tools/build_seo.py` lit maintenant les réalisations dans `interactif.html` (tableaux `proofs` et `catalogueGroups`), y met à jour les blocs `pages-statiques`, et écrit les données structurées de l’accueil (`ld-home`) dans `index.html`. Le sitemap compte une adresse de plus (`interactif.html`).

**Relecture « recruteur » (décembre 2026).**

- 12 réalisations au lieu de 14 : la fiche « Pratique contractuelle et réglementaire » doublait les fiches Groupama et MAIF VIE ; son contenu y est repris. Son ancienne adresse renvoie vers la liste des réalisations.
- L’étude de cas phare s’appelle partout « Audit complet d’un produit d’assurance auto de la MAIF », à l’adresse `realisations/audit-produit-assurance-auto-maif/`. Le nom du contrat n’apparaît plus, et aucun chiffre du produit n’est publié : seuls les constats et la démarche. L’ancienne adresse renvoie vers la nouvelle (`REDIRECTS` dans `tools/build_seo.py`).
- Postes visés harmonisés partout : chargé de projets ou d’études marketing en assurance, avec le marché des associations et des collectivités comme fil rouge.
- Fiches allégées : chiffres décoratifs retirés, qualités variées, précautions gardées seulement quand elles apportent une information. Nouveau champ facultatif `example` (titre, texte, lien vers une autre fiche) pour un exemple concret ; `nuance` et `kpis` peuvent rester vides.
- `tools/build_seo.py` recopie désormais les réalisations dans la base du chatbot (`chatbot/backend/src/knowledge.js`). Le worker doit être redéployé pour que le chatbot en ligne en tienne compte.

**Sans date de disponibilité.** Le site n’annonce plus de date de prise de poste : ni dans les deux accueils, ni dans la frise, ni dans les pages de réalisations, `llms.txt`, les données structurées, les réponses du chatbot ou l’image de partage (`assets/og-portfolio.jpg`, frise 2016 → 2026). Il n’y a donc rien à remettre à jour avec le temps. Les réponses du chatbot en ligne ne changent qu’après un nouveau déploiement du worker Cloudflare (`chatbot/backend`).

## Expérience recruteur

- La page d'accueil annonce explicitement la recherche d'un poste en **marketing dans l'assurance**, sans date, avec accès direct à l'email et au téléphone.
- Le bouton du chatbot est une pastille en bas à droite sur ordinateur et une icône ronde sur téléphone ; les réponses proposent des liens vers les réalisations associées lorsque le backend les fournit.
- Navigation au clavier améliorée : lien d'évitement, repères de focus et accès direct aux fiches par le fragment `#projet-ID`.


- La page d'accueil propose deux grandes cartes cliquables : **« Voir mes Expériences et Projets »** et **« Sélectionner vos critères »**.
- Les deux modes sont de véritables vues distinctes : un seul parcours est affiché à la fois. Un fil d’Ariane (Accueil / Réalisations / thématique / réalisation) permet de remonter d’un ou plusieurs niveaux.
- Le parcours libre commence par un **choix intermédiaire de quatre thématiques**, sous forme de cartes. Une fois la thématique choisie, seules ses réalisations sont présentées (respectivement 5, 4, 2 et 3), sous forme de cartes avec entreprise et contexte, titre complet, description contextualisée et accès à la fiche détaillée. Aucun tag, pastille de mots-clés ou indicateur chiffré isolé.
- Le parcours par critères propose la sélection de compétences techniques (sans soft skills), puis exactement **trois cartes personnalisées** pour mettre en valeur les expériences pertinentes.
- Les liens `#realisations` et `#selectionArea` ouvrent les parcours correspondants ; `#theme-marketing`, `#theme-risques`, `#theme-droit` et `#theme-innovation` ouvrent directement une thématique. Le retour vers les quatre choix et la navigation arrière sont pris en charge.
- Fiches fondées sur les expériences et réalisations documentées, leurs méthodes, leurs résultats et leurs limites, y compris le mémoire de Master en droit des assurances.
- Bouton facultatif « Une question sur mon parcours ? » ouvrant un chatbot IA.
- Réponses rédigées à la première personne, dans un ton factuel, avec indication explicite dans l'interface qu'elles sont générées par une IA.
- Photos, CV PDF et coordonnées de contact.

Les quatre cartes de thématiques listent les réalisations qu’elles contiennent, sous une illustration en bandeau (retirée en V15, rétablie en V16.1 aux couleurs du site ; fichiers dans `assets/themes/`).

- Les quatre formations sont **visibles directement sur la page d’accueil**, avec leurs intitulés, établissements et dates. Le résumé est sur deux colonnes sur ordinateur et une colonne sur mobile, sans créer un troisième choix principal.
- Chaque formation présente désormais **des matières issues des programmes publics** et **leur apport contextualisé au parcours professionnel dans l'assurance**. L’accueil reste synthétique ; la vue Formation explique le cursus et donne un lien vers la page officielle IFPASS/Université de Poitiers/IUT. Les maquettes ont pu évoluer depuis les années de formation ; aucune compétence de management ou de décision non attestée n’est revendiquée.
- Rubrique **Formation** accessible depuis le menu (ordinateur et mobile) et depuis le pied de page, sans créer un troisième choix principal sur l'accueil.
- Présentation chronologique de **4 formations** avec leurs noms officiels, établissements et années : DUT GEA (IUT de Niort, 2016–2018), Licence de droit des assurances (Pôle Universitaire de Niort, 2018–2021), Master de droit des assurances (Pôle Universitaire de Niort, 2021–2023) et titre RNCP Bac+5 « Management du Marketing et de la Relation Client en Assurance » (IFPASS & ICD Business School, 2024–2026).
- Accès direct à l'étude de cas du mémoire de Master depuis la formation (fragment `#memoire`), avec retour vers la thématique droit. Le titre RNCP est distingué des diplômes universitaires.

- **Aperçu LinkedIn :** métadonnées Open Graph et image JPEG 1200 × 630 hébergée dans `assets/og-portfolio.jpg`. Un rafraîchissement LinkedIn Post Inspector peut être nécessaire lors du premier partage.

## Référencement (SEO) et moteurs IA (GEO)

- Chaque réalisation a sa propre page statique dans `realisations/<adresse>/`, avec titre court, description, adresse canonique, balises de partage (Open Graph) et données structurées (`CreativeWork`, fil d’Ariane). Une page d’ensemble, `realisations/`, les regroupe par thématique.
- L’accueil déclare un `ProfilePage` relié à la fiche `Person` (formations, diplômes, domaines de compétence, LinkedIn) et à la liste des réalisations ; un index des 12 pages, lisible sans JavaScript, figure dans le pied de page (bloc dépliable « Les 14 réalisations, une page chacune »), et chaque fiche interactive propose un lien « Page dédiée à partager ».
- `sitemap.xml` liste les 18 adresses ; `llms.txt` résume le profil pour les assistants IA et `llms-full.txt` contient le texte intégral des réalisations.
- **Après toute modification d’une réalisation dans `interactif.html`, relancer** `python3 tools/build_seo.py` : le script régénère les pages, le sitemap, les fichiers `llms*.txt`, les blocs du portfolio interactif situés entre les repères `pages-statiques` et les données structurées de l’accueil (`index.html`). Ne pas changer une adresse déjà publiée.
- Le script reproduit aussi l’habillage « dossier numérique » des pages (icônes, en-tête de dossier, bouclier) : sa sortie est identique aux pages publiées, aux dates près.
- Données structurées enrichies : la fiche `Person` relie formations, diplômes (avec l’établissement qui les délivre), entreprises du parcours (MAIF, MAIF VIE, Groupama, MAPA), CV PDF et les 12 réalisations (`workExample`) ; chaque réalisation indique l’organisation concernée et sa période.
- `llms.txt` commence par un bloc « En bref » (postes recherchés, ville, formations, résultats mesurés, contact) repris des textes du site.
- Balise `robots` autorisant les extraits longs et les grandes images ; page `404.html` (non indexée) qui renvoie vers l’accueil et les réalisations ; propriétés du CV PDF renseignées (titre, auteur, sujet, mots-clés, langue).

## V16 — audit design (Impeccable et transitions.dev)

Objectif : un seul système de design pour toutes les pages, des animations plus courtes et un téléphone plus confortable. Corrections issues d'un audit Impeccable (accessibilité, performance, styles, mobile, cohérence) et d'une revue des animations avec l'échelle de transitions.dev.

- **Système de design commun.** Nouveau fichier `assets/commun.css`, chargé par l'accueil et par les 15 pages de `realisations/` : polices, couleurs, tailles de texte, arrondis, durées d'animation et en-tête. L'ancien thème (police Inter, palette cyan/violet/vert, ombres) et les règles d'en-tête empilées depuis la V10 sont supprimés de `index.html`.
- **Couleurs.** Huit couleurs de texte au lieu de 22 (encre, ardoise, sarcelle, ambre et leurs variantes foncées). Les pastilles de fréquence des KPI suivent les couleurs de la frise (plus de violet).
- **Typographie.** Huit tailles de texte (12, 13, 14, 15, 16, 17, 19 et 23 px) et cinq tailles de titres fluides ; plus rien sous 12 px (dates de la frise à 11,5 px, « Me contacter » à 10 px sur téléphone auparavant).
- **Arrondis.** Trois valeurs : 4 px, 6 px et pilule.
- **En-tête identique partout.** « Victor Travers / Portfolio » sur toutes les pages (au lieu de « CV interactif » sur l'accueil), même largeur (le logo ne se décale plus de 48 px), mêmes liens, même bouton. Le modèle des pages statiques est dans `tools/build_seo.py`.
- **Animations.** Arrivée de l'accueil en moins d'une seconde (1,4 s auparavant) ; apparition au défilement en 0,5 s sur 12 px ; frise avec 40 ms d'écart entre colonnes (dernière carte à ~0,9 s au lieu de ~1,4 s) ; changement de vue symétrique de 0,25 s avec 8 px de glissement (0,16 s / 0,28 s et 28 px auparavant) ; panneau du chatbot ouvert en 0,25 s ; fondu de bordure rétabli sur « Me contacter » et les deux cartes du bas ; même courbe partout. Les skills `.claude/skills/` sont mis à jour.
- **Téléphone.** La bulle du chatbot reste masquée tant que le haut de l'accueil est à l'écran (elle cachait le 4ᵉ chiffre ; l'accueil a son propre bouton chatbot). Liens du menu, du pied de page, du fil d'Ariane et des listes : zone de clic d'au moins 44 px de haut.
- **Nettoyage.** `test-chatbot.html` supprimé ; ancien dégradé violet du bouton du chatbot retiré de `chatbot/chat.css`.

Contrôles : axe-core sans erreur (accueil, page des réalisations et une fiche, ordinateur et téléphone), aucun débordement horizontal à 320 px, aucune erreur JavaScript.

### V16.1 — illustrations et photo de contact

Commit séparé, pour pouvoir revenir au choix de la V15 (thématiques sans illustrations, contact sans seconde photo) en annulant ce seul commit.

- Les quatre illustrations de `assets/themes/` reviennent en bandeau sur les cartes des thématiques (accueil, vue Réalisations) et en tête de chaque thématique de `realisations/`. Celles du droit (violet) et de l'innovation (rose et jaune) sont recolorées aux couleurs du site.
- La photo `assets/portrait-contact.webp` illustre le bloc « Parlons de votre besoin » : colonne de droite sur ordinateur, au-dessus du texte sur téléphone. Chargement différé.

## V15 — refonte de la mise en page

Objectif : une page plus calme, qui se lit d'un seul tenant, sur ordinateur comme sur téléphone.

- **Une seule colonne.** La colonne sombre de droite est supprimée. La photo (pull noir), le nom et la ville passent dans l'en-tête de l'accueil ; le texte de présentation devient la section « Ce que je peux apporter à votre équipe », avec un dépliant « En savoir plus sur mon parcours et ma méthode ».
- **Accueil.** Titre raccourci (« Analyse de performance et marketing des offres en assurance. ») ; la vision transversale passe dans le texte d'introduction. Un bouton principal, le bouton du chatbot, puis des liens.
- **Navigation.** Un fil d'Ariane remplace les boutons « ← » empilés (`renderBreadcrumb`). Chaque changement de vue ramène en haut, menu et fil visibles. Sur téléphone, le fil se réduit au niveau parent.
- **Boutons.** Trois styles seulement : principal (plein), secondaire (contour), lien (souligné). La flèche « ↗ » est réservée aux liens externes ou qui s'ouvrent dans un nouvel onglet.
- **Catalogue et fiches.** Plus d'illustrations ni d'icônes : chaque thématique liste ses réalisations. Cartes séparées par des filets plutôt que par des cadres. Fiche détaillée sans cadres emboîtés, texte plus grand, chiffres présentés sur des filets.
- **Frise.** Le HTML est regroupé par période (`ol.tl-periods > li.tl-period > ul.tl-steps > li.tl-item`). Sur ordinateur, trois bandes alignées en haut ; sur téléphone, une liste chronologique où chaque étape porte son étiquette (Formation, Expérience professionnelle, Projet et engagement).
- **Liens de la frise (V15.1).** Chaque réalisation liée devient un pavé blanc avec une pastille flèche aux couleurs de la bande, sous l'intitulé « À découvrir » (« Réalisations à découvrir » sur téléphone). Au survol, le pavé prend la couleur de la bande et la flèche avance. Sur téléphone, chaque pavé fait au moins 46 px de haut.
- **Sélection par compétences.** Numéros 01/02/03 retirés des catégories.
- **Contact et pied de page.** Bloc de contact clair, sans seconde photo. Pied de page court : rappel du nom, liens utiles et index des 12 pages statiques (conservé pour le référencement).
- **Téléphone.** Le menu vient en premier, puis un en-tête compact (photo, nom, ville, titre). Le bouton rond du chatbot s'efface quand on descend dans la lecture et revient dès qu'on remonte.

Le code est dans le bloc CSS « V15 » de `index.html` et à la fin de `chatbot/chat.css`. `tools/build_seo.py` reste compatible : les repères `pages-statiques` sont désormais dans le pied de page.

## V14 — mouvement et transitions

Cinq effets, chacun décrit par un skill réutilisable dans `.claude/skills/` (il suffit de taper `/nom-du-skill` dans Claude Code sur ce dépôt) :

- **headline-reveal** : la photo se dévoile, puis le titre de l'accueil monte ligne par ligne, suivi du texte, des chiffres et des boutons (une fois par visite, moins de 1,2 s).
- **scroll-reveal** : l'accueil en trois temps au défilement : la frise (l'axe se trace, les cartes arrivent étape par étape), l'étude de cas de l'audit auto, puis les deux portes d'entrée du portfolio.
- **animated-gallery** : les cartes des thématiques, des réalisations et des trois résultats entrent l'une après l'autre.
- **micro-interactions** : une seule réaction par élément (flèche qui avance, bouton qui s'enfonce, case qui rebondit, compteur qui réagit), survol d'une carte de la frise qui fait ressortir les étapes menées en parallèle, trois points pendant que le chatbot rédige.
- **portfolio-showcase** : transitions entre les vues (la page glisse dans le sens de la navigation, le titre de la carte cliquée devient celui de la fiche), avec l'API View Transitions ; changement instantané dans les navigateurs qui ne la prennent pas en charge.

Ajustements :

- Transitions de vue raccourcies (0,16 s en sortie, 0,28 s en entrée) pour qu'une navigation répétée reste vive.
- Frise : sur les écrans où elle dépasse (jusqu'à ~1 300 px de large), deux flèches et un dégradé à droite signalent la suite ; sur grand écran, elle tient sans défilement. Sur téléphone, le nom de chaque colonne (Formation, Expériences…) reste visible en haut pendant le défilement.
- Chatbot : la fenêtre s'ouvre depuis son bouton et se ferme plus vite qu'elle ne s'ouvre ; le bouton n'attire l'attention qu'une fois par visite ; le champ de saisie passe à 16 px sur téléphone pour éviter le zoom automatique d'iOS.
- Ancien code de navigation par périodes de la frise supprimé (il ne servait plus).

Garde-fous : rien ne bouge si le visiteur a demandé moins d'animations dans son système ; sans JavaScript, tout le contenu reste visible ; seuls `transform`, `opacity`, `clip-path` et les couleurs sont animés. Le code est dans le bloc CSS « V14 — Mouvement » et les fonctions `runViewTransition`, `playGallery`, `revealHeadline`, `stepHighlight` et `timelineOverflow` de `index.html`.

## V13 — chatbot plus visible et frise en couleurs

- Bouton du chatbot en sarcelle avec un liseré blanc, lisible sur la colonne de profil sombre comme sur le fond clair ; il reste en grand format sur ordinateur et ne se réduit plus au défilement (seulement sur mobile).
- Signal discret au chargement (trois pulsations), désactivé si l'utilisateur limite les animations.
- Nouveau bouton « Poser une question au chatbot IA » dans le haut de page, à côté de la prise de contact ; à la fermeture, le focus revient au bouton qui a ouvert le chatbot.
- Frise : une couleur par catégorie (formation en bleu, expériences professionnelles en sarcelle, projets personnels en ocre) appliquée à l'étiquette de la ligne, au bandeau de fond, aux cartes, aux dates et aux liens. Tous les textes respectent le contraste WCAG AA.
- Frise par étapes : une colonne par période du parcours et une seule rangée par catégorie. Chaque alternance est alignée sur la formation suivie en parallèle (Master 2 et Groupama, titre RNCP et MAIF), le Master est donc présenté en deux années. Chaque carte porte une courte description du poste ou de la formation, le type de contrat (CDD ou alternance) et ses dates exactes ; le CDD Groupama (juin–août 2022) et l'alternance Groupama (2022–2023) sont distincts.
- Champ de saisie du chatbot : police du site et étiquette réservée aux lecteurs d'écran (la classe `sr-only` n'était pas définie).

## V12 — identité visuelle

- Polices IBM Plex Serif (titres) et IBM Plex Sans (texte), hébergées dans `assets/fonts/` (licence OFL) : rendu identique sur tous les ordinateurs.
- Palette resserrée : encre `#13304d`, ardoise `#4d6073`, papier `#f4f6f7`, sarcelle `#0d6e78` pour les liens et actions, ambre `#9a6412` réservé aux chiffres clés. Le violet est supprimé.
- Accueil réorganisé : titre, accroche, chiffres clés, contact, puis la frise, l'étude de cas de l'audit auto et les deux parcours.
- Nouvelle frise à l'échelle du temps (1 colonne = 1 mois, 2016–2027) en trois lignes : formation, expériences professionnelles, projets et engagement. Chaque réalisation y est un lien vers sa fiche ; sur mobile, la frise devient une liste chronologique. Les logos hébergés chez des tiers ne sont plus utilisés.
- Moins d'éléments décoratifs : étiquettes en casse normale, plus de flèches ajoutées aux boutons, cartes sans ombre ni dégradé.

## V11

- Bandeau « Quelques résultats mesurés » sur l'accueil : quatre chiffres déjà documentés dans les fiches (newsletter, LinkedIn, audit auto, Challenge S.M.A.R.T.), chacun relié à sa fiche.
- Bouton du chatbot placé en bas à droite sur ordinateur (il ne recouvre plus les liens du haut de page) et compact dès l'arrivée sur mobile et tablette.
- Sur mobile, le résumé du profil est masqué (le même message figure dans l'accroche) pour que le titre principal apparaisse plus tôt.
- Données structurées schema.org `Person` (JSON-LD) pour les moteurs de recherche ; logo MAIF chargé en SVG plutôt qu'en PNG de 3 840 px.

## Architecture

- **Site public :** GitHub Pages, branche `main`, dossier `/(root)`, fichier `index.html` (accueil dynamique) ; portfolio interactif dans `interactif.html`.
- **Interface du chatbot :** fichiers `chatbot/chat.css`, `chatbot/chat.js` et `chatbot/config.js` sur GitHub Pages.
- **Service IA :** Cloudflare Workers AI, code dans `chatbot/backend/`, hébergé séparément.
- **Worker actuel :** https://victor-travers-cv-chatbot.izemjet29.workers.dev

## Précautions

Les questions saisies dans le chatbot sont envoyées à Cloudflare pour générer les réponses. Le site ne conserve pas l'historique de conversation de façon persistante. Les informations sensibles ou confidentielles ne doivent pas être saisies.

Le chatbot s'appuie sur une base d'expériences documentées, mais ses réponses automatiques peuvent contenir des erreurs. Il ne doit pas inventer de résultats mesurés ni présenter des recommandations étudiées comme déjà mises en œuvre.

La configuration Cloudflare prévoit des limites de débit et utilise Workers Free. Le respect de l'offre gratuite et les quotas effectifs restent à suivre depuis le tableau de bord Cloudflare. Si l'IA est indisponible, les fiches du CV restent consultables.

Les photos et les coordonnées sont publiques. Le CV PDF est un document distinct à actualiser si nécessaire.

## Évolutions

Le dossier `chatbot/backend/` est versionné sur GitHub ; une modification de son code nécessite un déploiement Cloudflare. Les changements apportés à `index.html`, `interactif.html` et `chatbot/chat.js` passent par GitHub Pages.
