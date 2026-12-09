// node design-system/vitrine/build.mjs [dossier-artifact]
// Génère : wordpress/vitrine-blocks (plugin), demo/index.html, et le dossier project/ du système de design.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { components, STYLES } from "./src/components.mjs";
import { nativePatterns } from "./src/native.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, "src");
const WP = path.join(ROOT, "wordpress", "vitrine-blocks");
const DEMO = path.join(ROOT, "demo");
const ART = process.argv[2] ? path.resolve(process.argv[2]) : null;

const STYLE_LABELS = { minimal: "Minimal", swiss: "Swiss", material: "Material", bento: "Bento", editorial: "Éditorial", story: "Scroll storytelling", dark: "Dark mode", aurora: "Aurora", mesh: "Mesh gradient" };
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/* ---------- 1. tokens.json → tokens.css ---------- */
const tokens = JSON.parse(fs.readFileSync(path.join(SRC, "tokens.json"), "utf8"));
const themes = tokens.color.themes.map((t) => t.id);
const colorVal = (v) => (typeof v === "string" && /^\{.+\}$/.test(v) ? `var(--${v.slice(1, -1)})` : v);
function themeBlock(theme) {
  return tokens.color.tokens.map((t) => {
    const v = typeof t.value === "string" ? (theme === themes[0] ? t.value : null) : (t.value[theme] ?? (theme === themes[0] ? null : null));
    return v == null ? null : `  --${t.name}: ${colorVal(v)};`;
  }).filter(Boolean).join("\n");
}
let tokensCss = `/* Vitrine — generated from tokens.json */\n:root, [data-theme="${themes[0]}"] {\n${themeBlock(themes[0])}\n`;
tokensCss += tokens.shadow.tokens.map((t) => `  --${t.name}: ${t.value};`).join("\n") + "\n}\n";
for (const th of themes.slice(1)) tokensCss += `[data-theme="${th}"] {\n${themeBlock(th)}\n}\n`;
tokensCss += ":root {\n";
for (const fam of ["spacing", "radius", "duration", "easing"]) tokensCss += tokens[fam].tokens.map((t) => `  --${t.name}: ${t.value};`).join("\n") + "\n";
tokensCss += Object.entries(tokens.type.families).map(([k, v]) => `  --font-${k}: ${v};`).join("\n") + "\n}\n";
tokensCss += `@media (prefers-color-scheme: dark) {\n  .vx-auto-dark {\n${themeBlock("dark").replace(/^ {2}/gm, "    ")}\n  }\n}\n`;

/* ---------- 2. CSS : macro @S(style) ---------- */
const css = fs.readFileSync(path.join(SRC, "vitrine.css"), "utf8")
  .replace(/@S\((\w+)\)/g, (_, s) => `.vx:is([data-vx="${s}"], .is-style-vx-${s}, .is-style-vx-${s} *)`);
const js = fs.readFileSync(path.join(SRC, "vitrine.js"), "utf8");
if (/<\/script|<!--/i.test(js)) throw new Error("bundle.js contient </script ou <!--");
if (/<\/style/i.test(css)) throw new Error("bundle.css contient </style");

/* ---------- 3. Plugin WordPress ---------- */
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
  const body = `<!-- wp:group {"align":"full","className":"is-style-vx-${st}","layout":{"type":"default"}} -->\n<div class="wp-block-group alignfull is-style-vx-${st}"><!-- wp:html -->\n${stripForWp(c.html)}\n<!-- /wp:html --></div>\n<!-- /wp:group -->\n`;
  write(path.join(WP, "patterns", `${slug}.html`), body);
  patterns.push({ slug: `vitrine/${slug}`, file: `${slug}.html`, title: `${c.name} · ${c.subtitle}`, description: c.summary, categories: ["vitrine", catOf(c.group)], style: st, viewportWidth: 1280 });
}
for (const n of nativePatterns) {
  write(path.join(WP, "patterns", `${n.slug}.html`), n.content + "\n");
  patterns.push({ slug: `vitrine/${n.slug}`, file: `${n.slug}.html`, title: n.title, description: n.description, categories: ["vitrine", "vitrine-natifs"], style: n.style, viewportWidth: 1280 });
}
write(path.join(WP, "patterns.json"), JSON.stringify(patterns, null, 2) + "\n");
write(path.join(WP, "assets", "vitrine-tokens.css"), tokensCss);
write(path.join(WP, "assets", "vitrine.css"), css);
write(path.join(WP, "assets", "vitrine.js"), js);

const phpStyles = STYLES.map((s) => `\t\t'${s}' => '${STYLE_LABELS[s]}',`).join("\n");
write(path.join(WP, "vitrine-blocks.php"), `<?php
/**
 * Plugin Name:       Vitrine Blocks
 * Description:       ${components.length} sections de site vitrine animées et ${nativePatterns.length} sections en blocs natifs éditables (héros, services, tarifs, galerie, FAQ, contact…) en 9 styles : Minimal, Swiss, Material, Bento, Éditorial, Scroll storytelling, Dark mode, Aurora, Mesh gradient.
 * Version:           1.1.0
 * Requires at least: 6.6
 * Requires PHP:      7.4
 * License:           GPL-2.0-or-later
 * Text Domain:       vitrine-blocks
 */

defined( 'ABSPATH' ) || exit;

define( 'VITRINE_BLOCKS_VERSION', '1.1.0' );

/** Les 9 styles, proposés comme variations du bloc Groupe. */
function vitrine_blocks_styles() {
	return array(
${phpStyles}
	);
}

/**
 * Feuilles de style en façade comme dans l'éditeur (iframe).
 * Le script n'est chargé qu'en façade : dans l'éditeur, les textes restent intacts et modifiables
 * (le découpage des titres en mots et les compteurs ne s'y appliquent pas).
 */
add_action( 'enqueue_block_assets', function () {
	$base = plugin_dir_url( __FILE__ ) . 'assets/';
	wp_enqueue_style( 'vitrine-tokens', $base . 'vitrine-tokens.css', array(), VITRINE_BLOCKS_VERSION );
	wp_enqueue_style( 'vitrine', $base . 'vitrine.css', array( 'vitrine-tokens' ), VITRINE_BLOCKS_VERSION );
	if ( is_admin() ) {
		return;
	}
	wp_enqueue_script( 'vitrine', $base . 'vitrine.js', array(), VITRINE_BLOCKS_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
} );

/** Ajoute la classe vx-js au plus tôt pour éviter un flash de contenu avant les révélations. */
add_action( 'wp_head', function () {
	echo "<script>document.documentElement.classList.add('vx-js');</script>\\n";
}, 1 );

add_action( 'init', function () {
	foreach ( vitrine_blocks_styles() as $slug => $label ) {
		register_block_style( 'core/group', array( 'name' => 'vx-' . $slug, 'label' => 'Vitrine · ' . $label ) );
	}

	register_block_pattern_category( 'vitrine', array( 'label' => 'Vitrine' ) );
	register_block_pattern_category( 'vitrine-heros', array( 'label' => 'Vitrine · Héros' ) );
	register_block_pattern_category( 'vitrine-sections', array( 'label' => 'Vitrine · Sections' ) );
	register_block_pattern_category( 'vitrine-signature', array( 'label' => 'Vitrine · Mises en page signature' ) );
	register_block_pattern_category( 'vitrine-micro', array( 'label' => 'Vitrine · Micro-animations' ) );
	register_block_pattern_category( 'vitrine-natifs', array( 'label' => 'Vitrine · Blocs natifs (éditables)' ) );

	$manifest = json_decode( file_get_contents( __DIR__ . '/patterns.json' ), true );
	if ( ! is_array( $manifest ) ) {
		return;
	}
	foreach ( $manifest as $p ) {
		$file = __DIR__ . '/patterns/' . basename( $p['file'] );
		if ( ! is_readable( $file ) ) {
			continue;
		}
		register_block_pattern( $p['slug'], array(
			'title'         => $p['title'],
			'description'   => $p['description'],
			'categories'    => $p['categories'],
			'content'       => file_get_contents( $file ),
			'viewportWidth' => $p['viewportWidth'],
			'keywords'      => array( 'vitrine', $p['style'] ),
		) );
	}
} );
`);

const palette = tokens.color.tokens.filter((t) => !/^(minimal-|.*-on-|bento-on)/.test(t.name)).map((t) => {
  const v = typeof t.value === "string" ? t.value : t.value.light;
  return /^\{/.test(v) ? null : { slug: t.name, name: t.name, color: v };
}).filter(Boolean);
write(path.join(WP, "theme-json-snippet.json"), JSON.stringify({
  $schema: "https://schemas.wp.org/trunk/theme.json", version: 3,
  settings: {
    color: { palette },
    typography: { fontFamilies: Object.entries(tokens.type.families).map(([k, v]) => ({ slug: k, name: k, fontFamily: v })) },
    spacing: { spacingSizes: tokens.spacing.tokens.map((t, i) => ({ slug: t.name, name: t.name, size: t.value })) }
  }
}, null, 2) + "\n");

write(path.join(WP, "readme.txt"), `=== Vitrine Blocks ===
Requires at least: 6.6
Tested up to: 6.9
Stable tag: 1.1.0
License: GPLv2 or later

${components.length} sections de site vitrine animées et ${nativePatterns.length} sections en blocs natifs éditables, en 9 styles.

== Installation ==
1. Copier le dossier vitrine-blocks dans wp-content/plugins/ (ou le zipper et l'envoyer par Extensions > Ajouter).
2. Activer « Vitrine Blocks ».
3. Dans l'éditeur : Insérer (+) > Compositions > Vitrine.

== Changer de style ==
Chaque composition est un bloc Groupe pleine largeur. Sélectionnez ce Groupe, puis Styles dans la barre latérale :
Minimal, Swiss, Material, Bento, Éditorial, Scroll storytelling, Dark mode, Aurora, Mesh gradient.

== Deux familles de compositions ==
1. Vitrine · Blocs natifs (éditables) : ${nativePatterns.length} sections (${nativePatterns.map((n) => n.title.replace(/ éditables?$/, "")).join(", ")})
   construites uniquement avec des blocs de base. Chaque titre, paragraphe, bouton, question ou prix se modifie
   directement dans l'éditeur, comme n'importe quel contenu WordPress.
2. Les autres catégories : ${components.length} sections complètes dans un bloc HTML personnalisé. Rendu et animations
   identiques à la librairie, mais textes et images se modifient dans le code du bloc.
   Remplacez un <div class="vx-media"> par <div class="vx-media"><img src="..." alt="..."></div> pour mettre une photo.

== Animer un bloc natif ==
Bloc sélectionné > Avancé > Classe(s) CSS additionnelle(s) :
vx-reveal (apparition), vx-reveal--blur, vx-reveal--scale, vx-reveal--left, vx-reveal--right, vx-reveal--mask,
vx-split (titre mot par mot), vx-count (paragraphe contenant un nombre, qui compte jusqu'à sa valeur),
vx-stagger (sur un bloc Colonnes ou Groupe : ses enfants apparaissent en cascade), vx-spotlight, vx-tilt.
Les animations ne jouent que sur la page publiée : dans l'éditeur, le texte reste fixe pour être modifiable.

== Image d'un bloc natif ==
Les emplacements d'image sont des Groupes portant la classe vx-media : insérez-y un bloc Image, il remplit le cadre.

== Tarifs mensuel / annuel ==
Le paragraphe « Mensuel | Annuel | 2 mois offerts » devient un interrupteur sur la page publiée.
Chaque formule contient deux paragraphes de prix : vx-price-month et vx-price-year. Les deux restent visibles dans l'éditeur.

== Formulaire de contact ==
La composition Contact fournit le style (.vx-form, .vx-field). Branchez-la sur votre extension de formulaire
(action du formulaire) ou reprenez ces classes dans le gabarit de votre extension.

== Animations ==
Tout est piloté par des attributs data-vx-* (voir README du système de design). prefers-reduced-motion est respecté.
`);

/* ---------- 4. Page démo ---------- */
const switchBar = '<div class="vx-sw" data-vx-switcher></div>';
let demo = `<!doctype html>
<html lang="fr" data-theme="light">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vitrine · démo des ${components.length} sections</title>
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
