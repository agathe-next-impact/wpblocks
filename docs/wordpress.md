# WordPress

La librairie est livrée en deux paquets générés depuis la même source que les aperçus (`node build.mjs`) :

| Paquet | Dossier | Rôle |
| --- | --- | --- |
| Extension `vitrine-blocks` | `wordpress/vitrine-blocks` | Compositions, styles de bloc, préréglages (couleurs, polices, tailles, espacements, ombres), feuilles et script. Fonctionne avec n'importe quel thème bloc. |
| Thème bloc `vitrine` | `wordpress/vitrine-theme` | `theme.json` complet, gabarits, en-tête et pied de page, 9 variations de style globales, polices locales. Facultatif. |

Séparer les deux garde le contenu indépendant du thème : changer de thème conserve les compositions, les styles de section et les préréglages.

## Installation

1. Compresser `wordpress/vitrine-blocks` en `.zip`, puis Extensions › Ajouter › Téléverser et activer « Vitrine Blocks ». WordPress 6.6 ou plus récent, PHP 7.4 ou plus.
2. Facultatif : compresser `wordpress/vitrine-theme`, puis Apparence › Thèmes › Ajouter › Téléverser et activer « Vitrine ». Le thème affiche un avis si l'extension manque.
3. Dans l'éditeur : bouton + › Compositions › catégories « Vitrine · Héros », « Vitrine · Sections », « Vitrine · Mises en page signature », « Vitrine · Micro-animations », et « Vitrine · Blocs natifs (éditables) ».

## Préréglages (theme.json)

L'extension ajoute ses préréglages à la couche « défaut » de WordPress (filtre `wp_theme_json_data_default`), fusionnés par identifiant avec ceux du cœur. Ils apparaissent dans tous les sélecteurs de l'éditeur, quel que soit le thème.

| Réglage | Contenu | Classe ou variable générée |
| --- | --- | --- |
| Couleurs | Toutes les couleurs des 9 styles, valeurs claires (`swiss-red`, `m3-primary`, `aurora-night`…) | `has-swiss-red-color`, `--wp--preset--color--swiss-red` |
| Familles | Inter Tight, Fraunces, Newsreader, Roboto Flex, Bricolage Grotesque, JetBrains Mono | `--wp--preset--font-family--sans` |
| Tailles | `eyebrow` 12, `caption` 14, `body` 16, `lead` 17 à 20, `h3` 22, `h2` 32 à 56, `display` 44 à 88, `display-xl` 52 à 112 (tailles fluides) | `has-h-2-font-size` |
| Espacements | `space-1` à `space-32` (4 à 128 px) | `var:preset\|spacing\|space-8` |
| Ombres | `soft`, `m1`, `m3`, `glow` | `--wp--preset--shadow--m3` |
| Personnalisé | durées, courbes, rayons | `--wp--custom--duration--short` |

Les variables du système (`--swiss-red`, `--space-8`, `--font-sans`…) lisent ces préréglages avec une valeur de secours : modifier une couleur dans Styles › Couleurs met à jour les composants HTML aussi.

**Polices locales** : les fichiers `woff2` (sous-ensemble latin, environ 720 Ko au total) sont livrés dans `assets/fonts/`, déclarés par `fontFace` et chargés par WordPress (`WP_Font_Face`). Aucune requête vers Google Fonts. Quand le thème Vitrine est actif, il déclare ses propres polices (`add_theme_support( 'vitrine-fonts' )`) et l'extension n'imprime pas les siennes, pour éviter les doublons.

## Styles de section

Chaque style Vitrine est un **style de bloc avec `style_data`** (WordPress 6.6), enregistré pour Groupe, Colonnes, Colonne et Couverture : « Vitrine · Minimal » à « Vitrine · Mesh gradient ». Sélectionner le bloc, panneau Styles, choisir la variation. WordPress génère alors pour ce bloc :

- fond et couleur du texte, famille du texte ;
- titres : famille, graisse, interlettrage, casse (`elements.heading`) ;
- liens et survol ;
- boutons : couleurs d'accent, rayon, bordure, graisse, marges internes (`elements.button`) ;
- séparateurs à la couleur de ligne.

Les valeurs sont lues automatiquement dans le moteur CSS (`--v-bg`, `--v-ink`, `--v-fd`…) : un seul endroit à modifier. `vitrine.css` ajoute ce que `theme.json` ne sait pas exprimer : fonds animés aurora, mesh et dark (`::before`), variables `--v-*` pour les styles de bloc ci-dessous.

Deux sections pleine largeur qui se suivent sont posées bord à bord (pas d'espace de bloc entre elles).

## Styles de bloc

| Bloc | Style | Effet |
| --- | --- | --- |
| Bouton | Contour, Tonal, Flèche | Bordure seule ; fond doux ; flèche qui glisse au survol. Couleurs prises dans la section parente. |
| Groupe, Colonne | Carte | Fond, bordure, rayon, ombre et marge interne de la section parente. En Swiss et Éditorial : filet supérieur seul, sans fond ni marge latérale. |
| Paragraphe | Sur-titre, Accroche, Atténué | Mono capitales avec pastille d'accent ; grand corps limité à 56 caractères ; couleur secondaire. |
| Liste | Coches | Puces en coche à la couleur d'accent. |
| Citation | Témoignage | Guillemet d'accent, corps agrandi, citation en légende. |

Ces styles lisent les variables `--v-*` de la section qui les contient : un même Bouton « Contour » change d'aspect en passant d'une section Minimal à une section Swiss.

## Thème Vitrine

| Élément | Détail |
| --- | --- |
| `theme.json` (version 3) | Préréglages ci-dessus, styles globaux du style Minimal, largeur de contenu 760 px, large 1180 px, marges racine `space-8`, `appearanceTools` |
| Gabarits | `index`, `page`, `single`, `404`, et `page-vitrine` (« Page vitrine (pleine largeur, sans titre) ») pour les pages composées de sections |
| Parties | `header` (titre du site, navigation, bouton Flèche), `footer` (grille, slogan, navigation) |
| Variations globales | Apparence › Éditeur › Styles : 8 variations (Swiss, Material, Bento, Éditorial, Story, Sombre, Aurora, Mesh) qui appliquent le style à tout le site, plus « Minimal nuit » (palette sombre) |

## Structure d'une composition

```html
<!-- wp:group {"align":"full","className":"is-style-vx-swiss","layout":{"type":"default"}} -->
<div class="wp-block-group alignfull is-style-vx-swiss"><!-- wp:html -->
<section class="vx vx-hero"> … </section>
<!-- /wp:html --></div>
<!-- /wp:group -->
```

Le Groupe porte le style ; la section `.vx` à l'intérieur n'a pas d'attribut `data-vx` et hérite donc du style du Groupe. Pour changer de style : sélectionner le Groupe, panneau Styles, choisir une autre variation. Un seul style par Groupe.

## Modifier le contenu

**Compositions HTML (29)** : le contenu est un bloc « HTML personnalisé » ; textes, liens et images se modifient dans le code du bloc. Pour une photo, remplacez `<div class="vx-media" …></div>` par `<div class="vx-media"><img src="…" alt="…"></div>`.

**Compositions natives (8)** : uniquement des blocs de base (Groupe, Titre, Paragraphe, Boutons, Colonnes, Détails, Citation, Liste). Tout se modifie dans l'éditeur visuel. Structure :

```html
<!-- wp:group {"tagName":"section","align":"full","className":"vx vx-feat is-style-vx-minimal",…} -->
<section class="wp-block-group alignfull vx vx-feat is-style-vx-minimal">
  <!-- wp:group {"className":"vx-wrap"} --> titres, paragraphes, colonnes… <!-- /wp:group -->
</section>
<!-- /wp:group -->
```

La section porte à la fois `vx` et le style : le panneau Styles du Groupe change donc directement le style de la section.

| Élément | Comment le modifier |
| --- | --- |
| Image | Les emplacements sont des Groupes `vx-media` : insérez-y un bloc Image, il remplit le cadre (`object-fit: cover`). |
| Bouton | Bloc Bouton avec la classe `vx-btn vx-btn--primary`, `vx-btn--ghost` ou `vx-btn--tonal` ; `vx-btn--arrow` ajoute la flèche animée. |
| Chiffre animé | Paragraphe `vx-count` : le premier nombre du texte compte jusqu'à sa valeur (« 1240 », « 4,9 », « 98 % »). Exposant via Format › Exposant. |
| Tarifs | Le paragraphe « Mensuel \| Annuel \| 2 mois offerts » devient un interrupteur sur la page publiée. Chaque formule a deux paragraphes de prix, `vx-price-month` et `vx-price-year`, tous deux visibles dans l'éditeur. |
| FAQ | Dupliquez un bloc Détails pour ajouter une question ; réglage « Ouvert par défaut » du bloc. |
| Formulaire | Dans la composition Contact, remplacez le paragraphe de l'encadré par le bloc de votre extension de formulaire : champs et bouton d'envoi prennent le style de la section. |

### Animer n'importe quel bloc

Bloc sélectionné › Avancé › Classe(s) CSS additionnelle(s) :

| Classe | Effet |
| --- | --- |
| `vx-reveal` | Fondu montant à l'apparition |
| `vx-reveal--blur`, `--scale`, `--left`, `--right`, `--mask`, `--wipe` | Variantes d'apparition |
| `vx-split` | Titre découpé mot à mot |
| `vx-stagger` | Sur un bloc Colonnes ou Groupe : les enfants apparaissent en cascade |
| `vx-count` | Compteur (voir plus haut) |
| `vx-spotlight`, `vx-tilt`, `vx-magnetic` | Halo, inclinaison 3D, aimantation au survol |

Les animations ne jouent que sur la page publiée. Dans l'éditeur, le texte reste fixe et entièrement visible.

## Validation du balisage

Les 37 compositions (204 blocs), les 5 gabarits et les 2 parties du thème sont validés hors WordPress avec le code de bloc de WordPress 6.9 (`@wordpress/blocks` et `@wordpress/block-library`, étiquette npm `wp-6.9`) : `parse` puis `validateBlock` sur chaque bloc. Aucun bloc ne déclenche « Ce bloc contient du contenu inattendu ».

## Formulaire de contact

La composition Contact apporte le style (`.vx-form`, `.vx-field`, étiquettes flottantes, erreurs) mais pas l'envoi. Deux possibilités : renseigner l'attribut `action` vers votre traitement, ou appliquer les classes `vx-form` et `vx-field` dans le gabarit de votre extension de formulaire.

## Limites connues

- Les 29 compositions HTML restent modifiables dans le code seulement. Les sections sans équivalent en blocs de base (récit au défilement, carrousel, galerie filtrable, grille bento) n'ont pas de version native.
- Les compositions natives n'ont pas de formulaire intégré : WordPress n'a pas de bloc formulaire stable en 6.9.
- L'ouverture animée de la FAQ repose sur `::details-content` (Chrome 131 et plus) ; ailleurs l'accordéon s'ouvre sans transition.
- Les polices sont limitées au sous-ensemble latin (français, anglais et langues d'Europe de l'Ouest).
- Le paquet de démonstration (`dist/vitrine.bundle.css`, hors WordPress) charge toujours les polices depuis Google Fonts.
