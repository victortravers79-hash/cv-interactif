#!/usr/bin/env python3
"""Génère les pages statiques des réalisations et les fichiers de référencement.

Source unique : le tableau `proofs` et les thématiques `catalogueGroups` d'interactif.html
(le portfolio interactif, ancien accueil ; l'accueil dynamique est index.html).
À relancer après toute modification d'une réalisation :

    python3 tools/build_seo.py

Fichiers produits ou mis à jour :
- realisations/index.html et realisations/<slug>/index.html (une page par réalisation)
- sitemap.xml, llms.txt, llms-full.txt
- dans interactif.html : la liste des liens vers les pages (pied de page) et les liens
  « page dédiée » du portfolio interactif ;
- dans index.html (accueil dynamique) : les données structurées de l'accueil.
"""
import datetime
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
INTERACTIF = ROOT / "interactif.html"  # portfolio interactif : source des réalisations
ACCUEIL = ROOT / "index.html"          # accueil dynamique : reçoit les données structurées
BASE = "https://victortravers79-hash.github.io/cv-interactif/"
TODAY = datetime.date.today().isoformat()
OG_IMAGE = BASE + "assets/og-portfolio.jpg"
MAIL = "victortravers79@gmail.com"
LINKEDIN = "https://www.linkedin.com/in/victor-travers"

# Adresse lisible de chaque réalisation (ne pas modifier une fois publiée : ce sont des URL indexées).
SLUGS = {
    "studies": "benchmarks-etudes-de-marche-assurance",
    "portfolio": "analyse-de-portefeuille-sinistralite",
    "auto": "audit-produit-assurance-auto-maif",
    "newsletter": "newsletter-de-veille-assurance",
    "social": "reseau-linkedin-assurance",
    "automation": "veille-strategique-ia-make",
    "underwriting": "souscription-collectivites-associations",
    "claims_mapa": "sinistres-corporels-mapa",
    "claims_groupama": "sinistres-auto-groupama",
    "claims_life": "assurance-de-personnes-clauses-beneficiaires",
    "smart": "challenge-smart-education-financiere",
    "memoire": "memoire-assurabilite-collectivites",
    "rotaract": "engagement-associatif-rotaract",
}

# Anciennes adresses, remplacées par une page de redirection (pour ne pas casser les liens déjà partagés).
# Valeur : identifiant de la réalisation qui prend le relais, ou None pour renvoyer vers la liste des réalisations.
REDIRECTS = {
    "mission-conseil-auto-mission-maif": "auto",
    "pratique-contractuelle-reglementaire": None,
}

# Titre court affiché dans l'onglet et les résultats de recherche (moins de 50 caractères avant « | Victor Travers »).
SEO_TITLES = {
    "studies": "Benchmarks et études de marché en assurance",
    "portfolio": "Analyse de portefeuille et sinistralité",
    "auto": "Audit d’un produit d’assurance auto de la MAIF",
    "newsletter": "Newsletter de veille assurance à la MAIF",
    "social": "Réseau LinkedIn de l’assurance : 300 à 4 800",
    "automation": "Veille stratégique automatisée avec l’IA",
    "underwriting": "Souscription des collectivités et associations",
    "claims_mapa": "Gestion de sinistres corporels chez MAPA",
    "claims_groupama": "Gestion des sinistres auto chez Groupama",
    "claims_life": "Assurance de personnes et clauses bénéficiaires",
    "smart": "Challenge S.M.A.R.T. 2025 : 2e place",
    "memoire": "Mémoire : assurabilité des collectivités",
    "rotaract": "Engagement associatif au Rotaract Niort",
}

# Organisations citées dans le portfolio, avec leur site officiel : elles relient le profil à des entités connues.
ORGS = {
    "MAIF": {"@type": "Organization", "@id": BASE + "#org-maif", "name": "MAIF", "url": "https://www.maif.fr/"},
    "MAIF VIE": {"@type": "Organization", "@id": BASE + "#org-maif-vie", "name": "MAIF VIE", "parentOrganization": {"@id": BASE + "#org-maif"}},
    "Groupama": {"@type": "Organization", "@id": BASE + "#org-groupama", "name": "Groupama", "url": "https://www.groupama.fr/"},
    "MAPA": {"@type": "Organization", "@id": BASE + "#org-mapa", "name": "MAPA", "url": "https://www.mapa-assurances.fr/"},
    "France Assureurs": {"@type": "Organization", "@id": BASE + "#org-france-assureurs", "name": "France Assureurs", "url": "https://www.franceassureurs.fr/"},
    "Rotaract Niort": {"@type": "Organization", "@id": BASE + "#org-rotaract-niort", "name": "Rotaract Niort"},
}
UNIV = {"@type": "CollegeOrUniversity", "@id": BASE + "#org-univ-poitiers", "name": "Université de Poitiers (Pôle universitaire de Niort)", "url": "https://www.univ-poitiers.fr/"}
IUT = {"@type": "CollegeOrUniversity", "@id": BASE + "#org-iut-niort", "name": "IUT de Niort", "parentOrganization": {"@id": BASE + "#org-univ-poitiers"}}
IFPASS = {"@type": "EducationalOrganization", "@id": BASE + "#org-ifpass", "name": "IFPASS", "url": "https://www.ifpass.fr/"}
ICD = {"@type": "EducationalOrganization", "@id": BASE + "#org-icd", "name": "ICD Business School"}
ref = lambda o: {"@id": o["@id"]}
CV_URL = BASE + "cv-victor-travers.pdf"

PERSON = {
    "@type": "Person",
    "@id": BASE + "#person",
    "name": "Victor Travers",
    "givenName": "Victor",
    "familyName": "Travers",
    "jobTitle": "Droit et marketing des offres d’assurance",
    "description": "Diplômé en droit des assurances (Master) et en marketing et relation client en assurance (titre RNCP Bac+5), avec deux ans au marketing des offres IARD de la MAIF.",
    "url": BASE,
    "mainEntityOfPage": {"@id": BASE + "#profile"},
    "image": {"@type": "ImageObject", "url": BASE + "assets/portrait-accueil.webp", "width": 850, "height": 567, "caption": "Portrait de Victor Travers"},
    "email": "mailto:" + MAIL,
    "sameAs": [LINKEDIN],
    "homeLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": "Niort", "postalCode": "79000", "addressCountry": "FR"}},
    "knowsLanguage": "fr",
    "knowsAbout": [
        "Analyse de portefeuille", "Analyse de la sinistralité", "Marketing des offres d'assurance",
        "Études de marché et benchmarks", "Pilotage de la performance et indicateurs (KPI)",
        "Droit des assurances", "Souscription IARD", "Gestion des sinistres",
        "Assurance de personnes", "Veille stratégique", "Marketing de contenu", "Automatisation avec l'IA",
    ],
    # Établissements de formation, puis entreprises du parcours (alternances et CDD décrits sur le site).
    "alumniOf": [ref(UNIV), ref(IUT), ref(IFPASS), ref(ICD), ref(ORGS["MAIF"]), ref(ORGS["MAIF VIE"]), ref(ORGS["Groupama"]), ref(ORGS["MAPA"])],
    "hasCredential": [
        {"@type": "EducationalOccupationalCredential", "name": "Titre RNCP Bac+5 Management du marketing et de la relation client en assurance", "credentialCategory": "Titre RNCP niveau 7",
         "recognizedBy": [ref(IFPASS), ref(ICD)], "url": "https://www.ifpass.fr/niveau-7-ou-bac5/manager-du-marketing-et-de-la-relation-client-en-assurance-formation-en-alternance"},
        {"@type": "EducationalOccupationalCredential", "name": "Master de droit des assurances", "credentialCategory": "Master",
         "recognizedBy": ref(UNIV), "url": "https://formations.univ-poitiers.fr/fr/index/master-XB/master-XB/master-droit-des-assurances-JAMIB61R.html"},
        {"@type": "EducationalOccupationalCredential", "name": "Licence de droit des assurances", "credentialCategory": "Licence",
         "recognizedBy": ref(UNIV), "url": "https://formations.univ-poitiers.fr/fr/index/licence-XA/licence-XA/licence-droit-JAJRUHA1/licence-droit-site-de-niort-JB3NIMY5.html"},
        {"@type": "EducationalOccupationalCredential", "name": "DUT Gestion des entreprises et des administrations", "credentialCategory": "DUT", "recognizedBy": ref(IUT)},
    ],
    "subjectOf": {"@type": "DigitalDocument", "@id": CV_URL, "name": "CV de Victor Travers (PDF)", "url": CV_URL, "encodingFormat": "application/pdf", "inLanguage": "fr-FR"},
}

# Organisation à l'origine de chaque réalisation (premier élément de contextLabel).
def proof_org(p):
    first = p["contextLabel"].split(" · ")[0]
    if first.startswith("MAIF VIE"):
        return [ORGS["MAIF VIE"], ORGS["Groupama"]] if "Groupama" in first else [ORGS["MAIF VIE"]]
    return [ORGS[first]] if first in ORGS else []


def proof_period(p):
    years = re.findall(r"\b(20\d\d)\b", p["contextLabel"])
    if not years:
        return None
    return years[0] if len(years) == 1 else f"{years[0]}/{years[-1]}"

ROBOTS = "index, follow, max-snippet:-1, max-image-preview:large"

esc = lambda s: html.escape(str(s), quote=True)

# --- Habillage « dossier numérique » (icônes Lucide de assets/icones.svg, en-tête de dossier, bouclier) ---
# Éléments décoratifs uniquement (aria-hidden) : aucun texte n'est ajouté ni modifié.
PROJ_ICONS = {
    "studies": "scan-search", "portfolio": "chart-spline", "auto": "gauge", "newsletter": "newspaper",
    "social": "network", "underwriting": "file-pen-line", "claims_mapa": "heart-pulse", "claims_groupama": "car-front",
    "claims_life": "heart-handshake", "memoire": "landmark", "automation": "bot",
    "smart": "trophy", "rotaract": "hand-heart",
}
H2_ICONS = {
    "Contexte": "compass", "Ma méthode de travail": "route", "Ce que j’ai produit": "folder-check",
    "Résultat et portée réelle": "target", "Ce que cette expérience montre de ma façon de travailler": "user-round-check",
    "Ce que vous pouvez évaluer": "clipboard-check", "Ce que mon diagnostic a mis en évidence": "search-check",
    "Le dispositif de pilotage conçu": "layout-dashboard", "Problématique, constats et pistes d’amélioration": "lightbulb",
}
BTN_ICONS = {"mailto:": "mail", "#projet": "panels-top-left", ".pdf": "file-down", "#realisations": "panels-top-left"}
SHIELD = ('<svg class="dossier-shield" aria-hidden="true" focusable="false" viewBox="0 0 240 280" fill="none">'
          '<path class="ds-outline" d="M120 14 C150 34 186 44 222 44 V128 C222 196 178 240 120 266 C62 240 18 196 18 128 V44 C54 44 90 34 120 14Z"/>'
          '<path class="ds-inner" d="M120 40 C144 55 172 63 198 64 V128 C198 182 164 216 120 238 C76 216 42 182 42 128 V64 C68 63 96 55 120 40Z"/>'
          '<g class="ds-net"><path d="M70 100 L110 86 L160 104 L182 140 M110 86 L120 140 L160 104 M70 100 L82 150 L120 140 L150 182 M82 150 L120 200 L150 182 L182 140"/></g>'
          '<g class="ds-nodes"><circle cx="70" cy="100" r="4"/><circle cx="110" cy="86" r="4"/><circle cx="160" cy="104" r="4"/>'
          '<circle cx="182" cy="140" r="4"/><circle cx="82" cy="150" r="4"/><circle class="ds-core" cx="120" cy="140" r="7"/>'
          '<circle cx="150" cy="182" r="4"/><circle cx="120" cy="200" r="4"/></g></svg>')
HEAD_STAGE = ("<script>(function(d){if(window.matchMedia&&!matchMedia('(prefers-reduced-motion: reduce)').matches){"
              "d.classList.add('motion','stage');setTimeout(function(){d.classList.remove('stage')},2500)}})(document.documentElement);</script>")


def page_scripts(up):
    return "".join(f'\n<script src="{up}assets/vendor/gsap/{f}" defer></script>' for f in ["gsap.min.js", "ScrollTrigger.min.js", "SplitText.min.js"]) + \
        f'\n<script src="{up}assets/dossier.js" defer></script>\n'


def ico(name, up, cls="ico"):
    return f'<svg class="{cls}" aria-hidden="true" focusable="false"><use href="{up}assets/icones.svg#i-{name}"/></svg>'


def decorate_buttons(s, up):
    def btn(m):
        for k, i in BTN_ICONS.items():
            if k in m.group(2):
                return m.group(1) + ico(i, up)
        return m.group(1)
    return re.sub(r'(<a class="btn(?: primary)?" href="([^"]*)"[^>]*>)', btn, s)


def decorate_proof(s, pid, number, slug_to_id, total):
    up = "../../"
    s = s.replace('<p class="tag">', f'<div class="dossier-head" aria-hidden="true"><span class="dossier-ico">{ico(PROJ_ICONS[pid], up)}</span>'
                  f'<span class="dossier-ref">N° {number:02d} / {total}</span><span class="dossier-line"></span></div>{SHIELD}<p class="tag">', 1)
    for t, i in H2_ICONS.items():
        s = s.replace(f"<h2>{t}</h2>", f'<h2>{ico(i, up, "h-ico")}{t}</h2>')
    s = s.replace('<section class="more"><h2>', '<section class="more"><h2>' + ico("layers", up, "h-ico"))
    s = s.replace('<ol class="steps">', '<ol class="steps" role="list">').replace('<ul class="traits">', '<ul class="traits" role="list">')
    s = decorate_buttons(s, up)
    return re.sub(r'<li><a href="\.\./([a-z-]+)/">', lambda m: f'<li><span class="more-ico" aria-hidden="true">{ico(PROJ_ICONS[slug_to_id[m.group(1)]], up)}</span><a href="../{m.group(1)}/">', s)


def decorate_hub(s, slug_to_id):
    up = "../"
    s = re.sub(r'<li><a href="([a-z-]+)/">', lambda m: f'<li><a href="{m.group(1)}/"><span class="card-ico" aria-hidden="true">{ico(PROJ_ICONS[slug_to_id[m.group(1)]], up)}</span>', s)
    s = s.replace('<ul class="cards">', '<ul class="cards" role="list">')
    return decorate_buttons(s, up)


def load_source():
    text = INTERACTIF.read_text(encoding="utf-8")
    proofs = json.loads(re.search(r"const proofs=(\[.*?\]);\n", text, re.S).group(1))
    groups = []
    block = re.search(r"const catalogueGroups=\[(.*?)\n  \];", text, re.S).group(1)
    for m in re.finditer(r"\{slug:'(\w+)',name:'([^']*)',icon:'\w+',description:'([^']*)',ids:\[([^\]]*)\]\}", block):
        groups.append({"slug": m.group(1), "name": m.group(2), "description": m.group(3),
                       "ids": re.findall(r"'(\w+)'", m.group(4))})
    missing = {p["id"] for p in proofs} - (set(SLUGS) & set(SEO_TITLES))
    if missing:
        raise SystemExit(f"Ajoutez une adresse (SLUGS) et un titre (SEO_TITLES) pour : {', '.join(sorted(missing))}")
    return text, proofs, groups


def page_url(pid):
    return f"{BASE}realisations/{SLUGS[pid]}/"


def short_description(text, limit=158):
    text = " ".join(text.split())
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0].rstrip(" ,;:")
    return cut + "…"


def head(title, description, canonical, depth, og_type="article", jsonld=None):
    up = "../" * depth
    ld = f'\n  <script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ""
    HEAD_STAGE_ = HEAD_STAGE
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#13304d">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(description)}">
  <meta name="author" content="Victor Travers">
  <meta name="robots" content="{ROBOTS}">
  <link rel="canonical" href="{canonical}">
  <link rel="alternate" type="text/plain" href="{up}llms.txt" title="Résumé du portfolio pour les assistants IA">
  <meta property="og:type" content="{og_type}">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="Portfolio de Victor Travers">
  <meta property="og:url" content="{canonical}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:image" content="{OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Portfolio de Victor Travers, droit et marketing des offres d’assurance">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="{up}favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="{up}apple-touch-icon.png">
  <link rel="preload" href="{up}assets/fonts/ibm-plex-sans-condensed-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{up}assets/fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{up}assets/commun.css">
  <link rel="stylesheet" href="{up}realisations/style.css">
  <link rel="stylesheet" href="{up}assets/salle.css">
  <link rel="stylesheet" href="{up}assets/dossier.css">
  {HEAD_STAGE_}{ld}
</head>
<body>
  <a class="skip" href="#contenu">Aller au contenu</a>
  <header class="top">
    <nav class="topnav" aria-label="Navigation principale">
      <a class="brand" href="{up}"><span class="brand-mark" aria-hidden="true">VT</span><span>Victor Travers <span class="brand-sub">/ Portfolio</span></span></a>
      <div class="navlinks"><a class="nav-projects" href="{up}realisations/">Réalisations</a><a class="nav-formation" href="{up}interactif.html#formation">Formation</a><a class="nav-cv" href="{up}cv-victor-travers.pdf">CV PDF</a><a class="nav-cta" href="mailto:{MAIL}?subject=%C3%89change%20professionnel%20-%20Victor%20Travers">Me contacter</a></div>
    </nav>
  </header>
"""


FOOT = """  <footer class="foot">
    <p><strong>Victor Travers</strong>, droit et marketing des offres d’assurance. Niort.</p>
    <p><a href="mailto:{mail}">{mail}</a> · <a href="{linkedin}" rel="noopener">LinkedIn</a> · <a href="{up}cv-victor-travers.pdf">CV PDF</a></p>
  </footer>
{scripts}</body>
</html>
"""


def cases_html(items):
    out, grp = [], None
    for x in items:
        if x.get("group") and x["group"] != grp:
            grp = x["group"]
            out.append(f'<h3>{esc(grp)}</h3>')
        out.append(f'<div class="item"><strong>{esc(x["title"])}</strong><p>{esc(x["detail"])}</p></div>')
    return "".join(out)


def items_block(title, items):
    out = [f'<section class="col"><h3>{esc(title)}</h3>']
    for it in items:
        out.append(f'<div class="item"><strong>{esc(it["title"])}</strong><p>{esc(it["detail"])}</p></div>')
    out.append("</section>")
    return "".join(out)


def by_title(proofs, pid):
    return next(x["title"] for x in proofs if x["id"] == pid)


def proof_page(p, proofs, groups):
    pid = p["id"]
    url = page_url(pid)
    title = f'{SEO_TITLES[pid]} | Victor Travers'
    desc = short_description(p["preview"])
    theme = next((g for g in groups if pid in g["ids"]), None)
    jsonld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CreativeWork", "@id": url + "#realisation", "name": p["title"], "headline": p["title"],
         "description": p["preview"], "url": url, "inLanguage": "fr-FR", "genre": p["category"],
         "about": [p["category"]] + ([theme["name"]] if theme else []),
         "author": {"@id": BASE + "#person"}, "isPartOf": {"@id": BASE + "realisations/"},
         "mainEntityOfPage": url, "dateModified": TODAY,
         **({"sourceOrganization": [ref(o) for o in proof_org(p)]} if proof_org(p) else {}),
         **({"temporalCoverage": proof_period(p)} if proof_period(p) else {})},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Portfolio", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "Réalisations", "item": BASE + "realisations/"},
            {"@type": "ListItem", "position": 3, "name": p["shortTitle"], "item": url}]},
        {"@type": "Person", "@id": BASE + "#person", "name": "Victor Travers", "url": BASE, "sameAs": [LINKEDIN],
         "jobTitle": PERSON["jobTitle"]},
        *proof_org(p),
    ]}
    b = [head(title, desc, url, 2, jsonld=jsonld)]
    b.append('  <main id="contenu" class="page">\n')
    b.append(f'    <nav class="crumbs" aria-label="Fil d’Ariane"><ol><li><a href="../../">Portfolio</a></li><li><a href="../">Réalisations</a></li><li aria-current="page">{esc(p["shortTitle"])}</li></ol></nav>\n')
    b.append(f'    <p class="tag">{esc(p["tag"])}</p>\n    <h1>{esc(p["title"])}</h1>\n    <p class="lede">{esc(p["preview"])}</p>\n')
    if p.get("kpis"):
        b.append('    <dl class="metrics">' + "".join(f'<div><dt>{esc(k["label"])}</dt><dd>{esc(k["value"])}</dd></div>' for k in p["kpis"]) + "</dl>\n")
    b.append(f'    <section><h2>Contexte</h2><p>{esc(p["context"])}</p></section>\n')
    b.append('    <section><h2>Ma méthode de travail</h2><ol class="steps">' + "".join(f"<li>{esc(m)}</li>" for m in p["method"]) + "</ol></section>\n")
    b.append(f'    <section><h2>Ce que j’ai produit</h2><p>{esc(p["deliverable"])}</p></section>\n')
    note = f'<p class="note">{esc(p["nuance"])}</p>' if p.get("nuance") else ""
    b.append(f'    <section><h2>Résultat et portée réelle</h2><p>{esc(p["result"])}</p>{note}</section>\n')
    if p.get("example"):
        ex = p["example"]
        lien = (f'<p><a href="../{SLUGS[ex["link"]]}/">Voir la fiche : {esc(by_title(proofs, ex["link"]))}</a></p>' if ex.get("link") else "")
        b.append(f'    <section><h2>{ico("lightbulb", "../../", "h-ico")}{esc(ex["title"])}</h2><p>{esc(ex["text"])}</p>{lien}</section>\n')
    if p.get("cases"):
        c = p["cases"]
        b.append(f'    <section class="case"><h2>{ico("layers", "../../", "h-ico")}{esc(c["title"])}</h2>' + cases_html(c["items"]) + (f'<p><a href="../{c["link"]["slug"]}/">{esc(c["link"]["label"])}</a></p>' if c.get("link") else "") + "</section>\n")
    if p.get("diagnostic"):
        d = p["diagnostic"]
        b.append('    <section class="case"><h2>Ce que mon diagnostic a mis en évidence</h2>'
                 f'<p class="question"><strong>La question étudiée.</strong> {esc(d["question"])}</p><div class="cols">'
                 + items_block("Mes constats", d["findings"]) + items_block("Mes recommandations", d["proposals"])
                 + '</div><p class="note">Les données chiffrées de la mission restent internes à la MAIF ; seuls les constats et la démarche sont présentés ici.</p></section>\n')
    if p.get("kpiFramework"):
        fw = p["kpiFramework"]
        b.append(f'    <section class="case"><h2>Le dispositif de pilotage conçu</h2><p>{esc(fw["intro"])}</p><div class="axes">')
        for ax in fw["axes"]:
            b.append(f'<section class="axis"><h3>{esc(ax["name"])}</h3><p class="axis-q">{esc(ax["question"])}</p><ul>'
                     + "".join(f"<li>{esc(k[0])} <span>{esc(k[1])}</span></li>" for k in ax["kpis"]) + "</ul></section>")
        b.append(f'</div><p class="note">{esc(fw.get("note", ""))}</p></section>\n')
    if p.get("researchQuestion"):
        b.append('    <section class="case"><h2>Problématique, constats et pistes d’amélioration</h2>'
                 f'<p class="question"><strong>La question étudiée.</strong> {esc(p["researchQuestion"])}</p><div class="cols">'
                 + items_block("Ce que j’ai constaté", p["researchFindings"]) + items_block("Les pistes que j’ai explorées", p["researchProposals"])
                 + f'</div><p class="note">{esc(p["researchCriticalNote"])}</p>'
                 '<p class="note">Source : mémoire de Master 2, rédigé en 2023. Synthèse réalisée pour ce portfolio ; le document intégral n’est pas publié.</p></section>\n')
    if pid == "smart":
        b.append('    <figure class="photos"><img src="../../assets/challenge-smart-action.webp" alt="Victor Travers en pleine réflexion pendant le Challenge S.M.A.R.T. de France Assureurs" loading="lazy">'
                 '<img src="../../assets/challenge-smart-portrait.webp" alt="Victor Travers portant un sweat France Assureurs au Challenge S.M.A.R.T." loading="lazy"></figure>\n')
    b.append('    <section><h2>Ce que cette expérience montre de ma façon de travailler</h2><ul class="traits">'
             + "".join(f'<li><strong>{esc(x["label"])}.</strong> {esc(x["evidence"])}</li>' for x in p["behaviorHighlights"]) + "</ul></section>\n")
    b.append(f'    <section class="eval"><h2>Ce que vous pouvez évaluer</h2><p>{esc(p["contribution"])}</p></section>\n')
    b.append(f'    <div class="actions"><a class="btn primary" href="mailto:{MAIL}?subject=%C3%89change%20professionnel%20-%20Victor%20Travers">En discuter par e-mail</a>'
             f'<a class="btn" href="../../interactif.html#projet-{pid}">Voir dans le portfolio interactif</a><a class="btn" href="../../cv-victor-travers.pdf">Consulter mon CV PDF</a></div>\n')
    related = [x for x in proofs if theme and x["id"] in theme["ids"] and x["id"] != pid]
    if len(related) < 3:
        related += [x for x in proofs if x["id"] != pid and x not in related][: 3 - len(related)]
    b.append('    <section class="more"><h2>Autres réalisations' + (f' : {esc(theme["name"].lower())}' if theme else "") + '</h2><ul>'
             + "".join(f'<li><a href="../{SLUGS[x["id"]]}/">{esc(x["title"])}</a><span>{esc(x["contextLabel"])}</span></li>' for x in related[:4])
             + f'</ul><p><a href="../">Voir les {len(proofs)} réalisations</a></p></section>\n')
    b.append("  </main>\n")
    b.append(FOOT.format(mail=MAIL, linkedin=LINKEDIN, up="../../", scripts=page_scripts("../../")))
    order = [i for g in groups for i in g["ids"]]
    return decorate_proof("".join(b), pid, order.index(pid) + 1, {v: k for k, v in SLUGS.items()}, len(order))


def hub_page(proofs, groups):
    url = BASE + "realisations/"
    by_id = {p["id"]: p for p in proofs}
    title = "Réalisations en droit et marketing de l’assurance | Victor Travers"
    desc = f"Études de marché, analyse de portefeuille, audit d’offre, souscription, sinistres et droit des assurances : les {len(proofs)} réalisations documentées de Victor Travers."
    jsonld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url, "url": url, "name": "Réalisations de Victor Travers", "description": desc,
         "inLanguage": "fr-FR", "isPartOf": {"@id": BASE + "#website"}, "about": {"@id": BASE + "#person"},
         "mainEntity": {"@type": "ItemList", "numberOfItems": len(proofs), "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "url": page_url(p["id"]), "name": p["title"]} for i, p in enumerate(proofs)]}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Portfolio", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "Réalisations", "item": url}]},
    ]}
    b = [head(title, desc, url, 1, og_type="website", jsonld=jsonld)]
    b.append('  <main id="contenu" class="page">\n')
    b.append('    <nav class="crumbs" aria-label="Fil d’Ariane"><ol><li><a href="../">Portfolio</a></li><li aria-current="page">Réalisations</li></ol></nav>\n')
    b.append(f'    <h1>Mes {len(proofs)} réalisations en assurance</h1>\n')
    b.append('    <p class="lede">Chaque fiche distingue ce que j’ai produit, ce que les équipes ont repris et ce qui reste au stade de la recommandation. Les données internes des entreprises ne sont pas publiées.</p>\n')
    b.append(f'    <p class="lede"><a href="{ETUDES_SLUG}/">Voir aussi les {len(ETUDES["etudes"])} études menées au marketing des offres de la MAIF, classées par famille et par méthode.</a></p>\n')
    for g in groups:
        b.append(f'    <section class="theme" id="{esc(g["slug"])}"><img class="theme-art" src="../assets/themes/{esc(g["slug"])}.svg" alt="" width="800" height="260" loading="lazy" decoding="async"><h2>{esc(g["name"])}</h2><p>{esc(g["description"])}</p><ul class="cards">')
        for pid in g["ids"]:
            p = by_id[pid]
            b.append(f'<li><a href="{SLUGS[pid]}/"><span class="card-tag">{esc(p["contextLabel"])}</span><strong>{esc(p["title"])}</strong><span class="card-text">{esc(p["preview"])}</span></a></li>')
        b.append("</ul></section>\n")
    b.append('    <div class="actions"><a class="btn primary" href="mailto:' + MAIL + '?subject=%C3%89change%20professionnel%20-%20Victor%20Travers">Me proposer un échange</a><a class="btn" href="../interactif.html#realisations">Explorer le portfolio interactif</a></div>\n')
    b.append("  </main>\n")
    b.append(FOOT.format(mail=MAIL, linkedin=LINKEDIN, up="../", scripts=page_scripts("../")))
    return decorate_hub("".join(b), {v: k for k, v in SLUGS.items()})


def sitemap(proofs):
    urls = [(BASE, "1.0"), (BASE + "interactif.html", "0.8"), (BASE + "realisations/", "0.8"), (ETUDES_URL, "0.8")] + [(page_url(p["id"]), "0.7") for p in proofs] + [(BASE + "cv-victor-travers.pdf", "0.5")]
    body = "".join(f"  <url>\n    <loc>{u}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <priority>{pr}</priority>\n  </url>\n" for u, pr in urls)
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n'


INTRO = """# Victor Travers — Droit et marketing des offres d’assurance

> Portfolio de Victor Travers, diplômé en droit des assurances (Master) et en marketing et relation client en assurance (titre RNCP Bac+5). Il recherche un poste de chargé de projets marketing ou de chargé d’études marketing dans l’assurance. Il est basé à Niort.

Parcours : CDD en gestion des sinistres auto chez Groupama (été 2022), alternance en souscription des collectivités et associations chez Groupama (2022–2023), CDD en sinistres corporels chez MAPA (2023–2024), deux ans d’alternance au marketing des offres IARD de la MAIF (2024–2026), puis CDD en assurance de personnes chez MAIF VIE (septembre–décembre 2026). Chaque réalisation distingue ce qui a été produit, ce qui a été repris par les équipes et ce qui reste au stade de la recommandation.
## En bref

Faits repris du portfolio, pour répondre directement aux questions les plus fréquentes.

- Nom : Victor Travers.
- Postes recherchés : chargé de projets marketing ou chargé d’études marketing en assurance.
- Marché de prédilection : les associations et les collectivités (souscription chez Groupama, mémoire de Master, audit d’un contrat auto destiné aux associations à la MAIF).
- Ville : Niort.
- Formation : DUT Gestion des entreprises et des administrations (IUT de Niort, 2016–2018) ; Licence de droit des assurances (Pôle universitaire de Niort, Université de Poitiers, 2018–2021) ; Master de droit des assurances (Pôle universitaire de Niort, Université de Poitiers, 2021–2023) ; titre RNCP Bac+5 Management du marketing et de la relation client en assurance (IFPASS et ICD Business School, 2024–2026, en alternance à la MAIF).
- Domaines : marketing des offres IARD, études de marché et benchmarks, analyse de portefeuille et de sinistralité, indicateurs de pilotage (KPI), souscription IARD, gestion des sinistres, assurance de personnes, droit des assurances, veille stratégique.
- Outil principal : Excel.
- Résultats mesurés : 60 % d’ouverture pour sa newsletter de veille, diffusée à plus de 200 collaborateurs MAIF ; réseau LinkedIn passé de 300 à 4 800 relations en 18 mois ; 2e sur 6 équipes au Challenge S.M.A.R.T. de France Assureurs (2025)  ; recommandations de son audit d’un produit d’assurance auto de la MAIF approuvées par le comité de direction.
- Contact : victortravers79@gmail.com ; LinkedIn https://www.linkedin.com/in/victor-travers
"""


def llms(proofs, groups):
    by_id = {p["id"]: p for p in proofs}
    out = [INTRO, "\n## Pages principales\n\n",
           f"- [Accueil du portfolio]({BASE})\n",
           f"- [Portfolio interactif : frise, sélection par critères et fiches]({BASE}interactif.html)\n",
           f"- [Les {len(proofs)} réalisations]({BASE}realisations/)\n",
           f"- [Les {len(ETUDES['etudes'])} études menées au marketing des offres de la MAIF]({ETUDES_URL})\n",
           f"- [Texte intégral des réalisations, pour les assistants IA]({BASE}llms-full.txt)\n",
           f"- [CV au format PDF]({BASE}cv-victor-travers.pdf)\n"]
    for g in groups:
        out.append(f"\n## {g['name']}\n\n")
        for pid in g["ids"]:
            p = by_id[pid]
            out.append(f"- [{p['title']}]({page_url(pid)}) — {p['tag']}\n")
    out.append(f"\n## Contact\n\n- LinkedIn : {LINKEDIN}\n- E-mail : {MAIL}\n")
    return "".join(out)


def llms_full(proofs, groups):
    by_id = {p["id"]: p for p in proofs}
    out = [INTRO, f"\nSource : {BASE} — texte mis à jour le {TODAY}.\n"]
    for g in groups:
        out.append(f"\n## {g['name']}\n")
        for pid in g["ids"]:
            p = by_id[pid]
            out.append(f"\n### {p['title']}\n\n{p['tag']} — {page_url(pid)}\n\n{p['preview']}\n\n")
            out.append(f"- Contexte : {p['context']}\n")
            if p.get("kpis"):
                out.append("- Repères : " + " ; ".join(f"{k['value']} {k['label']}" for k in p["kpis"]) + "\n")
            out.append("- Méthode : " + " ".join(p["method"]) + "\n")
            out.append(f"- Ce qui a été produit : {p['deliverable']}\n- Résultat et portée réelle : {p['result']}\n")
            if p.get("nuance"):
                out.append(f"- Périmètre : {p['nuance']}\n")
            if p.get("example"):
                out.append(f"- {p['example']['title']} : {p['example']['text']}\n")
            if p.get("cases"):
                out.append(f"- {p['cases']['title']} : " + " ".join(f"{x['title']} : {x['detail']}" for x in p["cases"]["items"]) + "\n")
            if p.get("diagnostic"):
                d = p["diagnostic"]
                out.append(f"- Question du diagnostic : {d['question']}\n")
                out.append("- Constats : " + " ".join(f"{x['title']} : {x['detail']}" for x in d["findings"]) + "\n")
                out.append("- Recommandations : " + " ".join(f"{x['title']} : {x['detail']}" for x in d["proposals"]) + "\n")
            if p.get("kpiFramework"):
                fw = p["kpiFramework"]
                out.append(f"- Dispositif de pilotage : {fw['intro']} " + " ".join(f"{a['name']} ({a['question']}) : " + ", ".join(k[0] for k in a["kpis"]) + "." for a in fw["axes"]) + "\n")
            if p.get("researchQuestion"):
                out.append(f"- Question de recherche : {p['researchQuestion']}\n")
                out.append("- Constats : " + " ".join(f"{x['title']} : {x['detail']}" for x in p["researchFindings"]) + "\n")
                out.append("- Pistes : " + " ".join(f"{x['title']} : {x['detail']}" for x in p["researchProposals"]) + f" {p['researchCriticalNote']}\n")
            out.append("- Façon de travailler : " + " ".join(f"{x['label']} : {x['evidence']}" for x in p["behaviorHighlights"]) + "\n")
            out.append(f"- Ce qu’un recruteur peut évaluer : {p['contribution']}\n")
    out.append(etudes_llms())
    out.append(f"\n## Contact\n\n- LinkedIn : {LINKEDIN}\n- E-mail : {MAIL}\n")
    return "".join(out)


def home_jsonld(proofs):
    return {"@context": "https://schema.org", "@graph": [
        {"@type": "WebSite", "@id": BASE + "#website", "url": BASE, "name": "Portfolio de Victor Travers",
         "inLanguage": "fr-FR", "publisher": {"@id": BASE + "#person"}, "about": {"@id": BASE + "#person"}},
        {"@type": "ProfilePage", "@id": BASE + "#profile", "url": BASE,
         "name": "Victor Travers — Droit et marketing des offres d’assurance",
         "inLanguage": "fr-FR", "isPartOf": {"@id": BASE + "#website"}, "mainEntity": {"@id": BASE + "#person"},
         "dateModified": TODAY,
         "hasPart": {"@type": "ItemList", "name": "Réalisations", "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "url": page_url(p["id"]), "name": p["title"]} for i, p in enumerate(proofs)]}},
        {**PERSON, "workExample": [{"@id": page_url(p["id"]) + "#realisation"} for p in proofs]},
        UNIV, IUT, IFPASS, ICD, *ORGS.values(),
    ]}


def replace_between(text, start, end, content, fichier="interactif.html"):
    pattern = re.compile(re.escape(start) + r".*?" + re.escape(end), re.S)
    if not pattern.search(text):
        raise SystemExit(f"Repère introuvable dans {fichier} : {start}")
    return pattern.sub(lambda _: start + content + end, text, count=1)


def update_home(text, proofs, groups):
    by_id = {p["id"]: p for p in proofs}
    lines = []
    for g in groups:
        lines.append(f'<li><span>{esc(g["name"])}</span><ul>' + "".join(
            f'<li><a href="realisations/{SLUGS[pid]}/">{esc(by_id[pid]["title"])}</a></li>' for pid in g["ids"]) + "</ul></li>")
    text = replace_between(text, "<!-- pages-statiques:début -->", "<!-- pages-statiques:fin -->", "\n          <ul>" + "".join(lines) + "</ul>\n          ")
    text = replace_between(text, "/* pages-statiques:début */", "/* pages-statiques:fin */", "const proofPages=" + json.dumps(SLUGS) + ";")
    return text


def update_accueil(text, proofs):
    return replace_between(text, '<script type="application/ld+json" id="ld-home">', "</script>", "\n  " + json.dumps(home_jsonld(proofs), ensure_ascii=False) + "\n  ", "index.html")


REDIRECT_PAGE = """<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Page déplacée | Victor Travers</title>
  <meta name="robots" content="noindex, follow">
  <link rel="canonical" href="{cible}">
  <meta http-equiv="refresh" content="0; url={cible}">
</head>
<body>
  <p>Cette page a changé d’adresse : <a href="{cible}">continuer vers la nouvelle page</a>.</p>
</body>
</html>
"""


def redirects():
    for ancien, pid in REDIRECTS.items():
        cible = page_url(pid) if pid else BASE + "realisations/"
        d = ROOT / "realisations" / ancien
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(REDIRECT_PAGE.format(cible=cible), encoding="utf-8")


KNOWLEDGE = ROOT / "chatbot" / "backend" / "src" / "knowledge.js"


def update_knowledge(proofs):
    """Recopie les réalisations dans la base du chatbot (sans les champs propres à l'affichage du site)."""
    text = KNOWLEDGE.read_text(encoding="utf-8")
    exp = [{k: v for k, v in p.items() if k not in ("contextLabel", "cardMetric", "skillWeights")} for p in proofs]
    new = re.sub(r"export const EXPERIENCES = \[.*?\n\];", lambda _: "export const EXPERIENCES = " + json.dumps(exp, ensure_ascii=False, indent=2) + ";", text, count=1, flags=re.S)
    if new == text and "EXPERIENCES" not in text:
        raise SystemExit("Bloc EXPERIENCES introuvable dans knowledge.js")
    KNOWLEDGE.write_text(new, encoding="utf-8")


# ---------- Études menées au marketing des offres MAIF (page dédiée + panorama de l'accueil) ----------
ETUDES = json.loads((ROOT / "tools" / "etudes_maif.json").read_text(encoding="utf-8"))
ETUDES_SLUG = "etudes-maif"
ETUDES_URL = BASE + "realisations/" + ETUDES_SLUG + "/"
NOMBRES = {2: "deux", 3: "trois", 4: "quatre", 13: "treize", 14: "quatorze", 15: "quinze", 16: "seize", 17: "dix-sept", 18: "dix-huit"}


def etudes_par_famille():
    return [(fam, [e for e in ETUDES["etudes"] if e["famille"] == fam["id"]]) for fam in ETUDES["familles"]]


def methodes_comptees():
    noms = {m["id"]: m["nom"] for m in ETUDES["methodes"]}
    rows = []
    for m in ETUDES["methodes"]:
        es = [e for e in ETUDES["etudes"] if m["id"] in e["methodes"]]
        if es:
            rows.append((m["id"], noms[m["id"]], es))
    rows.sort(key=lambda r: (-len(r[2]), r[1]))
    return rows


def etudes_page():
    etudes, fams = ETUDES["etudes"], etudes_par_famille()
    n = len(etudes)
    noms_m = {m["id"]: m["nom"] for m in ETUDES["methodes"]}
    rows = methodes_comptees()
    title = f"{n} études au marketing des offres de la MAIF | Victor Travers"
    desc = (f"Les {n} études menées par Victor Travers en alternance au marketing des offres IARD de la MAIF : "
            "études de marché, benchmarks, analyses juridiques et données clients, pour les associations et les TPE/PME.")
    jsonld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": ETUDES_URL, "url": ETUDES_URL, "name": f"Études au marketing des offres de la MAIF ({n})",
         "description": desc, "inLanguage": "fr-FR", "isPartOf": {"@id": BASE + "#website"}, "about": {"@id": BASE + "#person"},
         "mainEntity": {"@type": "ItemList", "numberOfItems": n, "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "url": ETUDES_URL + "#etude-" + e["id"], "name": e["titre"]} for i, e in enumerate(etudes)]}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Portfolio", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "Réalisations", "item": BASE + "realisations/"},
            {"@type": "ListItem", "position": 3, "name": "Études MAIF", "item": ETUDES_URL}]},
    ]}
    h = head(title, desc, ETUDES_URL, 2, og_type="website", jsonld=jsonld)
    h = h.replace("</head>", '  <link rel="stylesheet" href="../../assets/etudes.css">\n</head>', 1)
    b = [h, '  <main id="contenu" class="page etudes">\n']
    b.append('    <nav class="crumbs" aria-label="Fil d’Ariane"><ol><li><a href="../../">Portfolio</a></li><li><a href="../">Réalisations</a></li><li aria-current="page">Études MAIF</li></ol></nav>\n')
    b.append('    <p class="tag">MAIF · Marketing des offres IARD · 2024–2026</p>\n')
    b.append(f'    <h1>Mes {NOMBRES.get(n, n)} études au marketing des offres de la MAIF</h1>\n')
    b.append('    <p class="lede">En deux ans d’alternance, j’ai étudié des marchés, des offres concurrentes, des cadres juridiques et des données clients, '
             'surtout pour les associations et les TPE/PME. Chaque carte résume l’objectif, ce que j’ai fait et les méthodes utilisées.</p>\n')
    b.append('    <dl class="metrics">'
             f'<div><dt>études menées en deux ans</dt><dd>{n}</dd></div>'
             f'<div><dt>familles de sujets</dt><dd>{len(fams)}</dd></div>'
             f'<div><dt>méthodes d’analyse mobilisées</dt><dd>{len(rows)}</dd></div></dl>\n')
    # Méthodes × études
    b.append('    <section class="case methodes" id="methodes"><h2>Les méthodes, étude par étude</h2>'
             '<p class="mt-intro">Combien de fois j’ai mobilisé chaque méthode, et dans quelles études.</p>'
             '<table class="mt"><thead><tr><th scope="col">Méthode</th><th scope="col">Études</th><th scope="col">Lesquelles</th></tr></thead><tbody>')
    mx = max(len(r[2]) for r in rows)
    for mid, nom, es in rows:
        liens = ", ".join(f'<a href="#etude-{e["id"]}">{esc(e["titre"])}</a>' for e in es)
        b.append(f'<tr data-methode="{mid}"><th scope="row"><span class="mt-nom">{esc(nom)}</span></th>'
                 f'<td class="mt-n"><span class="mt-bar" style="--v:{len(es)};--max:{mx}" aria-hidden="true"></span><span>{len(es)}</span></td>'
                 f'<td class="mt-list">{liens}</td></tr>')
    b.append('</tbody></table></section>\n')
    # Les études
    b.append(f'    <section class="liste" id="liste"><h2>Les {NOMBRES.get(n, n)} études</h2>\n')
    b.append('      <div class="filtres" role="group" aria-label="Filtrer les études par famille" hidden>'
             f'<button type="button" data-famille="" aria-pressed="true">Toutes <span>{n}</span></button>'
             + "".join(f'<button type="button" data-famille="{fam["id"]}" aria-pressed="false" style="--c:var(--theme-{fam["couleur"]})">{esc(fam["nom"])} <span>{len(es)}</span></button>' for fam, es in fams)
             + '</div>\n      <p class="filtre-etat" aria-live="polite"></p>\n')
    for fam, es in fams:
        b.append(f'      <div class="famille" data-famille="{fam["id"]}" style="--c:var(--theme-{fam["couleur"]})"><h3>{esc(fam["nom"])}</h3><div class="etudes-grid">\n')
        for e in es:
            tags = "".join(f'<li data-methode="{m}">{esc(noms_m[m])}</li>' for m in e["methodes"])
            acts = "".join(f"<li>{esc(a)}</li>" for a in e["actions"])
            b.append(f'        <article class="etude" id="etude-{e["id"]}" data-methodes="{" ".join(e["methodes"])}">'
                     f'<h4>{esc(e["titre"])}</h4><p class="etude-obj">{esc(e["objectif"])}</p><ul class="etude-actions">{acts}</ul>'
                     f'<ul class="etude-tags" aria-label="Méthodes utilisées">{tags}</ul>'
                     f'<p class="etude-comp"><strong>Compétences :</strong> {esc(e["competences"])}.</p></article>\n')
        b.append('      </div></div>\n')
    b.append('      <p class="note">Les données internes, les volumes, les noms de partenaires et les orientations stratégiques non publiques ne sont pas présentés ici. '
             'Les analyses juridiques datent de l’alternance et ne constituent pas un état du droit actualisé. Ce sont des études et des recommandations, pas des offres lancées.</p>\n')
    b.append('    </section>\n')
    b.append(f'    <div class="actions"><a class="btn primary" href="mailto:{MAIL}?subject=%C3%89change%20professionnel%20-%20Victor%20Travers">Me proposer un échange</a>'
             f'<a class="btn" href="../{SLUGS["studies"]}/">La fiche Benchmarks et études de marché</a><a class="btn" href="../">Toutes les réalisations</a></div>\n')
    b.append("  </main>\n")
    b.append(FOOT.format(mail=MAIL, linkedin=LINKEDIN, up="../../", scripts=page_scripts("../../") + '<script src="../../assets/etudes.js" defer></script>\n'))
    return "".join(b)


def etudes_panorama():
    n = len(ETUDES["etudes"])
    cols = []
    for fam, es in etudes_par_famille():
        items = "".join(f'<li><a href="realisations/{ETUDES_SLUG}/#etude-{e["id"]}">{esc(e["titre"])}</a></li>' for e in es)
        cols.append(f'<div class="pano-col" style="--c:var(--theme-{fam["couleur"]})" data-reveal><h3><span class="pano-n">{len(es)}</span>{esc(fam["nom"])}</h3><ul>{items}</ul></div>')
    nb = NOMBRES.get(n, str(n))
    return ('\n<section class="section panorama" id="etudes" aria-labelledby="etudesTitle">\n  <div class="wrap">\n'
            '    <div class="sec-head">\n      <div>\n        <p class="kicker">Alternance MAIF · 2024–2026</p>\n'
            f'        <h2 class="h2" id="etudesTitle" data-split>{nb[0].upper() + nb[1:]} études <em>en deux ans</em></h2>\n      </div>\n'
            '      <p class="lead" data-reveal>Au marketing des offres IARD de la MAIF : études de marché, benchmarks, analyses juridiques et données clients, surtout pour les associations et les TPE/PME.</p>\n    </div>\n'
            '    <div class="pano-grid">' + "".join(cols) + '</div>\n'
            f'    <div class="pano-more"><a class="btn btn-ghost" href="realisations/{ETUDES_SLUG}/"><span class="btn-ic" aria-hidden="true"><svg><use href="#i-arrow"/></svg></span>Voir les {n} études et leurs méthodes</a></div>\n'
            '  </div>\n</section>\n')


def etudes_llms():
    out = [f"\n## Études menées au marketing des offres de la MAIF ({len(ETUDES['etudes'])})\n\nPage : {ETUDES_URL}\n"]
    noms_m = {m["id"]: m["nom"] for m in ETUDES["methodes"]}
    for fam, es in etudes_par_famille():
        out.append(f"\n### {fam['nom']}\n\n")
        for e in es:
            out.append(f"- {e['titre']} : {e['objectif']} " + " ".join(e["actions"]) + " Méthodes : " + ", ".join(noms_m[m] for m in e["methodes"]) + ".\n")
    return "".join(out)


def main():
    text, proofs, groups = load_source()
    out = ROOT / "realisations"
    out.mkdir(exist_ok=True)
    (out / "index.html").write_text(hub_page(proofs, groups), encoding="utf-8")
    for p in proofs:
        d = out / SLUGS[p["id"]]
        d.mkdir(exist_ok=True)
        (d / "index.html").write_text(proof_page(p, proofs, groups), encoding="utf-8")
    (out / ETUDES_SLUG).mkdir(exist_ok=True)
    (out / ETUDES_SLUG / "index.html").write_text(etudes_page(), encoding="utf-8")
    (ROOT / "sitemap.xml").write_text(sitemap(proofs), encoding="utf-8")
    (ROOT / "llms.txt").write_text(llms(proofs, groups), encoding="utf-8")
    (ROOT / "llms-full.txt").write_text(llms_full(proofs, groups), encoding="utf-8")
    INTERACTIF.write_text(update_home(text, proofs, groups), encoding="utf-8")
    accueil = update_accueil(ACCUEIL.read_text(encoding="utf-8"), proofs)
    accueil = replace_between(accueil, "<!-- etudes-maif:debut -->", "<!-- etudes-maif:fin -->", etudes_panorama(), "index.html")
    ACCUEIL.write_text(accueil, encoding="utf-8")
    redirects()
    update_knowledge(proofs)
    print(f"{len(proofs)} pages de réalisations, sitemap, llms.txt et llms-full.txt générés.")


if __name__ == "__main__":
    main()
