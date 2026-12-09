# Animations

Toutes les animations sont déclaratives : un attribut `data-vx-*` ou une classe suffit (dans WordPress, le panneau « Animation » de l'éditeur écrit ces attributs au rendu ; les anciennes classes `vx-reveal`, `vx-split`… restent converties au chargement), le runtime `window.Vitrine` (bundle.js, environ 16 ko non minifié, sans dépendance) branche les comportements. `Vitrine.init(racine)` est idempotent : rappelez-le après avoir injecté du contenu.

## Entrées au défilement

| Attribut ou classe | Effet | Réglages |
| --- | --- | --- |
| `data-vx-reveal` | Fondu montant de 28px | `--i` : rang dans la cascade (90 ms par cran) ; `--vx-delay` : retard propre |
| `data-vx-reveal="blur"` | Sortie de flou (14px) | |
| `data-vx-reveal="scale"` | Zoom de 92 % à 100 % | |
| `data-vx-reveal="left"` / `"right"` | Glissement latéral de 40px | |
| `data-vx-reveal="mask"` | Masque vertical (images), par `mask-size` et non `clip-path`, pour rester détectable par IntersectionObserver | |
| `data-vx-reveal="wipe"` | Balayage horizontal | |
| `data-vx-stagger` | Sur un conteneur : chaque enfant reçoit `data-vx-reveal` (valeur de l'attribut) et son rang `--i` | |
| `data-vx-split` | Titre découpé mot à mot, chaque mot monte de son masque | 55 ms par mot, `<em>` conservé |
| `.vx-lines` | Lignes de titre montées une à une | `--i` sur chaque ligne |
| `.vx-rule-draw` | Filet tracé de gauche à droite | |
| `data-vx-inview` | Ajoute seulement `is-in` (pour vos propres transitions) | |
| `data-vx-count="1240"` | Compteur de 0 à la valeur, format local | `data-vx-duration` en ms ; décimales déduites |

## Pointeur

| Attribut ou classe | Effet |
| --- | --- |
| `data-vx-tilt="10"` | Inclinaison 3D vers le curseur, angle maximal en degrés ; ajouter `<span class="vx-glare">` pour le reflet |
| `data-vx-spotlight` | Halo à la couleur d'accent qui suit le curseur (variables `--mx`, `--my`) |
| `data-vx-magnetic="0.3"` | L'élément est attiré par le curseur (facteur 0 à 1) |
| `.vx-btn--ripple` | Ondulation Material au clic |
| `.vx-btn--shine` | Reflet qui traverse le bouton au survol |
| `.vx-btn--fill` | Remplissage depuis le bas au survol |
| `.vx-btn--draw` | Contour tracé au survol |
| `.vx-zoom` | Zoom lent (1,2 s) de la `.vx-media` enfant |

## Composants interactifs

| Attribut | Rôle |
| --- | --- |
| `data-vx-switcher` | Génère les 9 boutons de style pour la section suivante (démo, aperçus) |
| `data-vx-carousel="6000"` | Carrousel automatique, durée en ms ; enfants `.vx-carousel__track`, `.vx-carousel__dots`, `[data-vx-prev]`, `[data-vx-next]` |
| `data-vx-filter` | Puces `[data-filter]` qui filtrent les `[data-cat]` de la grille suivante |
| `data-vx-billing` | Interrupteur `role="switch"` qui échange `data-vx-month` / `data-vx-year` des prix |
| `data-vx-story` | Étapes `[data-vx-step]` et scènes `[data-vx-scene]` synchronisées au milieu de l'écran |
| `data-vx-progress` | Variable `--p` de 0 à 1 selon le défilement (de la page, ou du `[data-vx-scroller]` parent) |
| `data-vx-nav` | Classe `is-scrolled` après 8px, burger `.vx-burger` qui ouvre `.vx-navpanel` |
| `data-vx-form` + `data-vx-demo` | Confirmation animée sans envoi (démo uniquement) |
| `data-vx-countdown="2027-06-12T18:00:00+02:00"` | Compte à rebours, cibles `[data-d] [data-h] [data-m] [data-s]` |
| `data-vx-replay="#id"` | Bouton qui rejoue les animations d'un bloc |
| `data-vx-scroller` | Conteneur défilant qui sert de référence aux observateurs (aperçus, sections en cadre) |

## Boucles ambiantes (CSS seul)

Aurore (22 s), maillage (18 s), bandeau défilant (`--vx-speed`, 32 s), bordure conique (6 s), pastille tournante (16 s), point « en direct » (1,8 s), curseur de terminal (1 s). Toutes s'arrêtent avec `prefers-reduced-motion`.

## API JavaScript

```js
Vitrine.init(document.querySelector('#nouvelle-section')); // brancher un contenu ajouté
Vitrine.setStyle('#tarifs', 'dark');                       // changer de style et rejouer
Vitrine.replay('#chiffres');                               // rejouer révélations et compteurs
Vitrine.styles;                                            // ['minimal', 'swiss', …]
```
