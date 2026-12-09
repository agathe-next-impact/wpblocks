// node design-system/vitrine/build.mjs [dossier-artifact]
// Génère : wordpress/vitrine-blocks (plugin), demo/index.html, et le dossier project/ du système de design.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { components, STYLES } from "./src/components.mjs";
import { nativePatterns, pagePatterns, syncedPatterns } from "./src/native.mjs";
import { readEngine, presets, sectionStyles, blockStyles, engineRootCss, themeJson, themeVariations, darkPaletteVariation } from "./src/wp.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, "src");
const WP = path.join(ROOT, "wordpress", "vitrine-blocks");
const DEMO = path.join(ROOT, "demo");
const ART = process.argv[2] ? path.resolve(process.argv[2]) : null;

const STYLE_LABELS = { minimal: "Minimal", swiss: "Swiss", material: "Material", bento: "Bento", editorial: "Éditorial", story: "Scroll storytelling", dark: "Dark mode", aurora: "Aurora", mesh: "Mesh gradient" };
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/* ---------- 1. tokens.json → tokens.css ----------
   Chaque variable lit d'abord le préréglage WordPress de même nom (--wp--preset--…),
   puis retombe sur la valeur du jeton : hors WordPress rien ne change, dans WordPress
   une couleur modifiée dans l'éditeur de site se répercute sur toute la librairie. */
const tokens = JSON.parse(fs.readFileSync(path.join(SRC, "tokens.json"), "utf8"));
const fonts = JSON.parse(fs.readFileSync(path.join(SRC, "fonts", "fonts.json"), "utf8"));
const themes = tokens.color.themes.map((t) => t.id);
const colorVal = (v) => (typeof v === "string" && /^\{.+\}$/.test(v) ? `var(--${v.slice(1, -1)})` : v);
function themeBlock(theme, bridge) {
  return tokens.color.tokens.map((t) => {
    const v = typeof t.value === "string" ? (theme === themes[0] ? t.value : null) : (t.value[theme] ?? null);
    if (v == null) return null;
    const val = colorVal(v);
    return `  --${t.name}: ${bridge && !/^var\(/.test(val) ? `var(--wp--preset--color--${t.name}, ${val})` : val};`;
  }).filter(Boolean).join("\n");
}
let tokensCss = `/* Vitrine · généré depuis tokens.json. Chaque variable lit d'abord le préréglage WordPress de même nom. */\n:root, [data-theme="${themes[0]}"] {\n${themeBlock(themes[0], true)}\n`;
tokensCss += tokens.shadow.tokens.map((t) => `  --${t.name}: var(--wp--preset--shadow--${t.name.replace(/^shadow-/, "")}, ${t.value});`).join("\n") + "\n}\n";
for (const th of themes.slice(1)) tokensCss += `[data-theme="${th}"] {\n${themeBlock(th, false)}\n}\n`;
tokensCss += ":root {\n";
tokensCss += tokens.spacing.tokens.map((t) => `  --${t.name}: var(--wp--preset--spacing--${t.name}, ${t.value});`).join("\n") + "\n";
for (const fam of ["radius", "duration", "easing"]) tokensCss += tokens[fam].tokens.map((t) => `  --${t.name}: ${t.value};`).join("\n") + "\n";
tokensCss += Object.entries(tokens.type.families).map(([k, v]) => `  --font-${k}: var(--wp--preset--font-family--${k}, ${v});`).join("\n") + "\n}\n";
tokensCss += `@media (prefers-color-scheme: dark) {\n  .vx-auto-dark {\n${themeBlock("dark", false).replace(/^ {2}/gm, "    ")}\n  }\n}\n`;
const fontFaceCss = (base) => fonts.map((f) => `@font-face { font-family: "${f.family}"; font-style: ${f.style}; font-weight: ${f.weight}; font-display: swap; src: url("${base}${f.file}") format("woff2"); unicode-range: ${f.unicodeRange}; }`).join("\n") + "\n";

/* ---------- 2. CSS : macros @S(style) et @SECTIONS ----------
   @S(x) cible : une section HTML .vx[data-vx=x], une section HTML posée dans un Groupe
   porteur (.vx-host.is-style-vx-x .vx), ou tout bloc auquel le style de section x est appliqué. */
const SECTIONS = `:is(${STYLES.map((s) => `.is-style-vx-${s}`).join(", ")}):not(.vx-host)`;
const cssSrc = fs.readFileSync(path.join(SRC, "vitrine.css"), "utf8");
const cssBody = cssSrc
  .replace(/@SECTIONS/g, SECTIONS)
  .replace(/@S\((\w+)\)/g, (_, s) => `:is(.vx[data-vx="${s}"], .vx-host.is-style-vx-${s} .vx, .is-style-vx-${s}:not(.vx-host))`);
const css = cssBody; // bundle (artifact) : garde l'@import Google Fonts
const cssWp = cssBody.replace(/^@import url\([^)]*\);\n/, ""); // WordPress : polices locales via theme.json
const js = fs.readFileSync(path.join(SRC, "vitrine.js"), "utf8");
if (/<\/script|<!--/i.test(js)) throw new Error("bundle.js contient </script ou <!--");
if (/<\/style/i.test(css)) throw new Error("bundle.css contient </style");

/* ---------- 3. WordPress : extension + thème ---------- */
const VERSION = "2.1.0";
const REQUIRES = "6.9";
const engine = readEngine(cssSrc);
const sections = sectionStyles(tokens, engine);
const blockStyleList = [...sections.map(({ style, ...rest }) => rest), ...blockStyles()];
const fill = (txt) => txt.replace(/\{\{VERSION\}\}/g, VERSION).replace(/\{\{REQUIRES\}\}/g, REQUIRES);
function copyTree(from, to) {
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copyTree(a, b);
    else if (/\.(php|css|html|txt|json)$/.test(e.name)) write(b, fill(fs.readFileSync(a, "utf8")));
    else { fs.mkdirSync(to, { recursive: true }); fs.copyFileSync(a, b); }
  }
}
const THEME = path.join(ROOT, "wordpress", "vitrine-theme");
fs.rmSync(WP, { recursive: true, force: true });
fs.rmSync(THEME, { recursive: true, force: true });

// 3a. Extension
copyTree(path.join(SRC, "wp-plugin"), WP);
const styleOf = (c) => (c.style === "switch" ? (c.html.match(/data-vx="(\w+)"/) || [])[1] || "minimal" : c.style);
const stripForWp = (html) => html
  .replace(/^(<(?:section|footer)[^>]*?) data-vx="\w+"/, "$1")
  .replace(/ data-vx-demo/g, "")
  .replace(/ onsubmit="return false"/g, "");
const catOf = (g) => ({ "Héros": "vitrine-heros", "Sections": "vitrine-sections", "Mises en page signature": "vitrine-signature", "Micro-animations": "vitrine-micro" }[g]);
const patterns = [];
for (const c of components) {
  const slug = kebab(c.name);
  const st = styleOf(c);
  const body = `<!-- wp:group {"align":"full","className":"vx-host is-style-vx-${st}","templateLock":"all","metadata":{"vxLocked":true},"layout":{"type":"default"}} -->\n<div class="wp-block-group alignfull vx-host is-style-vx-${st}"><!-- wp:html -->\n${stripForWp(c.html)}\n<!-- /wp:html --></div>\n<!-- /wp:group -->\n`;
  write(path.join(WP, "patterns", `${slug}.html`), body);
  patterns.push({ slug: `vitrine/${slug}`, file: `${slug}.html`, title: `${c.name} · ${c.subtitle}`, description: c.summary, categories: ["vitrine", catOf(c.group)], style: st, viewportWidth: 1280 });
}
// Compositions natives : balisage produit par tools/serialize-native.mjs (createBlock + serialize de WordPress)
for (const n of [...nativePatterns, ...pagePatterns]) {
  const file = path.join(SRC, "native", `${n.slug}.html`);
  if (!fs.existsSync(file)) throw new Error(`${n.slug} : lancer d'abord « node tools/serialize-native.mjs »`);
  write(path.join(WP, "patterns", `${n.slug}.html`), fs.readFileSync(file, "utf8"));
  patterns.push({ slug: `vitrine/${n.slug}`, file: `${n.slug}.html`, title: n.title, description: n.description, categories: ["vitrine", ...(n.categories || ["vitrine-natifs"])], style: n.style, viewportWidth: 1280, ...(n.blockTypes ? { blockTypes: n.blockTypes } : {}), ...(n.postTypes ? { postTypes: n.postTypes } : {}) });
}
const json = (o) => JSON.stringify(o, null, 2) + "\n";
// Compositions synchronisées : créées dans « Mes compositions » par inc/synced.php
for (const n of syncedPatterns) write(path.join(WP, "synced", `${n.slug}.html`), fs.readFileSync(path.join(SRC, "native", `${n.slug}.html`), "utf8"));
write(path.join(WP, "data", "synced.json"), json(syncedPatterns.map(({ slug, title, description }) => ({ slug, title, description, file: `${slug}.html` }))));
write(path.join(WP, "data", "patterns.json"), json(patterns));
write(path.join(WP, "data", "presets.json"), json(presets(tokens, fonts, { fontSrc: (f) => `{{FONTS}}${f}` })));
write(path.join(WP, "data", "block-styles.json"), json(blockStyleList));
write(path.join(WP, "assets", "vitrine-tokens.css"), tokensCss);
write(path.join(WP, "assets", "vitrine-fonts.css"), fontFaceCss("fonts/"));
write(path.join(WP, "assets", "vitrine.css"), cssWp);
write(path.join(WP, "assets", "vitrine.js"), js);
for (const f of fonts) { fs.mkdirSync(path.join(WP, "assets", "fonts"), { recursive: true }); fs.copyFileSync(path.join(SRC, "fonts", f.file), path.join(WP, "assets", "fonts", f.file)); }

// 3b. Thème bloc
copyTree(path.join(SRC, "wp-theme"), THEME);
const themeSettings = presets(tokens, fonts, { fontSrc: (f) => `file:./assets/fonts/${f}` });
write(path.join(THEME, "theme.json"), json(themeJson(themeSettings, sections, engineRootCss(tokens, engine.minimal))));
for (const v of themeVariations(sections, (st) => engineRootCss(tokens, engine[st]))) write(path.join(THEME, "styles", v.file), json(v.json));
write(path.join(THEME, "styles", "minimal-nuit.json"), json(darkPaletteVariation(tokens, themeSettings.color.palette)));
for (const f of fonts) { fs.mkdirSync(path.join(THEME, "assets", "fonts"), { recursive: true }); fs.copyFileSync(path.join(SRC, "fonts", f.file), path.join(THEME, "assets", "fonts", f.file)); }

write(path.join(WP, "readme.txt"), fill(fs.readFileSync(path.join(SRC, "wp-readme.txt"), "utf8"))
  .replace("{{COUNT_HTML}}", String(components.length)).replace("{{COUNT_NATIVE}}", String(nativePatterns.length)).replace("{{COUNT_PAGES}}", String(pagePatterns.length)));

/* ---------- 4. Page démo ---------- */
const switchBar = '<div class="vx-sw" data-vx-switcher></div>';
let demo = `<!doctype html>
<html lang="fr" data-theme="light">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vitrine · démo des ${components.length} sections</title>
<link rel="stylesheet" href="../wordpress/vitrine-blocks/assets/vitrine-fonts.css">
<link rel="stylesheet" href="../wordpress/vitrine-blocks/assets/vitrine-tokens.css">
<link rel="stylesheet" href="../wordpress/vitrine-blocks/assets/vitrine.css">
<style>
  body { margin: 0; background: var(--paper); font-family: var(--font-sans); color: var(--ink); }
  .demo-top { position: sticky; top: 0; z-index: 50; display: flex; gap: 12px; align-items: center; justify-content: space-between; padding: 10px 20px; background: var(--paper); border-bottom: 1px solid var(--line); }
  .demo-top nav { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 13px; }
  .demo-top a { color: var(--ink-muted); text-decoration: none; }
  .demo-top a:hover { color: var(--ink); }
  .demo-label { display: flex; justify-content: space-between; padding: 28px 20px 10px; font: 500 12px/1 var(--font-mono); letter-spacing: .1em; text-transform: uppercase; color: var(--ink-muted); border-top: 1px solid var(--line); }
  .demo-toggle { font: 500 13px var(--font-sans); padding: 6px 12px; border-radius: 999px; border: 1px solid var(--line); background: var(--paper-2); color: var(--ink); cursor: pointer; }
</style>
</head>
<body>
<div class="demo-top"><strong>Vitrine</strong><nav>${components.map((c) => `<a href="#${kebab(c.name)}">${c.name}</a>`).join("")}</nav><button class="demo-toggle" type="button" onclick="var h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark'">Clair / sombre</button></div>
`;
for (const c of components) {
  demo += `<div class="demo-label" id="${kebab(c.name)}"><span>${c.group} · ${c.name}</span><span>${c.subtitle}</span></div>\n`;
  if (c.style === "switch") demo += switchBar + "\n";
  demo += c.html + "\n";
}
demo += `<script src="../wordpress/vitrine-blocks/assets/vitrine.js"></script>\n</body>\n</html>\n`;
write(path.join(DEMO, "index.html"), demo);

/* ---------- 5. Système de design (artifact) ---------- */
if (ART) {
  const P = (p) => path.join(ART, "project", p);
  write(P("tokens.json"), JSON.stringify(tokens, null, 2) + "\n");
  write(P("components/bundle.css"), css);
  write(P("components/bundle.js"), js);
  for (const c of components) {
    const bar = c.style === "switch" ? switchBar + "\n" : "";
    write(P(`components/${c.name}/preview.html`), `<!-- @dsCard group="${c.group}" height=${c.height + (c.style === "switch" ? 52 : 0)} width=1200 subtitle="${c.subtitle}" -->
<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><title>${c.name}</title><style>body{margin:0}</style></head>
<body>
<div id="root">
${bar}${c.html}
</div>
<script>window.Vitrine && window.Vitrine.init();</script>
</body>
</html>
`);
    const st = styleOf(c);
    const styleLine = c.style === "switch"
      ? `Adaptable aux 9 styles. Style par défaut : **${STYLE_LABELS[st]}** (\`data-vx="${st}"\`). Changez la valeur de \`data-vx\` sur la section, ou dans WordPress le style du Groupe porteur.`
      : `Héros signature du style **${STYLE_LABELS[st]}** (\`data-vx="${st}"\`). Sa mise en page est propre à ce style ; les couleurs suivent le thème clair ou sombre.`;
    write(P(`components/${c.name}/README.md`), `# ${c.name}

${c.summary}

## Quand l'utiliser

${c.use}

## Style

${styleLine}

## Micro-animations

${c.motion.map((m) => `- ${m}`).join("\n")}
- Avec \`prefers-reduced-motion: reduce\`, tout le contenu est affiché immédiatement et rien ne bouge.

## Ce que vous fournissez

- Les textes (titres en \`.vx-h1\` / \`.vx-h2\`, un seul \`<em>\` d'accent par titre).
- Les images : remplacez chaque \`<div class="vx-media">\` par \`<div class="vx-media"><img src="…" alt="…"></div>\` (le ratio est réglé par \`--ar\`).
- Les liens réels à la place des \`href="#"\`.

## WordPress

Composition \`vitrine/${kebab(c.name)}\`, catégorie « Vitrine · ${c.group} ». Elle s'insère comme un Groupe pleine largeur au style « Vitrine · ${STYLE_LABELS[st]} ».
`);
  }
  write(P("components/index.d.ts"), `/** Runtime Vitrine, chargé par components/bundle.js : window.Vitrine. */
export type VitrineStyle = ${STYLES.map((s) => `'${s}'`).join(" | ")};
export interface VitrineRuntime {
  /** Version du runtime. */
  version: string;
  /** Les 9 identifiants de style, dans l'ordre du sélecteur. */
  styles: VitrineStyle[];
  /** Branche toutes les animations sous root (document par défaut). Idempotent : sûr à rappeler après un ajout de contenu. */
  init(root?: ParentNode): void;
  /** Change le style d'une section (.vx) et rejoue ses animations. */
  setStyle(target: Element | string, style: VitrineStyle): void;
  /** Rejoue les révélations et compteurs d'un bloc. */
  replay(target: Element | string): void;
  /** Lance un compteur sur un élément portant data-vx-count. */
  count(el: Element): void;
}
declare global { interface Window { Vitrine: VitrineRuntime } }
`);
  for (const f of fs.readdirSync(path.join(ROOT, "docs"))) {
    if (f.endsWith(".md")) fs.copyFileSync(path.join(ROOT, "docs", f), P(f));
  }
  write(P("components/Cover/preview.html"), fs.readFileSync(path.join(ROOT, "docs", "Cover.html"), "utf8"));
  console.log("artifact →", ART);
}
console.log(`${components.length} composants · plugin → ${WP} · démo → ${DEMO}`);
