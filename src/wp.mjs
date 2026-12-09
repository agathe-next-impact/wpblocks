// Génère, à partir de tokens.json et du moteur CSS (vitrine.css), tout ce que WordPress
// sait exprimer nativement : préréglages theme.json, styles de section (style_data),
// styles de bloc, variations de style du thème. Aucune valeur n'est recopiée à la main.

const STYLE_LABELS = { minimal: "Minimal", swiss: "Swiss", material: "Material", bento: "Bento", editorial: "Éditorial", story: "Storytelling", dark: "Sombre", aurora: "Aurora", mesh: "Mesh" };
export { STYLE_LABELS };

/* ---------- Moteur : variables --v-* par style, lues dans vitrine.css ---------- */
export function readEngine(css) {
  const parse = (b) => Object.fromEntries([...b.matchAll(/--v-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  const base = parse(css.match(/\n\.vx, @SECTIONS \{([\s\S]*?)\n\}/)[1]);
  const out = { minimal: base };
  for (const m of css.matchAll(/@S\((\w+)\) \{([\s\S]*?)\n\}/g)) out[m[1]] = { ...base, ...parse(m[2]) };
  return out;
}

/* ---------- Préréglages ---------- */
export function presets(tokens, fonts, { fontSrc } = {}) {
  const byName = Object.fromEntries(tokens.color.tokens.map((t) => [t.name, t]));
  const light = (t) => {
    let v = typeof t.value === "string" ? t.value : t.value.light;
    while (/^\{.+\}$/.test(v)) v = light(byName[v.slice(1, -1)]);
    return v;
  };
  const human = (s) => s.replace(/^m3-/, "Material ").replace(/^ed-/, "Éditorial ").replace(/^night-/, "Sombre ").replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  const palette = tokens.color.tokens
    .filter((t) => !/^minimal-/.test(t.name)) // alias de ink / paper
    .map((t) => ({ slug: t.name, name: human(t.name), color: light(t) }));
  const familyLabel = { sans: "Inter Tight", "display-serif": "Fraunces", "text-serif": "Newsreader", material: "Roboto Flex", grotesque: "Bricolage Grotesque", mono: "JetBrains Mono" };
  const fontFamilies = Object.entries(tokens.type.families).map(([slug, stack]) => {
    const name = familyLabel[slug];
    const faces = fonts.filter((f) => f.family === name);
    const fam = { slug, name, fontFamily: stack };
    if (fontSrc && faces.length) fam.fontFace = faces.map((f) => ({ fontFamily: f.family, fontStyle: f.style, fontWeight: f.weight, fontDisplay: "swap", src: [fontSrc(f.file)] }));
    return fam;
  });
  const px = (n) => `${n}px`;
  const fontSizes = [
    { slug: "eyebrow", name: "Sur-titre", size: px(12) },
    { slug: "caption", name: "Légende", size: px(14) },
    { slug: "body", name: "Texte", size: px(16) },
    { slug: "lead", name: "Accroche", size: px(20), fluid: { min: px(17), max: px(20) } },
    { slug: "title", name: "Titre de carte", size: px(22) },
    { slug: "headline", name: "Titre de section", size: px(56), fluid: { min: px(32), max: px(56) } },
    { slug: "display", name: "Héros", size: px(88), fluid: { min: px(44), max: px(88) } },
    { slug: "display-xl", name: "Héros XL", size: px(112), fluid: { min: px(52), max: px(112) } },
  ];
  const label = { "space-1": "4", "space-2": "8", "space-3": "12", "space-4": "16", "space-6": "24", "space-8": "32", "space-12": "48", "space-16": "64", "space-24": "96", "space-32": "128" };
  return {
    color: { palette, defaultPalette: false, defaultGradients: false, defaultDuotone: false },
    typography: { fluid: true, fontFamilies, fontSizes, defaultFontSizes: false },
    spacing: { spacingSizes: tokens.spacing.tokens.map((t) => ({ slug: t.name, name: label[t.name] || t.name, size: t.value })), spacingScale: { steps: 0 }, defaultSpacingSizes: false, units: ["px", "rem", "%", "vw", "vh"] },
    shadow: { presets: tokens.shadow.tokens.map((t) => ({ slug: t.name.replace(/^shadow-/, ""), name: t.name.replace(/^shadow-/, "Ombre "), shadow: t.value })), defaultPresets: false },
    layout: { contentSize: "760px", wideSize: "1180px" },
    custom: {
      duration: Object.fromEntries(tokens.duration.tokens.map((t) => [t.name.replace(/^dur-/, ""), t.value])),
      easing: Object.fromEntries(tokens.easing.tokens.map((t) => [t.name.replace(/^ease-/, ""), t.value])),
      radius: Object.fromEntries(tokens.radius.tokens.map((t) => [t.name.replace(/^radius-/, ""), t.value])),
    },
  };
}

/* ---------- Conversion d'une valeur du moteur en valeur theme.json ---------- */
function converter(tokens) {
  const colors = new Set(tokens.color.tokens.map((t) => t.name));
  const alias = Object.fromEntries(tokens.color.tokens.filter((t) => /^minimal-/.test(t.name)).map((t) => [t.name, t.value.light.slice(1, -1)]));
  const radius = Object.fromEntries(tokens.radius.tokens.map((t) => [t.name, t.value]));
  const spacing = Object.fromEntries(tokens.spacing.tokens.map((t) => [t.name, t.value]));
  const shadows = Object.fromEntries(tokens.shadow.tokens.map((t) => [t.name, t.name.replace(/^shadow-/, "")]));
  return function P(v) {
    const m = /^var\(--([\w-]+)\)$/.exec(v || "");
    if (!m) return v;
    let n = m[1];
    if (alias[n]) n = alias[n];
    if (colors.has(n)) return `var:preset|color|${n}`;
    if (n.startsWith("font-")) return `var:preset|font-family|${n.slice(5)}`;
    if (radius[n]) return radius[n];
    if (spacing[n]) return `var:preset|spacing|${n}`;
    if (shadows[n]) return `var:preset|shadow|${shadows[n]}`;
    return v;
  };
}

/* ---------- Variables du moteur exprimées en propriétés WordPress (pour le CSS racine) ---------- */
export function engineRootCss(tokens, e) {
  const P = converter(tokens);
  const toCss = (v) => {
    const r = P(v);
    const m = /^var:preset\|([\w-]+)\|([\w-]+)$/.exec(r || "");
    return m ? `var(--wp--preset--${m[1]}--${m[2]})` : r;
  };
  return ":root{" + Object.entries(e).map(([k, v]) => `--v-${k}:${toCss(v)}`).join(";") + "}";
}

/* ---------- Styles de section : un par style Vitrine ---------- */
export function sectionStyles(tokens, engine) {
  const P = converter(tokens);
  return Object.entries(engine).map(([style, e]) => {
    return {
      name: `vx-${style}`,
      label: STYLE_LABELS[style],
      style,
      blockTypes: ["core/group", "core/columns", "core/column", "core/cover"],
      style_data: {
        color: { background: P(e.bg), text: P(e.ink) },
        typography: { fontFamily: P(e.fb) },
        elements: {
          link: { color: { text: P(e.ink) }, ":hover": { color: { text: P(e.muted) } } },
          heading: {
            color: { text: P(e.ink) },
            typography: { fontFamily: P(e.fd), fontWeight: String(e.fw), letterSpacing: e.track, textTransform: e.case },
          },
          h3: { typography: { letterSpacing: "-0.01em", textTransform: "none" } },
          button: {
            color: { background: P(e.accent), text: P(e["on-accent"]) },
            border: { radius: P(e["btn-r"]), width: "1px", style: "solid", color: P(e.accent) },
            typography: { fontFamily: P(e.fb), fontWeight: "600", fontSize: "15px", lineHeight: "1", letterSpacing: e["btn-track"], textTransform: e["btn-case"] },
            spacing: { padding: { top: "16px", bottom: "16px", left: "22px", right: "22px" } },
          },
        },
        blocks: {
          "core/separator": { color: { text: P(e.line) } },
        },
      },
    };
  });
}

/* ---------- Styles de bloc (indépendants de la section, lisent les variables --v-*) ---------- */
const ARROW = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 8h10M9 4l4 4-4 4'/%3E%3C/svg%3E\")";
const CHECK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 9.5l3 3 7-7'/%3E%3C/svg%3E\")";
/* Sceau (bouclier et coche) du style de groupe « Badge ». */
const SEAL = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='black' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M10 1.8l6.5 2.6v4.9c0 4.2-2.8 7.6-6.5 8.9-3.7-1.3-6.5-4.7-6.5-8.9V4.4z'/%3E%3Cpath d='M7 10l2.2 2.2L13.3 8'/%3E%3C/svg%3E\")";
export function blockStyles() {
  return [
    { blockTypes: ["core/button"], name: "vx-ghost", label: "Contour", style_data: { color: { background: "transparent", text: "var(--v-ink, currentColor)" }, border: { color: "var(--v-line, currentColor)" } } },
    { blockTypes: ["core/button"], name: "vx-tonal", label: "Tonal", style_data: { color: { background: "var(--v-soft, #f4f4f2)", text: "var(--v-on-soft, #111113)" }, border: { color: "transparent" } } },
    /* Bouton : WordPress fait pointer « & » sur le lien (.wp-block-button .wp-block-button__link), pas sur le conteneur. */
    { blockTypes: ["core/button"], name: "vx-arrow", label: "Flèche", style_data: { css: `&{display:inline-flex;align-items:center;gap:10px}&::after{content:"";width:16px;height:16px;flex:none;background:currentColor;-webkit-mask:${ARROW} center/contain no-repeat;mask:${ARROW} center/contain no-repeat;transition:transform var(--wp--custom--duration--short,200ms) var(--wp--custom--easing--out,ease)}&:hover::after{transform:translateX(4px)}` } },
    { blockTypes: ["core/group", "core/column"], name: "vx-card", label: "Carte", style_data: {
      color: { background: "var(--v-card-bg, var(--v-card, #ffffff))" },
      border: {
        radius: "var(--v-card-r, var(--v-r-lg, 12px))",
        top: { width: "var(--v-card-bt, var(--v-bw, 1px))", style: "solid", color: "var(--v-card-bc, var(--v-line, #e3e3e0))" },
        right: { width: "var(--v-card-bx, var(--v-bw, 1px))", style: "solid", color: "var(--v-line, #e3e3e0)" },
        bottom: { width: "var(--v-card-bb, var(--v-bw, 1px))", style: "solid", color: "var(--v-line, #e3e3e0)" },
        left: { width: "var(--v-card-bx, var(--v-bw, 1px))", style: "solid", color: "var(--v-line, #e3e3e0)" },
      },
      spacing: { padding: { top: "var(--v-card-pt, var(--v-card-pad, 32px))", right: "var(--v-card-px, var(--v-card-pad, 32px))", bottom: "var(--v-card-pb, var(--v-card-pad, 32px))", left: "var(--v-card-px, var(--v-card-pad, 32px))" } },
      shadow: "var(--v-shadow, none)",
    } },
    { blockTypes: ["core/group", "core/column"], name: "vx-card-accent", label: "Carte accent", style_data: {
      color: { background: "var(--v-accent, #111113)", text: "var(--v-on-accent, #ffffff)" },
      border: { radius: "var(--v-card-r, var(--v-r-lg, 12px))", width: "0", style: "none" },
      spacing: { padding: { top: "var(--v-card-pad, 32px)", right: "var(--v-card-pad, 32px)", bottom: "var(--v-card-pad, 32px)", left: "var(--v-card-pad, 32px)" } },
      shadow: "var(--v-shadow, none)",
      elements: {
        link: { color: { text: "inherit" } },
        heading: { color: { text: "inherit" } },
        button: { color: { background: "var(--v-on-accent, #ffffff)", text: "var(--v-accent, #111113)" }, border: { color: "var(--v-on-accent, #ffffff)" } },
      },
      // Les réglages contextuels (textes atténués, coches, bouton Contour) sont dans vitrine.css :
      // WordPress découpe le css des variations à chaque virgule de sélecteur.
    } },
    { blockTypes: ["core/cover", "core/image", "core/group"], name: "vx-frame", label: "Cadre", style_data: {
      border: { radius: "var(--v-r-lg, 12px)" },
      css: "&{overflow:hidden}& img{border-radius:inherit}",
    } },
    { blockTypes: ["core/paragraph"], name: "vx-figure", label: "Chiffre", style_data: {
      typography: { fontFamily: "var(--v-fd, inherit)", fontWeight: "var(--v-fw, 600)", letterSpacing: "var(--v-track, -0.03em)", fontSize: "var:preset|font-size|headline", lineHeight: "1" },
      color: { text: "var(--v-ink, inherit)" },
      css: "&{font-variant-numeric:tabular-nums}& sup{font-size:.4em;vertical-align:super;margin-left:.1em;letter-spacing:0;color:var(--v-muted,inherit)}",
    } },
    { blockTypes: ["core/paragraph"], name: "vx-eyebrow", label: "Sur-titre", style_data: {
      color: { text: "var(--v-muted, inherit)" },
      typography: { fontFamily: "var:preset|font-family|mono", fontSize: "var:preset|font-size|eyebrow", letterSpacing: "0.12em", textTransform: "uppercase", lineHeight: "1.4" },
      css: "&{display:flex;align-items:center;gap:8px}&::before{content:\"\";width:6px;height:6px;border-radius:50%;background:var(--v-accent,currentColor);flex:none}",
    } },
    { blockTypes: ["core/paragraph"], name: "vx-lead", label: "Accroche", style_data: {
      color: { text: "var(--v-muted, inherit)" },
      typography: { fontSize: "var:preset|font-size|lead", lineHeight: "1.55" },
      css: "&{max-width:56ch;text-wrap:pretty}",
    } },
    { blockTypes: ["core/paragraph"], name: "vx-muted", label: "Atténué", style_data: { color: { text: "var(--v-muted, inherit)" } } },
    { blockTypes: ["core/list"], name: "vx-checks", label: "Coches", style_data: {
      spacing: { padding: { left: "0" } },
      css: `&{list-style:none;display:grid;gap:10px}& li{position:relative;padding-left:28px}& li::before{content:"";position:absolute;left:0;top:.2em;width:18px;height:18px;background:var(--v-accent,currentColor);-webkit-mask:${CHECK} center/contain no-repeat;mask:${CHECK} center/contain no-repeat}`,
    } },
    /* Ligne de tarif : nom (et détail) à gauche, prix à droite, pointillés de liaison entre les deux.
       Le pseudo-élément est un élément flexible placé entre les enfants (order). */
    { blockTypes: ["core/group"], name: "vx-leader", label: "Pointillés", style_data: {
      css: "&{align-items:baseline;flex-wrap:nowrap;align-self:stretch}& > *{margin:0}& > :first-child{order:0;min-width:0}&::after{content:\"\";order:1;flex:1 1 1.5rem;min-width:1.5rem;align-self:baseline;border-bottom:2px dotted currentColor;opacity:.3;transform:translateY(-.3em)}& > :last-child{order:2;flex:none;white-space:nowrap;font-weight:600;font-variant-numeric:tabular-nums}",
    } },
    /* Sommaire de page : liens numérotés 01, 02… le long d'un filet, celui survolé ou focalisé marqué.
       « & li a » (et non « & a ») pour passer devant la couleur de lien des sections. */
    { blockTypes: ["core/list"], name: "vx-toc", label: "Sommaire", style_data: {
      spacing: { padding: { left: "0" } },
      css: "&{list-style:none;counter-reset:vx-toc;display:grid;gap:2px;margin:0;border-left:1px solid var(--v-line,rgba(0,0,0,.14))}& li{counter-increment:vx-toc;margin:0}& li a{display:flex;gap:10px;padding:6px 0 6px 16px;margin-left:-1px;border-left:2px solid transparent;color:var(--v-muted,inherit);text-decoration:none;font-size:15px;line-height:1.35}& li a::before{content:counter(vx-toc,decimal-leading-zero);font-family:var(--wp--preset--font-family--mono,monospace);font-size:12px;padding-top:2px;opacity:.7}& li a:hover{color:var(--v-ink,inherit);border-left-color:currentColor}& li a:focus-visible{color:var(--v-ink,inherit);border-left-color:currentColor;outline:2px solid currentColor;outline-offset:2px}",
    } },
    /* Label ou certification : nom en gras, détail vérifiable (numéro, organisme, année) atténué. */
    { blockTypes: ["core/group"], name: "vx-badge", label: "Badge", style_data: {
      css: `&{position:relative;padding:10px 16px 10px 46px;border:1px solid var(--v-line,rgba(0,0,0,.14));border-radius:var(--v-r,10px)}& > *{margin:0}& > :first-child{font-weight:600;line-height:1.25}& > :not(:first-child){font-size:13px;line-height:1.35;color:var(--v-muted,inherit)}&::before{content:"";position:absolute;left:14px;top:50%;width:21px;height:21px;transform:translateY(-50%);background:var(--v-accent,currentColor);-webkit-mask:${SEAL} center/contain no-repeat;mask:${SEAL} center/contain no-repeat}`,
    } },
    { blockTypes: ["core/quote"], name: "vx-testimonial", label: "Témoignage", style_data: {
      border: { width: "0", style: "none" },
      spacing: { padding: { left: "0", right: "0" } },
      typography: { fontStyle: "normal" },
      css: "& p{font-family:var(--v-fd,inherit);font-size:clamp(20px,1.8vw,24px);line-height:1.3;letter-spacing:-0.015em}& p:first-child::before{content:\"“\";display:block;font-family:var(--wp--preset--font-family--display-serif);font-size:72px;line-height:1;height:.45em;color:var(--v-accent,currentColor)}& cite{font-style:normal;font-size:14px;color:var(--v-muted,inherit)}",
    } },
  ];
}

/* ---------- theme.json du thème ---------- */
export function themeJson(settings, sections, rootCss) {
  const minimal = sections.find((s) => s.style === "minimal").style_data;
  return {
    $schema: "https://schemas.wp.org/wp/6.9/theme.json",
    version: 3,
    settings: {
      appearanceTools: true,
      useRootPaddingAwareAlignments: true,
      ...settings,
      color: { ...settings.color, custom: true },
    },
    styles: {
      color: minimal.color,
      typography: { fontFamily: minimal.typography.fontFamily, fontSize: "var:preset|font-size|body", lineHeight: "1.6" },
      spacing: { blockGap: "var:preset|spacing|space-6", padding: { left: "var:preset|spacing|space-8", right: "var:preset|spacing|space-8" } },
      elements: {
        ...minimal.elements,
        h1: { typography: { fontSize: "var:preset|font-size|display", lineHeight: "0.98" } },
        h2: { typography: { fontSize: "var:preset|font-size|headline", lineHeight: "1.02" } },
        h3: { typography: { fontSize: "var:preset|font-size|title", lineHeight: "1.25", letterSpacing: "-0.01em", textTransform: "none" } },
      },
      blocks: minimal.blocks,
      css: rootCss,
    },
    templateParts: [
      { name: "header", title: "En-tête", area: "header" },
      { name: "footer", title: "Pied de page", area: "footer" },
    ],
    customTemplates: [{ name: "page-vitrine", title: "Page vitrine (pleine largeur, sans titre)", postTypes: ["page"] }],
  };
}

/* ---------- Variations de style du site entier (thème) ---------- */
export function themeVariations(sections, rootCssOf) {
  return sections.filter((s) => s.style !== "minimal").map((s) => ({
    file: `${s.style}.json`,
    json: {
      $schema: "https://schemas.wp.org/wp/6.9/theme.json",
      version: 3,
      title: s.label,
      styles: { color: s.style_data.color, typography: s.style_data.typography, elements: s.style_data.elements, blocks: s.style_data.blocks, css: rootCssOf(s.style) },
    },
  }));
}

/* ---------- Variation « Nuit » : palette en valeurs sombres ---------- */
export function darkPaletteVariation(tokens, palette) {
  const names = Object.fromEntries(palette.map((p) => [p.slug, p.name]));
  const byName = Object.fromEntries(tokens.color.tokens.map((t) => [t.name, t]));
  const dark = (t) => {
    let v = typeof t.value === "string" ? t.value : t.value.dark;
    while (/^\{.+\}$/.test(v)) v = dark(byName[v.slice(1, -1)]);
    return v;
  };
  return {
    $schema: "https://schemas.wp.org/wp/6.9/theme.json",
    version: 3,
    title: "Minimal nuit",
    settings: { color: { palette: tokens.color.tokens.filter((t) => !/^minimal-/.test(t.name)).map((t) => ({ slug: t.name, name: names[t.name], color: dark(t) })) } },
  };
}
