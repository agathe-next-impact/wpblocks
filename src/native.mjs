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
// - les cartes sont verrouillées en « contenu seul » : textes, liens et images modifiables,
//   structure fixe ; la carte se duplique depuis la grille ;
// - les animations passent par l'attribut vxMotion (panneau « Animation » de l'éditeur), traduit
//   en data-vx-* au rendu par inc/motion.php ; reste la bascule de tarifs (vx-billing, vx-price-*).

export const B = (name, attrs = {}, ...inner) => ({ name, attrs, inner: inner.flat(Infinity).filter(Boolean) });
const cls = (...c) => c.filter(Boolean).join(" ") || undefined;
/** Animation déclarée (panneau « Animation ») : reveal, stagger, split, count, hover, delay. */
const fx = (vxMotion) => ({ vxMotion });
const sp = (n) => `var:preset|spacing|space-${n}`;

/* ---------- Briques ---------- */
const P = (content, attrs = {}) => B("core/paragraph", { content, ...attrs });
const H = (content, level = 2, attrs = {}) => B("core/heading", { content, level, ...attrs });
const eyebrow = (t, attrs = {}) => P(t, { ...fx({ reveal: "fade" }), ...attrs, className: cls("is-style-vx-eyebrow", attrs.className) });
const lead = (t, attrs = {}) => P(t, { ...fx({ reveal: "fade", delay: 100 }), ...attrs, className: cls("is-style-vx-lead", attrs.className) });
const btns = (list, attrs = {}) => B("core/buttons", attrs, list.map(([text, style, url = "#", extra = {}]) =>
  B("core/button", { text, url, ...(style ? { className: `is-style-vx-${style}` } : {}), ...extra })));
/** Grille native : au plus `cols` colonnes, jamais plus étroites que `min` (passe seule à 2 puis 1 colonne). */
const grid = (min, children, { className, cols = 3, motion = { stagger: "fade" } } = {}) => B("core/group", {
  align: "wide", className, ...fx(motion), style: { spacing: { blockGap: sp(6) } }, layout: { type: "grid", columnCount: cols, minimumColumnWidth: min },
}, children);
const stack = (children, gap = 4, { className, align, justify, style = {}, motion } = {}) => B("core/group", {
  className, align, ...(motion ? fx(motion) : {}), style: { ...style, spacing: { ...(style.spacing || {}), blockGap: sp(gap) } },
  layout: { type: "flex", orientation: "vertical", ...(justify ? { justifyContent: justify } : {}) },
}, children);
const card = (children, { accent = false, className, motion } = {}) => B("core/group", {
  templateLock: "contentOnly", ...(motion ? fx(motion) : {}),
  className: cls(accent ? "is-style-vx-card-accent" : "is-style-vx-card", className),
  style: { spacing: { blockGap: sp(4) } },
  layout: { type: "flex", orientation: "vertical", justifyContent: "stretch" },
}, children);
/** Section pleine largeur. Mise en page « contrainte » : les textes prennent la largeur de contenu
 *  (760 px), les enfants alignés « large » la largeur large (1180 px). */
const section = (style, children, { className } = {}) => B("core/group", {
  tagName: "section", align: "full", className: cls(`is-style-vx-${style}`, className),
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
  grid("11rem", [
    ["15<sup>ans</sup>", "d'expérience dans la région"],
    ["1240", "clients accompagnés"],
    ["98<sup>%</sup>", "recommandent nos services"],
    ["4,9<sup>/5</sup>", "note moyenne sur 312 avis"],
  ].map(([n, l]) => stack([
    P(n, { className: "is-style-vx-figure", ...fx({ count: true }) }),
    P(l, { className: "is-style-vx-muted" }),
  ], 2, { style: { border: { top: { width: "1px", style: "solid", color: "var(--v-line, #e3e3e0)" } }, spacing: { padding: { top: sp(6) } } } })), { cols: 4 }),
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
  P("Mensuel | Annuel | 2 mois offerts", { className: "vx-billing", align: "center", ...fx({ reveal: "fade" }) }),
  grid("17rem", [
    ["Essentiel", "Pour démarrer avec un site clair.", "29 €", "24 €", ["5 pages", "Hébergement et sauvegardes", "Formulaire de contact"], false],
    ["Pro", "Pour être trouvé et convertir.", "59 €", "49 €", ["Pages illimitées", "Référencement local suivi", "Statistiques mensuelles", "Support prioritaire"], true],
    ["Sur mesure", "Pour les projets plus ambitieux.", "Sur devis", "Sur devis", ["Fonctionnalités spécifiques", "Multilingue", "Accompagnement dédié"], false],
  ].map(([name, desc, pm, py, items, featured]) => card([
    featured ? P("Le plus choisi", { className: "is-style-vx-eyebrow" }) : null,
    H(name, 3, { fontSize: "title" }),
    P(desc, { className: "is-style-vx-muted" }),
    P(`<strong>${pm}</strong> / mois HT`, { className: "vx-price vx-price-month" }),
    P(`<strong>${py}</strong> / mois HT, facturé à l'année`, { className: "vx-price vx-price-year" }),
    B("core/list", { className: "is-style-vx-checks" }, items.map((t) => B("core/list-item", { content: t }))),
    btns([["Choisir", featured ? "" : "ghost", "#", { width: 100 }]], { className: "vx-plan-cta" }),
  ], { accent: featured, className: "vx-plan" }))),
], { className: "vx-npricing" });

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

const contact = () => section("minimal", [
  B("core/columns", { align: "wide", style: { spacing: { blockGap: { left: sp(16) } } } },
    B("core/column", { width: "45%" },
      stack([
        eyebrow("Contact"),
        H("Parlons de <em>votre projet</em>", 2, { fontSize: "headline", ...fx({ split: true }) }),
        lead("Réponse sous 24 heures ouvrées. Pour une urgence, appelez directement."),
        stack([
          ["Téléphone", "04 78 00 00 00"],
          ["Adresse", "12 rue des Tanneurs, 69002 Lyon"],
          ["Horaires", "du lundi au vendredi, 9h à 18h"],
        ].map(([k, v]) => stack([P(k, { className: "is-style-vx-eyebrow" }), P(v, { fontSize: "lead" })], 1)), 6, { motion: { reveal: "fade", delay: 200 }, style: { spacing: { margin: { top: sp(6) } } } }),
      ], 4)),
    B("core/column", { width: "55%" },
      card([
        H("Écrivez-nous", 3, { fontSize: "title" }),
        P("Remplacez ce paragraphe par le bloc de votre extension de formulaire (Contact Form 7, WPForms, Gravity Forms…). Les champs prennent automatiquement le style de la section.", { className: "is-style-vx-muted" }),
        btns([["Envoyer un courriel", "arrow", "mailto:bonjour@exemple.fr"], ["Itinéraire", "ghost"]]),
      ], { motion: { reveal: "right" } }))),
]);

/* ---------- Catalogue ---------- */
const S = (slug, title, description, tree) => ({ slug, title, description, style: "minimal", tree });
export const nativePatterns = [
  S("native-hero", "Héros éditable", "Deux colonnes : sur-titre, grand titre découpé en mots, accroche, boutons Flèche et Contour, et un bloc Couverture prêt à recevoir une photo.", hero()),
  S("native-hero-cover", "Héros plein écran (Couverture)", "Bloc Couverture pleine largeur, 88 % de la hauteur d'écran, voile dégradé réglable : déposez une photo ou une vidéo de fond.", heroCover()),
  S("native-services", "Services éditables", "En-tête puis cartes de service dans une grille native qui passe de 3 à 1 colonne selon la largeur. Cartes verrouillées en contenu seul.", services()),
  S("native-stats", "Chiffres clés éditables", "Quatre chiffres qui comptent jusqu'à leur valeur (style de paragraphe « Chiffre »). Le nombre est lu dans le texte : « 1240 », « 4,9/5 ».", stats()),
  S("native-testimonials", "Témoignages éditables", "Citations clients (style « Témoignage ») dans des cartes, en grille native.", testimonials()),
  S("native-pricing", "Tarifs éditables", "Trois formules avec bascule mensuel ou annuel. La formule mise en avant utilise le style « Carte accent ».", pricing()),
  S("native-faq", "FAQ éditable", "Bloc Accordéon de WordPress 6.9 : une question ouverte à la fois, clavier et ARIA gérés par WordPress.", faq()),
  S("native-cta", "Appel à l'action éditable", "Encadré « Carte accent » centré qui s'agrandit à l'apparition, titre découpé en mots et deux boutons.", cta()),
  S("native-contact", "Contact éditable", "Coordonnées et carte d'action. Placez le bloc de votre extension de formulaire dans la carte.", contact()),
];

/* ---------- Compositions de page : proposées à la création d'une page ---------- */
const page = (slug, title, description, trees) => ({
  slug, title, description, style: "minimal", tree: trees,
  blockTypes: ["core/post-content"], postTypes: ["page"], categories: ["vitrine-pages"],
});
export const pagePatterns = [
  page("page-accueil", "Page d'accueil", "Héros, services, chiffres, témoignages et appel à l'action.", [hero(), services(), stats(), testimonials(), cta()]),
  page("page-accueil-image", "Page d'accueil avec photo", "Héros plein écran en Couverture, services, témoignages, FAQ et appel à l'action.", [heroCover(), services(), testimonials(), faq(), cta()]),
  page("page-tarifs", "Page tarifs", "Formules avec bascule mensuel ou annuel, questions fréquentes et appel à l'action.", [pricing(), faq(), cta()]),
  page("page-contact", "Page contact", "Coordonnées, carte d'action et questions fréquentes.", [contact(), faq()]),
];
