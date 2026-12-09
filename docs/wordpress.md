# WordPress

La librairie est livrée sous forme d'extension WordPress, `vitrine-blocks`, générée depuis la même source que les aperçus : chaque composant devient une composition de blocs (block pattern), et chaque style une variation du bloc Groupe.

## Installation

1. Récupérer le dossier `design-system/vitrine/wordpress/vitrine-blocks` du dépôt, le compresser en `.zip`.
2. Extensions › Ajouter › Téléverser, puis activer « Vitrine Blocks ». WordPress 6.5 ou plus récent, PHP 7.4 ou plus.
3. Dans l'éditeur : bouton + › Compositions › catégories « Vitrine · Héros », « Vitrine · Sections », « Vitrine · Mises en page signature », « Vitrine · Micro-animations ».

## Ce que fait l'extension

| Élément | Détail |
| --- | --- |
| 29 compositions | `vitrine/hero-minimal`, `vitrine/pricing`, `vitrine/contact`… déclarées dans `patterns.json` |
| 9 styles de Groupe | « Vitrine · Minimal » à « Vitrine · Mesh gradient » (`is-style-vx-…`) |
| Feuilles et script | `vitrine-tokens.css`, `vitrine.css`, `vitrine.js` chargés en façade et dans l'éditeur (`enqueue_block_assets`), script en `defer` |
| Anti-flash | `vx-js` posé dans le `<head>` avant l'affichage |
| `theme-json-snippet.json` | Palette, familles et espacements à fusionner dans le `theme.json` de votre thème pour les retrouver dans les réglages de blocs |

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

Le contenu est un bloc « HTML personnalisé » : textes, liens et images se modifient dans le code du bloc (ou en mode « Modifier en HTML »). Pour une photo, remplacez `<div class="vx-media" …></div>` par `<div class="vx-media"><img src="…" alt="…"></div>`.

## Formulaire de contact

La composition Contact apporte le style (`.vx-form`, `.vx-field`, étiquettes flottantes, erreurs) mais pas l'envoi. Deux possibilités : renseigner l'attribut `action` vers votre traitement, ou appliquer les classes `vx-form` et `vx-field` dans le gabarit de votre extension de formulaire.

## Limites connues

- Les compositions utilisent le bloc HTML : elles ne sont pas éditables visuellement bloc par bloc. L'étape suivante consiste à convertir les sections les plus utilisées en blocs natifs (`block.json` + `InnerBlocks`) qui gardent les mêmes classes.
- L'ouverture animée de la FAQ repose sur `::details-content` (Chrome 131 et plus) ; ailleurs l'accordéon s'ouvre sans transition.
- Les polices viennent de Google Fonts. Pour un hébergement local (RGPD), téléchargez-les et remplacez la ligne `@import` en tête de `vitrine.css`.
