# Les 9 styles

Chaque style redéfinit les variables `--v-*` (fond, encre, accent, rayons, familles, ombres) et, quand c'est nécessaire, quelques règles de structure (cartes sans cadre en Swiss et Éditorial, verre dépoli en Aurora et Mesh). Activez-le par `data-vx="…"` sur la section, ou dans WordPress par le style « Vitrine · … » du Groupe.

## Minimal · `minimal`

Blanc `paper`, encre `ink`, aucune couleur d'accent : le bouton plein est noir. Titres en Inter Tight 400 à 500 très serrés, accent en italique Fraunces grise (`ink-muted`). Cartes à filet `line`, rayon `radius-md`. Mouvements : titre mot à mot, masque d'image, soulignements. **À utiliser** quand les photos font le travail.

## Swiss · `swiss`

Papier `swiss-paper`, encre `swiss-ink`, rouge `swiss-red`. Grille de 12 colonnes, titres Inter Tight 800 à approche −0,055em, aucun rayon, filets de 2px, boutons en capitales. Les cartes deviennent des colonnes coiffées d'un filet qui passe au rouge au survol. **À utiliser** pour une institution, une agence de design, un programme culturel.

## Material · `material`

Surfaces `m3-surface` et `m3-surface-container`, primaire `m3-primary`, conteneur tonal `m3-primary-container`. Roboto Flex, boutons pilule, chips à angles doux, champs à soulignement. Élévations `shadow-m1` au repos et `shadow-m3` au survol, ondulation au clic (`vx-btn--ripple`). **À utiliser** pour une application, un service en ligne, une plateforme de réservation.

## Bento · `bento`

Fond `bento-ground` visible entre les tuiles, tuiles `bento-tile` à rayon `radius-xl`, trois couleurs d'appoint : `bento-lime` (appel à l'action), `bento-coral` (chiffre clé), `bento-sky` (ambiance). Le texte sur lime et corail est toujours `bento-on-color`. **À utiliser** quand il faut montrer beaucoup d'informations courtes d'un coup d'œil.

## Éditorial · `editorial`

Papier `ed-paper`, encre `ed-ink`, rouge d'imprimerie `ed-accent`. Titres Fraunces 400, texte courant Newsreader, lettrines, filets de 1px, colonnes. Pas de cartes : des filets. Boutons en petites capitales sans empattement. **À utiliser** pour un restaurant, une cave, un média, une page « Notre histoire ».

## Scroll storytelling · `story`

Papier `story-paper`, fil rouge `story-accent`, trois panneaux de chapitre `story-panel-1` à `story-panel-3`. Titres Fraunces, numéros de chapitre en italique. Ce style s'appuie sur le défilement : `data-vx-progress` (variable `--p`), `data-vx-story` (étapes et scènes). **À utiliser** pour raconter une fabrication, une histoire familiale, un engagement.

## Dark mode · `dark`

Nuit `night-0` à `night-2`, encre `night-ink`, accent acide `night-acid`. Grille de fond en fondu, halo qui suit le curseur, halo `shadow-glow` au survol, touches clavier `.vx-kbd`, terminal. Identique dans les thèmes clair et sombre. **À utiliser** pour un studio technique, un logiciel, la cybersécurité, le jeu vidéo.

## Aurora · `aurora`

Ciel `aurora-night`, trois rubans `aurora-green`, `aurora-teal`, `aurora-rose` floutés à 48px qui dérivent en 22 s. Cartes en verre dépoli (`aurora-glass`, `aurora-line`, flou 18px). Titres légers (300) avec italique serif verte. **À utiliser** pour le bien-être, le sommeil, la santé, une néobanque, un événement de nuit.

## Mesh gradient · `mesh`

Base `mesh-base` et quatre nœuds `mesh-peach`, `mesh-butter`, `mesh-mint`, `mesh-rose` dont les positions sont des propriétés CSS animées en 18 s. Titres Bricolage Grotesque 700 avec italique Fraunces, cartes translucides `mesh-card`. **À utiliser** pour un festival, un lancement, une marque de cosmétique ou de mode.

## Combiner les styles sur une page

Un site garde en général un style principal et un style d'appui (par exemple Minimal partout, Dark pour le pied de page ; ou Éditorial partout, Bento pour la section « Pourquoi nous »). Au-delà de deux styles, la page perd sa cohérence.
