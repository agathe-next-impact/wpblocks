// Source unique des sections Vitrine.
// Chaque entrée produit : un aperçu (artifact), un motif WordPress et une ancre de la page démo.
// style: nom fixe (héros signature) ou "switch" (section adaptable aux 9 styles, minimal par défaut).

const A = `<svg class="vx-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`;
const NE = `<svg class="vx-arrow vx-arrow--ne" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11.5l7-7M5.5 4.5h6v6"/></svg>`;
const CHECK = `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5l3 3 7-7"/></svg>`;
const STAR = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/></svg>`;
const icon = (d) => `<span class="vx-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`;
const I = {
  compass: icon(`<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>`),
  layers: icon(`<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>`),
  spark: icon(`<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>`),
  shield: icon(`<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>`),
  leaf: icon(`<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>`),
  chat: icon(`<path d="M4 5h16v11H9l-5 4z"/>`)
};
const PREV = `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4L6 9l5 5"/></svg>`;
const NEXT = `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4l5 5-5 5"/></svg>`;
const UP = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4"/></svg>`;

export const components = [
  /* ============================== HÉROS ============================== */
  {
    name: "HeroMinimal", group: "Héros", style: "minimal", height: 760,
    subtitle: "Minimal · architecte, cabinet, studio",
    summary: "Héros minimaliste : beaucoup de blanc, un titre découpé mot à mot, un lien souligné et une grande image révélée par un masque.",
    use: "Architectes, cabinets d'avocats, photographes, marques premium : quand le contenu doit respirer.",
    motion: ["Titre découpé mot à mot (`data-vx-split`), montée échelonnée de 55 ms.", "Image révélée par un masque vertical (`data-vx-reveal=\"mask\"`).", "Lien souligné qui se retire au survol, flèche qui avance de 4px.", "Pastille du logo qui pivote de 90° au survol."],
    html: `<section class="vx vx-hero vx-hero--minimal" data-vx="minimal">
  <div class="vx-wrap">
    <nav class="vx-minnav" data-vx-reveal aria-label="Principale">
      <a class="vx-logo" href="#"><i></i>Atelier Ligne</a>
      <span class="vx-minnav__links"><a class="vx-ulink" href="#" aria-current="page">Projets</a><a class="vx-ulink" href="#">Agence</a><a class="vx-ulink" href="#">Journal</a><a class="vx-ulink" href="#">Contact</a></span>
    </nav>
    <div class="vx-hero__body">
      <p class="vx-eyebrow" data-vx-reveal>Architecture &amp; intérieurs · Lyon</p>
      <h1 class="vx-h1 vx-h1--xl" data-vx-split>Des espaces calmes, pensés pour <em>durer.</em></h1>
      <div class="vx-hero__row" data-vx-reveal style="--i:5">
        <p class="vx-lead">Nous concevons des maisons, des bureaux et des lieux d'accueil sobres, lumineux et construits avec des matériaux qui vieillissent bien.</p>
        <a class="vx-link" href="#">Voir les projets ${A}</a>
      </div>
    </div>
    <div class="vx-media vx-media--b" data-vx-reveal="mask" role="img" aria-label="Photographie du projet phare"></div>
    <div class="vx-meta" data-vx-reveal style="--i:2">
      <span><b>Fondé en</b>2011</span><span><b>Projets livrés</b>140</span><span><b>Prix</b>Équerre d'argent</span><span><b>Prochaine visite</b>Jeudi 14h</span>
    </div>
  </div>
</section>`
  },
  {
    name: "HeroSwiss", group: "Héros", style: "swiss", height: 820,
    subtitle: "Swiss · agence de design, école, institution",
    summary: "Héros typographique suisse : grille 12 colonnes, titre géant ferré à gauche, carré rouge, index numéroté.",
    use: "Agences de design, écoles, musées, institutions culturelles : quand la typographie est l'image.",
    motion: ["Lignes du titre montées une à une depuis un masque (`.vx-lines`).", "Carré rouge qui pousse depuis son coin avec un léger rebond, puis tourne au survol.", "Lignes d'index qui glissent de 16px et passent au rouge au survol."],
    html: `<section class="vx vx-hero" data-vx="swiss">
  <div class="vx-wrap vx-swiss">
    <header class="vx-swiss__top" data-vx-reveal><span>Raster Studio</span><span>Identités visuelles</span><span>Zurich · Paris</span><span>Depuis 1998</span></header>
    <h1 class="vx-h1 vx-swiss__title vx-lines"><span><span style="--i:0">Forme</span></span><span><span style="--i:1">suit la</span></span><span><span style="--i:2">fonction<em>.</em></span></span></h1>
    <div class="vx-swiss__square" data-vx-inview aria-hidden="true"></div>
    <p class="vx-swiss__col" data-vx-reveal style="--i:3">Nous construisons des systèmes visuels clairs pour des institutions, des marques et des éditeurs. Une grille, deux graisses, une couleur.</p>
    <ol class="vx-swiss__index" data-vx-reveal style="--i:4">
      <li><span>01</span>Identité de marque<small>Logos, systèmes</small></li>
      <li><span>02</span>Signalétique<small>Musées, gares</small></li>
      <li><span>03</span>Édition<small>Livres, revues</small></li>
      <li><span>04</span>Sites web<small>Vitrines, archives</small></li>
    </ol>
    <a class="vx-btn vx-btn--primary vx-swiss__cta" href="#" data-vx-reveal style="--i:5">Démarrer un projet ${A}</a>
  </div>
</section>`
  },
  {
    name: "HeroMaterial", group: "Héros", style: "material", height: 720,
    subtitle: "Material · application, SaaS, service en ligne",
    summary: "Héros Material 3 : chips, boutons plein et tonal avec ondulation, carte d'appareil élevée, FAB étendu et snackbar.",
    use: "Applications mobiles, SaaS, services publics numériques, plateformes de réservation.",
    motion: ["Ondulation (ripple) au clic sur les boutons et le FAB.", "Éléments de liste qui s'élèvent au survol (élévation 1).", "FAB qui grossit et arrondit ses angles au survol.", "Snackbar qui apparaît 1,6 s après l'entrée avec un rebond."],
    html: `<section class="vx vx-hero" data-vx="material">
  <div class="vx-wrap vx-m3">
    <div class="vx-head" style="margin:0">
      <div class="vx-m3__chips" data-vx-reveal><span class="vx-chip" aria-pressed="true">Producteurs</span><span class="vx-chip">AMAP</span><span class="vx-chip">Épiceries</span></div>
      <h1 class="vx-h1" data-vx-split>Vendez vos récoltes <em>en direct</em> sans intermédiaire.</h1>
      <p class="vx-lead" data-vx-reveal style="--i:3">Récolte centralise vos commandes, vos tournées et vos paiements. Vos clients commandent le lundi, vous livrez le jeudi.</p>
      <div class="vx-row" data-vx-reveal style="--i:4"><a class="vx-btn vx-btn--primary vx-btn--ripple" href="#">Essayer 30 jours</a><a class="vx-btn vx-btn--tonal vx-btn--ripple" href="#">Voir une démo</a></div>
    </div>
    <div class="vx-m3__device" data-vx-reveal="right" style="--i:2">
      <div class="vx-m3__bar"><span>Commandes du jeudi</span><span class="vx-small">12 en cours</span></div>
      <div class="vx-m3__item"><span class="vx-avatar">LM</span><div><b>Léa Martin</b><span>Panier légumes · 2 œufs</span></div><em>24 €</em></div>
      <div class="vx-m3__item"><span class="vx-avatar">EB</span><div><b>Épicerie Bocal</b><span>Pommes 12 kg · Jus</span></div><em>86 €</em></div>
      <div class="vx-m3__item"><span class="vx-avatar">KA</span><div><b>Karim Amrani</b><span>Panier fruits</span></div><em>18 €</em></div>
      <button class="vx-m3__fab vx-btn--ripple" type="button"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Nouvelle tournée</button>
      <div class="vx-m3__snack" data-vx-inview role="status">Tournée envoyée aux 12 clients <b>Annuler</b></div>
    </div>
  </div>
</section>`
  },
  {
    name: "HeroBento", group: "Héros", style: "bento", height: 780,
    subtitle: "Bento · studio produit, startup, portfolio",
    summary: "Héros en grille bento : tuile titre 2×2, compteur, image inclinable, avis, compétences et tuile d'appel.",
    use: "Studios produit, startups, freelances, portfolios : beaucoup d'informations, chacune dans sa case.",
    motion: ["Tuiles révélées en cascade (`--i`).", "Compteur animé de 0 à 240.", "Tuile image inclinable en 3D avec reflet (`data-vx-tilt`).", "Étoiles qui apparaissent une à une avec rebond.", "Flèche de la tuile d'appel qui pivote de 45°."],
    html: `<section class="vx vx-hero" data-vx="bento">
  <div class="vx-wrap vx-bento">
    <div class="vx-tile vx-tile--2x2" data-vx-reveal="scale">
      <p class="vx-eyebrow">Studio produit · Nantes</p>
      <h1 class="vx-h1" data-vx-split>On conçoit des objets que l'on <em>garde.</em></h1>
      <p class="vx-p">Design industriel, prototypage et petites séries pour des marques indépendantes.</p>
    </div>
    <div class="vx-tile vx-tile--coral" data-vx-reveal="scale" style="--i:1"><span class="vx-small" style="color:inherit">Produits livrés</span><span class="vx-big" data-vx-count="240">0</span></div>
    <div class="vx-tile vx-tile--media vx-tile--1x2" data-vx-reveal="scale" data-vx-tilt="10" style="--i:2"><div class="vx-media vx-media--c" role="img" aria-label="Lampe en céramique"></div><span class="vx-glare"></span><span class="vx-tile__cap">Lampe Dune, 2026</span></div>
    <div class="vx-tile" data-vx-reveal="scale" style="--i:3"><div class="vx-stars" data-vx-inview aria-label="5 sur 5"><span style="--i:0">${STAR}</span><span style="--i:1">${STAR}</span><span style="--i:2">${STAR}</span><span style="--i:3">${STAR}</span><span style="--i:4">${STAR}</span></div><p class="vx-p">« Le prototype était prêt en trois semaines. » <br><b style="color:var(--v-ink)">Maison Fil</b></p></div>
    <div class="vx-tile vx-tile--sky vx-tile--2x1" data-vx-reveal="scale" style="--i:4"><p class="vx-eyebrow" style="color:inherit">Savoir-faire</p><div class="vx-pills"><span>Céramique</span><span>Bois massif</span><span>Impression 3D</span><span>Métal plié</span><span>Textile</span><span>Électronique</span></div></div>
    <a class="vx-tile vx-tile--lime vx-tile--2x1" href="#" data-vx-reveal="scale" style="--i:5;text-decoration:none"><span class="vx-tile__go">${NE}</span><p class="vx-eyebrow" style="color:inherit">Un projet ?</p><span class="vx-h2" style="color:inherit">Parlons-en autour d'un café.</span></a>
  </div>
</section>`
  },
  {
    name: "HeroEditorial", group: "Héros", style: "editorial", height: 900,
    subtitle: "Éditorial · restaurant, magazine, maison d'édition",
    summary: "Héros de magazine : bandeau de titre, rubrique, grand titre serif avec italique d'accent, chapô, lettrine et colonnes.",
    use: "Restaurants, caves, maisons d'édition, médias, galeries : quand on raconte avant de vendre.",
    motion: ["Filet horizontal qui se trace de gauche à droite (`.vx-rule-draw`).", "Titre découpé mot à mot.", "Image révélée par balayage latéral (`data-vx-reveal=\"wipe\"`).", "Colonnes de texte en fondu flou."],
    html: `<section class="vx vx-hero" data-vx="editorial">
  <div class="vx-wrap">
    <header class="vx-mast" data-vx-reveal><span>N° 42 · Printemps 2026</span><span class="vx-mast__name">Le Comptoir</span><span>Restaurant &amp; cave · Bordeaux</span></header>
    <div class="vx-ed">
      <p class="vx-ed__kicker" data-vx-reveal>À la une · Nouvelle carte</p>
      <h1 class="vx-h1 vx-ed__title" data-vx-split>Le goût du <em>temps long</em> dans chaque assiette.</h1>
      <p class="vx-ed__dek" data-vx-reveal style="--i:3">Légumes du maraîcher d'en face, poissons de ligne, vins vivants : notre carte change chaque semaine, selon ce que la saison veut bien nous donner.</p>
      <p class="vx-ed__by" data-vx-reveal style="--i:4">Par <b>Camille Roux</b>, cheffe · Photographies de <b>Hugo Bel</b> · 6 min</p>
      <div class="vx-rule-draw" style="grid-column:1/-1"></div>
      <figure class="vx-ed__fig" data-vx-reveal="wipe"><div class="vx-media" style="--ar:16/10" role="img" aria-label="La salle du restaurant au crépuscule"></div><figcaption>La salle, un mardi de mars, juste avant le service.</figcaption></figure>
      <div class="vx-ed__cols" data-vx-reveal="blur" style="--i:2"><p class="vx-drop">Il y a dix ans, le Comptoir n'était qu'un zinc et six tabourets. On y servait du jambon, du pain et ce que les vignerons voisins voulaient bien nous laisser.</p><p>Aujourd'hui, la salle compte quarante couverts, mais l'idée reste la même : peu de plats, très bien faits, à un prix honnête.</p><p><a class="vx-link" href="#">Réserver une table ${A}</a></p></div>
    </div>
  </div>
</section>`
  },
  {
    name: "HeroStory", group: "Héros", style: "story", height: 640,
    subtitle: "Scroll storytelling · artisan, domaine, marque engagée",
    summary: "Héros narratif piloté par le défilement : le titre recule et s'efface, un soleil se lève, puis trois chapitres se succèdent.",
    use: "Artisans, domaines viticoles, marques engagées, lancements : quand l'histoire est l'argument.",
    motion: ["Variable `--p` (0 à 1) calculée au défilement (`data-vx-progress`).", "Titre qui rétrécit, monte et s'efface ; sphère qui se lève et grandit.", "Barre de progression collante en haut.", "Indice « Défiler » animé, chapitres révélés en entrant.", "Défilez dans le cadre pour voir l'effet."],
    html: `<section class="vx vx-hero" data-vx="story" style="padding:0">
  <div class="vx-scroller" data-vx-scroller tabindex="0" aria-label="Récit, faire défiler">
    <div class="vx-storyhero" data-vx-progress>
      <div class="vx-progress" aria-hidden="true"></div>
      <div class="vx-storyhero__stage">
        <div class="vx-storyhero__orb" aria-hidden="true"></div>
        <div>
          <p class="vx-eyebrow" style="justify-content:center">Chocolaterie Aube · depuis 1952</p>
          <h1 class="vx-h1 vx-storyhero__title">Trois générations,<br>une <em>fève.</em></h1>
          <p class="vx-lead vx-storyhero__sub" style="margin-inline:auto">L'histoire d'un chocolat qui prend son temps.</p>
        </div>
        <div class="vx-storyhero__hint" aria-hidden="true"><i></i>Défiler</div>
      </div>
      <div class="vx-chapters">
        <article class="vx-chapter" data-vx-reveal><span class="vx-chapter__n">I.</span><div><h2 class="vx-h2">1952, le premier atelier</h2><p class="vx-p">Marcel torréfie ses fèves dans l'arrière-boutique d'une boulangerie de Tours. Il en vend douze kilos la première année.</p></div></article>
        <article class="vx-chapter" data-vx-reveal><span class="vx-chapter__n">II.</span><div><h2 class="vx-h2">1987, la route du cacao</h2><p class="vx-p">Sa fille part au Pérou et signe avec une coopérative de San Martín. Le contrat est toujours en vigueur.</p></div></article>
        <article class="vx-chapter" data-vx-reveal><span class="vx-chapter__n">III.</span><div><h2 class="vx-h2">Aujourd'hui, la tablette nue</h2><p class="vx-p">Deux ingrédients, quarante-huit heures de conchage, et un emballage compostable. <a class="vx-link" href="#">Visiter l'atelier ${A}</a></p></div></article>
      </div>
    </div>
  </div>
</section>`
  },
  {
    name: "HeroDark", group: "Héros", style: "dark", height: 860,
    subtitle: "Dark mode · agence tech, logiciel, studio dev",
    summary: "Héros sombre : grille en fondu, halo qui suit le curseur, titre en dégradé d'encre, terminal dont les lignes s'écrivent.",
    use: "Agences de développement, éditeurs de logiciels, cybersécurité, studios de jeux.",
    motion: ["Halo acide qui suit le curseur sur toute la section (`data-vx-spotlight`).", "Pastille « en direct » qui pulse.", "Lignes du terminal qui apparaissent une à une, curseur clignotant.", "Bouton principal aimanté (`data-vx-magnetic`)."],
    html: `<section class="vx vx-hero vx-hero--dark" data-vx="dark" data-vx-spotlight>
  <div class="vx-wrap">
    <div class="vx-hero__body">
      <span class="vx-badge" data-vx-reveal><b>Nouveau</b>Audit de performance offert en décembre</span>
      <h1 class="vx-h1" data-vx-split>Du code solide, livré <em>chaque semaine.</em></h1>
      <p class="vx-lead" data-vx-reveal style="--i:3">Signal est une équipe de huit ingénieurs. Nous concevons, construisons et maintenons des produits web qui tiennent la charge.</p>
      <div class="vx-row" data-vx-reveal style="--i:4"><a class="vx-btn vx-btn--primary" href="#" data-vx-magnetic>Réserver un appel ${A}</a><a class="vx-btn vx-btn--ghost" href="#">Nos études de cas</a><span class="vx-small">ou tapez <span class="vx-kbd">⌘</span> <span class="vx-kbd">K</span></span></div>
    </div>
    <div class="vx-term" data-vx-reveal="blur" style="--i:2">
      <div class="vx-term__bar" aria-hidden="true"><i></i><i></i><i></i></div>
<pre><span class="vx-term__line" style="--i:0"><span class="ink">$</span> signal deploy --env production</span><span class="vx-term__line" style="--i:1">  Construction … <span class="ok">ok</span> 41 s</span><span class="vx-term__line" style="--i:2">  Tests (1 284) … <span class="ok">ok</span></span><span class="vx-term__line" style="--i:3">  Lighthouse : <span class="ok">100 · 100 · 100 · 100</span></span><span class="vx-term__line" style="--i:4"><span class="ok">✓</span> <span class="ink">En ligne sur signal.studio</span> <span class="vx-caret"></span></span></pre>
    </div>
  </div>
</section>`
  },
  {
    name: "HeroAurora", group: "Héros", style: "aurora", height: 720,
    subtitle: "Aurora · bien-être, santé, finance douce",
    summary: "Héros aurore boréale : rubans lumineux flous qui dérivent lentement, carte en verre dépoli avec anneau et histogramme animés.",
    use: "Bien-être, sommeil, santé, applications de méditation, néobanques, événements nocturnes.",
    motion: ["Aurore qui dérive en 22 s, en boucle alternée (pseudo-élément `::before`).", "Anneau de progression qui se remplit jusqu'à 82 %.", "Barres de l'histogramme qui poussent en cascade avec rebond.", "Bouton à reflet lumineux (`vx-btn--shine`)."],
    html: `<section class="vx vx-hero vx-hero--aurora" data-vx="aurora">
  <div class="vx-wrap">
    <div class="vx-hero__body">
      <div class="vx-head" style="margin:0">
        <p class="vx-eyebrow" data-vx-reveal>Halo · sommeil &amp; récupération</p>
        <h1 class="vx-h1" data-vx-split>Dormez mieux, <em>naturellement.</em></h1>
        <p class="vx-lead" data-vx-reveal style="--i:3">Un programme de six semaines conçu avec des médecins du sommeil. Sans médicament, sans montre connectée.</p>
        <div class="vx-row" data-vx-reveal style="--i:4"><a class="vx-btn vx-btn--primary vx-btn--shine" href="#">Commencer gratuitement</a><a class="vx-btn vx-btn--ghost" href="#">Comment ça marche</a></div>
      </div>
      <div class="vx-glass" data-vx-reveal="blur" style="--i:2">
        <div class="vx-row" style="justify-content:space-between"><span class="vx-small">Qualité de sommeil, semaine 4</span><span class="vx-dotlive"></span></div>
        <div class="vx-row" style="gap:var(--space-8)"><div class="vx-ringwrap"><div class="vx-ring" aria-hidden="true"></div><b>82</b></div><p class="vx-p">Endormissement <b style="color:var(--v-ink)">18 min</b> plus rapide qu'au départ.</p></div>
        <div class="vx-bars" aria-hidden="true"><i style="--h:35%;--i:0"></i><i style="--h:48%;--i:1"></i><i style="--h:42%;--i:2"></i><i style="--h:60%;--i:3"></i><i style="--h:66%;--i:4"></i><i style="--h:74%;--i:5"></i><i style="--h:88%;--i:6"></i></div>
      </div>
    </div>
  </div>
</section>`
  },
  {
    name: "HeroMesh", group: "Héros", style: "mesh", height: 760,
    subtitle: "Mesh gradient · festival, événement, marque créative",
    summary: "Héros à dégradé maillé animé : quatre nœuds de couleur qui glissent, titre géant, pastille tournante, dates et compte à rebours.",
    use: "Festivals, salons, lancements de produit, marques de cosmétique ou de mode, écoles créatives.",
    motion: ["Dégradé maillé dont les quatre nœuds se déplacent en 18 s (propriétés CSS animées).", "Pastille circulaire au texte tournant.", "Pilules de dates qui sautillent au survol.", "Compte à rebours en temps réel (`data-vx-countdown`)."],
    html: `<section class="vx vx-hero vx-hero--mesh" data-vx="mesh">
  <div class="vx-sticker" aria-hidden="true"><svg viewBox="0 0 150 150"><defs><path id="vx-circ" d="M75 75m-58 0a58 58 0 1 1 116 0a58 58 0 1 1-116 0"/></defs><text><textPath href="#vx-circ" textLength="360" lengthAdjust="spacing">Billetterie ouverte · 2027 · </textPath></text></svg><b>✺</b></div>
  <div class="vx-wrap">
    <div class="vx-hero__body">
      <p class="vx-eyebrow" data-vx-reveal>Marseille · 12 → 15 juin 2027</p>
      <h1 class="vx-h1" data-vx-split>Festival <em>Couleurs</em></h1>
      <p class="vx-lead" data-vx-reveal style="--i:3">Quatre jours de musique, d'illustration et de cuisine de rue sur le port. Quatre-vingts artistes, trois scènes, zéro plastique.</p>
      <div class="vx-datepills" data-vx-reveal style="--i:4"><span>Jeu. 12</span><span>Ven. 13</span><span>Sam. 14</span><span>Dim. 15</span></div>
      <div class="vx-row" data-vx-reveal style="--i:5;gap:var(--space-6);align-items:end">
        <div class="vx-countdown" data-vx-countdown="2027-06-12T18:00:00+02:00" aria-label="Temps restant avant l'ouverture"><div><b data-d>0</b><small>jours</small></div><div><b data-h>00</b><small>heures</small></div><div><b data-m>00</b><small>min</small></div><div><b data-s>00</b><small>sec</small></div></div>
        <a class="vx-btn vx-btn--primary vx-btn--lg" href="#" data-vx-magnetic>Prendre mon pass ${A}</a>
      </div>
    </div>
  </div>
</section>`
  },

  /* ============================== SECTIONS ============================== */
  {
    name: "Navbar", group: "Sections", style: "switch", height: 420,
    subtitle: "Navigation · liens soulignés, menu mobile animé",
    summary: "Barre de navigation : bandeau d'annonce, logo, liens soulignés au survol, appel à l'action, et version mobile avec burger qui se transforme en croix.",
    use: "Toutes les vitrines. La version compacte s'active seule sous 900px.",
    motion: ["Soulignement qui se dessine de gauche à droite.", "Burger qui se change en croix (rebond), panneau qui se déplie en hauteur.", "Classe `is-scrolled` ajoutée après 8px de défilement pour rétrécir ou ombrer la barre."],
    html: `<section class="vx vx-navsec" data-vx="minimal">
  <div class="vx-announce">Nouvel atelier ouvert à Nantes · <a href="#">Venir nous voir</a></div>
  <div class="vx-wrap vx-navdemo" style="padding-block:var(--space-8)">
    <span class="vx-navdemo__label">Bureau</span>
    <div class="vx-navbox" data-vx-nav>
      <nav class="vx-nav" aria-label="Principale">
        <a class="vx-logo" href="#"><i></i>Maison Nord</a>
        <div class="vx-nav__links"><a class="vx-ulink" href="#" aria-current="page">Accueil</a><a class="vx-ulink" href="#">Services</a><a class="vx-ulink" href="#">Réalisations</a><a class="vx-ulink" href="#">Tarifs</a><a class="vx-ulink" href="#">À propos</a></div>
        <div class="vx-nav__end"><a class="vx-ulink" href="#">Connexion</a><a class="vx-btn vx-btn--primary vx-btn--sm" href="#">Devis gratuit ${A}</a><button class="vx-burger" type="button" aria-expanded="false" aria-label="Menu"><i></i><i></i><i></i></button></div>
      </nav>
    </div>
    <span class="vx-navdemo__label">Mobile (cliquez le menu)</span>
    <div class="vx-navbox" data-vx-nav style="max-width:420px">
      <nav class="vx-nav vx-nav--compact" aria-label="Mobile">
        <a class="vx-logo" href="#"><i></i>Maison Nord</a>
        <div class="vx-nav__end"><button class="vx-burger" type="button" aria-expanded="false" aria-label="Menu"><i></i><i></i><i></i></button></div>
      </nav>
      <div class="vx-navpanel"><div><a href="#">Services</a><a href="#">Réalisations</a><a href="#">Tarifs</a><a href="#" style="margin-bottom:var(--space-6)">Contact</a></div></div>
    </div>
  </div>
</section>`
  },
  {
    name: "LogoMarquee", group: "Sections", style: "switch", height: 220,
    subtitle: "Preuve sociale · bandeau de logos défilant",
    summary: "Bandeau de logos clients qui défile en continu, s'arrête au survol et s'estompe sur les bords.",
    use: "Sous le héros, pour rassurer : clients, partenaires, presse, labels.",
    motion: ["Défilement infini (contenu dupliqué automatiquement, copies masquées aux lecteurs d'écran).", "Pause au survol, logos qui passent de gris à l'encre.", "Vitesse réglable par `--vx-speed`."],
    html: `<section class="vx vx-logos" data-vx="minimal">
  <div class="vx-wrap">
    <p class="vx-eyebrow vx-logos__label" style="display:flex;justify-content:center">Ils nous font confiance</p>
    <div class="vx-marquee" data-vx-marquee>
      <div class="vx-marquee__track">
        <span class="vx-wordmark">Maison Fil</span><span class="vx-wordmark">Kerpen</span><span class="vx-wordmark">atlas.io</span><span class="vx-wordmark">Bocal</span><span class="vx-wordmark">Les Halles</span><span class="vx-wordmark">Norde</span><span class="vx-wordmark">studio_09</span><span class="vx-wordmark">Pépite</span>
      </div>
    </div>
  </div>
</section>`
  },
  {
    name: "Features", group: "Sections", style: "switch", height: 640,
    subtitle: "Services · trois cartes avec icône",
    summary: "Grille de trois services : icône, titre, texte et lien, avec projecteur au curseur et élévation au survol.",
    use: "Services d'une agence, prestations d'un artisan, avantages d'un produit.",
    motion: ["Cartes révélées en cascade.", "Projecteur coloré qui suit le curseur dans la carte.", "Carte qui monte de 6px, icône qui pivote légèrement."],
    html: `<section class="vx vx-feat" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-head vx-head--split">
      <div class="vx-head" style="margin:0"><p class="vx-eyebrow" data-vx-reveal>Ce que nous faisons</p><h2 class="vx-h2" data-vx-split>Trois métiers, <em>une seule équipe.</em></h2></div>
      <p class="vx-lead" data-vx-reveal style="--i:2">Du premier croquis à la mise en ligne, un seul interlocuteur suit votre projet. Pas de sous-traitance, pas de surprise.</p>
    </div>
    <div class="vx-grid vx-grid--3">
      <article class="vx-card vx-card--hover" data-vx-reveal data-vx-spotlight style="--i:0">${I.compass}<h3 class="vx-h3">Stratégie &amp; conseil</h3><p class="vx-p">Ateliers, positionnement, plan d'action sur six mois. On commence par écouter.</p><a class="vx-link" href="#">En savoir plus ${A}</a></article>
      <article class="vx-card vx-card--hover" data-vx-reveal data-vx-spotlight style="--i:1">${I.layers}<h3 class="vx-h3">Identité &amp; design</h3><p class="vx-p">Logo, charte, supports imprimés et numériques, pensés comme un tout cohérent.</p><a class="vx-link" href="#">En savoir plus ${A}</a></article>
      <article class="vx-card vx-card--hover" data-vx-reveal data-vx-spotlight style="--i:2">${I.spark}<h3 class="vx-h3">Site &amp; contenus</h3><p class="vx-p">Site vitrine rapide, référencé, que vous mettez à jour vous-même sous WordPress.</p><a class="vx-link" href="#">En savoir plus ${A}</a></article>
    </div>
  </div>
</section>`
  },
  {
    name: "Stats", group: "Sections", style: "switch", height: 380,
    subtitle: "Chiffres clés · compteurs animés",
    summary: "Quatre chiffres clés qui comptent jusqu'à leur valeur quand la section entre à l'écran.",
    use: "Ancienneté, clients, projets, satisfaction, surface, kilomètres : tout ce qui se mesure.",
    motion: ["Compteurs `data-vx-count` avec décélération (quartique), format français (espace insécable, virgule).", "Décimales gérées automatiquement (`4.9` donne 4,9)."],
    html: `<section class="vx vx-stats" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-head"><p class="vx-eyebrow" data-vx-reveal>En chiffres</p><h2 class="vx-h2" data-vx-split>Quinze ans de projets <em>bien faits.</em></h2></div>
    <div class="vx-stats__grid">
      <div class="vx-stat" data-vx-reveal style="--i:0"><span class="vx-stat__n"><span data-vx-count="15">0</span><sup>ans</sup></span><p class="vx-stat__l">d'expérience dans la région</p></div>
      <div class="vx-stat" data-vx-reveal style="--i:1"><span class="vx-stat__n"><span data-vx-count="1240">0</span></span><p class="vx-stat__l">clients accompagnés</p></div>
      <div class="vx-stat" data-vx-reveal style="--i:2"><span class="vx-stat__n"><span data-vx-count="98">0</span><sup>%</sup></span><p class="vx-stat__l">recommandent nos services</p></div>
      <div class="vx-stat" data-vx-reveal style="--i:3"><span class="vx-stat__n"><span data-vx-count="4.9">0</span><sup>/5</sup></span><p class="vx-stat__l">note moyenne sur 312 avis</p></div>
    </div>
  </div>
</section>`
  },
  {
    name: "Process", group: "Sections", style: "switch", height: 440,
    subtitle: "Méthode · étapes avec ligne de progression",
    summary: "Méthode en quatre étapes reliées par une ligne qui se remplit, chaque pastille s'allumant à son tour.",
    use: "Déroulé d'une prestation, parcours client, étapes d'un chantier, programme d'une formation.",
    motion: ["Ligne qui se remplit en 2,2 s quand la section entre à l'écran.", "Pastilles numérotées qui s'allument une à une (550 ms d'écart).", "Textes révélés en cascade."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-head"><p class="vx-eyebrow" data-vx-reveal>Notre méthode</p><h2 class="vx-h2" data-vx-split>Quatre étapes, <em>zéro flou.</em></h2></div>
    <div class="vx-process" data-vx-inview>
      <div class="vx-process__track" aria-hidden="true"><i></i></div>
      <ol class="vx-process__list">
        <li class="vx-step" style="--i:0"><span class="vx-step__n">01</span><h3 class="vx-h3">Rencontre</h3><p class="vx-p">Un rendez-vous d'une heure, gratuit, pour comprendre votre besoin.</p></li>
        <li class="vx-step" style="--i:1"><span class="vx-step__n">02</span><h3 class="vx-h3">Proposition</h3><p class="vx-p">Devis détaillé et planning sous cinq jours ouvrés.</p></li>
        <li class="vx-step" style="--i:2"><span class="vx-step__n">03</span><h3 class="vx-h3">Réalisation</h3><p class="vx-p">Points d'étape chaque semaine, validation à chaque jalon.</p></li>
        <li class="vx-step" style="--i:3"><span class="vx-step__n">04</span><h3 class="vx-h3">Suivi</h3><p class="vx-p">Six mois d'accompagnement inclus après la livraison.</p></li>
      </ol>
    </div>
  </div>
</section>`
  },
  {
    name: "Testimonials", group: "Sections", style: "switch", height: 560,
    subtitle: "Témoignages · carrousel automatique",
    summary: "Carrousel de citations clients : défilement automatique, points de progression, flèches, pause au survol et au focus.",
    use: "Avis clients, citations presse, retours de partenaires.",
    motion: ["Glissement de 800 ms (ease-in-out), citation sortante estompée.", "Point actif qui se remplit pendant la durée d'affichage.", "Pause au survol et au focus clavier, boutons qui grossissent au survol."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap">
    <p class="vx-eyebrow" data-vx-reveal style="margin-bottom:var(--space-8)">Ce qu'ils en disent</p>
    <div class="vx-carousel" data-vx-carousel="6000" data-vx-reveal aria-roledescription="carrousel">
      <div class="vx-carousel__track">
        <figure class="vx-quote"><blockquote>Ils ont compris notre métier en une réunion. Le site a doublé nos demandes de devis en trois mois.</blockquote><figcaption><span class="vx-avatar">SL</span><div><b>Sophie Lemaire</b><span>Gérante, Menuiserie Lemaire</span></div></figcaption></figure>
        <figure class="vx-quote"><blockquote>Une équipe calme, précise, qui tient ses délais. Exactement ce qu'on cherchait pour notre réouverture.</blockquote><figcaption><span class="vx-avatar">TN</span><div><b>Thomas Nguyen</b><span>Chef, Bistrot Saïgon</span></div></figcaption></figure>
        <figure class="vx-quote"><blockquote>Nos patients trouvent enfin les horaires et la prise de rendez-vous sans nous appeler.</blockquote><figcaption><span class="vx-avatar">AD</span><div><b>Dr Anne Dubois</b><span>Cabinet de kinésithérapie</span></div></figcaption></figure>
      </div>
      <div class="vx-carousel__nav"><div class="vx-carousel__dots"></div><div class="vx-row"><button class="vx-iconbtn" type="button" data-vx-prev aria-label="Précédent">${PREV}</button><button class="vx-iconbtn" type="button" data-vx-next aria-label="Suivant">${NEXT}</button></div></div>
    </div>
  </div>
</section>`
  },
  {
    name: "Pricing", group: "Sections", style: "switch", height: 820,
    subtitle: "Tarifs · bascule mensuel / annuel",
    summary: "Trois formules avec bascule mensuel ou annuel : les prix s'envolent et reviennent, la formule conseillée est mise en avant.",
    use: "Abonnements, forfaits de prestation, menus de formation, adhésions.",
    motion: ["Interrupteur avec rebond.", "Prix qui montent, se floutent et sont remplacés (`data-vx-month` / `data-vx-year`).", "Cartes qui s'élèvent au survol, formule conseillée inversée selon le style."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-head vx-head--center"><p class="vx-eyebrow" data-vx-reveal>Tarifs</p><h2 class="vx-h2" data-vx-split>Des formules <em>simples et sans engagement.</em></h2>
      <div class="vx-billing" data-vx-billing data-vx-reveal style="--i:2"><span>Mensuel</span><button class="vx-switch" type="button" role="switch" aria-checked="false" aria-label="Facturation annuelle"></button><span>Annuel</span><span class="vx-save">2 mois offerts</span></div>
    </div>
    <div class="vx-plans">
      <article class="vx-card vx-card--hover vx-plan" data-vx-reveal style="--i:0"><h3 class="vx-h3">Essentiel</h3><p class="vx-p">Pour démarrer avec un site clair.</p><div class="vx-price"><b data-vx-month="29 €" data-vx-year="24 €">29 €</b><span>/ mois HT</span></div><ul><li>${CHECK}5 pages</li><li>${CHECK}Hébergement et sauvegardes</li><li>${CHECK}Formulaire de contact</li></ul><a class="vx-btn vx-btn--ghost" href="#">Choisir</a></article>
      <article class="vx-card vx-card--hover vx-plan vx-plan--featured" data-vx-reveal style="--i:1"><span class="vx-plan__tag">Le plus choisi</span><h3 class="vx-h3">Pro</h3><p class="vx-p">Pour être trouvé et convertir.</p><div class="vx-price"><b data-vx-month="59 €" data-vx-year="49 €">59 €</b><span>/ mois HT</span></div><ul><li>${CHECK}Pages illimitées</li><li>${CHECK}Référencement local</li><li>${CHECK}Prise de rendez-vous</li><li>${CHECK}Rapport mensuel</li></ul><a class="vx-btn vx-btn--primary" href="#">Choisir Pro ${A}</a></article>
      <article class="vx-card vx-card--hover vx-plan" data-vx-reveal style="--i:2"><h3 class="vx-h3">Sur mesure</h3><p class="vx-p">Multi-sites, boutique, intégrations.</p><div class="vx-price"><b data-vx-month="Devis" data-vx-year="Devis">Devis</b></div><ul><li>${CHECK}Accompagnement dédié</li><li>${CHECK}Développements spécifiques</li><li>${CHECK}Engagement de service</li></ul><a class="vx-btn vx-btn--ghost" href="#">Nous contacter</a></article>
    </div>
  </div>
</section>`
  },
  {
    name: "Gallery", group: "Sections", style: "switch", height: 980,
    subtitle: "Réalisations · portfolio filtrable",
    summary: "Portfolio filtrable par catégorie : vignettes au format alterné, zoom lent et étiquette « Voir » au survol.",
    use: "Réalisations d'agence, chantiers d'artisan, plats d'un restaurant, biens immobiliers, collections.",
    motion: ["Puces de filtre (aria-pressed) qui relancent l'apparition des vignettes.", "Zoom lent (1,2 s) de l'image au survol.", "Étiquette « Voir le projet » qui monte avec rebond."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-head"><p class="vx-eyebrow" data-vx-reveal>Réalisations</p><h2 class="vx-h2" data-vx-split>Quelques projets <em>récents.</em></h2></div>
    <div class="vx-filters" data-vx-filter data-vx-reveal role="group" aria-label="Filtrer"><button class="vx-chip" type="button" data-filter="*" aria-pressed="true">Tout</button><button class="vx-chip" type="button" data-filter="maison" aria-pressed="false">Maisons</button><button class="vx-chip" type="button" data-filter="commerce" aria-pressed="false">Commerces</button><button class="vx-chip" type="button" data-filter="bureau" aria-pressed="false">Bureaux</button></div>
    <div class="vx-gallery__grid">
      <a class="vx-work vx-zoom" href="#" data-cat="maison"><div class="vx-media" role="img" aria-label="Maison Sablière"><span class="vx-work__view">Voir le projet ${NE}</span></div><div class="vx-work__meta"><b>Maison Sablière</b><span>Maison · 2026</span></div></a>
      <a class="vx-work vx-zoom" href="#" data-cat="commerce"><div class="vx-media vx-media--b" role="img" aria-label="Boulangerie Fournil"><span class="vx-work__view">Voir le projet ${NE}</span></div><div class="vx-work__meta"><b>Boulangerie Fournil</b><span>Commerce · 2025</span></div></a>
      <a class="vx-work vx-zoom" href="#" data-cat="bureau"><div class="vx-media vx-media--c" role="img" aria-label="Plateau Kerpen"><span class="vx-work__view">Voir le projet ${NE}</span></div><div class="vx-work__meta"><b>Plateau Kerpen</b><span>Bureau · 2025</span></div></a>
      <a class="vx-work vx-zoom" href="#" data-cat="maison"><div class="vx-media vx-media--d" role="img" aria-label="Longère du Clos"><span class="vx-work__view">Voir le projet ${NE}</span></div><div class="vx-work__meta"><b>Longère du Clos</b><span>Maison · 2024</span></div></a>
      <a class="vx-work vx-zoom" href="#" data-cat="commerce bureau"><div class="vx-media" role="img" aria-label="Halle Saint-Roch"><span class="vx-work__view">Voir le projet ${NE}</span></div><div class="vx-work__meta"><b>Halle Saint-Roch</b><span>Commerce · 2024</span></div></a>
      <a class="vx-work vx-zoom" href="#" data-cat="bureau"><div class="vx-media vx-media--b" role="img" aria-label="Atelier Norde"><span class="vx-work__view">Voir le projet ${NE}</span></div><div class="vx-work__meta"><b>Atelier Norde</b><span>Bureau · 2023</span></div></a>
    </div>
  </div>
</section>`
  },
  {
    name: "Team", group: "Sections", style: "switch", height: 620,
    subtitle: "Équipe · portraits avec liens qui surgissent",
    summary: "Grille de quatre membres : portrait, nom, rôle et liens sociaux qui surgissent au survol ou au focus.",
    use: "Équipe d'agence, associés d'un cabinet, brigade d'un restaurant, praticiens d'un centre.",
    motion: ["Portraits révélés en cascade.", "Zoom lent du portrait au survol.", "Pastilles sociales qui surgissent en rebond, décalées de 60 ms."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-head"><p class="vx-eyebrow" data-vx-reveal>L'équipe</p><h2 class="vx-h2" data-vx-split>Les visages <em>derrière le travail.</em></h2></div>
    <div class="vx-team__grid">
      <article class="vx-member vx-zoom" data-vx-reveal style="--i:0"><div class="vx-media" role="img" aria-label="Portrait de Claire Morel"><div class="vx-member__social"><a href="#" aria-label="LinkedIn de Claire">in</a><a href="#" aria-label="Courriel de Claire">@</a></div></div><div><b>Claire Morel</b><span>Fondatrice, direction</span></div></article>
      <article class="vx-member vx-zoom" data-vx-reveal style="--i:1"><div class="vx-media vx-media--b" role="img" aria-label="Portrait de Malik Diallo"><div class="vx-member__social"><a href="#" aria-label="LinkedIn de Malik">in</a><a href="#" aria-label="Courriel de Malik">@</a></div></div><div><b>Malik Diallo</b><span>Directeur artistique</span></div></article>
      <article class="vx-member vx-zoom" data-vx-reveal style="--i:2"><div class="vx-media vx-media--c" role="img" aria-label="Portrait de Jeanne Petit"><div class="vx-member__social"><a href="#" aria-label="LinkedIn de Jeanne">in</a><a href="#" aria-label="Courriel de Jeanne">@</a></div></div><div><b>Jeanne Petit</b><span>Cheffe de projet</span></div></article>
      <article class="vx-member vx-zoom" data-vx-reveal style="--i:3"><div class="vx-media vx-media--d" role="img" aria-label="Portrait de Hugo Bel"><div class="vx-member__social"><a href="#" aria-label="LinkedIn de Hugo">in</a><a href="#" aria-label="Courriel de Hugo">@</a></div></div><div><b>Hugo Bel</b><span>Développeur WordPress</span></div></article>
    </div>
  </div>
</section>`
  },
  {
    name: "FAQ", group: "Sections", style: "switch", height: 640,
    subtitle: "Questions fréquentes · accordéon natif",
    summary: "Accordéon de questions fréquentes en éléments `details` natifs : accessible sans JavaScript, animé en hauteur.",
    use: "Questions fréquentes, conditions, informations pratiques (horaires, accès, paiement).",
    motion: ["Ouverture animée en hauteur (`::details-content`, Chrome 131+ ; ouverture instantanée ailleurs).", "Signe plus qui pivote et devient moins, avec rebond."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap vx-faq__wrap">
    <div class="vx-head" style="margin:0"><p class="vx-eyebrow" data-vx-reveal>Questions fréquentes</p><h2 class="vx-h2" data-vx-split>Vous vous <em>demandez</em> peut-être…</h2><p class="vx-p" data-vx-reveal style="--i:2">Une autre question ? <a class="vx-link" href="#">Écrivez-nous ${A}</a></p></div>
    <div class="vx-acc" data-vx-reveal style="--i:1">
      <details open><summary>Combien de temps pour créer un site vitrine ?<i aria-hidden="true"></i></summary><div>Comptez quatre à six semaines entre le premier rendez-vous et la mise en ligne, selon le nombre de pages et la disponibilité des contenus.</div></details>
      <details><summary>Pourrai-je modifier le site moi-même ?<i aria-hidden="true"></i></summary><div>Oui. Le site est construit sous WordPress avec des blocs prêts à l'emploi. Une formation d'une heure est incluse.</div></details>
      <details><summary>Le référencement est-il compris ?<i aria-hidden="true"></i></summary><div>Les bases techniques le sont toujours : vitesse, balisage, plan du site. Le référencement local suivi est inclus dans la formule Pro.</div></details>
      <details><summary>Que se passe-t-il si je résilie ?<i aria-hidden="true"></i></summary><div>Le site, les textes et les images vous appartiennent. Nous vous remettons une archive complète sous quinze jours.</div></details>
    </div>
  </div>
</section>`
  },
  {
    name: "CTA", group: "Sections", style: "switch", height: 520,
    subtitle: "Appel à l'action · bannière avec bandeau défilant",
    summary: "Bannière d'appel à l'action pleine largeur : titre, chapô, deux boutons (dont un aimanté) et un bandeau de mots qui défile en fond.",
    use: "Fin de page, avant le pied de page : devis, réservation, inscription, prise de rendez-vous.",
    motion: ["Bouton principal aimanté qui suit le curseur.", "Remplissage depuis le bas sur le bouton secondaire (`vx-btn--fill`).", "Mots géants qui défilent lentement en fond à 14 % d'opacité."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-cta__box" data-vx-reveal="scale">
      <p class="vx-eyebrow" style="color:inherit">Prêt à commencer ?</p>
      <h2 class="vx-h2" data-vx-split>Un premier rendez-vous, <em>offert et sans engagement.</em></h2>
      <p class="vx-lead">Trente minutes en visio ou autour d'un café pour parler de votre projet.</p>
      <div class="vx-row" style="justify-content:inherit"><a class="vx-btn vx-btn--primary vx-btn--lg" href="#" data-vx-magnetic>Prendre rendez-vous ${A}</a><a class="vx-btn vx-btn--ghost vx-btn--lg" href="#">Appeler le 04 78 00 00 00</a></div>
      <div class="vx-marquee vx-cta__ticker" data-vx-marquee aria-hidden="true"><div class="vx-marquee__track"><span>Conseil ·</span><span>Design ·</span><span>Développement ·</span><span>Référencement ·</span><span>Suivi ·</span></div></div>
    </div>
  </div>
</section>`
  },
  {
    name: "Contact", group: "Sections", style: "switch", height: 700,
    subtitle: "Contact · formulaire à étiquettes flottantes",
    summary: "Coordonnées et formulaire : étiquettes flottantes, validation au moment voulu (`:user-invalid`), confirmation avec coche dessinée.",
    use: "Page contact, demande de devis, réservation, inscription à un atelier.",
    motion: ["Étiquette qui flotte et rétrécit au focus ou à la saisie.", "Halo de focus à la couleur d'accent.", "Champ invalide qui tremble, message d'erreur avec symbole (pas seulement une couleur).", "Envoi en démo : cercle puis coche dessinés au trait (`data-vx-demo`, à retirer en production)."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap vx-contact__wrap">
    <div class="vx-contact__info">
      <p class="vx-eyebrow" data-vx-reveal>Contact</p>
      <h2 class="vx-h2" data-vx-split>Parlons de <em>votre projet.</em></h2>
      <p class="vx-lead" data-vx-reveal style="--i:2">Réponse sous 24 heures ouvrées. Pour une urgence, appelez directement.</p>
      <dl data-vx-reveal style="--i:3"><div><dt>Téléphone</dt><dd>04 78 00 00 00</dd></div><div><dt>Adresse</dt><dd>12 rue des Tanneurs, 69002 Lyon</dd></div><div><dt>Horaires</dt><dd>Du lundi au vendredi, 9h à 18h</dd></div></dl>
    </div>
    <form class="vx-form" data-vx-form data-vx-demo data-vx-reveal style="--i:1" novalidate>
      <div class="vx-field"><input id="vx-c-name" name="name" placeholder=" " required autocomplete="name"><label for="vx-c-name">Nom</label><span class="vx-field__err">Indiquez votre nom.</span></div>
      <div class="vx-field"><input id="vx-c-mail" name="email" type="email" placeholder=" " required autocomplete="email"><label for="vx-c-mail">Courriel</label><span class="vx-field__err">Adresse invalide.</span></div>
      <div class="vx-field vx-field--full"><input id="vx-c-sub" name="subject" placeholder=" "><label for="vx-c-sub">Sujet</label></div>
      <div class="vx-field vx-field--full"><textarea id="vx-c-msg" name="message" placeholder=" " rows="4"></textarea><label for="vx-c-msg">Votre message</label></div>
      <button class="vx-btn vx-btn--primary vx-btn--ripple" type="submit">Envoyer ${A}</button>
      <div class="vx-form__ok" role="status"><svg class="vx-check" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="34"/><path d="M23 37l9 9 17-19"/></svg><h3 class="vx-h3">Message envoyé</h3><p class="vx-p">Merci, nous revenons vers vous très vite.</p><button class="vx-btn vx-btn--ghost vx-btn--sm" type="button" data-vx-again>Envoyer un autre message</button></div>
    </form>
  </div>
</section>`
  },
  {
    name: "Footer", group: "Sections", style: "switch", height: 640,
    subtitle: "Pied de page · lettrage géant interactif",
    summary: "Pied de page : lettre d'information, trois colonnes de liens, nom de marque géant dont chaque lettre bondit au survol, retour en haut.",
    use: "Toutes les vitrines.",
    motion: ["Lettres du nom géant qui sautent et pivotent une à une au survol.", "Flèche « Haut de page » qui monte.", "Liens soulignés au survol."],
    html: `<footer class="vx vx-footer" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-footer__top">
      <div><a class="vx-logo" href="#"><i></i>Maison Nord</a><p class="vx-p" style="margin-top:var(--space-4);max-width:36ch">Une lettre par mois : nos projets, nos lectures, nos conseils. Pas de publicité.</p><form class="vx-news" onsubmit="return false"><label class="vx-small" for="vx-news" style="position:absolute;left:-9999px">Votre courriel</label><input id="vx-news" type="email" placeholder="votre@courriel.fr"><button class="vx-btn vx-btn--primary" type="submit">S'inscrire</button></form></div>
      <div><h4>Agence</h4><ul><li><a class="vx-ulink" href="#">À propos</a></li><li><a class="vx-ulink" href="#">Équipe</a></li><li><a class="vx-ulink" href="#">Recrutement</a></li></ul></div>
      <div><h4>Services</h4><ul><li><a class="vx-ulink" href="#">Stratégie</a></li><li><a class="vx-ulink" href="#">Design</a></li><li><a class="vx-ulink" href="#">Sites web</a></li></ul></div>
      <div><h4>Suivre</h4><ul><li><a class="vx-ulink" href="#">Instagram</a></li><li><a class="vx-ulink" href="#">LinkedIn</a></li><li><a class="vx-ulink" href="#">Journal</a></li></ul></div>
    </div>
    <div class="vx-footer__giant" aria-hidden="true"><span>N</span><span>o</span><span>r</span><span>d</span><span>.</span></div>
    <div class="vx-footer__bottom"><span>© 2026 Maison Nord · <a class="vx-ulink" href="#">Mentions légales</a> · <a class="vx-ulink" href="#">Confidentialité</a></span><a class="vx-totop vx-ulink" href="#">Haut de page ${UP}</a></div>
  </div>
</footer>`
  },

  /* ============================== SIGNATURE ============================== */
  {
    name: "BentoGrid", group: "Mises en page signature", style: "switch", height: 760,
    subtitle: "Bento · avantages en tuiles de tailles variées",
    summary: "Grille bento d'avantages : une grande tuile, des tuiles moyennes et petites, chiffres, médias et liste, adaptée aux 9 styles.",
    use: "Avantages d'un produit, offre d'un service, présentation d'une équipe ou d'un lieu.",
    motion: ["Tuiles qui apparaissent en zoom, en cascade.", "Tuile média inclinable en 3D avec reflet.", "Élévation au survol, flèche qui pivote."],
    html: `<section class="vx" data-vx="bento">
  <div class="vx-wrap">
    <div class="vx-head"><p class="vx-eyebrow" data-vx-reveal>Pourquoi nous</p><h2 class="vx-h2" data-vx-split>Tout ce qu'il faut, <em>rien de trop.</em></h2></div>
    <div class="vx-bento">
      <div class="vx-tile vx-tile--2x2" data-vx-reveal="scale" style="background:var(--v-card)">${I.leaf}<div><h3 class="vx-h2" style="font-size:40px">Des sites légers, sobres en énergie.</h3><p class="vx-p" style="margin-top:var(--space-3)">Pages de moins de 500 ko, hébergement vert en France, aucune vidéo en lecture automatique.</p></div></div>
      <div class="vx-tile" data-vx-reveal="scale" style="--i:1;background:var(--v-card)"><span class="vx-small">Temps de chargement</span><span class="vx-big"><span data-vx-count="0.8">0</span> s</span></div>
      <div class="vx-tile vx-tile--media" data-vx-reveal="scale" data-vx-tilt="8" style="--i:2;min-height:150px"><div class="vx-media vx-media--d" role="img" aria-label="Motif"></div><span class="vx-glare"></span></div>
      <div class="vx-tile vx-tile--2x1" data-vx-reveal="scale" style="--i:3;background:var(--v-soft);color:var(--v-on-soft)">${I.shield}<p class="vx-h3" style="color:inherit">Sécurité, sauvegardes et mises à jour gérées pour vous.</p></div>
      <div class="vx-tile vx-tile--2x1" data-vx-reveal="scale" style="--i:4;background:var(--v-card)">${I.chat}<p class="vx-p">Un interlocuteur unique, joignable par téléphone.</p></div>
      <a class="vx-tile vx-tile--2x1" href="#" data-vx-reveal="scale" style="--i:5;background:var(--v-accent);color:var(--v-on-accent);text-decoration:none"><span class="vx-tile__go" style="color:var(--v-on-accent)"><span style="color:var(--v-accent);display:grid">${NE}</span></span><span class="vx-h3" style="color:inherit;margin-top:auto">Voir les offres</span></a>
    </div>
  </div>
</section>`
  },
  {
    name: "ScrollStory", group: "Mises en page signature", style: "switch", height: 640,
    subtitle: "Scroll storytelling · média collant et étapes",
    summary: "Récit au défilement : à gauche un média collant qui change de scène, à droite des étapes qui s'allument à mesure qu'on défile.",
    use: "Présenter un savoir-faire, un parcours client, la fabrication d'un produit, l'histoire d'un lieu.",
    motion: ["Étape active détectée au milieu de l'écran (`data-vx-step`).", "Scènes en fondu enchaîné avec léger zoom, pictogramme qui se redresse.", "Défilez dans le cadre pour changer de scène."],
    html: `<section class="vx" data-vx="story" style="padding:0">
  <div class="vx-scroller" data-vx-scroller tabindex="0" aria-label="Récit, faire défiler">
    <div class="vx-story" data-vx-story>
      <div class="vx-story__media" aria-hidden="true">
        <div class="vx-scene" data-vx-scene="1"><span class="vx-scene__n">01 / 03</span><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3"><circle cx="50" cy="50" r="34"/><path d="M50 16v68M16 50h68"/></svg></div>
        <div class="vx-scene" data-vx-scene="2"><span class="vx-scene__n">02 / 03</span><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3"><rect x="18" y="18" width="64" height="64" rx="8"/><path d="M18 50h64M50 18v64"/></svg></div>
        <div class="vx-scene" data-vx-scene="3"><span class="vx-scene__n">03 / 03</span><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3"><path d="M50 14l36 64H14z"/><circle cx="50" cy="56" r="10"/></svg></div>
      </div>
      <div class="vx-story__steps">
        <article class="vx-storystep" data-vx-step="1"><span class="vx-storystep__n">Étape 01</span><h2 class="vx-h2">On choisit la matière.</h2><p class="vx-p">Chêne de pays, séché deux ans à l'air libre. Chaque planche est triée à la main.</p></article>
        <article class="vx-storystep" data-vx-step="2"><span class="vx-storystep__n">Étape 02</span><h2 class="vx-h2">On assemble sans vis.</h2><p class="vx-p">Tenons, mortaises et chevilles : des assemblages qui se démontent et se réparent.</p></article>
        <article class="vx-storystep" data-vx-step="3"><span class="vx-storystep__n">Étape 03</span><h2 class="vx-h2">On finit à l'huile.</h2><p class="vx-p">Trois couches d'huile de lin, un égrenage entre chaque. Le meuble est prêt pour cinquante ans.</p></article>
      </div>
    </div>
  </div>
</section>`
  },
  {
    name: "EditorialFeature", group: "Mises en page signature", style: "switch", height: 900,
    subtitle: "Éditorial · article long avec citation et notes",
    summary: "Mise en page d'article : colonne d'informations collante, corps serif, intertitre, citation détachée et notes de marge, surlignage animé.",
    use: "Journal, actualités, études de cas, pages « Notre histoire », fiches de vin ou de produit.",
    motion: ["Surlignage qui se trace sous les passages clés (`vx-hl`).", "Colonne latérale collante.", "Citation révélée en fondu flou."],
    html: `<section class="vx" data-vx="editorial">
  <div class="vx-wrap vx-article">
    <aside class="vx-article__side" data-vx-reveal><div><b>Rubrique</b>Étude de cas</div><div><b>Client</b>Domaine des Aubes</div><div><b>Lecture</b>4 minutes</div><a class="vx-link" href="#">Partager ${NE}</a></aside>
    <div class="vx-article__body" data-vx-inview>
      <p class="vx-eyebrow" style="margin-bottom:var(--space-4)">Journal · 3 novembre 2026</p>
      <h2 class="vx-h2" style="margin-bottom:var(--space-8)">Comment un domaine de douze hectares a <em>triplé</em> ses ventes en ligne.</h2>
      <p class="vx-drop">Quand Élise reprend le domaine familial en 2023, la moitié des bouteilles partent chez un négociant, à prix cassé. Le site internet date de 2009 et ne permet même pas de réserver une visite.</p>
      <p>Nous avons commencé par une question simple : <span class="vx-hl">qui achète déjà, et pourquoi revient-il ?</span> La réponse tenait en trois mots : la visite, le millésime, la lettre.</p>
      <blockquote class="vx-pull" data-vx-reveal="blur">« Nos clients ne voulaient pas une boutique. Ils voulaient des nouvelles des vignes. »</blockquote>
      <h3>Une lettre avant une boutique</h3>
      <p>Le nouveau site raconte chaque saison, et chaque article se termine par la cuvée du moment. <span class="vx-hl">En dix-huit mois, la vente directe est passée de 15 % à 46 % du chiffre d'affaires.</span></p>
    </div>
    <aside class="vx-article__notes" data-vx-reveal="right" style="--i:2"><p>1. Chiffres communiqués par le domaine, exercice 2025.</p><p>2. La lettre compte aujourd'hui 4 200 abonnés, avec 61 % d'ouverture.</p></aside>
  </div>
</section>`
  },
  {
    name: "SwissIndex", group: "Mises en page signature", style: "switch", height: 560,
    subtitle: "Swiss · index de services à survol plein",
    summary: "Index de services en lignes numérotées : au survol, un aplat monte depuis le bas, le titre glisse et la flèche pivote.",
    use: "Liste de services, menu d'un restaurant, programme d'un événement, offres d'emploi.",
    motion: ["Aplat qui monte du bas vers le haut (480 ms).", "Titre qui glisse de 14px, flèche qui pivote de -45°.", "Fonctionne au clavier (focus visible = même effet)."],
    html: `<section class="vx" data-vx="swiss">
  <div class="vx-wrap">
    <div class="vx-head"><p class="vx-eyebrow" data-vx-reveal>Services</p><h2 class="vx-h2" data-vx-split>Ce que l'on fait <em>le mieux.</em></h2></div>
    <ul class="vx-index" data-vx-reveal>
      <li><a href="#"><span class="vx-index__n">01</span><span class="vx-index__t">Identité visuelle</span><span class="vx-index__d">Logo, typographie, couleurs, règles d'usage</span><span class="vx-index__a">${NE}</span></a></li>
      <li><a href="#"><span class="vx-index__n">02</span><span class="vx-index__t">Site vitrine</span><span class="vx-index__d">WordPress, blocs sur mesure, référencement</span><span class="vx-index__a">${NE}</span></a></li>
      <li><a href="#"><span class="vx-index__n">03</span><span class="vx-index__t">Photographie</span><span class="vx-index__d">Portraits, lieux, produits</span><span class="vx-index__a">${NE}</span></a></li>
      <li><a href="#"><span class="vx-index__n">04</span><span class="vx-index__t">Signalétique</span><span class="vx-index__d">Enseignes, orientation, vitrophanie</span><span class="vx-index__a">${NE}</span></a></li>
    </ul>
  </div>
</section>`
  },

  /* ============================== MICRO-ANIMATIONS ============================== */
  {
    name: "Buttons", group: "Micro-animations", style: "switch", height: 520,
    subtitle: "Boutons · six comportements",
    summary: "Six comportements de bouton : flèche qui avance, reflet, ondulation, aimant, remplissage depuis le bas et contour dessiné.",
    use: "Tout appel à l'action. Un seul comportement fort par écran.",
    motion: ["Chaque cellule montre une classe ou un attribut à copier.", "Tous les effets respectent `prefers-reduced-motion`."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-demo">
      <div class="vx-demo__cell"><a class="vx-btn vx-btn--primary" href="#">Flèche ${A}</a><code>.vx-btn--primary + .vx-arrow</code></div>
      <div class="vx-demo__cell"><a class="vx-btn vx-btn--primary vx-btn--shine" href="#">Reflet</a><code>.vx-btn--shine</code></div>
      <div class="vx-demo__cell"><button class="vx-btn vx-btn--tonal vx-btn--ripple" type="button">Ondulation</button><code>.vx-btn--ripple</code></div>
      <div class="vx-demo__cell"><a class="vx-btn vx-btn--primary" href="#" data-vx-magnetic="0.4">Aimanté</a><code>data-vx-magnetic="0.4"</code></div>
      <div class="vx-demo__cell"><a class="vx-btn vx-btn--ghost vx-btn--fill" href="#">Remplissage</a><code>.vx-btn--ghost.vx-btn--fill</code></div>
      <div class="vx-demo__cell"><a class="vx-btn vx-btn--draw" href="#"><svg class="vx-draw" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" pathLength="100"/></svg>Contour dessiné</a><code>.vx-btn--draw</code></div>
    </div>
  </div>
</section>`
  },
  {
    name: "Reveals", group: "Micro-animations", style: "switch", height: 520,
    subtitle: "Révélations au défilement · six variantes",
    summary: "Les six variantes de `data-vx-reveal` et la découpe mot à mot, avec un bouton pour rejouer.",
    use: "Choisir l'entrée d'un bloc : fondu montant par défaut, masque pour les images, flou pour les citations.",
    motion: ["`--i` règle le décalage (90 ms par cran).", "Le bouton « Rejouer » appelle `Vitrine.replay()`."],
    html: `<section class="vx" data-vx="minimal" id="vx-reveals">
  <div class="vx-wrap">
    <div class="vx-row" style="justify-content:space-between;margin-bottom:var(--space-8)"><h2 class="vx-h2" data-vx-split>Six façons <em>d'entrer.</em></h2><button class="vx-btn vx-btn--ghost vx-btn--sm" type="button" data-vx-replay="#vx-reveals">Rejouer</button></div>
    <div class="vx-reveal-demo">
      <div class="vx-card" data-vx-reveal style="--i:0"><b>Fondu montant</b><code>data-vx-reveal</code></div>
      <div class="vx-card" data-vx-reveal="blur" style="--i:1"><b>Flou</b><code>data-vx-reveal="blur"</code></div>
      <div class="vx-card" data-vx-reveal="scale" style="--i:2"><b>Zoom</b><code>data-vx-reveal="scale"</code></div>
      <div class="vx-card" data-vx-reveal="left" style="--i:3"><b>Depuis la gauche</b><code>data-vx-reveal="left"</code></div>
      <div class="vx-card" data-vx-reveal="mask" style="--i:4"><b>Masque vertical</b><code>data-vx-reveal="mask"</code></div>
      <div class="vx-card" data-vx-reveal="wipe" style="--i:5"><b>Balayage</b><code>data-vx-reveal="wipe"</code></div>
    </div>
  </div>
</section>`
  },
  {
    name: "Cards", group: "Micro-animations", style: "switch", height: 460,
    subtitle: "Cartes · inclinaison, bordure tournante, retournement",
    summary: "Trois cartes interactives : inclinaison 3D avec reflet, bordure en dégradé qui tourne, retournement recto verso.",
    use: "Mettre en avant une offre, un produit, un membre d'équipe ou une valeur.",
    motion: ["`data-vx-tilt=\"10\"` : angle maximal en degrés.", "`.vx-card--ring` : bordure conique animée par une propriété CSS.", "`.vx-flip` : retournement au survol et au focus clavier."],
    html: `<section class="vx" data-vx="minimal">
  <div class="vx-wrap">
    <div class="vx-cards-demo">
      <article class="vx-card" data-vx-tilt="10" data-vx-reveal><div class="vx-media vx-media--c" style="--ar:16/9" aria-hidden="true"></div><h3 class="vx-h3">Inclinaison 3D</h3><p class="vx-p">Survolez : la carte suit le curseur.</p><span class="vx-glare"></span></article>
      <article class="vx-card vx-card--ring" data-vx-reveal style="--i:1">${I.spark}<h3 class="vx-h3">Bordure tournante</h3><p class="vx-p">Un dégradé conique fait le tour de la carte en six secondes.</p></article>
      <div class="vx-flip" tabindex="0" data-vx-reveal style="--i:2"><div class="vx-flip__in"><article class="vx-card vx-flip__face">${I.layers}<h3 class="vx-h3" style="margin-top:auto">Retournement</h3><p class="vx-p">Survolez ou tabulez pour voir le verso.</p></article><article class="vx-card vx-flip__face vx-flip__face--back"><h3 class="vx-h3" style="margin-top:auto">Verso</h3><p class="vx-p">Idéal pour un tarif, une composition, une biographie courte.</p></article></div></div>
    </div>
  </div>
</section>`
  }
];

export const STYLES = ["minimal", "swiss", "material", "bento", "editorial", "story", "dark", "aurora", "mesh"];
