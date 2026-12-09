// Compositions « natives » : uniquement des blocs Gutenberg de base (Groupe, Titre, Paragraphe,
// Boutons, Colonnes, Détails, Citation, Liste). Chaque texte se modifie directement dans l'éditeur.
// Les animations passent par des classes (vx-reveal, vx-split, vx-count, vx-stagger, vx-billing)
// converties en attributs par vitrine.js au chargement de la page publique.

const J = (o) => JSON.stringify(o);
const cls = (...c) => c.filter(Boolean).join(" ");

function group(inner, { className = "", tag = "div", full = false, extra = {} } = {}) {
  const a = { ...(tag !== "div" ? { tagName: tag } : {}), ...(full ? { align: "full" } : {}), ...(className ? { className } : {}), ...extra, layout: { type: "default" } };
  return `<!-- wp:group ${J(a)} -->\n<${tag} class="${cls("wp-block-group", full && "alignfull", className)}">${inner}</${tag}>\n<!-- /wp:group -->`;
}
function heading(text, level = 2, className = "") {
  const a = { ...(level !== 2 ? { level } : {}), ...(className ? { className } : {}) };
  return `<!-- wp:heading ${J(a)} -->\n<h${level} class="${cls("wp-block-heading", className)}">${text}</h${level}>\n<!-- /wp:heading -->`;
}
function para(text, className = "") {
  return className
    ? `<!-- wp:paragraph ${J({ className })} -->\n<p class="${className}">${text}</p>\n<!-- /wp:paragraph -->`
    : `<!-- wp:paragraph -->\n<p>${text}</p>\n<!-- /wp:paragraph -->`;
}
function buttons(list, className = "") {
  const inner = list.map(([label, variant, href = "#"]) => {
    const c = cls("vx-btn", `vx-btn--${variant}`, variant === "primary" && "vx-btn--arrow");
    return `<!-- wp:button ${J({ className: c })} -->\n<div class="wp-block-button ${c}"><a class="wp-block-button__link wp-element-button" href="${href}">${label}</a></div>\n<!-- /wp:button -->`;
  }).join("\n\n");
  const a = className ? { className } : {};
  return `<!-- wp:buttons ${J(a)} -->\n<div class="${cls("wp-block-buttons", className)}">${inner}</div>\n<!-- /wp:buttons -->`;
}
function columns(cols, className = "") {
  const inner = cols.map(([content, cc = ""]) =>
    `<!-- wp:column ${J(cc ? { className: cc } : {})} -->\n<div class="${cls("wp-block-column", cc)}">${content}</div>\n<!-- /wp:column -->`).join("\n\n");
  return `<!-- wp:columns ${J({ className: cls("vx-cols", className) })} -->\n<div class="${cls("wp-block-columns", "vx-cols", className)}">${inner}</div>\n<!-- /wp:columns -->`;
}
function details(summary, text, open = false) {
  return `<!-- wp:details ${J(open ? { showContent: true } : {})} -->\n<details class="wp-block-details"${open ? " open" : ""}><summary>${summary}</summary>${para(text)}</details>\n<!-- /wp:details -->`;
}
function quote(text, cite, className = "") {
  return `<!-- wp:quote ${J({ className: cls("vx-quote", className) })} -->\n<blockquote class="${cls("wp-block-quote", "vx-quote", className)}">${para(text)}<cite>${cite}</cite></blockquote>\n<!-- /wp:quote -->`;
}
function list(items, className = "") {
  const inner = items.map((t) => `<!-- wp:list-item -->\n<li>${t}</li>\n<!-- /wp:list-item -->`).join("\n");
  return `<!-- wp:list ${J({ className })} -->\n<ul class="${cls("wp-block-list", className)}">${inner}</ul>\n<!-- /wp:list -->`;
}
const media = (variant = "", extra = "") => group("", { className: cls("vx-media", variant && `vx-media--${variant}`, extra) });
const section = (style, className, inner) =>
  group(group(inner, { className: "vx-wrap" }), { tag: "section", full: true, className: cls("vx", className, `is-style-vx-${style}`) });
const head = (eyebrow, title, lead, center = false) =>
  group([
    para(eyebrow, "vx-eyebrow vx-reveal"),
    heading(title, 2, "vx-h2 vx-split"),
    lead ? para(lead, "vx-lead vx-reveal") : "",
  ].join("\n\n"), { className: cls("vx-head", center && "vx-head--center") });

export const nativePatterns = [
  {
    slug: "native-hero",
    title: "Héros éditable",
    description: "Sur-titre, grand titre découpé en mots, accroche, deux boutons et un emplacement d'image. Tout se modifie dans l'éditeur.",
    style: "minimal",
    content: section("minimal", "vx-hero vx-nhero", [
      para("Architecture &amp; intérieurs · Lyon", "vx-eyebrow vx-reveal"),
      heading("Des espaces calmes, pensés pour <em>durer</em>", 1, "vx-h1 vx-h1--xl vx-split"),
      para("Nous concevons des maisons, des bureaux et des lieux d'accueil sobres, lumineux et construits avec des matériaux qui vieillissent bien.", "vx-lead vx-reveal"),
      buttons([["Voir les projets", "primary"], ["Nous contacter", "ghost"]], "vx-reveal"),
      media("b", "vx-reveal--mask vx-nhero__media"),
    ].join("\n\n")),
  },
  {
    slug: "native-services",
    title: "Services éditables",
    description: "En-tête puis trois cartes de service qui apparaissent l'une après l'autre, avec halo au survol.",
    style: "minimal",
    content: section("minimal", "vx-feat", [
      head("Ce que nous faisons", "Trois métiers, <em>une seule équipe</em>", "Du premier croquis à la mise en ligne, un seul interlocuteur suit votre projet."),
      columns([
        ["Stratégie &amp; conseil", "Ateliers, positionnement, plan d'action sur six mois. On commence par écouter."],
        ["Identité &amp; design", "Logo, charte, supports imprimés et numériques, pensés comme un tout cohérent."],
        ["Site &amp; référencement", "Un site rapide, facile à modifier, et visible sur les recherches locales."],
      ].map(([t, p], i) => [[para(`0${i + 1}`, "vx-num"), heading(t, 3, "vx-h3"), para(p, "vx-p")].join("\n\n"), "vx-card vx-card--hover vx-spotlight"]), "vx-cols--3 vx-stagger"),
    ].join("\n\n")),
  },
  {
    slug: "native-stats",
    title: "Chiffres clés éditables",
    description: "Quatre chiffres qui comptent jusqu'à leur valeur. Le nombre est lu dans le texte : écrivez « 1240 » ou « 4,9/5 ».",
    style: "minimal",
    content: section("minimal", "vx-stats", [
      head("En chiffres", "Quinze ans de projets <em>bien faits</em>"),
      columns([
        ["15<sup>ans</sup>", "d'expérience dans la région"],
        ["1240", "clients accompagnés"],
        ["98<sup>%</sup>", "recommandent nos services"],
        ["4,9<sup>/5</sup>", "note moyenne sur 312 avis"],
      ].map(([n, l]) => [[para(n, "vx-stat__n vx-count"), para(l, "vx-stat__l")].join("\n\n"), "vx-stat"]), "vx-cols--4 vx-stats__grid vx-stagger"),
    ].join("\n\n")),
  },
  {
    slug: "native-testimonials",
    title: "Témoignages éditables",
    description: "Trois citations clients en colonnes, révélées en cascade.",
    style: "minimal",
    content: section("minimal", "vx-ntesti", [
      head("Ce qu'ils en disent", "Des clients qui <em>reviennent</em>"),
      columns([
        ["Ils ont compris notre métier en une réunion. Le site a doublé nos demandes de devis en trois mois.", "Sophie Lemaire, Menuiserie Lemaire"],
        ["Une équipe calme, précise, qui tient ses délais. Exactement ce qu'on cherchait pour notre réouverture.", "Thomas Nguyen, Bistrot Saïgon"],
        ["Nos patients trouvent enfin les horaires et la prise de rendez-vous sans nous appeler.", "Dr Anne Dubois, cabinet de kinésithérapie"],
      ].map(([q, c]) => [quote(q, c), "vx-card"]), "vx-cols--3 vx-stagger"),
    ].join("\n\n")),
  },
  {
    slug: "native-pricing",
    title: "Tarifs éditables",
    description: "Trois formules avec bascule mensuel ou annuel. Chaque formule a un prix mensuel et un prix annuel, tous deux visibles et modifiables dans l'éditeur.",
    style: "minimal",
    content: section("minimal", "vx-npricing", [
      group([
        para("Tarifs", "vx-eyebrow vx-reveal"),
        heading("Des formules <em>simples et sans engagement</em>", 2, "vx-h2 vx-split"),
        para("Mensuel | Annuel | 2 mois offerts", "vx-billing vx-reveal"),
      ].join("\n\n"), { className: "vx-head vx-head--center" }),
      columns([
        ["Essentiel", "Pour démarrer avec un site clair.", "29 €", "24 €", ["5 pages", "Hébergement et sauvegardes", "Formulaire de contact"], "ghost", ""],
        ["Pro", "Pour être trouvé et convertir.", "59 €", "49 €", ["Pages illimitées", "Référencement local suivi", "Statistiques mensuelles", "Support prioritaire"], "primary", "vx-plan--featured"],
        ["Sur mesure", "Pour les projets plus ambitieux.", "Sur devis", "Sur devis", ["Fonctionnalités spécifiques", "Multilingue", "Accompagnement dédié"], "ghost", ""],
      ].map(([name, desc, pm, py, items, v, f]) => [[
        f ? para("Le plus choisi", "vx-plan__tag") : "",
        heading(name, 3, "vx-h3"),
        para(desc, "vx-p"),
        para(`<strong>${pm}</strong> / mois HT`, "vx-price vx-price-month"),
        para(`<strong>${py}</strong> / mois HT, facturé à l'année`, "vx-price vx-price-year"),
        list(items, "vx-checks"),
        buttons([["Choisir", v]]),
      ].filter(Boolean).join("\n\n"), cls("vx-card vx-card--hover vx-plan", f)]), "vx-cols--3 vx-plans vx-stagger"),
    ].join("\n\n")),
  },
  {
    slug: "native-faq",
    title: "FAQ éditable",
    description: "Questions en accordéon (bloc Détails) avec ouverture animée. Ajoutez une question en dupliquant un bloc Détails.",
    style: "minimal",
    content: section("minimal", "vx-nfaq", columns([
      [[
        para("Questions fréquentes", "vx-eyebrow vx-reveal"),
        heading("Vous vous <em>demandez</em> peut-être", 2, "vx-h2 vx-split"),
        para("Une autre question ? Écrivez-nous, nous répondons sous 24 heures ouvrées.", "vx-p vx-reveal"),
      ].join("\n\n"), "vx-head"],
      [group([
        details("Combien de temps pour créer un site vitrine ?", "Comptez quatre à six semaines entre le premier rendez-vous et la mise en ligne, selon le nombre de pages et la disponibilité des contenus.", true),
        details("Pourrai-je modifier le site moi-même ?", "Oui. Le site est construit sous WordPress avec des blocs prêts à l'emploi. Une formation d'une heure est incluse."),
        details("Le référencement est-il compris ?", "Les bases techniques le sont toujours : vitesse, balisage, plan du site. Le référencement local suivi est inclus dans la formule Pro."),
        details("Que se passe-t-il si je résilie ?", "Le site, les textes et les images vous appartiennent. Nous vous remettons une archive complète sous quinze jours."),
      ].join("\n\n"), { className: "vx-acc vx-reveal" })],
    ], "vx-faq__wrap")),
  },
  {
    slug: "native-cta",
    title: "Appel à l'action éditable",
    description: "Encadré contrasté qui s'agrandit à l'apparition, titre découpé en mots et deux boutons.",
    style: "minimal",
    content: section("minimal", "vx-ncta", group([
      para("Prêt à commencer ?", "vx-eyebrow"),
      heading("Un premier rendez-vous, <em>offert et sans engagement</em>", 2, "vx-h2 vx-split"),
      para("Trente minutes en visio ou autour d'un café pour parler de votre projet.", "vx-lead"),
      buttons([["Prendre rendez-vous", "primary"], ["Appeler le 04 78 00 00 00", "ghost", "tel:+33478000000"]]),
    ].join("\n\n"), { className: "vx-cta__box vx-reveal--scale" })),
  },
  {
    slug: "native-contact",
    title: "Contact éditable",
    description: "Coordonnées en liste et encadré d'action. Placez votre formulaire (bloc d'une extension de formulaire) dans l'encadré de droite.",
    style: "minimal",
    content: section("minimal", "vx-ncontact", columns([
      [[
        para("Contact", "vx-eyebrow vx-reveal"),
        heading("Parlons de <em>votre projet</em>", 2, "vx-h2 vx-split"),
        para("Réponse sous 24 heures ouvrées. Pour une urgence, appelez directement.", "vx-lead vx-reveal"),
        list(["<strong>Téléphone</strong> 04 78 00 00 00", "<strong>Adresse</strong> 12 rue des Tanneurs, 69002 Lyon", "<strong>Horaires</strong> du lundi au vendredi, 9h à 18h"], "vx-infos vx-reveal"),
      ].join("\n\n"), "vx-contact__info"],
      [[
        heading("Écrivez-nous", 3, "vx-h3"),
        para("Remplacez ce paragraphe par le bloc de votre extension de formulaire (Contact Form 7, WPForms, Gravity Forms…). Les champs prennent automatiquement le style de la section.", "vx-p"),
        buttons([["Envoyer un courriel", "primary", "mailto:bonjour@exemple.fr"], ["Itinéraire", "ghost"]]),
      ].join("\n\n"), "vx-card vx-reveal--right vx-ncontact__box"],
    ], "vx-contact__wrap")),
  },
];
