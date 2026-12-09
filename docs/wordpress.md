# WordPress

La librairie est livrée en deux paquets générés depuis la même source que les aperçus (`node build.mjs`) :

| Paquet | Dossier | Rôle |
| --- | --- | --- |
| Extension `vitrine-blocks` | `wordpress/vitrine-blocks` | Compositions, styles de bloc, préréglages (couleurs, polices, tailles, espacements, ombres), feuilles et script. Fonctionne avec n'importe quel thème bloc. |
| Thème bloc `vitrine` | `wordpress/vitrine-theme` | `theme.json` complet, gabarits, en-tête et pied de page, 9 variations de style globales, polices locales. Facultatif. |

Séparer les deux garde le contenu indépendant du thème : changer de thème conserve les compositions, les styles de section et les préréglages.

## Installation

1. Compresser `wordpress/vitrine-blocks` en `.zip`, puis Extensions › Ajouter › Téléverser et activer « Vitrine Blocks ». WordPress 6.9 ou plus récent (bloc Accordéon), PHP 7.4 ou plus.
2. Facultatif : compresser `wordpress/vitrine-theme`, puis Apparence › Thèmes › Ajouter › Téléverser et activer « Vitrine ». Le thème affiche un avis si l'extension manque.
3. Dans l'éditeur : bouton + › Compositions › catégories « Vitrine · Héros », « Vitrine · Sections », « Vitrine · Mises en page signature », « Vitrine · Micro-animations », et « Vitrine · Blocs natifs (éditables) ».

## Préréglages (theme.json)

L'extension ajoute ses préréglages à la couche « défaut » de WordPress (filtre `wp_theme_json_data_default`), fusionnés par identifiant avec ceux du cœur. Ils apparaissent dans tous les sélecteurs de l'éditeur, quel que soit le thème.

| Réglage | Contenu | Classe ou variable générée |
| --- | --- | --- |
| Couleurs | Toutes les couleurs des 9 styles, valeurs claires (`swiss-red`, `m3-primary`, `aurora-night`…) | `has-swiss-red-color`, `--wp--preset--color--swiss-red` |
| Familles | Inter Tight, Fraunces, Newsreader, Roboto Flex, Bricolage Grotesque, JetBrains Mono | `--wp--preset--font-family--sans` |
| Tailles | `eyebrow` 12, `caption` 14, `body` 16, `lead` 17 à 20, `title` 22, `headline` 32 à 56, `display` 44 à 88, `display-xl` 52 à 112 (tailles fluides) | `has-headline-font-size` |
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

### Motif de fond

Un Groupe porte un seul style de bloc (sa section Minimal, Sombre…). Le motif est donc un réglage à part, qui s'ajoute au style : sélectionner le Groupe, onglet **Styles**, panneau **Motif de fond**.

| Motif | Dessin |
| --- | --- |
| Grille | Lignes de 1 px tous les 56 px, couleur du texte à 8 % |
| Points | Points de 2 px tous les 22 px, couleur du texte à 22 % |
| Croisillons | Petites croix de 10 px tous les 48 px, couleur du texte à 22 % |
| Halo coloré en haut | Dégradé radial de la première couleur d'ambiance du style (`--v-a1` : gris clair en Minimal, rouge en Swiss, vert en Aurora, pêche en Mesh) |
| Fondu coloré vers le bas | Dégradé linéaire de la deuxième couleur d'ambiance (`--v-a2`) |

- Grille, points et croisillons s'estompent vers les bords (masque radial en intersection) : le centre, où se trouve le texte, reste lisible et les côtés propres.
- Dessin en CSS pur sur le pseudo-élément `::after`, sous le contenu ; les fonds animés Aurora, Mesh et Sombre utilisent `::before` et restent visibles dessous. Aucune image, aucun script.
- Rendu : attribut `vxBackdrop` ajouté au bloc Groupe, traduit au rendu en classes `has-vx-backdrop has-vx-backdrop-{motif}` (`inc/backdrop.php`) ; la fonction `save` du Groupe n'est pas modifiée, aucun risque de bloc invalide. Dans l'éditeur, le canevas reçoit les mêmes classes : l'aperçu est exact.
- Masqué en mode de contraste forcé. Un Groupe à position collante ou fixe garde sa position.
- Exemple livré : composition « Compte à rebours » (halo).

## Styles de bloc

| Bloc | Style | Effet |
| --- | --- | --- |
| Bouton | Contour, Tonal, Flèche | Bordure seule ; fond doux ; flèche qui glisse au survol. Couleurs prises dans la section parente. |
| Groupe, Colonne | Carte | Fond, bordure, rayon, ombre et marge interne de la section parente. En Swiss et Éditorial : filet supérieur seul, sans fond ni marge latérale. |
| Paragraphe | Sur-titre, Accroche, Atténué | Mono capitales avec pastille d'accent ; grand corps limité à 56 caractères ; couleur secondaire. |
| Liste | Coches | Puces en coche à la couleur d'accent. |
| Liste | Sommaire | Liens numérotés 01, 02… le long d'un filet ; le lien survolé ou focalisé passe à la couleur du texte et marque le filet. Pour un sommaire de page : une liste de liens vers les ancres des titres (Titre › Avancé › Ancre HTML). Les titres ancrés gardent 32 px d'air en haut de l'écran à l'arrivée. |
| Galerie filtrable | Grille, Mosaïque, Accordéon | **Mosaïque** : colonnes CSS d'au moins 17rem ; chaque élément garde sa hauteur et se range sous le précédent de sa colonne, les colonnes se recomposent au filtrage. **Accordéon** : éléments côte à côte sur une hauteur fixe (340 à 520 px) ; l'élément survolé ou contenant le focus clavier s'élargit, sinon le premier visible, textes rognés puis révélés en fondu. Actif seulement avec une souris et à partir de 782 px de large ; sur écran tactile ou étroit, et dans l'éditeur, la grille normale s'applique. Transitions coupées si le visiteur demande moins d'animations. |
| Groupe, Colonne | Carte accent | Fond à la couleur d'accent, texte contrasté ; boutons, coches, sur-titres et mot en relief s'inversent. |
| Couverture, Image, Groupe | Cadre | Rayon du style ; sans média, fond doux aux couleurs de la section. |
| Paragraphe | Chiffre | Famille et graisse des titres, taille `headline`, chiffres tabulaires, exposant atténué. |
| Citation | Témoignage | Guillemet d'accent, corps agrandi, citation en légende. |
| Groupe (Ligne) | Pointillés | Ligne de tarif : premier bloc à gauche, dernier bloc à droite (prix en gras, chiffres tabulaires, jamais coupé), pointillés de liaison entre les deux, alignés sur la ligne de base. Fonctionne sur tout groupe en mise en page Ligne : insérer un Groupe › Ligne, y mettre deux paragraphes, choisir le style. |
| Groupe (Pile) | Badge | Label ou certification : sceau à la couleur d'accent à gauche, premier bloc en gras, les suivants plus petits et atténués (numéro de certificat, organisme, année de validité). Bordure à la couleur de ligne. Insérer un Groupe › Pile, deux paragraphes, choisir le style. |

Ces styles lisent les variables `--v-*` de la section qui les contient : un même Bouton « Contour » change d'aspect en passant d'une section Minimal à une section Swiss.

## Thème Vitrine

| Élément | Détail |
| --- | --- |
| `theme.json` (version 3) | Préréglages ci-dessus, styles globaux du style Minimal, largeur de contenu 760 px, large 1180 px, marges racine `space-8`, `appearanceTools` |
| Gabarits | `index`, `page`, `single`, `404`, et `page-vitrine` (« Page vitrine (pleine largeur, sans titre) ») pour les pages composées de sections |
| Parties | `header` (titre du site, navigation, bouton Flèche), `footer` (grille, slogan, navigation) |
| Variations globales | Apparence › Éditeur › Styles : 8 variations (Swiss, Material, Bento, Éditorial, Story, Sombre, Aurora, Mesh) qui appliquent le style à tout le site, plus « Minimal nuit » (palette sombre) |

## Structure d'une composition HTML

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

**Compositions natives (27)** : uniquement des blocs du cœur, sans classe de mise en page. Tout se règle dans l'éditeur visuel avec les outils natifs :

| Besoin | Outil WordPress utilisé |
| --- | --- |
| Largeurs | Mise en page « contrainte » de la section : textes à 760 px, grilles et colonnes alignées « large » à 1180 px |
| Grilles de cartes | Groupe en mise en page **Grille**, mode « largeur minimale » (18 ou 20rem : 3 colonnes, 15rem : 4 colonnes) ; passe seule à 2 puis 1 colonne. En 6.9, un nombre de colonnes fixe reste figé sur mobile, d'où ce choix. |
| Bento | Même grille ; chaque tuile règle sa **largeur** et sa **hauteur** en colonnes et rangées (Réglages › Disposition). WordPress replie les tuiles larges sur petit écran. |
| Galerie filtrable | Bloc **Galerie filtrable** : grille native, un bloc « Élément de galerie » par projet, catégories saisies sur chaque élément ; les boutons de filtre se créent seuls |
| Avant / après | Bloc **Avant / après** : un grand comparateur en 16:9, puis deux chantiers en cartes (format 4:3) dans une grille de 2 colonnes |
| Services en liste à aperçu | Bloc **Liste à aperçu** : cinq lignes numérotées (titre, détail, lien) ; photo d'aperçu à choisir dans chaque ligne |
| Frise chronologique | Bloc **Frise chronologique** : cinq étapes (groupes : année en sur-titre, titre, texte, Couverture facultative) alternées de part et d'autre de la ligne |
| Bandeau d'annonce | Bloc **Bandeau d'annonce** pleine largeur : message (gras possible), lien, fermeture mémorisée ; dates de début et de fin dans le panneau « Programmation » |
| Compte à rebours | Bloc **Compte à rebours** centré entre l'en-tête et le bouton : date et heure de l'événement, message de fin tapé dans le bloc, comportement à l'échéance dans le panneau « Échéance » |
| Bandeau de confiance | Bloc **Note moyenne** : note, nombre d'avis, source, lien et date du relevé dans les réglages. Labels : deux groupes « Badge » (nom, puis numéro ou organisme). Garanties : liste « Coches » |
| Mosaïque de réalisations | Galerie filtrable de style **Mosaïque** : huit cartes (photo de hauteur variable, titre, matière), filtres par matière |
| Galerie en accordéon | Galerie filtrable de style **Accordéon** : cinq Couvertures sombres (photo, titre, année), filtres par type de lieu |
| Revue de presse | Article mis en avant (Couverture, média et date en sur-titre, titre-citation, extrait, boutons « Lire l'article » et « Télécharger le PDF »), trois parutions en cartes (média, citation, type et date, bouton), espace presse dont le bouton « Écrire » est lié au courriel des Coordonnées. Noms de médias génériques : remplacer par les vraies parutions et leur lien, n'afficher que des citations exactes |
| Carte des prestations | Grille de cartes par catégorie ; chaque prestation : une ligne « nom, pointillés, prix » (style de groupe **Pointillés**) et son détail en dessous |
| Prestations en onglets | En-tête puis bloc **Onglets** en largeur « large » : dans chaque onglet, colonnes avec titre, texte, liste cochée, bouton et Couverture pour la photo |
| Simulateur de devis | En-tête puis bloc **Simulateur de devis** en largeur « large » : questions à gauche, estimation collante à droite (barre de prix collée en bas de l'écran sur mobile) |
| Accès | Colonnes : adresse liée, bloc **Horaires d'ouverture**, boutons Appeler et Écrire liés, et bloc **Carte** (4:3) à droite |
| Récit au défilement | Groupe en **Position › Collante** dans la colonne gauche, étapes animées à droite |
| Héros | Colonnes + bloc **Couverture** (style Cadre) prêt à recevoir une photo ; variante plein écran en Couverture 88 vh avec voile dégradé |
| FAQ | Bloc **Accordéon** de WordPress 6.9 : une question ouverte à la fois, clavier et ARIA gérés par WordPress |
| Espacements, tailles | Préréglages `space-*` et tailles `display`, `headline`, `title`, `lead` |
| Apparence | Styles de section et styles de bloc (tableaux ci-dessus) |
| Protection de la mise en page | **Structure verrouillée** sur chaque composition (`templateLock: all` sur le bloc racine, hérité par tous les blocs internes). Voir « Structure verrouillée » ci-dessous. |

Structure d'une section native :

```html
<!-- wp:group {"tagName":"section","align":"full","className":"is-style-vx-minimal","templateLock":"all","metadata":{"vxLocked":true},"layout":{"type":"constrained"}} -->
  en-tête (Groupe flex vertical : Sur-titre, Titre « headline », Accroche)
  <!-- wp:group {"align":"wide","layout":{"type":"grid","minimumColumnWidth":"18rem"}} -->
    <!-- wp:group {"className":"is-style-vx-card"} --> carte (verrou hérité) <!-- /wp:group -->
  <!-- /wp:group -->
<!-- /wp:group -->
```

Pour changer de style : sélectionner la section, panneau Styles, choisir « Vitrine · Swiss », « Vitrine · Sombre »… Cartes, boutons, chiffres et accordéon suivent.

**Pages complètes (7)** : « Page d'accueil », « Page d'accueil avec photo », « Page tarifs », « Page réalisations », « Page contact », « Page étude de cas », « Page mentions légales ». Elles s'affichent dans la fenêtre « Choisir une composition » à la création d'une page (`blockTypes: core/post-content`, `postTypes: page`) et dans la catégorie « Vitrine · Pages complètes ». À utiliser avec le gabarit « Page vitrine ».

**Page étude de cas** : récit d'un projet en trois temps numérotés, sans bloc nouveau.

| Section | Contenu | Blocs |
| --- | --- | --- |
| En-tête | Sur-titre, titre H1, accroche, fiche du projet (client, surface, durée, budget, métiers) en grille, grande photo | Groupe, grille native (deux colonnes sur mobile), Couverture |
| 01 Le contexte | Besoin, diagnostic, contraintes | Colonnes, liste « Coches » |
| 02 Notre démarche | Étapes datées du chantier | **Frise chronologique** (quatre étapes) |
| 03 Les résultats | Trois chiffres mesurés, comparaison, avis du client | **Compteur animé**, **Avant / après**, citation « Témoignage » dans une carte |
| Appel à l'action | Prise de contact | Section « Appel à l'action » |

Les chiffres doivent être vérifiables (DPE, planning, facture) : un résultat chiffré sans source affaiblit la page plus qu'il ne la renforce. Pour plusieurs études, créer une page par projet ; la page « Réalisations » peut y renvoyer depuis la galerie.

**Page mentions légales** : sommaire collant à gauche (bloc Groupe `nav`, position collante, liste de style « Sommaire »), six sections ancrées à droite. Les informations de l'entreprise ne sont pas tapées dans la page : elles sont liées aux réglages, donc identiques partout et modifiables en un seul endroit.

| Section | Contenu |
| --- | --- |
| Éditeur du site | Raison sociale, forme juridique et capital, siège (adresse des Coordonnées), immatriculation RCS ou RM, SIRET, TVA intracommunautaire, téléphone, courriel, directeur de la publication : toutes liées |
| Hébergement | Nom, adresse et téléphone de l'hébergeur : lié |
| Propriété intellectuelle | Texte type et ligne de crédits photographiques à compléter |
| Données personnelles | Usage des messages du formulaire de contact, durée de conservation (trois ans après le dernier échange, à ajuster), droits RGPD, recours à la CNIL |
| Cookies et traceurs | Exact pour la bibliothèque telle que livrée : aucun cookie, seule la fermeture du bandeau d'annonce est gardée dans le navigateur, carte OpenStreetMap chargée seulement au clic. À revoir si une mesure d'audience ou un service tiers est ajouté |
| Médiation et assurance | Médiateur de la consommation (obligatoire pour vendre à des particuliers) et assurance professionnelle : liés |

Ces champs reprennent les obligations de la loi pour la confiance dans l'économie numérique (art. 6 III) et du Code de la consommation (art. L616-1 pour le médiateur). Leurs valeurs d'exemple (zéros, « Prénom Nom ») sont volontairement reconnaissables : les remplacer avant la mise en ligne. Les textes types ne valent pas conseil juridique ; les faire relire pour une activité réglementée.

| Élément | Comment le modifier |
| --- | --- |
| Image | Sélectionner la Couverture › Remplacer › choisir une photo ou une vidéo ; le voile se règle dans le panneau Styles. |
| Bouton | Panneau Styles du bouton : Remplissage, Contour, Tonal ou Flèche. Largeur 100 % dans le panneau Réglages. |
| Chiffre animé | Bloc « Compteur animé » (réglages ci-dessous) ; sur un titre ou un paragraphe libre, réglage Animation › Compteur : le premier nombre du texte compte jusqu'à sa valeur (« 1240 », « 4,9 », « 98 % »). Exposant via Format › Exposant. |
| Tarifs | Bloc « Tarifs mensuel ou annuel » : libellés dans ses réglages ; montants dans chaque bloc « Prix ». Formule mise en avant : style « Carte accent ». |
| Galerie filtrable | Sélectionner un élément › réglages › **Catégories**, séparées par des virgules (« Maisons, Rénovation »). Le nombre de projets d'une composition est fixe ; pour une galerie dont on choisit le nombre d'éléments, insérer le bloc « Galerie filtrable » seul (outil d'insertion › Vitrine). Dans l'éditeur, chaque élément affiche ses catégories en pastille et cliquer un filtre atténue les autres éléments. Disposition : panneau Styles de la galerie, « Grille », « Mosaïque » ou « Accordéon ». En accordéon, un lien dans chaque élément (titre ou bouton) permet aussi d'ouvrir les panneaux au clavier ; sans lien, le premier panneau reste ouvert et les autres textes restent lus par les lecteurs d'écran. Le zoom sur une photo passe par l'option native « Agrandir au clic » du bloc Image. |
| Avant / après | Sélectionner le bloc : deux zones « Photo avant » et « Photo après » (import, médiathèque ou glisser-déposer), puis « Remplacer » dans la barre d'outils. Glisser la poignée dans l'éditeur règle sa position initiale. Format, étiquettes, textes alternatifs et option « Suivre la souris » dans les réglages. |
| Onglets | Cliquer un titre d'onglet pour l'afficher et le renommer sur place ; sélectionner un bloc dans la vue en liste affiche son onglet. Accordéon sur petit écran, alignement et nom de la barre dans les réglages des Onglets ; style « Soulignés » ou « Pastilles » dans le panneau Styles. Le nombre d'onglets d'une composition est fixe ; inséré seul, le bloc « Onglets » propose un bouton « + » pour en ajouter. |
| Simulateur de devis | Sélectionner une question : texte de la question dans le canevas ; type de réponse, aide, réponses et leurs prix minimum et maximum (ajouter, monter, descendre, supprimer) dans les réglages. Sélectionner le simulateur : forfait, arrondi, devise, mention HT ou TTC, titre, bouton et mention. L'estimation de l'éditeur se recalcule à chaque changement. Le nombre de questions d'une composition est fixe ; pour en choisir le nombre, insérer le bloc « Simulateur de devis » seul. |
| Carte | Sélectionner le bloc : l'adresse affichée et le repère viennent des Coordonnées Vitrine. Pour une autre adresse, la saisir puis « Localiser l'adresse » ; latitude et longitude se corrigent à la main. Zoom, format, texte du bouton et « Se souvenir du choix » dans les réglages. |
| FAQ | Questions et réponses modifiables ; leur nombre est fixé par la composition. « Ouvert par défaut » dans les réglages de l'élément ; « Fermeture automatique » sur l'Accordéon. |
| Formulaire | Bloc « Formulaire de contact » : étiquette de chaque champ modifiable dans le canevas ; type, obligation et choix dans les réglages du Champ ; objet de l'e-mail et messages après envoi dans les réglages du formulaire. |

### Structure verrouillée

Chaque composition livrée (27 natives, 7 pages, 2 synchronisées, 29 HTML) a une structure fixe :

| Possible | Impossible |
| --- | --- |
| Modifier textes, liens, images, vidéos de fond | Ajouter un bloc dans la composition |
| Changer **tous les réglages** de chaque bloc : onglet Réglages (disposition, largeurs, réglages des blocs Vitrine comme le nombre de diapositives ou les catégories de la galerie, panneau Animation) et onglet Styles (style de section ou de carte, couleurs, typographie, espacements, bordures) | Déplacer, dupliquer ou supprimer un bloc interne |
| Déplacer ou supprimer la composition entière dans la page | Dissocier la composition (« Dissocier ») ou la transformer |

Mécanisme :

1. **Verrou natif** : `templateLock: "all"` sur le bloc racine. WordPress l'applique à tous les blocs internes, y compris ceux des blocs Vitrine (carrousel, galerie, tarifs). Aucun bouton de l'interface ne le lève, contrairement au mode « contenu seul » (`contentOnly`), dont le menu « Modifier » déverrouille la structure sans contrôle de droits : il n'est donc plus utilisé.
2. **Garde dans l'éditeur** (`assets/vitrine-editor.js`) : la racine porte la marque `metadata.vxLocked`. WordPress 6.9 laisse trois contournements, annulés dès qu'ils se produisent, avec un message :
   - le cadenas d'un bloc interne (menu ⋮ › Verrouiller) l'emporte sur le verrou de la composition : il est remis à zéro ;
   - l'option « Appliquer à tous les blocs à l'intérieur » décochée sur la racine retire le verrou : il est rétabli ;
   - « Dissocier » ou une transformation laisse les blocs internes dans la page : la composition est reconstruite à sa place, dans son dernier état, y compris après Ctrl+Z.

Seul l'éditeur de code (Options › Éditeur de code) permet de retirer la marque et le verrou : c'est l'accès réservé à qui sait modifier le balisage.

### Animer n'importe quel bloc : panneau « Animation »

Bloc sélectionné › onglet Réglages › panneau **Animation**. Les réglages proposés dépendent du bloc :

| Réglage | Blocs | Effet |
| --- | --- | --- |
| Apparition au défilement | tous | Fondu montant, Flou, Agrandissement, Depuis la gauche, Depuis la droite, Rideau vertical, Rideau horizontal |
| Enfants en cascade | Groupe, Colonnes, Boutons, Liste, Galerie, Boucle de requête, Accordéon | Chaque enfant apparaît 90 ms après le précédent |
| Découper mot à mot | Titre, Paragraphe, Titre de l'article, Titre du site | Chaque mot glisse depuis le bas |
| Compteur | Titre, Paragraphe | Le premier nombre du texte compte jusqu'à sa valeur |
| Au survol | Groupe, Colonne, Couverture, Image, Bouton, Média et texte | Halo qui suit le pointeur, inclinaison 3D, aimantation, zoom lent de l'image (Couverture ou Image contenue, 1,2 s) |
| Retard | dès qu'une apparition est choisie | 0 à 1 200 ms |

Le bouton **Prévisualiser** joue l'effet dans le canevas ; un contour pointillé repère les blocs animés au survol.

Fonctionnement :

1. L'éditeur enregistre un attribut de bloc, `vxMotion`, dans le commentaire du bloc : `<!-- wp:heading {"vxMotion":{"split":true}} -->`. La fonction `save` des blocs n'est pas modifiée, donc aucun bloc ne peut devenir invalide, et désactiver l'extension laisse un contenu propre.
2. Au rendu, le filtre `render_block` (`inc/motion.php`) lit l'attribut et pose `data-vx-reveal`, `data-vx-split`, `data-vx-stagger`, `data-vx-spotlight`… sur la première balise du bloc avec `WP_HTML_Tag_Processor`. Le retard devient la variable `--vx-delay`.
3. `vitrine.js` n'est chargé que si un bloc de la page en a besoin (attribut `vxMotion`, section HTML ou classe `vx-*`). Une page sans animation ne charge aucun script de l'extension.
4. L'attribut est aussi déclaré côté serveur (`register_block_type_args`) pour les blocs dynamiques et l'API REST.

Les animations ne jouent que sur la page publiée et sont neutralisées quand le visiteur a activé « réduire les animations ».

Les anciennes classes restent reconnues pour les contenus existants (Avancé › Classe(s) CSS additionnelle(s)) : `vx-reveal`, `vx-reveal--blur`, `--scale`, `--left`, `--right`, `--mask`, `--wipe`, `vx-split`, `vx-stagger`, `vx-count`, `vx-spotlight`, `vx-tilt`, `vx-magnetic`.

## Blocs Vitrine (API Interactivity)

Dix-sept besoins n'ont pas d'équivalent dans le cœur. Ils sont fournis comme vrais blocs (catégorie « Vitrine » de l'outil d'insertion), rendus par le serveur (`render.php`) et rendus interactifs par l'**API Interactivity** de WordPress (`view.js`, module chargé seulement sur les pages qui contiennent le bloc). Sans JavaScript, chaque bloc reste lisible et utilisable.

| Bloc | Réglages | Côté visiteur |
| --- | --- | --- |
| **Compteur animé** `vitrine/counter` | Valeur, départ, décimales, préfixe, suffixe, durée ; légende modifiable dans le canevas ; couleurs, typographie, bordure | Compte de « départ » à la valeur quand le bloc entre à l'écran. Le serveur imprime la valeur finale (lisible par les moteurs) ; un compteur déjà visible au chargement ne repart pas de zéro. |
| **Tarifs mensuel ou annuel** `vitrine/pricing` | Libellés de l'interrupteur, pastille d'avantage, annuel par défaut (sert aussi d'aperçu dans l'éditeur) | Interrupteur accessible (`role="switch"`, `aria-checked`) ; l'état est partagé avec les blocs Prix grâce au contexte imbriqué. |
| **Prix** `vitrine/price` | Montant et mention mensuels, montant et mention annuels, modifiables dans le canevas (y compris dans une composition verrouillée) | Une seule ligne visible selon l'interrupteur, avec une transition courte. Uniquement dans un bloc Tarifs. |
| **Défilement continu** `vitrine/marquee` | Durée d'un tour, sens, pause au survol, fondu des bords, libellé du bouton pause | Défilement CSS sans fin, copie masquée aux lecteurs d'écran (`aria-hidden`, `inert`), bouton pause (WCAG 2.2.2), arrêt si « réduire les animations ». |
| **Galerie filtrable** `vitrine/gallery` et **Élément de galerie** `vitrine/gallery-item` | Grille native (largeur minimale des colonnes, espacement) ; libellé du bouton « tout », nom accessible des filtres, nombre d'éléments par filtre ; catégories sur chaque élément ; l'élément accepte n'importe quels blocs | Boutons de filtre créés depuis les catégories, dans l'ordre d'apparition (`aria-pressed`, groupe nommé). Les éléments hors filtre reçoivent l'attribut `hidden`, les autres réapparaissent avec un fondu court. Nombre de résultats annoncé (`aria-live`). Sans JavaScript, tout reste visible et les boutons sont masqués. L'état initial est calculé aussi par le serveur (état dérivé PHP de l'API Interactivity). |
| **Formulaire de contact** `vitrine/contact-form` et **Champ** `vitrine/form-field` | Voir « Formulaire de contact » ci-dessous | Envoi sans rechargement, validation accessible, message enregistré dans « Messages » |
| **Avant / après** `vitrine/before-after` | Photos avant et après (médiathèque : `srcset` et `sizes` générés), textes alternatifs, étiquettes (vides pour les masquer), format 16:9, 3:2, 4:3, 1:1 ou 4:5, position initiale, « Suivre la souris », nom accessible du curseur | La photo « avant » est découpée en CSS (`clip-path`) au-dessus de la photo « après ». La poignée est un vrai curseur `<input type="range">` transparent posé sur l'image : glisser à la souris ou au doigt, flèches, Origine et Fin au clavier, valeur annoncée (« Avant 35 %, Après 65 % »). Le défilement vertical de la page reste possible au doigt. Sans JavaScript, la comparaison reste figée à la position initiale. |
| **Liste à aperçu** `vitrine/hover-list` et **Ligne à aperçu** `vitrine/hover-item` | Liste : numérotation, « Aperçu qui suit le curseur », format des photos (4:5, 1:1, 4:3, 3:2), taille du texte, couleurs. Ligne : titre et détail tapés dans la ligne, photo choisie dans la miniature puis « Remplacer la photo » dans la barre d'outils, lien et texte alternatif dans les réglages | Avec une souris et au moins 640 px de large : la photo de la ligne survolée apparaît sous le curseur et le suit avec une légère traîne, les autres lignes s'atténuent, la flèche pivote. Au clavier, la photo de la ligne focalisée apparaît à droite. Sur écran tactile ou étroit : miniature fixe dans la ligne, détail sous le titre. Sans JavaScript ou si moins d'animations est demandé : photo fixe à droite de la ligne survolée. Toute la ligne est un lien ; liste `ol` si numérotée. |
| **Frise chronologique** `vitrine/timeline` | Disposition alternée ou ligne à gauche, « Ligne qui se remplit au défilement ». Chaque étape est un Groupe libre : année, titre, texte, photo, bouton | Ligne de fond et ligne d'accent qui se remplit jusqu'à 60 % de la hauteur de l'écran ; la pastille de chaque étape atteinte se remplit. Une colonne sous 640 px de large du bloc. Sans JavaScript ou si le visiteur demande moins d'animations : ligne pleine, pastilles pleines. Le défilement n'est écouté que lorsque la frise est proche de l'écran. |
| **Bandeau d'annonce** `vitrine/announcement` | Message et texte du lien tapés dans le bandeau, adresse du lien, début et fin (date et heure du site), ton (accent, encre, doux), « Le visiteur peut le fermer », « Reste en haut au défilement » | S'affiche seul entre les deux dates, sans republier la page. Fermé, il reste masqué pour ce visiteur jusqu'à ce que le message ou les dates changent. Voir « Bandeau d'annonce » plus bas. |
| **Compte à rebours** `vitrine/countdown` | Date et heure (heure du site), « Une fois la date passée » (message de fin, masquer le bloc, laisser à zéro), présentation Cartes ou Sobre, jours, secondes, date en toutes lettres, alignement, taille du texte | Jours, heures, minutes, secondes recalculés chaque seconde depuis l'échéance absolue : une page en cache reste exacte. Sans les jours, les heures comptent le total. Libellés au singulier ou au pluriel. Voir « Compte à rebours » plus bas. |
| **Note moyenne** `vitrine/rating` | Note sur 5 (une décimale), nombre d'avis, source (Google, Trustpilot…), lien vers les avis, date du relevé, taille du texte | Note en grand, cinq étoiles remplies au prorata (4,8 : 96 %), « 127 avis Google » souligné quand un lien est saisi, « Relevé : décembre 2026 ». Rien n'est affiché sans note. Aucune donnée structurée. Voir « Bandeau de confiance » plus bas. |
| **Onglets** `vitrine/tabs` et **Onglet** `vitrine/tab` | Voir « Onglets » ci-dessous | Barre d'onglets accessible, accordéon sous la largeur choisie, ouverture par lien |
| **Simulateur de devis** `vitrine/estimate` et **Question du simulateur** `vitrine/estimate-question` | Voir « Simulateur de devis » ci-dessous | Fourchette recalculée à chaque choix, détail transmis au formulaire de contact |
| **Carte (chargée au clic)** `vitrine/map` | Adresse (vide : celle des Coordonnées Vitrine), latitude et longitude, zoom 10 à 19, format 16:9, 3:2, 4:3 ou 1:1 (carré sur mobile), texte du bouton, « Se souvenir du choix » | Voir « Carte chargée au clic » ci-dessous |
| **Horaires d'ouverture** `vitrine/hours` | Statut, semaine, regroupement des jours identiques, fermetures à venir, données structurées ; couleurs, taille du texte, marges. Les horaires eux-mêmes : voir « Horaires d'ouverture » ci-dessous | Statut « Ouvert, ferme à 12 h 30 », « Ferme bientôt » (30 dernières minutes), « Fermé, ouvre lundi à 9 h » ou « Fermeture exceptionnelle, réouverture… » avec son motif ; ligne du jour en gras. |
| **Carrousel** `vitrine/carousel` | Diapositives visibles (1 à 4), aperçu de la suivante, nom accessible | Défilement natif aimanté (doigt, molette, clavier), boutons précédent et suivant désactivés aux extrémités, position « 2 / 5 » annoncée (`aria-live`). |

Dans l'éditeur, le défilement est immobile et les deux prix restent visibles (le montant non prévisualisé est atténué) : tout reste modifiable sans bascule.

## Coordonnées liées (Block Bindings)

Téléphone, e-mail, adresse et horaires sont saisis **une seule fois**, dans Réglages › Général › « Coordonnées Vitrine » (option `vitrine_site_info`, exposée à l'API REST des réglages). Tous les blocs qui les affichent y sont reliés par l'API **Block Bindings** du cœur (source `vitrine/site-info`) : changer le numéro met à jour la composition Contact, les compositions synchronisées et le pied de page du thème, sans toucher aux pages.

| Clé | Contenu | Usage typique |
| --- | --- | --- |
| `phone`, `email`, `address`, `hours` | Valeurs saisies | Texte d'un Paragraphe, d'un Titre ou d'un Bouton |
| `legal_name`, `legal_form`, `registration`, `siret`, `vat`, `publisher`, `host`, `mediator`, `insurance` | Mentions légales, saisies dans la section « Mentions légales Vitrine » de Réglages › Général | Page « Mentions légales » ; à lier aussi ailleurs au besoin (raison sociale et SIRET dans le pied de page, par exemple) |
| `phone_link` | `tel:` calculé depuis le numéro (indicatif +33 ajouté si le site est en français) | Lien d'un Bouton |
| `email_link` | `mailto:` | Lien d'un Bouton |
| `map_link` | Recherche OpenStreetMap de l'adresse | Lien d'un Bouton |
| `open_status` | Statut calculé depuis les horaires structurés (« Ouvert, ferme à 18 h ») | Paragraphe court, bandeau ; pour un statut tenu à jour sans rechargement, préférer le bloc Horaires |

- **Rendu** : le serveur remplace le contenu du bloc à chaque affichage ; les URL passent par `esc_url`, le texte par `esc_html`.
- **Éditeur** : la valeur réelle s'affiche dans le canevas. Un administrateur peut la modifier directement dans le bloc lié ; la modification part avec « Enregistrer » (entité `root/site`). Les clés calculées (`*_link`, `open_status`) sont en lecture seule.
- **Lier un bloc existant** : panneau « Attributs » du bloc (WordPress 6.9), choisir « Coordonnées Vitrine » puis la clé.

## Compositions synchronisées

À l'activation (puis à chaque nouvelle version de l'extension), deux compositions synchronisées sont créées dans Apparence › Éditeur › Compositions, catégorie « Vitrine ». Elles ne sont jamais écrasées : une composition déjà présente sous le même titre est laissée telle quelle.

| Composition | Contenu | Champs remplaçables par page (pattern overrides) |
| --- | --- | --- |
| Vitrine · Appel à l'action (synchronisé) | Sur-titre, titre, texte, bouton principal, bouton « appeler » lié à `phone_link` | Sur-titre, Titre, Texte, Bouton principal |
| Vitrine · Coordonnées (synchronisé) | Carte avec adresse, téléphone, e-mail, horaires et boutons liés | Aucun : tout vient des réglages |

Modifier la composition elle-même change toutes les pages qui l'utilisent ; les champs remplaçables se personnalisent page par page sans désynchroniser le reste (bouton « Réinitialiser » pour revenir au texte d'origine).

## Horaires d'ouverture

Saisis une seule fois dans Réglages › Général › « Coordonnées Vitrine » › **Horaires d'ouverture** (option `vitrine_opening_hours`, `inc/hours.php`), repris par le bloc **Horaires d'ouverture** (compositions Contact et Coordonnées) et par la clé liée `open_status`.

| Saisie | Format accepté |
| --- | --- |
| Un champ par jour | Une ou plusieurs plages : « 9h-12h30, 14h-18h », « 09:00-12:00 / 14:00-18:00 », « 9h à 12h et 14h à 18h ». Vide ou « fermé » : jour de fermeture. « 24h/24 » : ouverture continue. « 18h-0h » : jusqu'à minuit. L'aperçu lu par l'extension s'affiche à droite du champ. |
| Fermetures exceptionnelles | Une par ligne : « 24/12/2026 au 26/12/2026 : Congés de Noël », « 01/01/2027 », ou au format 2027-01-01. Le motif après les deux-points est facultatif. |

Une saisie illisible (« 10h-9h », « 31/02/2026 ») est refusée avec un message, et la saisie précédente est conservée. Le champ texte « Horaires (texte court) » reste disponible pour une phrase libre (pied de page).

| Calcul | Détail |
| --- | --- |
| Heure de référence | Celle du **fuseau du site** (Réglages › Général › Fuseau horaire), jamais celle du visiteur : un visiteur à l'étranger voit l'état réel de la boutique. |
| Côté serveur | Statut calculé au rendu (texte lisible sans JavaScript et par les moteurs) ; état dérivé déclaré en PHP pour l'aperçu de l'éditeur. |
| Côté visiteur | Recalcul à l'affichage, chaque minute et au retour sur l'onglet (API Interactivity, `Intl.DateTimeFormat` avec le fuseau IANA du site, ou son décalage s'il est saisi en UTC+n). Une page servie depuis un cache reste donc juste. |
| Données structurées | `LocalBusiness` avec `openingHoursSpecification` (plages de la semaine et fermetures exceptionnelles en `validFrom` et `validThrough`), une seule fois par page. Option à couper si une extension SEO publie déjà ces horaires. |

Vérifié dans WordPress 6.9.4 avec un visiteur sur le fuseau de New York et le site sur Europe/Paris : ouvert, ferme bientôt, fermé jusqu'au lendemain, fermé le samedi après-midi, fermeture exceptionnelle de Noël avec réouverture le lundi.

## Validation du balisage

Les compositions natives ne contiennent aucun HTML écrit à la main. `src/native.mjs` décrit des arbres de blocs ; `tools/serialize-native.mjs` les passe à `createBlock()` puis `serialize()` de WordPress 6.9 (`@wordpress/blocks` et `@wordpress/block-library` à l'étiquette npm `wp-6.9`) et écrit `src/native/*.html`. Le balisage est donc celui que l'éditeur produirait lui-même.

Le même outil valide ensuite tout ce qui est livré (`parse` puis `validateBlock`) : 29 compositions HTML, 27 compositions natives, 7 pages, 2 compositions synchronisées, 5 gabarits et 2 parties (et une seconde fois les compositions natives telles que copiées dans l'extension), soit 106 fichiers et 2 786 blocs, aucun invalide. Les blocs Vitrine y sont enregistrés depuis leur `block.json` réel. Vérifié aussi dans un WordPress 6.9.4 réel : aucune erreur de validation dans l'éditeur.

```bash
cd design-system/vitrine/tools && npm install && node serialize-native.mjs && cd .. && node build.mjs
```

## Bandeau d'annonce

Pour une fermeture exceptionnelle, une promotion ou une journée portes ouvertes. À placer tout en haut de la page (composition « Bandeau d'annonce », pleine largeur) ou dans une partie de modèle pour l'afficher sur tout le site.

| Réglage | Effet |
|---|---|
| Début | Vide : affiché tout de suite. Sinon masqué jusqu'à cette date et heure (fuseau de Réglages › Général) |
| Fin | Vide : affiché sans limite. Sinon plus du tout rendu à partir de cette date |
| Le visiteur peut le fermer | Croix à droite ; le choix est gardé dans le navigateur (`localStorage`) sous une clé calculée à partir du message et des dates : modifier l'un d'eux réaffiche le bandeau à tous |
| Reste en haut au défilement | `position: sticky` |

Fonctionnement, y compris avec un cache de pages :

1. Le serveur ne rend rien après la date de fin et rend le bandeau avec `hidden` avant la date de début.
2. Un court script placé juste après le bandeau refait le calcul dans le navigateur avant l'affichage : une page mise en cache la veille masque donc un bandeau expiré et montre un bandeau qui vient de commencer, sans saut de mise en page. Ce script ne contient ni `&`, ni `<`, ni guillemets, car les filtres du contenu (`wptexturize`) transforment ces caractères et le rendraient invalide.
3. Le module `view.js` affiche ou masque le bandeau à l'heure exacte si la page reste ouverte, et gère la fermeture : le focus passe au contenu qui suit.

L'éditeur affiche l'état calculé au-dessus du bandeau, qui reste toujours visible pour être modifié : « Affiché sur le site jusqu'au… », « Programmé : affiché à partir du… », « Terminé : le bandeau n'est plus affiché sur le site », ou une erreur si la fin précède le début.

## Compte à rebours

Pour un événement, une ouverture, des portes ouvertes ou la fin d'une offre. Reprend le compte à rebours du héros Mesh sous forme de bloc autonome.

| Réglage | Effet |
|---|---|
| Date et heure | Fuseau de Réglages › Général. Sans date, rien n'est affiché sur le site ; l'éditeur le signale |
| Une fois la date passée | **Afficher le message de fin** (tapé dans le bloc, gras, italique et lien possibles ; sans message, le compteur reste à zéro), **Masquer le bloc**, ou **Laisser le compteur à zéro** |
| Présentation | **Cartes** : une carte par unité, fond tiré de la couleur du texte, donc lisible sur une section claire ou foncée. **Sobre** : grands chiffres séparés par deux points |
| Jours, Secondes | Sans les jours, les heures comptent le total (52 heures) |
| Date en toutes lettres | « Le 13 mars 2027 à 10 h » sous le compteur, dans une balise `time` |

Fonctionnement :

1. Le serveur écrit le temps restant au moment du rendu, l'échéance absolue (`data-vx-target`, en millisecondes) et le comportement choisi. Après l'échéance avec « Masquer le bloc », rien n'est écrit.
2. Le module `view.js` recalcule dès le chargement, puis à chaque changement de seconde de l'horloge (pas de dérive), et se recale quand l'onglet revient au premier plan. Une page servie depuis un cache affiche donc le bon temps restant ; à l'échéance, le message de fin remplace le compteur (ou le bloc disparaît) sans rechargement.
3. Accessibilité : le compteur porte `role="timer"` (non annoncé à chaque seconde par les lecteurs d'écran) et un libellé « Temps restant avant le… » ; le message de fin est annoncé (`role="status"`). Rien n'est animé.

Dans l'éditeur, l'aperçu tourne en direct, l'état de l'échéance est rappelé en tête des réglages et le message de fin reste modifiable dans un cadre pointillé, même avant l'échéance.

## Bandeau de confiance

Rassure en une ligne, sous le héros ou avant le formulaire : note moyenne, labels, garanties. Tout est saisi par l'entreprise et doit pouvoir être vérifié par le visiteur ; la bibliothèque ne fournit aucun avis ni aucune note.

| Élément | Saisie | Règle |
|---|---|---|
| Note moyenne | Bloc **Note moyenne** : note, nombre d'avis, source, lien, date du relevé | Recopier la note telle qu'affichée sur la source, sans arrondir vers le haut, et la mettre à jour (la date du relevé le rappelle au visiteur). Le lien mène à la page publique des avis. |
| Labels et certifications | Groupes de style **Badge** : nom, puis numéro de certificat, organisme ou année de validité | Afficher seulement un label en cours de validité. Les logos officiels (RGE, Qualibat, Artisan d'art, Maître restaurateur) ont des règles d'usage propres à chaque organisme : à vérifier avant d'ajouter une image. |
| Garanties | Liste **Coches** | Garantie décennale : l'assureur et la zone couverte figurent aussi dans les mentions légales et sur les devis. |

Pas de balisage `AggregateRating` : Google n'affiche pas d'étoiles pour les avis qu'une entreprise publie sur son propre site (avis « autodéclarés »), et un balisage injustifié peut entraîner une action manuelle. Les étoiles du bloc sont donc purement visuelles, avec un libellé « Note moyenne : 4,8 sur 5 » pour les lecteurs d'écran ; en mode de contraste forcé, elles prennent la couleur du texte.

## Onglets

Bloc **Onglets** (`vitrine/tabs`) contenant des blocs **Onglet** (`vitrine/tab`). Chaque onglet accepte tous les blocs : colonnes, images, listes, boutons, et même un autre bloc Onglets.

| Réglage | Rôle |
| --- | --- |
| Accordéon sur petit écran | Jamais, sous 480, 600 (par défaut) ou 782 px de large **du bloc** (requête de conteneur : un bloc placé dans une colonne étroite se replie aussi). |
| Alignement des onglets | À gauche, centrés ou pleine largeur (onglets de même largeur). |
| Nom de la barre d'onglets | `aria-label` de la barre, lu par les lecteurs d'écran (« Nos métiers »). |
| Styles | « Soulignés » (trait sous l'onglet actif) ou « Pastilles » (onglets dans une capsule, l'actif en relief). Les onglets trop nombreux pour la largeur défilent horizontalement. |
| Ancre d'un onglet | Réglages › Avancé › Ancre HTML de l'Onglet : un lien `#ancre` ouvre cet onglet, aussi depuis une autre page. Un lien vers un élément situé dans un onglet l'ouvre de même. |

| Comportement | Détail |
| --- | --- |
| Modèle ARIA « Tabs » | Barre `role="tablist"`, onglets `role="tab"` avec `aria-selected` et `aria-controls`, panneaux `role="tabpanel"` reliés par `aria-labelledby`. Un seul onglet est dans l'ordre de tabulation ; flèches gauche et droite (en boucle), Origine et Fin changent d'onglet aussitôt ; Tab mène au contenu du panneau. |
| Accordéon | Sous la largeur choisie, la barre est remplacée par un en-tête bouton (`h3`, `aria-expanded`) devant chaque panneau ; un seul ouvert à la fois, l'en-tête ouvert se referme au clic ; les panneaux deviennent des régions. Le passage d'un mode à l'autre suit le redimensionnement. |
| Avant le script | Mise en page déjà juste (requête de conteneur en CSS) et seul le premier panneau affiché : pas de saut à l'activation. |
| Sans JavaScript | Barre masquée, tous les panneaux visibles, chacun sous son titre. |
| Mouvement | Apparition douce du panneau affiché, supprimée si le visiteur demande moins d'animations. |

Vérifié dans WordPress 6.9.4 : souris, clavier (flèches en boucle, Fin, Tab vers le panneau), ouverture par ancre, accordéon à 390 px (ouverture, fermeture, rôles), retour aux onglets à l'élargissement, affichage sans JavaScript ; dans l'éditeur, changement d'onglet, titre modifié sur place, onglet suivi à la sélection d'un bloc, ajout d'un onglet sur le bloc inséré seul, aucune erreur de validation.

## Simulateur de devis

Bloc **Simulateur de devis** (`vitrine/estimate`) contenant des blocs **Question du simulateur** (`vitrine/estimate-question`). Le visiteur obtient une fourchette de prix, puis l'envoie avec sa demande de devis.

| Type de question | Affichage | Effet sur l'estimation |
| --- | --- | --- |
| Choix unique | Cartes à bouton radio ; la première réponse est cochée au départ | Ajoute le minimum et le maximum de la réponse choisie |
| Choix multiples | Cartes à case à cocher ; aucune cochée au départ | Ajoute ceux de chaque réponse cochée |
| Quantité | Curseur et champ numérique liés, unité (m², pièces, jours), bornes et pas | Quantité multipliée par le prix unitaire minimum et maximum |

| Réglage du simulateur | Rôle |
| --- | --- |
| Forfait minimum et maximum | Montant de base toujours compté (déplacement, préparation) ; « Ce que comprend le forfait » s'affiche sous l'estimation. |
| Arrondi | Minimum arrondi vers le bas, maximum vers le haut (aucun, 10, 50, 100 ou 500) : une fourchette ronde paraît plus honnête qu'un montant au centime. |
| Devise et mention de taxe | « € » et « HT » par défaut ; montants au format français (« 2 400 € »). |
| Prix de chaque réponse | « Inclus », « + 250 € » ou « + 250 à 500 € » sous chaque réponse ; à couper pour n'afficher que le total. |
| Bouton et lien | Vide : le formulaire de contact de la page s'il y en a un, sinon la page dont l'identifiant est « contact ». |

| Comportement | Détail |
| --- | --- |
| Calcul | Au rendu serveur pour les choix de départ (lisible sans JavaScript), puis à chaque changement avec la même formule (API Interactivity). Une quantité hors bornes est ramenée dans les bornes à la sortie du champ. |
| Accessibilité | Chaque question est un `fieldset` avec sa légende ; vrais boutons radio, cases et champ numérique, utilisables au clavier ; la fourchette est une région `aria-live="polite"`, annoncée à chaque changement. |
| Mise en page | Questions à gauche, encadré d'estimation collant à droite à partir de 900 px ; en dessous, une seule colonne et une barre « Votre estimation » collée en bas de l'écran, qui s'arrête sur l'encadré. |
| Transmission | Le bouton place en tête du champ Message du formulaire de contact : « Estimation en ligne : entre 2 600 € et 4 400 € HT », puis une ligne par réponse. Même page : remplissage immédiat, défilement jusqu'au formulaire, curseur dans le message. Autre page : le détail passe par `sessionStorage` (onglet courant seulement, effacé une fois utilisé). Le texte déjà saisi par le visiteur est conservé ; une estimation précédente est remplacée. |

Vérifié dans WordPress 6.9.4 : calcul au rendu et après chaque choix (quantité, choix unique, choix multiples), curseur au clavier, quantité hors bornes, cases restées cochées après les mises à jour, transmission vers la page Contact et sur la même page avec texte du visiteur conservé, barre mobile, aperçu et réglages dans l'éditeur, aucune erreur de validation.

## Carte chargée au clic

Une carte intégrée (Google Maps, OpenStreetMap) dépose des cookies ou transmet l'adresse IP du visiteur dès l'affichage de la page, ce qui demande son consentement préalable (RGPD, recommandations de la CNIL). Le bloc **Carte** (`vitrine/map`, `inc/geocode.php`) n'envoie donc rien tant que le visiteur ne l'a pas demandé.

| Étape | Comportement |
| --- | --- |
| Avant le clic | Illustration de rues dessinée en SVG dans la page, repère, adresse, bouton « Afficher la carte » et mention « La carte est fournie par OpenStreetMap : votre adresse IP lui sera transmise. » L'iframe existe mais sans adresse : aucune requête vers un tiers. |
| Au clic | L'iframe reçoit l'adresse de la carte OpenStreetMap (`export/embed.html`, repère centré, emprise calculée depuis le zoom) et prend le focus clavier. |
| Choix mémorisé | Avec « Se souvenir du choix » (activé par défaut), l'accord est gardé dans le navigateur (`localStorage`, clé `vx-map-consent`) et les cartes suivantes s'affichent directement. Aucun cookie. |
| Sans JavaScript | Bouton masqué ; les liens restent. |
| Toujours présents | Liens « Itinéraire » (Google Maps, nouvel onglet) et « Voir sur OpenStreetMap », utiles aussi au visiteur qui refuse la carte. |

| Localisation de l'adresse | Détail |
| --- | --- |
| Source | Service Nominatim d'OpenStreetMap, appelé **par le serveur WordPress**, jamais par le navigateur du visiteur. |
| Adresse du site | Localisée automatiquement quand l'adresse des Coordonnées Vitrine change (option `vitrine_geo`). |
| Autre adresse | Bouton « Localiser l'adresse » dans les réglages du bloc (route REST `vitrine/v1/geocode`, réservée aux comptes qui peuvent modifier des contenus). |
| Cache | Une requête par adresse, résultat gardé 90 jours (transient), conformément à la politique d'usage de Nominatim. |
| Échec | Message dans les réglages (« Adresse introuvable… », « Service injoignable… ») ; latitude et longitude se saisissent alors à la main. Sans coordonnées, le bloc affiche l'adresse et le lien d'itinéraire, sans bouton. |

Vérifié dans WordPress 6.9.4 : aucune requête vers openstreetmap.org avant le clic, iframe chargée et focus déplacé après, chargement direct au rechargement une fois l'accord mémorisé, affichage sans JavaScript, aperçu dans l'éditeur, route REST (refus pour un visiteur anonyme, erreur 422 pour une adresse inconnue), cache des localisations.

## Formulaire de contact

Bloc natif **Formulaire de contact** (`vitrine/contact-form`), avec des blocs **Champ** (`vitrine/form-field`) et le bloc **Bouton** du cœur réglé en `<button type="submit">` : le bouton d'envoi prend donc les styles Flèche, Contour, Tonal. La disposition est la mise en page Grille native : 2 colonnes dans une carte, 1 sur mobile ; un champ s'étend sur toute la largeur avec Disposition › Largeur (Message, consentement, bouton).

| Champ | Réglages |
| --- | --- |
| Types | Texte court, E-mail, Téléphone, Message (plusieurs lignes), Liste de choix, Case à cocher (consentement, lien autorisé dans l'étiquette) |
| Étiquette | Modifiable dans le canevas ; astérisque automatique si le champ est obligatoire |
| Réglages | Obligatoire, texte d'exemple, choix de la liste (séparés par des virgules), nom technique (déduit de l'étiquette si vide) |

| Côté visiteur | Détail |
| --- | --- |
| Envoi | Sans rechargement (API Interactivity, point REST `vitrine/v1/contact`) ; sans JavaScript, envoi classique par `admin-post.php` et message affiché au retour sur la page |
| Validation | Messages du navigateur dans la langue du visiteur, reliés au champ (`aria-describedby`, `aria-invalid`), curseur placé sur le premier champ à corriger ; l'erreur disparaît dès que le champ est corrigé ; le serveur revalide tout (e-mail, téléphone, choix de la liste, longueur) |
| Après envoi | Le formulaire laisse place au message de confirmation, qui reçoit le focus (annoncé par les lecteurs d'écran) |

| Côté site | Détail |
| --- | --- |
| Destinataire | E-mail des Coordonnées Vitrine (Réglages › Général), sinon e-mail d'administration ; jamais écrit dans la page. Réponse directe à l'expéditeur (`Reply-To`). |
| Messages | Chaque envoi est aussi enregistré dans le menu **Messages** de l'administration (lecture seule), avec l'adresse de réponse, la page d'origine et l'état de l'e-mail (« Échec » si le serveur n'a pas pu l'envoyer : rien n'est perdu) |
| Sécurité | Configuration du formulaire signée au rendu (`wp_hash`) : seuls les champs imprimés par le serveur sont acceptés ; valeurs nettoyées et échappées |
| Antispam | Champ piège invisible, délai minimal de 3 secondes, 5 envois par adresse IP et par tranche de 10 minutes ; un robot reçoit une fausse confirmation |

Vérifié dans WordPress 6.9.4 : envoi avec et sans JavaScript, jeton falsifié refusé, champ inventé ignoré, limite d'envois, enregistrement quand l'e-mail échoue.

Pour l'envoi des e-mails, WordPress utilise la fonction `mail()` de l'hébergeur ; une extension SMTP (par exemple WP Mail SMTP) améliore la délivrabilité sans rien changer au formulaire.

## Limites connues

- Les 29 compositions HTML restent modifiables dans le code seulement. Toutes les sections sans équivalent dans les blocs de base ont désormais une version native : défilement de logos, carrousel, grille bento, récit au défilement et galerie filtrable.
- Le formulaire ne gère pas l'envoi de fichiers ni les champs conditionnels.
- Les polices sont limitées au sous-ensemble latin (français, anglais et langues d'Europe de l'Ouest).
- Le paquet de démonstration (`dist/vitrine.bundle.css`, hors WordPress) charge toujours les polices depuis Google Fonts.
