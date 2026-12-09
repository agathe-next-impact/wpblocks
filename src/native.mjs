// Compositions natives : arbres de blocs WordPress, sans HTML écrit à la main.
//
// Chaque bloc est décrit par B(nom, attributs, ...enfants). L'outil tools/serialize-native.mjs
// passe ces arbres à createBlock() et serialize() de WordPress 6.9 : le balisage enregistré dans
// src/native/*.html est exactement celui que l'éditeur produirait, donc valide par construction.
//
// Principes :
// - aucune classe de mise en page : grilles, colonnes, alignements, tailles et espacements passent
//   par les réglages natifs (layout grid, flex, constrained ; préréglages theme.json) ;
// - l'apparence vient des styles de section (is-style-vx-<style>) et des styles de bloc
//   (Carte, Carte accent, Sur-titre, Accroche, Chiffre, Coches, Témoignage, Contour, Flèche, Cadre) ;
// - la structure de chaque composition est verrouillée : templateLock « all » sur le bloc racine,
//   hérité par tous les blocs internes (cartes, grilles, colonnes, blocs Vitrine). Textes, liens,
//   images et réglages d'apparence restent modifiables ; ajouter, déplacer ou supprimer un bloc
//   interne est impossible. La marque metadata.vxLocked permet à l'éditeur (assets/vitrine-editor.js)
//   d'annuler les contournements que WordPress laisse ouverts : cadenas d'un bloc interne, option
//   « Appliquer à tous les blocs à l'intérieur », « Dissocier ». « contentOnly » n'est pas utilisé :
//   le menu « Modifier » de WordPress le lève sans contrôle de droits ;
// - les animations passent par l'attribut vxMotion (panneau « Animation » de l'éditeur), traduit
//   en data-vx-* au rendu par inc/motion.php ;
// - compteurs, tarifs, défilement, carrousel, galerie filtrable, avant / après, horaires, carte, simulateur de devis, onglets, frise, liste à aperçu et bandeau d'annonce sont des blocs Vitrine (src/wp-plugin/blocks).

export const B = (name, attrs = {}, ...inner) => ({ name, attrs, inner: inner.flat(Infinity).filter(Boolean) });
const cls = (...c) => c.filter(Boolean).join(" ") || undefined;
/** Animation déclarée (panneau « Animation ») : reveal, stagger, split, count, hover, delay. */
const fx = (vxMotion) => ({ vxMotion });
/** Verrou de structure sur chaque bloc racine d'une composition (voir l'en-tête du fichier). */
const lock = (tree) => (Array.isArray(tree) ? tree.map(lock)
  : { ...tree, attrs: { ...tree.attrs, templateLock: "all", metadata: { ...(tree.attrs.metadata || {}), vxLocked: true } } });
const sp = (n) => `var:preset|spacing|space-${n}`;

/* ---------- Liaisons de données (Block Bindings) ---------- */
/** Lie un attribut à une coordonnée de l'entreprise (source vitrine/site-info, inc/bindings.php).
 *  Le texte fourni reste la valeur de secours si l'extension est désactivée. */
const bind = (map, name) => ({ metadata: { ...(name ? { name } : {}), bindings: Object.fromEntries(Object.entries(map).map(([attr, key]) => [attr, { source: "vitrine/site-info", args: { key } }])) } });
/** Bloc substituable dans une composition synchronisée (Pattern Overrides). */
const overridable = (name) => ({ metadata: { name, bindings: { __default: { source: "core/pattern-overrides" } } } });

/* ---------- Briques ---------- */
const P = (content, attrs = {}) => B("core/paragraph", { content, ...attrs });
const H = (content, level = 2, attrs = {}) => B("core/heading", { content, level, ...attrs });
const eyebrow = (t, attrs = {}) => P(t, { ...fx({ reveal: "fade" }), ...attrs, className: cls("is-style-vx-eyebrow", attrs.className) });
const lead = (t, attrs = {}) => P(t, { ...fx({ reveal: "fade", delay: 100 }), ...attrs, className: cls("is-style-vx-lead", attrs.className) });
const btns = (list, attrs = {}) => B("core/buttons", attrs, list.map(([text, style, url = "#", extra = {}]) =>
  B("core/button", { text, url, ...(style ? { className: `is-style-vx-${style}` } : {}), ...extra })));
/** Grille native en mode « largeur minimale » (auto-fill) : seul mode réactif de WordPress 6.9.
 *  Le nombre de colonnes découle de la largeur large (1180 px) : 18rem et 20rem donnent 3 colonnes,
 *  15rem en donne 4 ; la grille passe seule à 2 puis 1 colonne. Un nombre de colonnes fixe
 *  (columnCount) resterait figé sur mobile. */
const grid = (min, children, { className, motion = { stagger: "fade" } } = {}) => B("core/group", {
  align: "wide", className, ...(motion ? fx(motion) : {}), style: { spacing: { blockGap: sp(6) } }, layout: { type: "grid", minimumColumnWidth: min },
}, children);
const stack = (children, gap = 4, { className, align, justify, style = {}, motion } = {}) => B("core/group", {
  className, align, ...(motion ? fx(motion) : {}), style: { ...style, spacing: { ...(style.spacing || {}), blockGap: sp(gap) } },
  layout: { type: "flex", orientation: "vertical", ...(justify ? { justifyContent: justify } : {}) },
}, children);
const card = (children, { accent = false, className, motion } = {}) => B("core/group", {
  ...(motion ? fx(motion) : {}),
  className: cls(accent ? "is-style-vx-card-accent" : "is-style-vx-card", className),
  style: { spacing: { blockGap: sp(4) } },
  layout: { type: "flex", orientation: "vertical", justifyContent: "stretch" },
}, children);
/** Section pleine largeur. Mise en page « contrainte » : les textes prennent la largeur de contenu
 *  (760 px), les enfants alignés « large » la largeur large (1180 px). */
const section = (style, children, { className, backdrop } = {}) => B("core/group", {
  tagName: "section", align: "full", className: cls(`is-style-vx-${style}`, className), ...(backdrop ? { vxBackdrop: backdrop } : {}),
  style: { spacing: { padding: { top: sp(24), bottom: sp(24) }, blockGap: sp(12) } },
  layout: { type: "constrained" },
}, children);
const head = ({ eb, title, text, center = false }) => stack([
  eyebrow(eb),
  H(title, 2, { fontSize: "headline", ...fx({ split: true }), ...(center ? { textAlign: "center" } : {}) }),
  text ? lead(text, center ? { align: "center" } : {}) : null,
], 4, { align: "wide", justify: center ? "center" : undefined });

/* ---------- Sections ---------- */
const hero = () => section("minimal", [
  B("core/columns", { align: "wide", verticalAlignment: "center", style: { spacing: { blockGap: { left: sp(16) } } } },
    B("core/column", { width: "55%" },
      stack([
        eyebrow("Architecture &amp; intérieurs · Lyon"),
        H("Des espaces calmes, pensés pour <em>durer</em>", 1, { fontSize: "display", ...fx({ split: true }) }),
        lead("Nous concevons des maisons, des bureaux et des lieux d'accueil sobres, lumineux et construits avec des matériaux qui vieillissent bien."),
        btns([["Voir les projets", "arrow"], ["Nous contacter", "ghost"]], { ...fx({ reveal: "fade", delay: 200 }), style: { spacing: { margin: { top: sp(4) } } } }),
      ], 6)),
    B("core/column", { width: "45%" },
      B("core/cover", {
        dimRatio: 0, minHeight: 520, isDark: false,
        className: "is-style-vx-frame", ...fx({ reveal: "mask" }),
        layout: { type: "constrained" },
      }, P("", { placeholder: "Ajoutez une photo : barre d'outils › Remplacer" })))),
]);

const heroCover = () => B("core/cover", {
  align: "full", dimRatio: 70, minHeight: 88, minHeightUnit: "vh", contentPosition: "bottom left", isDark: true,
  isUserOverlayColor: true,
  customGradient: "linear-gradient(180deg, rgba(10,10,12,.15) 0%, rgba(10,10,12,.85) 100%)",
  className: "is-style-vx-dark",
  // Position « bas gauche » : le contenu suit sa largeur ; la marge latérale l'aligne sur la largeur large.
  style: { spacing: { padding: { top: sp(24), bottom: sp(16), left: "max(var(--wp--style--root--padding-left, 32px), calc((100vw - var(--wp--style--global--wide-size, 1180px)) / 2))", right: "var(--wp--style--root--padding-right, 32px)" } } },
  layout: { type: "constrained" },
},
  stack([
    eyebrow("Studio de création · depuis 2009"),
    H("Une image forte, <em>un message clair</em>", 1, { fontSize: "display-xl", ...fx({ split: true }) }),
    lead("Le bloc Couverture accepte une photo ou une vidéo de fond, un voile réglable et une hauteur minimale. Remplacez simplement le média."),
    btns([["Découvrir le studio", "arrow"], ["Voir les réalisations", "ghost"]], { ...fx({ reveal: "fade", delay: 200 }), style: { spacing: { margin: { top: sp(4) } } } }),
  ], 6, { align: "wide" }));

const services = () => section("minimal", [
  head({ eb: "Ce que nous faisons", title: "Trois métiers, <em>une seule équipe</em>", text: "Du premier croquis à la mise en ligne, un seul interlocuteur suit votre projet." }),
  grid("18rem", [
    ["Stratégie &amp; conseil", "Ateliers, positionnement, plan d'action sur six mois. On commence par écouter."],
    ["Identité &amp; design", "Logo, charte, supports imprimés et numériques, pensés comme un tout cohérent."],
    ["Site &amp; référencement", "Un site rapide, facile à modifier, et visible sur les recherches locales."],
  ].map(([t, p], i) => card([
    P(`0${i + 1}`, { fontFamily: "mono", fontSize: "caption", className: "is-style-vx-muted" }),
    H(t, 3, { fontSize: "title" }),
    P(p, { className: "is-style-vx-muted" }),
  ], { motion: { hover: "spotlight" } }))),
]);

const stats = () => section("minimal", [
  head({ eb: "En chiffres", title: "Quinze ans de projets <em>bien faits</em>" }),
  grid("15rem", [
    [15, 0, "", " ans", "d'expérience dans la région"],
    [1240, 0, "", "", "clients accompagnés"],
    [98, 0, "", " %", "recommandent nos services"],
    [4.9, 1, "", "/5", "note moyenne sur 312 avis"],
  ].map(([value, decimals, prefix, suffix, label]) => B("vitrine/counter", {
    value, decimals, prefix, suffix, label,
    style: { border: { top: { width: "1px", style: "solid", color: "var(--v-line, #e3e3e0)" } }, spacing: { padding: { top: sp(6) } } },
  }))),
]);

const testimonials = () => section("minimal", [
  head({ eb: "Ce qu'ils en disent", title: "Des clients qui <em>reviennent</em>" }),
  grid("18rem", [
    ["Ils ont compris notre métier en une réunion. Le site a doublé nos demandes de devis en trois mois.", "Sophie Lemaire, Menuiserie Lemaire"],
    ["Une équipe calme, précise, qui tient ses délais. Exactement ce qu'on cherchait pour notre réouverture.", "Thomas Nguyen, Bistrot Saïgon"],
    ["Nos patients trouvent enfin les horaires et la prise de rendez-vous sans nous appeler.", "Dr Anne Dubois, cabinet de kinésithérapie"],
  ].map(([q, c]) => card([B("core/quote", { className: "is-style-vx-testimonial", citation: c }, P(q))]))),
]);

const pricing = () => section("minimal", [
  head({ eb: "Tarifs", title: "Des formules <em>simples et sans engagement</em>", center: true }),
  B("vitrine/pricing", { align: "wide", style: { spacing: { blockGap: sp(8) } }, ...fx({ reveal: "fade" }) },
    grid("20rem", [
      ["Essentiel", "Pour démarrer avec un site clair.", "29 €", "24 €", ["5 pages", "Hébergement et sauvegardes", "Formulaire de contact"], false],
      ["Pro", "Pour être trouvé et convertir.", "59 €", "49 €", ["Pages illimitées", "Référencement local suivi", "Statistiques mensuelles", "Support prioritaire"], true],
      ["Sur mesure", "Pour les projets plus ambitieux.", "Sur devis", "Sur devis", ["Fonctionnalités spécifiques", "Multilingue", "Accompagnement dédié"], false],
    ].map(([name, desc, monthly, yearly, items, featured]) => card([
      featured ? P("Le plus choisi", { className: "is-style-vx-eyebrow" }) : null,
      H(name, 3, { fontSize: "title" }),
      P(desc, { className: "is-style-vx-muted" }),
      B("vitrine/price", monthly === "Sur devis"
        ? { monthly, yearly, monthlyNote: "", yearlyNote: "" }
        : { monthly, yearly }),
      B("core/list", { className: "is-style-vx-checks" }, items.map((t) => B("core/list-item", { content: t }))),
      btns([["Choisir", featured ? "" : "ghost", "#", { width: 100 }]], { className: "vx-plan-cta" }),
    ], { accent: featured, className: "vx-plan" }))))
]);

/* Bandeau de logos : bloc Défilement continu */
const logos = () => section("minimal", [
  P("Ils nous font confiance", { className: "is-style-vx-eyebrow", align: "center" }),
  B("vitrine/marquee", { align: "wide", speed: 36, style: { spacing: { blockGap: sp(16) } }, fontSize: "title" },
    ["Atelier Lumen", "Maison Brune", "Studio Nord", "Café Lune", "Kinésis", "Bistrot Saïgon", "Menuiserie Lemaire"].map((t) =>
      P(t, { style: { typography: { fontWeight: "600", letterSpacing: "-0.02em" } }, className: "is-style-vx-muted" }))),
], { className: "vx-nlogos" });

/* Réalisations : bloc Carrousel, une carte par diapositive */
const projects = () => section("minimal", [
  head({ eb: "Réalisations", title: "Des projets <em>qui durent</em>", text: "Faites défiler au doigt, à la molette ou avec les flèches du clavier." }),
  B("vitrine/carousel", { align: "wide", perView: 3, peek: true, label: "Nos réalisations" },
    [["Maison Brune", "Rénovation d'une longère, 180 m²"], ["Café Lune", "Identité et aménagement du comptoir"], ["Studio Nord", "Bureaux pour 24 personnes"], ["Kinésis", "Cabinet de kinésithérapie et site de réservation"], ["Atelier Lumen", "Boutique en ligne et catalogue"]]
      .map(([t, d]) => card([
        B("core/cover", { dimRatio: 0, minHeight: 260, className: "is-style-vx-frame", layout: { type: "constrained" } }, P("", { placeholder: "Photo du projet" })),
        H(t, 3, { fontSize: "title" }),
        P(d, { className: "is-style-vx-muted" }),
      ], { motion: { hover: "tilt" } }))),
]);

/* Galerie filtrable : bloc « Galerie filtrable » (grille native) et un « Élément de galerie » par
   projet ; les boutons de filtre sont déduits des catégories saisies sur chaque élément. */
const gallery = () => section("minimal", [
  head({ eb: "Réalisations", title: "Quelques projets <em>récents</em>", text: "Filtrez par type de lieu : les boutons se créent à partir des catégories de chaque projet." }),
  B("vitrine/gallery", { align: "wide", label: "Filtrer les réalisations", allLabel: "Tout", style: { spacing: { blockGap: sp(6) } }, layout: { type: "grid", minimumColumnWidth: "18rem" } },
    [["Maison Sablière", "Maison · 2026", "Maisons", 320], ["Boulangerie Fournil", "Commerce · 2025", "Commerces", 240], ["Plateau Kerpen", "Bureaux · 2025", "Bureaux", 280],
     ["Longère du Clos", "Maison · 2024", "Maisons", 240], ["Halle Saint-Roch", "Commerce et bureaux · 2024", "Commerces, Bureaux", 320], ["Atelier Norde", "Bureaux · 2023", "Bureaux", 260]]
      .map(([t, m, tags, h]) => B("vitrine/gallery-item", { tags }, card([
        B("core/cover", { dimRatio: 0, minHeight: h, className: "is-style-vx-frame", layout: { type: "constrained" } }, P("", { placeholder: "Photo du projet" })),
        H(t, 3, { fontSize: "title" }),
        P(m, { className: "is-style-vx-muted" }),
      ], { motion: { hover: "zoom" } })))),
]);

/* Galerie filtrable, style « Mosaïque » : cartes de hauteurs différentes en colonnes */
const galleryMasonry = () => section("minimal", [
  head({ eb: "Carnet de chantiers", title: "Détails, matières, <em>finitions</em>", text: "Chaque photo garde ses proportions ; les colonnes se recomposent quand on filtre." }),
  B("vitrine/gallery", { align: "wide", className: "is-style-masonry", label: "Filtrer les photos", allLabel: "Tout", style: { spacing: { blockGap: sp(6) } }, layout: { type: "grid", minimumColumnWidth: "17rem" } },
    [["Escalier chêne", "Menuiserie", 420], ["Enduit à la chaux", "Finitions", 260], ["Verrière d'atelier", "Menuiserie", 340], ["Zellige vert", "Finitions", 240],
     ["Parquet point de Hongrie", "Sols", 380], ["Tomettes restaurées", "Sols", 280], ["Bibliothèque sur mesure", "Menuiserie", 300], ["Béton ciré", "Sols, Finitions", 360]]
      .map(([t, tags, h]) => B("vitrine/gallery-item", { tags }, card([
        B("core/cover", { dimRatio: 0, minHeight: h, className: "is-style-vx-frame", layout: { type: "constrained" } }, P("", { placeholder: "Photo" })),
        H(t, 3, { fontSize: "title" }),
        P(tags, { className: "is-style-vx-muted" }),
      ], { motion: { hover: "zoom" } })))),
]);

/* Galerie filtrable, style « Accordéon » : panneaux qui s'élargissent au survol */
const galleryAccordion = () => section("minimal", [
  head({ eb: "Projets phares", title: "Cinq lieux, <em>cinq histoires</em>", text: "Survolez un projet pour l'ouvrir. Sur téléphone, les projets s'affichent les uns sous les autres." }),
  B("vitrine/gallery", { align: "wide", className: "is-style-accordion", label: "Filtrer les projets", allLabel: "Tout", style: { spacing: { blockGap: sp(4) } }, layout: { type: "grid", minimumColumnWidth: "16rem" } },
    [["Maison Sablière", "Maison · 2026", "Maisons"], ["Boulangerie Fournil", "Commerce · 2025", "Commerces"], ["Plateau Kerpen", "Bureaux · 2025", "Bureaux"],
     ["Longère du Clos", "Maison · 2024", "Maisons"], ["Halle Saint-Roch", "Commerce et bureaux · 2024", "Commerces, Bureaux"]]
      .map(([t, m, tags]) => B("vitrine/gallery-item", { tags },
        B("core/cover", { dimRatio: 40, overlayColor: "ink", isDark: true, minHeight: 360, contentPosition: "bottom left", className: "is-style-vx-frame", layout: { type: "constrained" } }, [
          H(t, 3, { fontSize: "title" }),
          P(m),
        ])))),
]);

/* Revue de presse : un article mis en avant, des parutions en cartes, un espace presse.
   Noms de médias génériques : à remplacer par les parutions réelles, avec leur lien. */
const pressCard = (media, quote, date, kind) => card([
  P(media, { className: "is-style-vx-eyebrow" }),
  P(`« ${quote} »`, { fontSize: "lead", style: { typography: { lineHeight: "1.4" } } }),
  P(`${kind} · ${date}`, { className: "is-style-vx-muted", fontSize: "caption" }),
  btns([["Lire l'article", "ghost", "#"]], { style: { spacing: { margin: { top: "auto" } } } }),
]);
const press = () => section("minimal", [
  head({ eb: "Revue de presse", title: "Ils parlent <em>de nous</em>", text: "Articles, reportages et émissions consacrés à l'atelier. Chaque extrait renvoie vers la parution d'origine." }),
  B("core/columns", { align: "wide", verticalAlignment: "center", style: { spacing: { blockGap: { left: sp(16) } } } },
    B("core/column", { width: "45%" },
      B("core/cover", { dimRatio: 0, minHeight: 380, isDark: false, className: "is-style-vx-frame", ...fx({ reveal: "mask" }), layout: { type: "constrained" } },
        P("", { placeholder: "Photo ou page de l'article" }))),
    B("core/column", { width: "55%" },
      stack([
        P("Magazine régional · Octobre 2026", { className: "is-style-vx-eyebrow" }),
        H("« Un atelier qui rénove sans effacer l'histoire des maisons »", 3, { fontSize: "headline", ...fx({ split: true }) }),
        lead("Reportage de quatre pages sur la restauration d'une maison de ville de 1930 : parquet d'origine conservé, isolation en fibre de bois, chantier livré à la date prévue."),
        btns([["Lire l'article", "arrow", "#"], ["Télécharger le PDF", "ghost", "#"]]),
      ], 6))),
  grid("18rem", [
    pressCard("Quotidien régional", "Une des rares entreprises du département à former deux apprentis chaque année.", "juin 2026", "Article"),
    pressCard("Radio locale", "Trois générations, une même exigence : réparer plutôt que remplacer.", "mars 2026", "Émission"),
    pressCard("Revue professionnelle", "Un chantier de rénovation énergétique cité en exemple pour sa coordination.", "novembre 2025", "Dossier"),
  ]),
  card([
    B("core/group", { style: { spacing: { blockGap: sp(6) } }, layout: { type: "flex", flexWrap: "wrap", justifyContent: "space-between", verticalAlignment: "center" } }, [
      stack([
        H("Espace presse", 3, { fontSize: "title" }),
        P("Dossier de presse, photos haute définition et logo sur demande ; réponse sous 24 heures.", { className: "is-style-vx-muted" }),
      ], 2),
      btns([
        ["Dossier de presse", "", "#"],
        ["Écrire", "ghost", "mailto:bonjour@exemple.fr", bind({ url: "email_link" }, "Écrire")],
      ]),
    ]),
  ], { className: "alignwide" }),
]);

/* Avant / après : un grand comparateur, puis deux chantiers en cartes */
const beforeAfter = () => section("minimal", [
  head({ eb: "Rénovation", title: "Avant, après : <em>jugez sur pièce</em>", text: "Faites glisser la poignée, au doigt, à la souris ou avec les flèches du clavier." }),
  B("vitrine/before-after", { align: "wide", ratio: "16/9", position: 50, beforeAlt: "", afterAlt: "", ...fx({ reveal: "fade" }) }),
  grid("28rem", [["Cuisine ouverte", "Maison de ville · 6 semaines"], ["Salle d'eau", "Appartement · 3 semaines"]].map(([t, m]) => card([
    B("vitrine/before-after", { ratio: "4/3", position: 50 }),
    H(t, 3, { fontSize: "title" }),
    P(m, { className: "is-style-vx-muted" }),
  ]))),
]);

/* Bento : grille native, chaque tuile règle sa largeur et sa hauteur (columnSpan / rowSpan) */
const tile = (children, span = [1, 1], { accent = false, motion } = {}) => B("core/group", {
  className: accent ? "is-style-vx-card-accent" : "is-style-vx-card", ...(motion ? fx(motion) : {}),
  style: { layout: { columnSpan: span[0], rowSpan: span[1] }, spacing: { blockGap: sp(3) } },
  layout: { type: "flex", orientation: "vertical", justifyContent: "stretch", verticalAlignment: "space-between" },
}, children);
const bento = () => section("bento", [
  head({ eb: "Pourquoi nous", title: "Tout ce qu'il faut, <em>rien de trop</em>" }),
  B("core/group", { align: "wide", ...fx({ stagger: "scale" }), style: { spacing: { blockGap: sp(4) } }, layout: { type: "grid", minimumColumnWidth: "15rem" } },
    tile([
      P("Délai moyen", { className: "is-style-vx-eyebrow" }),
      B("vitrine/counter", { value: 5, suffix: " sem.", label: "entre le premier rendez-vous et la mise en ligne", fontSize: "display" }),
    ], [2, 2], { accent: true }),
    tile([H("Un seul interlocuteur", 3, { fontSize: "title" }), P("Du devis à la maintenance, la même personne suit votre projet.", { className: "is-style-vx-muted" })], [2, 1], { motion: { hover: "spotlight" } }),
    tile([B("vitrine/counter", { value: 4.9, decimals: 1, suffix: "/5", label: "312 avis vérifiés" })], [1, 1]),
    tile([B("vitrine/counter", { value: 98, suffix: " %", label: "de clients satisfaits" })], [1, 1]),
    tile([
      B("core/cover", { dimRatio: 0, minHeight: 220, className: "is-style-vx-frame", layout: { type: "constrained" } }, P("", { placeholder: "Photo d'atelier" })),
      H("Fabriqué à Lyon", 3, { fontSize: "title" }),
    ], [2, 1]),
    tile([H("Sans engagement", 3, { fontSize: "title" }), P("Résiliable à tout moment, vos contenus vous appartiennent.", { className: "is-style-vx-muted" })], [2, 1], { motion: { hover: "spotlight" } })),
]);

/* Récit au défilement : colonne gauche collante (position sticky native), étapes à droite */
const story = () => section("story", [
  B("core/columns", { align: "wide", style: { spacing: { blockGap: { left: sp(16) } } } },
    B("core/column", { width: "42%" },
      B("core/group", { style: { position: { type: "sticky", top: "96px" }, spacing: { blockGap: sp(6) } }, layout: { type: "flex", orientation: "vertical", justifyContent: "stretch" } },
        eyebrow("Notre méthode"),
        H("Quatre étapes, <em>aucune surprise</em>", 2, { fontSize: "headline", ...fx({ split: true }) }),
        lead("La colonne de gauche reste visible pendant que les étapes défilent : réglage natif « Position › Collante » du bloc Groupe."),
        B("core/cover", { dimRatio: 0, minHeight: 280, className: "is-style-vx-frame", layout: { type: "constrained" }, ...fx({ reveal: "mask" }) }, P("", { placeholder: "Image d'illustration" })))),
    B("core/column", { width: "58%" },
      stack([
        ["01", "Écouter", "Un rendez-vous pour comprendre votre métier, vos clients et ce qui vous distingue."],
        ["02", "Esquisser", "Maquettes et premiers textes en dix jours. Vous validez avant toute production."],
        ["03", "Construire", "Développement, contenus, photos. Vous suivez l'avancement chaque semaine."],
        ["04", "Lancer", "Mise en ligne, formation d'une heure et suivi pendant trois mois."],
      ].map(([n, t, d]) => stack([
        P(n, { fontFamily: "mono", fontSize: "caption", className: "is-style-vx-muted" }),
        H(t, 3, { fontSize: "headline" }),
        P(d, { className: "is-style-vx-lead" }),
      ], 3, { motion: { reveal: "fade" }, style: { spacing: { padding: { top: sp(16), bottom: sp(16) } }, border: { top: { width: "1px", style: "solid", color: "var(--v-line, #e3e3e0)" } } } })), 0, { justify: "stretch" }))),
]);

const faqItems = [
  ["Combien de temps pour créer un site vitrine ?", "Comptez quatre à six semaines entre le premier rendez-vous et la mise en ligne, selon le nombre de pages et la disponibilité des contenus."],
  ["Pourrai-je modifier le site moi-même ?", "Oui. Le site est construit sous WordPress avec des blocs prêts à l'emploi. Une formation d'une heure est incluse."],
  ["Le référencement est-il compris ?", "Les bases techniques le sont toujours : vitesse, balisage, plan du site. Le référencement local suivi est inclus dans la formule Pro."],
  ["Que se passe-t-il si je résilie ?", "Le site, les textes et les images vous appartiennent. Nous vous remettons une archive complète sous quinze jours."],
];
const accordion = (items) => B("core/accordion", { autoclose: true, ...fx({ reveal: "fade" }) }, items.map(([q, a], i) =>
  B("core/accordion-item", { openByDefault: i === 0 },
    B("core/accordion-heading", { title: q, openByDefault: i === 0 }),
    B("core/accordion-panel", { openByDefault: i === 0 }, P(a, { className: "is-style-vx-muted" })))));
const faq = () => section("minimal", [
  B("core/columns", { align: "wide", style: { spacing: { blockGap: { left: sp(16) } } } },
    B("core/column", { width: "40%" },
      stack([
        eyebrow("Questions fréquentes"),
        H("Vous vous <em>demandez</em> peut-être", 2, { fontSize: "headline", ...fx({ split: true }) }),
        P("Une autre question ? Écrivez-nous, nous répondons sous 24 heures ouvrées.", { className: "is-style-vx-muted", ...fx({ reveal: "fade", delay: 150 }) }),
      ], 4)),
    B("core/column", { width: "60%" }, accordion(faqItems))),
]);

const cta = () => section("minimal", [
  B("core/group", {
    align: "wide", className: "is-style-vx-card-accent", ...fx({ reveal: "scale" }),
    style: { spacing: { padding: { top: sp(16), bottom: sp(16), left: sp(8), right: sp(8) }, blockGap: sp(6) } },
    layout: { type: "flex", orientation: "vertical", justifyContent: "center" },
  },
    P("Prêt à commencer ?", { className: "is-style-vx-eyebrow", align: "center" }),
    H("Un premier rendez-vous, <em>offert et sans engagement</em>", 2, { fontSize: "headline", textAlign: "center", ...fx({ split: true }) }),
    P("Trente minutes en visio ou autour d'un café pour parler de votre projet.", { className: "is-style-vx-lead", align: "center" }),
    btns([["Prendre rendez-vous", "arrow"], ["Appeler le 04 78 00 00 00", "ghost", "tel:+33478000000"]], { layout: { type: "flex", justifyContent: "center" } })),
]);

/** Coordonnées liées aux réglages (Réglages › Général › Coordonnées Vitrine) : une seule saisie pour tout le site. */
const siteInfo = (opts = {}) => stack([
  ["Téléphone", "phone", "04 78 00 00 00"],
  ["Courriel", "email", "bonjour@exemple.fr"],
  ["Adresse", "address", "12 rue des Tanneurs, 69002 Lyon"],
].map(([k, key, v]) => stack([P(k, { className: "is-style-vx-eyebrow" }), P(v, { fontSize: "lead", ...bind({ content: key }, k) })], 1))
  .concat(stack([P("Horaires", { className: "is-style-vx-eyebrow" }), B("vitrine/hours", { groupDays: true })], 2)), 6, opts);

/* Bandeau d'annonce : congés ou fermeture, affiché entre deux dates (à régler), refermable */
const announcement = () => B("core/group", { align: "full", style: { spacing: { padding: { top: "0", bottom: "0" }, margin: { top: "0", bottom: "0" } } }, layout: { type: "default" } }, B("vitrine/announcement", { align: "full", message: "<strong>Fermeture estivale du 3 au 24 août.</strong> Les demandes de devis restent traitées sous 48 heures.", linkText: "Nous écrire", linkUrl: "#contact" }));

/* Compte à rebours : événement, ouverture ou portes ouvertes, message de fin à l'échéance */
const countdown = () => section("minimal", [
  head({ eb: "Portes ouvertes", title: "Venez voir <em>l'atelier</em>", text: "Samedi 13 mars, de 10 h à 18 h : démonstrations de pose, devis sur place et café offert.", center: true }),
  B("vitrine/countdown", { target: "2027-03-13T10:00", endMessage: "<strong>C'est aujourd'hui !</strong> Nous vous attendons jusqu'à 18 h, 12 rue des Tanneurs."}),
  btns([["Préparer ma visite", "arrow", "#contact"]], { layout: { type: "flex", justifyContent: "center" } }),
], { backdrop: "halo" });

/* Bandeau de confiance : note réelle, labels vérifiables, garanties. Tout est saisi par l'entreprise. */
const badge = (name, detail) => B("core/group", { className: "is-style-vx-badge", style: { spacing: { blockGap: "2px" } }, layout: { type: "flex", orientation: "vertical" } }, [P(name), P(detail)]);
const trust = () => B("core/group", {
  tagName: "section", align: "full", className: "is-style-vx-minimal",
  style: { spacing: { padding: { top: sp(12), bottom: sp(12) }, blockGap: sp(6) } }, layout: { type: "constrained" },
}, [
  B("core/group", { align: "wide", ...fx({ stagger: "fade" }), style: { spacing: { blockGap: sp(8) } }, layout: { type: "flex", flexWrap: "wrap", justifyContent: "space-between", verticalAlignment: "center" } }, [
    B("vitrine/rating", { value: 4.8, count: 127, source: "Google", url: "#", asOf: "décembre 2026" }),
    B("core/group", { style: { spacing: { blockGap: sp(3) } }, layout: { type: "flex", flexWrap: "wrap" } }, [
      badge("Qualibat RGE", "Certificat n° 00 00 0000, valide jusqu'en 2027"),
      badge("Artisan d'art", "Chambre de métiers et de l'artisanat"),
    ]),
    B("core/list", { className: "is-style-vx-checks", style: { spacing: { blockGap: sp(2) } } }, ["Garantie décennale", "Devis gratuit sous 48 heures", "Paiement à la réception"].map((t) => B("core/list-item", { content: t }))),
  ]),
]);

/* Étude de cas : composition de page (Contexte, Démarche, Résultats) qui réutilise la frise,
   les compteurs et l'avant / après. Aucun bloc nouveau. */
const fact = (label, value) => stack([
  P(label, { className: "is-style-vx-muted", fontSize: "caption" }),
  P(value, { style: { typography: { fontWeight: "600" } } }),
], 1, { style: { border: { top: { width: "1px", style: "solid", color: "var(--v-line, #e3e3e0)" } }, spacing: { padding: { top: sp(4) } } } });
const caseHero = () => section("minimal", [
  stack([
    eyebrow("Étude de cas · Rénovation complète"),
    H("Une maison de ville de 1930 <em>rendue à la lumière</em>", 1, { fontSize: "display", ...fx({ split: true }) }),
    lead("Deux étages sombres et cloisonnés, une isolation inexistante : quatorze semaines pour en faire une maison ouverte, économe et livrée à la date prévue."),
  ], 6, { align: "wide" }),
  grid("9rem", [
    fact("Client", "Particuliers, Lyon 4e"),
    fact("Surface", "140 m² sur deux niveaux"),
    fact("Durée", "14 semaines"),
    fact("Budget", "185 000 € TTC"),
    fact("Métiers", "Maçonnerie, isolation, électricité, menuiserie"),
  ]),
  B("core/cover", { align: "wide", dimRatio: 0, minHeight: 520, isDark: false, className: "is-style-vx-frame", ...fx({ reveal: "mask" }), layout: { type: "constrained" } },
    P("", { placeholder: "Photo principale du projet terminé" })),
]);
const caseContext = () => section("minimal", [
  B("core/columns", { align: "wide", style: { spacing: { blockGap: { left: sp(16) } } } },
    B("core/column", { width: "38%" },
      stack([
        P("01", { fontFamily: "mono", fontSize: "caption", className: "is-style-vx-muted" }),
        H("Le contexte", 2, { fontSize: "headline", ...fx({ split: true }) }),
      ], 3)),
    B("core/column", { width: "62%" },
      stack([
        lead("Les propriétaires voulaient une pièce de vie ouverte sur le jardin, sans perdre le caractère de la maison : parquet d'origine, cheminée, moulures."),
        P("Le diagnostic a révélé une charpente saine mais aucune isolation, une installation électrique hors normes et un mur porteur au milieu du rez-de-chaussée. Les propriétaires vivaient sur place jusqu'au début du chantier et voulaient emménager avant la rentrée."),
        H("Les contraintes", 3, { fontSize: "title" }),
        B("core/list", { className: "is-style-vx-checks" }, ["Conserver parquet, cheminée et moulures", "Ouvrir un mur porteur sans toucher aux étages", "Livrer avant le 1er septembre"].map((t) => B("core/list-item", { content: t }))),
      ], 6, { motion: { reveal: "fade" } }))),
]);
const caseApproach = () => section("minimal", [
  stack([
    P("02", { fontFamily: "mono", fontSize: "caption", className: "is-style-vx-muted" }),
    H("Notre démarche", 2, { fontSize: "headline", ...fx({ split: true }) }),
    lead("Un seul interlocuteur, un planning partagé chaque vendredi, et les travaux bruyants regroupés sur les quatre premières semaines."),
  ], 4, { align: "wide" }),
  B("vitrine/timeline", { align: "wide" },
    milestone("Semaines 1 et 2", "Diagnostic et plans", "Relevé complet, étude de structure pour le mur porteur, choix des matériaux avec les propriétaires."),
    milestone("Semaines 3 à 6", "Gros œuvre", "Ouverture du mur avec poutre acier, reprise des sols, création de la baie vitrée sur le jardin."),
    milestone("Semaines 7 à 11", "Isolation et réseaux", "Isolation intérieure en fibre de bois, électricité refaite, ventilation double flux."),
    milestone("Semaines 12 à 14", "Finitions et réception", "Peintures, parquet restauré, cuisine posée. Réception sans réserve le 28 août.")),
]);
const caseResults = () => section("minimal", [
  stack([
    P("03", { fontFamily: "mono", fontSize: "caption", className: "is-style-vx-muted" }),
    H("Les résultats", 2, { fontSize: "headline", ...fx({ split: true }) }),
  ], 3, { align: "wide" }),
  grid("18rem", [
    [62, "", " %", "de consommation de chauffage en moins, d'après le nouveau DPE"],
    [14, "", " sem.", "de chantier, livré à la date prévue"],
    [1, "", "", "seul interlocuteur pour quatre corps de métier"],
  ].map(([value, prefix, suffix, label]) => B("vitrine/counter", {
    value, decimals: 0, prefix, suffix, label,
    style: { border: { top: { width: "1px", style: "solid", color: "var(--v-line, #e3e3e0)" } }, spacing: { padding: { top: sp(6) } } },
  }))),
  B("vitrine/before-after", { align: "wide", ratio: "16/9", position: 50, beforeAlt: "", afterAlt: "", ...fx({ reveal: "fade" }) }),
  card([B("core/quote", { className: "is-style-vx-testimonial", citation: "Les propriétaires, septembre 2026" }, P("Nous avions peur de perdre l'âme de la maison. Elle est toujours là, avec la lumière en plus, et nous avons emménagé à la date prévue."))], { motion: { reveal: "fade" } }),
]);

/* Mentions légales : sommaire collant, sections ancrées, informations liées aux réglages
   (Réglages › Général › Mentions légales Vitrine). */
const legalItem = (label, key, fallback) => stack([
  P(label, { className: "is-style-vx-muted", fontSize: "caption" }),
  P(fallback, bind({ content: key }, label)),
], 1, { style: { border: { top: { width: "1px", style: "solid", color: "var(--v-line, #e3e3e0)" } }, spacing: { padding: { top: sp(3) } } } });
/* Groupe en flux (et non pile flex) : une grille auto-fill placée dans une pile flex est mesurée
   à largeur quasi nulle par Chrome, d'où des lignes démesurées. */
const flow = (children, gap) => B("core/group", { style: { spacing: { blockGap: sp(gap) } }, layout: { type: "default" } }, children);
const legalSection = (id, title, children) => flow([
  H(title, 2, { fontSize: "title", anchor: id }),
  ...children,
], 4);
const LEGAL_TOC = [["editeur", "Éditeur du site"], ["hebergement", "Hébergement"], ["propriete", "Propriété intellectuelle"], ["donnees", "Données personnelles"], ["cookies", "Cookies et traceurs"], ["mediation", "Médiation et assurance"]];
const legal = () => section("minimal", [
  stack([
    eyebrow("Informations légales"),
    H("Mentions légales", 1, { fontSize: "display" }),
    P("Dernière mise à jour : 1er décembre 2026.", { className: "is-style-vx-muted" }),
  ], 4, { align: "wide" }),
  B("core/columns", { align: "wide", style: { spacing: { blockGap: { left: sp(16) } } } },
    B("core/column", { width: "30%" },
      B("core/group", { tagName: "nav", ariaLabel: "Sommaire", style: { position: { type: "sticky", top: "96px" }, spacing: { blockGap: sp(3) } }, layout: { type: "flex", orientation: "vertical", justifyContent: "stretch" } }, [
        P("Sommaire", { className: "is-style-vx-eyebrow" }),
        B("core/list", { ordered: true, className: "is-style-vx-toc" }, LEGAL_TOC.map(([id, t]) => B("core/list-item", { content: `<a href="#${id}">${t}</a>` }))),
      ])),
    B("core/column", { width: "70%" },
      flow([
        legalSection("editeur", "Éditeur du site", [
          grid("14rem", [
            legalItem("Raison sociale", "legal_name", "Atelier Exemple"),
            legalItem("Forme juridique et capital", "legal_form", "SARL au capital de 10 000 €"),
            legalItem("Siège social", "address", "12 rue des Tanneurs, 69002 Lyon"),
            legalItem("Immatriculation", "registration", "RCS Lyon 000 000 000"),
            legalItem("SIRET", "siret", "000 000 000 00000"),
            legalItem("TVA intracommunautaire", "vat", "FR00 000000000"),
            legalItem("Téléphone", "phone", "04 78 00 00 00"),
            legalItem("Courriel", "email", "bonjour@exemple.fr"),
            legalItem("Directeur de la publication", "publisher", "Prénom Nom, gérant"),
          ], { motion: null }),
        ]),
        legalSection("hebergement", "Hébergement", [
          legalItem("Hébergeur", "host", "Nom de l'hébergeur, adresse postale, téléphone"),
        ]),
        legalSection("propriete", "Propriété intellectuelle", [
          P("Les textes, photographies, logos et éléments graphiques de ce site sont la propriété de l'éditeur ou utilisés avec l'autorisation de leurs auteurs. Toute reproduction, même partielle, sans autorisation écrite préalable est interdite."),
          P("Crédits photographiques : à compléter (auteur, banque d'images, année).", { className: "is-style-vx-muted" }),
        ]),
        legalSection("donnees", "Données personnelles", [
          P("Les informations envoyées par le formulaire de contact (nom, coordonnées, message) servent uniquement à répondre à votre demande et à établir un devis. Elles sont conservées trois ans après le dernier échange, puis supprimées, et ne sont ni vendues ni cédées."),
          P("Conformément au règlement général sur la protection des données (RGPD), vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation et d'opposition. Pour l'exercer, écrivez à l'adresse indiquée ci-dessus. Vous pouvez aussi adresser une réclamation à la CNIL (cnil.fr)."),
        ]),
        legalSection("cookies", "Cookies et traceurs", [
          P("Ce site ne dépose aucun cookie publicitaire ni de mesure d'audience. Les seules informations enregistrées dans votre navigateur sont techniques : par exemple la fermeture d'un bandeau d'annonce, pour ne pas vous le montrer à nouveau."),
          P("La carte d'accès n'est chargée depuis OpenStreetMap qu'après un clic de votre part : aucune donnée n'est transmise à ce service avant."),
        ]),
        legalSection("mediation", "Médiation et assurance", [
          P("En cas de litige, après une réclamation écrite restée sans réponse satisfaisante, vous pouvez recourir gratuitement au médiateur de la consommation ci-dessous."),
          grid("18rem", [
            legalItem("Médiateur de la consommation", "mediator", "Nom du médiateur, adresse, site internet"),
            legalItem("Assurance professionnelle", "insurance", "Nom de l'assureur, contrat n° 000000, zone couverte : France métropolitaine"),
          ], { motion: null }),
        ]),
      ], 16)),
  ),
]);

/* Liste à aperçu : services en grandes lignes, photo qui suit le curseur au survol */
const hoverItem = (title, meta) => B("vitrine/hover-item", { title, meta, url: "#" });
const hoverList = () => section("minimal", [
  head({ eb: "Savoir-faire", title: "Ce que nous faisons <em>le mieux</em>", text: "Survolez un métier pour voir un chantier récent. Chaque ligne mène à sa page détaillée." }),
  B("vitrine/hover-list", { align: "wide" },
    hoverItem("Rénovation complète", "Appartements et maisons"),
    hoverItem("Peinture et finitions", "Intérieur et façades"),
    hoverItem("Sols et revêtements", "Parquet, carrelage, sols souples"),
    hoverItem("Menuiserie sur mesure", "Placards, bibliothèques, verrières"),
    hoverItem("Conseil en décoration", "Couleurs, matières, lumière")),
]);

/* Frise chronologique : étapes en groupes natifs (année, titre, texte, photo facultative) */
const milestone = (year, title, text, photo) => B("core/group", { layout: { type: "flex", orientation: "vertical", justifyContent: "stretch" }, style: { spacing: { blockGap: sp(3) } } }, [
  P(year, { className: "is-style-vx-eyebrow" }),
  H(title, 3, { fontSize: "title" }),
  P(text, { className: "is-style-vx-muted" }),
  photo ? B("core/cover", { dimRatio: 0, minHeight: 200, className: "is-style-vx-frame", layout: { type: "constrained" } }, P("", { placeholder: photo })) : null,
].filter(Boolean));
const timeline = () => section("minimal", [
  head({ eb: "Notre histoire", title: "Près de quarante ans <em>de métier</em>", text: "Une entreprise familiale qui a grandi sans changer de quartier ni de méthode." }),
  B("vitrine/timeline", { align: "wide" },
    milestone("1987", "L'atelier ouvre ses portes", "Jean Moreau s'installe rue des Tanneurs avec un apprenti et une camionnette.", "Photo d'archive de l'atelier"),
    milestone("1998", "Premier grand chantier", "La rénovation du théâtre municipal fait connaître l'équipe dans toute la région."),
    milestone("2009", "La deuxième génération", "Claire Moreau reprend l'entreprise et ouvre un pôle décoration.", "Photo de l'équipe"),
    milestone("2017", "Label RGE", "Isolation et peintures écologiques rejoignent le savoir-faire de la maison."),
    milestone("2026", "Aujourd'hui", "Douze compagnons, plus de 3 000 chantiers et le même numéro de téléphone.")),
]);

/* Carte des prestations : lignes « nom, détail, pointillés, prix » (style de groupe Pointillés) */
const priceRow = (name, detail, price) => stack([
  B("core/group", { className: "is-style-vx-leader", style: { spacing: { blockGap: sp(3) } }, layout: { type: "flex", flexWrap: "nowrap" } },
    P(`<strong>${name}</strong>`), P(price)),
  detail ? P(detail, { className: "is-style-vx-muted", fontSize: "caption" }) : null,
].filter(Boolean), 1, { justify: "stretch" });
const priceCard = (title, rows) => card([H(title, 3, { fontSize: "title" }), stack(rows.map((r) => priceRow(...r)), 4, { justify: "stretch" })]);
const priceList = () => section("minimal", [
  head({ eb: "Tarifs", title: "Nos prestations <em>à la carte</em>", text: "Prix toutes taxes comprises, durée indicative. Un forfait sur mesure est proposé pour les mariages et les événements." }),
  grid("28rem", [
    priceCard("Coupe et coiffage", [["Coupe femme", "Shampoing, coupe, brushing · 45 min", "48 €"], ["Coupe homme", "Shampoing, coupe, coiffage · 30 min", "29 €"], ["Coupe enfant", "Moins de 12 ans · 20 min", "18 €"], ["Brushing", "Cheveux courts à longs · 30 min", "26 à 34 €"]]),
    priceCard("Couleur et soins", [["Couleur racines", "Une teinte · 1 h", "45 €"], ["Balayage", "Patine comprise · 2 h", "à partir de 85 €"], ["Soin profond", "Masque et massage du cuir chevelu · 20 min", "22 €"], ["Lissage", "Kératine végétale · 2 h 30", "150 €"]]),
  ]),
]);

/* Onglets : une prestation par onglet (texte, liste, bouton et photo), accordéon sur mobile */
const tabPane = (label, title, text, items, photo) => B("vitrine/tab", { label },
  B("core/columns", { verticalAlignment: "center", style: { spacing: { blockGap: { left: sp(12) } } } },
    B("core/column", { width: "50%" },
      stack([
        H(title, 3, { fontSize: "title" }),
        P(text),
        B("core/list", { className: "is-style-vx-checks" }, items.map((t) => B("core/list-item", { content: t }))),
        btns([["Demander un devis", "arrow", "#contact"]]),
      ], 4)),
    B("core/column", { width: "50%" },
      B("core/cover", { dimRatio: 0, minHeight: 320, className: "is-style-vx-frame", layout: { type: "constrained" } }, P("", { placeholder: photo })))));
const tabs = () => section("minimal", [
  head({ eb: "Prestations", title: "Un savoir-faire, <em>trois métiers</em>", text: "Choisissez un métier pour voir ce qu'il comprend. Chaque chantier est suivi par un seul interlocuteur, du devis à la réception." }),
  B("vitrine/tabs", { align: "wide", label: "Nos métiers", ...fx({ reveal: "fade" }) },
    tabPane("Peinture", "Peinture intérieure et extérieure", "Préparation soignée des supports, peintures labellisées et finitions adaptées à chaque pièce.", ["Rebouchage, ponçage et sous-couche", "Murs, plafonds, boiseries et radiateurs", "Façades et volets"], "Photo d'un chantier de peinture"),
    tabPane("Revêtements", "Sols et murs", "Parquet, sols souples, carrelage et papiers peints posés dans les règles de l'art.", ["Ragréage et préparation des sols", "Parquet flottant ou collé", "Papiers peints et toiles de verre"], "Photo d'une pose de parquet"),
    tabPane("Décoration", "Conseil et décoration", "Un regard extérieur pour choisir couleurs, matières et lumières, avec planches d'ambiance.", ["Visite conseil d'une heure", "Nuanciers et échantillons", "Suivi des achats et de la pose"], "Photo d'une planche d'ambiance")),
]);

/* Simulateur de devis : questions à prix, fourchette en direct, détail transmis au formulaire de contact */
const q = (label, mode, extra = {}) => B("vitrine/estimate-question", { label, mode, ...extra });
const opt = (label, min, max = min) => ({ label, min, max });
const estimate = () => section("minimal", [
  head({ eb: "Simulateur", title: "Estimez votre <em>chantier</em> en une minute", text: "Une fourchette réaliste avant même de nous appeler. Le détail de vos choix accompagne ensuite votre demande de devis." }),
  B("vitrine/estimate", { align: "wide", baseMin: 150, baseMax: 250, baseLabel: "Déplacement, protection des sols et nettoyage inclus.", round: 50, ...fx({ reveal: "fade" }) },
    q("Surface de murs à peindre", "quantity", { help: "Comptez environ 2,5 fois la surface au sol d'une pièce.", unit: "m²", unitMin: 22, unitMax: 32, qty: 40, qtyMin: 10, qtyMax: 300, qtyStep: 5 }),
    q("État des murs", "single", { options: [opt("Bon état", 0), opt("Petites fissures et trous", 250, 500), opt("Murs abîmés, enduit complet", 800, 1500)] }),
    q("Finition", "single", { options: [opt("Mate ou velours", 0), opt("Satinée lessivable", 120, 250), opt("Peinture écologique labellisée", 200, 400)] }),
    q("Options", "multiple", { options: [opt("Plafonds", 300, 600), opt("Portes et boiseries", 200, 450), opt("Radiateurs", 60, 120), opt("Déplacement des meubles", 100, 200)] })),
]);

/* Accès : adresse liée, horaires en direct, boutons d'appel et d'itinéraire, carte chargée au clic */
const access = () => section("minimal", [
  B("core/columns", { align: "wide", verticalAlignment: "center", style: { spacing: { blockGap: { left: sp(16) } } } },
    B("core/column", { width: "42%", verticalAlignment: "center" },
      stack([
        eyebrow("Accès"),
        H("Venez nous <em>voir</em>", 2, { fontSize: "headline", ...fx({ split: true }) }),
        lead("Métro Cordeliers à 3 minutes, parking Grôlée à 200 mètres."),
        P("12 rue des Tanneurs, 69002 Lyon", { fontSize: "lead", ...bind({ content: "address" }, "Adresse"), style: { spacing: { margin: { top: sp(4) } } } }),
        B("vitrine/hours", { groupDays: true, structuredData: true }),
        btns([["Appeler", "arrow", "tel:+33478000000", bind({ url: "phone_link" }, "Appeler")], ["Écrire", "ghost", "#", bind({ url: "email_link" }, "Écrire")]]),
      ], 4)),
    B("core/column", { width: "58%", verticalAlignment: "center" },
      B("vitrine/map", { zoom: 16, ratio: "4/3", ...fx({ reveal: "fade" }) }))),
]);

/* Formulaire de contact natif : blocs « Formulaire de contact » et « Champ », bouton d'envoi natif.
   Grille native : les champs longs s'étendent sur deux colonnes (Disposition › Largeur). */
const wide = { style: { layout: { columnSpan: 2 } } };
const field = (type, label, extra = {}) => B("vitrine/form-field", { type, label, ...extra });
const contactForm = () => B("vitrine/contact-form", { style: { spacing: { blockGap: sp(6) } }, layout: { type: "grid", minimumColumnWidth: "14rem" } },
  field("text", "Nom", { required: true }),
  field("email", "E-mail", { required: true }),
  field("tel", "Téléphone"),
  field("select", "Votre demande", { options: "Demande de devis, Prise de rendez-vous, Autre question" }),
  field("textarea", "Message", { required: true, placeholder: "Quelques mots sur votre projet, vos délais, votre budget.", ...wide }),
  field("checkbox", "J'accepte que mes informations soient utilisées pour répondre à ma demande.", { required: true, name: "consentement", ...wide }),
  B("core/buttons", wide, B("core/button", { tagName: "button", type: "submit", text: "Envoyer le message", className: "is-style-vx-arrow" })));

const contact = () => section("minimal", [
  B("core/columns", { align: "wide", style: { spacing: { blockGap: { left: sp(16) } } } },
    B("core/column", { width: "45%" },
      stack([
        eyebrow("Contact"),
        H("Parlons de <em>votre projet</em>", 2, { fontSize: "headline", ...fx({ split: true }) }),
        lead("Réponse sous 24 heures ouvrées. Pour une urgence, appelez directement."),
        siteInfo({ motion: { reveal: "fade", delay: 200 }, style: { spacing: { margin: { top: sp(6) } } } }),
      ], 4)),
    B("core/column", { width: "55%" },
      card([
        H("Écrivez-nous", 3, { fontSize: "title" }),
        P("Les champs marqués d'un astérisque sont obligatoires.", { className: "is-style-vx-muted", fontSize: "caption" }),
        contactForm(),
      ], { motion: { reveal: "right" } }))),
]);

/* ---------- Compositions synchronisées ---------- */
// Créées comme « Mes compositions » (wp_block) à l'activation : modifier l'original met à jour
// toutes les pages. Les blocs nommés et liés à core/pattern-overrides restent propres à chaque page.
const ctaSynced = () => section("minimal", [
  B("core/group", {
    align: "wide", className: "is-style-vx-card-accent", ...fx({ reveal: "scale" }),
    style: { spacing: { padding: { top: sp(16), bottom: sp(16), left: sp(8), right: sp(8) }, blockGap: sp(6) } },
    layout: { type: "flex", orientation: "vertical", justifyContent: "center" },
  },
    P("Prêt à commencer ?", { className: "is-style-vx-eyebrow", align: "center", ...overridable("Sur-titre") }),
    H("Un premier rendez-vous, <em>offert et sans engagement</em>", 2, { fontSize: "headline", textAlign: "center", ...fx({ split: true }), ...overridable("Titre") }),
    P("Trente minutes en visio ou autour d'un café pour parler de votre projet.", { className: "is-style-vx-lead", align: "center", ...overridable("Texte") }),
    B("core/buttons", { layout: { type: "flex", justifyContent: "center" } },
      B("core/button", { text: "Prendre rendez-vous", url: "#contact", className: "is-style-vx-arrow", ...overridable("Bouton principal") }),
      B("core/button", { text: "Appeler", url: "tel:+33478000000", className: "is-style-vx-ghost", ...bind({ url: "phone_link" }, "Téléphone") }))),
]);
const contactSynced = () => B("core/group", { className: "is-style-vx-card", style: { spacing: { blockGap: sp(6) } }, layout: { type: "flex", orientation: "vertical", justifyContent: "stretch" } },
  H("Nous trouver", 3, { fontSize: "title" }),
  siteInfo(),
  B("core/buttons", {},
    B("core/button", { text: "Appeler", url: "tel:+33478000000", className: "is-style-vx-arrow", ...bind({ url: "phone_link" }, "Appeler") }),
    B("core/button", { text: "Itinéraire", url: "#", className: "is-style-vx-ghost", ...bind({ url: "map_link" }, "Itinéraire") })));
export const syncedPatterns = [
  { slug: "synced-cta", title: "Vitrine · Appel à l'action (synchronisé)", description: "Mise en forme commune à tout le site ; sur-titre, titre, texte et bouton principal modifiables page par page.", tree: lock(ctaSynced()) },
  { slug: "synced-contact", title: "Vitrine · Coordonnées (synchronisé)", description: "Carte de coordonnées liée aux réglages du site : téléphone, courriel, adresse, horaires.", tree: lock(contactSynced()) },
];

/* ---------- Catalogue ---------- */
const S = (slug, title, description, tree) => ({ slug, title, description, style: "minimal", tree: lock(tree) });
export const nativePatterns = [
  S("native-hero", "Héros éditable", "Deux colonnes : sur-titre, grand titre découpé en mots, accroche, boutons Flèche et Contour, et un bloc Couverture prêt à recevoir une photo.", hero()),
  S("native-hero-cover", "Héros plein écran (Couverture)", "Bloc Couverture pleine largeur, 88 % de la hauteur d'écran, voile dégradé réglable : déposez une photo ou une vidéo de fond.", heroCover()),
  S("native-services", "Services éditables", "En-tête puis cartes de service dans une grille native qui passe de 3 à 1 colonne selon la largeur. Textes modifiables, structure verrouillée.", services()),
  S("native-stats", "Chiffres clés", "Quatre blocs « Compteur animé » : valeur, décimales, préfixe et suffixe dans les réglages du bloc.", stats()),
  S("native-testimonials", "Témoignages éditables", "Citations clients (style « Témoignage ») dans des cartes, en grille native.", testimonials()),
  S("native-pricing", "Tarifs mensuel ou annuel", "Bloc « Tarifs » avec interrupteur et blocs « Prix » : les montants changent sans recharger la page. Formule mise en avant en « Carte accent ».", pricing()),
  S("native-faq", "FAQ éditable", "Bloc Accordéon de WordPress 6.9 : une question ouverte à la fois, clavier et ARIA gérés par WordPress.", faq()),
  S("native-cta", "Appel à l'action éditable", "Encadré « Carte accent » centré qui s'agrandit à l'apparition, titre découpé en mots et deux boutons.", cta()),
  S("native-logos", "Logos en défilement continu", "Bloc « Défilement continu » : bande de noms ou de logos qui défile sans fin, pause accessible, arrêt au survol.", logos()),
  S("native-projects", "Réalisations en carrousel", "Bloc « Carrousel » : une carte par diapositive, défilement aimanté natif, boutons et position annoncée.", projects()),
  S("native-gallery", "Galerie filtrable", "Bloc « Galerie filtrable » : grille native, catégories saisies sur chaque élément, boutons de filtre créés automatiquement, zoom lent des photos au survol.", gallery()),
  S("native-gallery-masonry", "Mosaïque de réalisations", "Bloc « Galerie filtrable », style « Mosaïque » : huit cartes de hauteurs différentes en colonnes, filtres par matière ; les colonnes se recomposent au filtrage.", galleryMasonry()),
  S("native-gallery-accordion", "Galerie en accordéon", "Bloc « Galerie filtrable », style « Accordéon » : cinq projets en panneaux côte à côte qui s'élargissent au survol ou au focus clavier ; grille normale sur téléphone.", galleryAccordion()),
  S("native-press", "Revue de presse", "Article mis en avant (photo, média, titre, extrait, liens vers l'article et le PDF), trois parutions en cartes (média, citation, type et date, lien) et un espace presse dont le bouton « Écrire » est lié au courriel des Coordonnées.", press()),
  S("native-before-after", "Avant / après", "Bloc « Avant / après » : deux photos superposées et une poignée à faire glisser (souris, toucher, clavier). Un grand comparateur puis deux chantiers en cartes.", beforeAfter()),
  S("native-bento", "Grille bento", "Grille native à tuiles de tailles différentes (réglages Largeur et Hauteur de chaque tuile), compteurs et carte accent.", bento()),
  S("native-story", "Récit au défilement", "Colonne gauche collante (position sticky native) et étapes qui apparaissent une à une à droite.", story()),
  S("native-announcement", "Bandeau d'annonce", "Bloc « Bandeau d'annonce » pleine largeur : message, lien, bouton de fermeture mémorisé. Dates de début et de fin dans les réglages ; à placer en haut de page ou dans l'en-tête du site.", announcement()),
  S("native-countdown", "Compte à rebours", "Bloc « Compte à rebours » centré sous un en-tête et au-dessus d'un bouton : jours, heures, minutes, secondes jusqu'à la date choisie, puis message de fin, bloc masqué ou compteur à zéro.", countdown()),
  S("native-trust", "Bandeau de confiance", "Note moyenne réelle (bloc « Note moyenne » : note, étoiles, nombre d'avis, lien vers la source, date du relevé), labels et certifications en style « Badge » avec numéro vérifiable, garanties en liste à coches.", trust()),
  S("native-hover-list", "Services en liste à aperçu", "Bloc « Liste à aperçu » : cinq métiers en grandes lignes numérotées ; au survol, la photo du métier suit le curseur, sur mobile elle s'affiche en miniature. Photos à choisir dans chaque ligne.", hoverList()),
  S("native-timeline", "Frise chronologique", "Bloc « Frise chronologique » : cinq étapes alternées de part et d'autre d'une ligne qui se remplit au défilement ; année, titre, texte et photo facultative dans chaque étape.", timeline()),
  S("native-price-list", "Carte des prestations", "Prestations par catégorie en cartes : nom, détail ou durée, pointillés de liaison et prix (style de groupe « Pointillés »). Le style s'applique aussi à tout groupe « Ligne » inséré librement.", priceList()),
  S("native-tabs", "Prestations en onglets", "Bloc « Onglets » : une prestation par onglet (texte, liste, bouton, photo), clavier et lecteurs d'écran gérés, accordéon sous 600 px de large.", tabs()),
  S("native-estimate", "Simulateur de devis", "Bloc « Simulateur de devis » : surface, choix et options avec leurs prix, fourchette recalculée en direct, et bouton qui place le détail dans le formulaire de contact.", estimate()),
  S("native-access", "Accès et carte", "Adresse et horaires liés aux Coordonnées Vitrine, statut d'ouverture en direct, boutons Appeler et Écrire, et bloc « Carte » chargé seulement au clic du visiteur (aucune requête vers OpenStreetMap avant).", access()),
  S("native-contact", "Contact avec formulaire", "Coordonnées liées aux réglages et bloc « Formulaire de contact » : envoi sans rechargement, message reçu par e-mail et enregistré dans « Messages ».", contact()),
];

/* ---------- Compositions de page : proposées à la création d'une page ---------- */
const page = (slug, title, description, trees) => ({
  slug, title, description, style: "minimal", tree: lock(trees),
  blockTypes: ["core/post-content"], postTypes: ["page"], categories: ["vitrine-pages"],
});
export const pagePatterns = [
  page("page-accueil", "Page d'accueil", "Héros, logos, services, prestations en onglets, chiffres, réalisations, témoignages et appel à l'action.", [hero(), logos(), services(), tabs(), stats(), projects(), testimonials(), cta()]),
  page("page-accueil-image", "Page d'accueil avec photo", "Héros plein écran en Couverture, grille bento, méthode en récit au défilement, témoignages, FAQ et appel à l'action.", [heroCover(), bento(), story(), testimonials(), faq(), cta()]),
  page("page-tarifs", "Page tarifs", "Formules avec bascule mensuel ou annuel, carte des prestations, simulateur de devis, questions fréquentes et appel à l'action.", [pricing(), priceList(), estimate(), faq(), cta()]),
  page("page-realisations", "Page réalisations", "Galerie filtrable des projets, avant / après, témoignages et appel à l'action.", [gallery(), beforeAfter(), testimonials(), cta()]),
  page("page-etude-de-cas", "Page étude de cas", "Fiche du projet (client, surface, durée, budget, métiers) et photo, contexte et contraintes, démarche en frise chronologique, résultats en compteurs, avant / après et témoignage, appel à l'action.", [caseHero(), caseContext(), caseApproach(), caseResults(), cta()]),
  page("page-mentions-legales", "Page mentions légales", "Sommaire collant et six sections ancrées : éditeur (raison sociale, forme, siège, immatriculation, SIRET, TVA, contact, directeur de la publication), hébergement, propriété intellectuelle, données personnelles, cookies, médiation et assurance. Les informations de l'entreprise sont liées aux réglages « Mentions légales Vitrine ».", [legal()]),
  page("page-contact", "Page contact", "Coordonnées liées, formulaire de contact, accès avec carte et questions fréquentes.", [contact(), access(), faq()]),
];
