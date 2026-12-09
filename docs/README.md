# Vitrine

Vitrine est une librairie de sections pour sites vitrines : 29 composants animés (9 héros, 13 sections courantes, 4 mises en page signature, 3 démonstrations de micro-animations), déclinables en 9 styles et livrés en blocs WordPress. Elle n'impose pas de marque : elle fournit une structure, un rythme et des mouvements, que chaque site habille avec ses textes, ses images et éventuellement ses couleurs.

## Pour qui

Les sections couvrent les besoins d'un site vitrine classique, quel que soit le métier : artisan, cabinet, restaurant, agence, commerce, association, événement, application. Chaque héros est écrit pour un type de vitrine différent afin de montrer l'étendue des usages :

| Héros | Style | Exemple de vitrine |
| --- | --- | --- |
| HeroMinimal | Minimal | Architecte, cabinet d'avocats, photographe |
| HeroSwiss | Swiss | Agence de design, école, musée |
| HeroMaterial | Material | Application, SaaS, service en ligne |
| HeroBento | Bento | Studio produit, startup, freelance |
| HeroEditorial | Éditorial | Restaurant, cave, maison d'édition |
| HeroStory | Scroll storytelling | Artisan, domaine viticole, marque engagée |
| HeroDark | Dark mode | Agence de développement, logiciel, cybersécurité |
| HeroAurora | Aurora | Bien-être, santé, néobanque |
| HeroMesh | Mesh gradient | Festival, salon, cosmétique, mode |

## Principes de contenu

- **Une idée par section.** Un surtitre (`.vx-eyebrow`) situe, un titre (`.vx-h2`) affirme, un chapô (`.vx-lead`) précise. Pas plus de trois niveaux.
- **Un seul accent par titre.** L'élément `<em>` porte l'accent du style : italique serif grise en Minimal, rouge en Swiss, couleur primaire en Material, italique rouge d'imprimerie en Éditorial, acide en Dark. Exemple : « Des espaces calmes, pensés pour *durer.* » Évitez une ponctuation juste après `</em>` : placez-la dans l'italique.
- **Des verbes d'action sur les boutons**, à l'infinitif ou à l'impératif : « Prendre rendez-vous », « Voir les projets », « Réserver une table ». Un seul bouton plein (`.vx-btn--primary`) par écran.
- **Des chiffres vrais.** Les compteurs (`data-vx-count`) affichent des valeurs vérifiables, au format français (1 240 ; 4,9).
- **Ton direct, sans superlatif ni urgence artificielle.** Phrases courtes, vouvoiement, pas d'emoji dans les titres.

## Fondations visuelles

### Les 9 styles

Un style est un jeu de variables appliqué par l'attribut `data-vx` sur une section `.vx` (ou, dans WordPress, par le style « Vitrine · … » du Groupe porteur). Toutes les sections lisent les mêmes variables `--v-*`, ce qui permet de changer de style sans toucher au HTML. Le détail de chaque style est dans la section « Les 9 styles ».

| Style | `data-vx` | Fond | Accent | Titres | Angles |
| --- | --- | --- | --- | --- | --- |
| Minimal | `minimal` | `paper` | `ink` | sans 500, italique serif d'accent | `radius-sm` / `radius-md` |
| Swiss | `swiss` | `swiss-paper` | `swiss-red` | sans 800, approche serrée | `radius-0`, filets 2px |
| Material | `material` | `m3-surface` | `m3-primary` | Roboto Flex 400 à 500 | `radius-md` / `radius-xl` |
| Bento | `bento` | `bento-ground` | `bento-lime`, `bento-coral`, `bento-sky` | sans 600 | `radius-lg` / `radius-xl` |
| Éditorial | `editorial` | `ed-paper` | `ed-accent` | Fraunces 400, texte Newsreader | `radius-0`, filets 1px |
| Scroll storytelling | `story` | `story-paper` | `story-accent` | Fraunces 400 | `radius-md` / `radius-lg` |
| Dark mode | `dark` | `night-0` | `night-acid` | sans 600 | `radius-sm` / `radius-md` |
| Aurora | `aurora` | `aurora-night` | `aurora-green` | sans 300, italique serif | `radius-md` / `radius-lg` |
| Mesh gradient | `mesh` | `mesh-base` + 4 nœuds | `mesh-ink` | Bricolage Grotesque 700 | `radius-lg` / `radius-xl` |

### Thème clair et sombre

Indépendamment du style, chaque couleur a une valeur claire et une valeur sombre : `data-theme="dark"` sur `<html>` bascule tout le site. Les styles Dark mode et Aurora sont sombres dans les deux thèmes (leurs jetons `night-*` et `aurora-*` n'ont qu'une valeur). Pour suivre la préférence du système, ajoutez la classe `vx-auto-dark` sur `<html>`.

### Typographie

Six familles hébergées par Google Fonts, chargées par `bundle.css` : Inter Tight (`--font-sans`), Fraunces (`--font-display-serif`), Newsreader (`--font-text-serif`), Roboto Flex (`--font-material`), Bricolage Grotesque (`--font-grotesque`), JetBrains Mono (`--font-mono`). Les tailles de titre sont fluides (`clamp`) : `display-xl` va de 44 à 88px, `h2` de 32 à 56px. Le surtitre est toujours en mono capitales, 12px, approche 0,12em.

### Espacements et grille

Conteneur `.vx-wrap` de 1 180px maximum, marges latérales `space-8`. Une section respire de `space-24` en haut et en bas, un héros de `space-16` avec un corps de `space-24`. Les grilles de cartes ont une gouttière `space-6`, les grilles bento `space-4`.

### Images

Toutes les images sont des emplacements `.vx-media` au ratio réglable (`--ar: 4 / 3` par défaut). Sans image, l'emplacement affiche une composition abstraite aux couleurs du style (variantes `--b`, `--c`, `--d`). Pour une photo : `<div class="vx-media"><img src="…" alt="Description utile"></div>`. Le zoom lent au survol s'active avec la classe `vx-zoom` sur le parent.

## Iconographie

Pictogrammes au trait, 24×24, épaisseur 1,6, extrémités arrondies, `stroke="currentColor"`, dans une pastille `.vx-icon` qui prend la couleur douce du style. Les flèches ont deux formes : → (`.vx-arrow`, avance de 4px au survol) pour aller plus loin, ↗ (`.vx-arrow--ne`, monte en diagonale) pour ouvrir un projet ou un lien externe. Les icônes sont décoratives (`aria-hidden="true"`) : le texte du lien ou du bouton porte le sens.

## Mouvement

- **Discret par défaut, expressif par exception.** Fondu montant de 28px en 900 ms pour les blocs ; un seul effet signature par écran (titre découpé, aurore, maillage, terminal).
- **Courbes** : `ease-out` pour les entrées, `ease-in-out` pour les carrousels, `ease-spring` pour les petits rebonds (pastilles, FAB, coches).
- **Cascade** : la variable `--i` décale chaque élément de 90 ms (55 ms par mot pour les titres découpés).
- **Accessibilité** : avec `prefers-reduced-motion: reduce`, tout est affiché immédiatement et les boucles s'arrêtent. Sans JavaScript, rien n'est masqué : la classe `vx-js` n'est posée que si le script tourne.
- Le catalogue complet des attributs est dans la section « Animations ».

## Accessibilité

- Contraste du texte de 4,5:1 minimum sur son fond dans chaque style et chaque thème (voir la note de chaque jeton). Le rouge suisse clair (4,2:1) est réservé aux aplats et aux textes de 24px et plus.
- Focus visible partout : contour de 2px à la couleur d'accent, décalé de 3px.
- Les erreurs de formulaire combinent couleur, tremblement et symbole « ! » avec un message.
- Le carrousel se met en pause au survol et au focus, chaque point est un bouton nommé.
- Les copies du bandeau défilant sont masquées aux lecteurs d'écran.

## Utiliser la librairie

1. Charger `tokens.css` (généré depuis `tokens.json`), puis `components/bundle.css`, puis `components/bundle.js` (aucune dépendance, expose `window.Vitrine`).
2. Copier le HTML d'une section depuis son aperçu, choisir `data-vx`, remplacer textes, liens et images.
3. Dans WordPress : installer le plugin `vitrine-blocks` (voir la section « WordPress »).

Ce qui reste à fournir par le site : les textes, les photos, les liens, et le traitement réel du formulaire de contact.
