# WordPress

La librairie est livrée sous forme d'extension WordPress, `vitrine-blocks`, générée depuis la même source que les aperçus : chaque composant devient une composition de blocs (block pattern), et chaque style une variation du bloc Groupe.

## Installation

1. Récupérer le dossier `design-system/vitrine/wordpress/vitrine-blocks` du dépôt, le compresser en `.zip`.
2. Extensions › Ajouter › Téléverser, puis activer « Vitrine Blocks ». WordPress 6.6 ou plus récent, PHP 7.4 ou plus.
3. Dans l'éditeur : bouton + › Compositions › catégories « Vitrine · Héros », « Vitrine · Sections », « Vitrine · Mises en page signature », « Vitrine · Micro-animations », et « Vitrine · Blocs natifs (éditables) ».

## Ce que fait l'extension

| Élément | Détail |
| --- | --- |
| 29 compositions HTML | `vitrine/hero-minimal`, `vitrine/pricing`, `vitrine/contact`… rendu complet, contenu dans un bloc HTML |
| 8 compositions natives | `vitrine/native-hero`, `native-services`, `native-stats`, `native-testimonials`, `native-pricing`, `native-faq`, `native-cta`, `native-contact` : blocs de base uniquement, modifiables visuellement |
| 9 styles de Groupe | « Vitrine · Minimal » à « Vitrine · Mesh gradient » (`is-style-vx-…`) |
| Feuilles et script | `vitrine-tokens.css` et `vitrine.css` chargées en façade et dans l'éditeur (`enqueue_block_assets`) ; `vitrine.js` en `defer`, en façade seulement, pour que les textes restent intacts dans l'éditeur |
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

Les 37 compositions (204 blocs) sont validées hors WordPress avec le code de bloc de WordPress 6.9 (`@wordpress/blocks` et `@wordpress/block-library`, étiquette npm `wp-6.9`) : `parse` puis `validateBlock` sur chaque bloc. Aucun bloc ne déclenche « Ce bloc contient du contenu inattendu ».

## Formulaire de contact

La composition Contact apporte le style (`.vx-form`, `.vx-field`, étiquettes flottantes, erreurs) mais pas l'envoi. Deux possibilités : renseigner l'attribut `action` vers votre traitement, ou appliquer les classes `vx-form` et `vx-field` dans le gabarit de votre extension de formulaire.

## Limites connues

- Les 29 compositions HTML restent modifiables dans le code seulement. Les sections sans équivalent en blocs de base (récit au défilement, carrousel, galerie filtrable, grille bento) n'ont pas de version native.
- Les compositions natives n'ont pas de formulaire intégré : WordPress n'a pas de bloc formulaire stable en 6.9.
- L'ouverture animée de la FAQ repose sur `::details-content` (Chrome 131 et plus) ; ailleurs l'accordéon s'ouvre sans transition.
- Les polices viennent de Google Fonts. Pour un hébergement local (RGPD), téléchargez-les et remplacez la ligne `@import` en tête de `vitrine.css`.
