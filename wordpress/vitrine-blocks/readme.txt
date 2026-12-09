=== Vitrine Blocks ===
Requires at least: 6.6
Tested up to: 6.9
Stable tag: 1.1.0
License: GPLv2 or later

29 sections de site vitrine animées et 8 sections en blocs natifs éditables, en 9 styles.

== Installation ==
1. Copier le dossier vitrine-blocks dans wp-content/plugins/ (ou le zipper et l'envoyer par Extensions > Ajouter).
2. Activer « Vitrine Blocks ».
3. Dans l'éditeur : Insérer (+) > Compositions > Vitrine.

== Changer de style ==
Chaque composition est un bloc Groupe pleine largeur. Sélectionnez ce Groupe, puis Styles dans la barre latérale :
Minimal, Swiss, Material, Bento, Éditorial, Scroll storytelling, Dark mode, Aurora, Mesh gradient.

== Deux familles de compositions ==
1. Vitrine · Blocs natifs (éditables) : 8 sections (Héros, Services, Chiffres clés, Témoignages, Tarifs, FAQ, Appel à l'action, Contact)
   construites uniquement avec des blocs de base. Chaque titre, paragraphe, bouton, question ou prix se modifie
   directement dans l'éditeur, comme n'importe quel contenu WordPress.
2. Les autres catégories : 29 sections complètes dans un bloc HTML personnalisé. Rendu et animations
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
