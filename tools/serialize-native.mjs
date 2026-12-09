// Sérialise les compositions natives (src/native.mjs) avec createBlock() et serialize() de
// WordPress 6.9, puis valide chaque bloc livré (compositions HTML, natives, gabarits et parties
// du thème) avec validateBlock(). Installation : npm install (dans ce dossier).
//   node serialize-native.mjs           écrit src/native/*.html puis valide
//   node serialize-native.mjs --check   valide seulement
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "Node", "HTMLElement", "Element", "DOMParser", "MutationObserver", "getComputedStyle", "CustomEvent", "Event"]) {
  try { globalThis[k] ??= dom.window[k]; } catch {}
}
globalThis.window = dom.window;
window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);

const require = createRequire(import.meta.url);
const blocks = require("@wordpress/blocks");
// Attribut vxMotion du panneau « Animation » (assets/vitrine-editor.js), déclaré avant les blocs du cœur.
require("@wordpress/hooks").addFilter("blocks.registerBlockType", "vitrine/motion-attribute", (settings) => ({
  ...settings, attributes: { ...settings.attributes, vxMotion: { type: "object" } },
}));
// Attribut vxBackdrop du réglage « Motif de fond » (inc/backdrop.php), bloc Groupe seulement.
require("@wordpress/hooks").addFilter("blocks.registerBlockType", "vitrine/backdrop-attribute", (settings, name) => (name === "core/group"
  ? { ...settings, attributes: { ...settings.attributes, vxBackdrop: { type: "string" } } } : settings));
require("@wordpress/block-library").registerCoreBlocks();
// Blocs Vitrine (src/wp-plugin/blocks) : métadonnées réelles, save identique à index.js.
{
  const { InnerBlocks } = require("@wordpress/block-editor");
  const { createElement } = require("@wordpress/element");
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "wp-plugin", "blocks");
  for (const name of fs.readdirSync(dir)) {
    const meta = JSON.parse(fs.readFileSync(path.join(dir, name, "block.json"), "utf8"));
    const withInner = fs.readFileSync(path.join(dir, name, "index.js"), "utf8").includes("InnerBlocks.Content");
    blocks.registerBlockType(meta, { save: withInner ? () => createElement(InnerBlocks.Content) : () => null });
  }
}
// Styles de bloc : sans eux, is-style-* reste une classe libre (le balisage est identique).

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src", "native");
const { nativePatterns, pagePatterns, syncedPatterns } = await import(path.join(ROOT, "src", "native.mjs"));

/* ---------- 1. Sérialisation ---------- */
const make = (n) => {
  const type = blocks.getBlockType(n.name);
  if (!type) throw new Error(`Bloc inconnu : ${n.name}`);
  const attrs = Object.fromEntries(Object.entries(n.attrs).filter(([, v]) => v !== undefined));
  for (const k of Object.keys(attrs)) if (!(k in type.attributes)) throw new Error(`${n.name} : attribut inconnu « ${k} »`);
  return blocks.createBlock(n.name, attrs, n.inner.map(make));
};
if (!process.argv.includes("--check")) {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  for (const p of [...nativePatterns, ...pagePatterns, ...syncedPatterns]) {
    const trees = Array.isArray(p.tree) ? p.tree : [p.tree];
    fs.writeFileSync(path.join(OUT, `${p.slug}.html`), blocks.serialize(trees.map(make)) + "\n");
  }
  console.log(`${nativePatterns.length + pagePatterns.length + syncedPatterns.length} compositions sérialisées → src/native/`);
}

/* ---------- 2. Validation ---------- */
const files = [
  ...fs.readdirSync(OUT).map((f) => path.join(OUT, f)),
  ...["patterns"].flatMap((d) => { const dir = path.join(ROOT, "wordpress", "vitrine-blocks", d); return fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => path.join(dir, f)) : []; }),
  ...["parts", "templates"].flatMap((d) => { const dir = path.join(ROOT, "src", "wp-theme", d); return fs.readdirSync(dir).map((f) => path.join(dir, f)); }),
];
let total = 0, bad = 0;
const walk = (list, file) => {
  for (const b of list) {
    if (!b.name) continue;
    total++;
    const [ok] = blocks.validateBlock(b);
    if (!ok || !b.isValid) { bad++; console.log("INVALIDE", path.relative(ROOT, file), b.name); }
    walk(b.innerBlocks, file);
  }
};
const quiet = console.warn; console.warn = () => {}; const qe = console.error; console.error = () => {};
for (const f of files) walk(blocks.parse(fs.readFileSync(f, "utf8")), f);
console.warn = quiet; console.error = qe;
console.log(`${files.length} fichiers, ${total} blocs, ${bad} invalides`);
process.exit(bad ? 1 : 0);
