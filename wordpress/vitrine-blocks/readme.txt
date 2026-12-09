=== Vitrine Blocks ===
Requires at least: 6.5
Tested up to: 6.9
Stable tag: 1.0.0
License: GPLv2 or later

29 sections de site vitrine animées, en 9 styles.

== Installation ==
1. Copier le dossier vitrine-blocks dans wp-content/plugins/ (ou le zipper et l'envoyer par Extensions > Ajouter).
2. Activer « Vitrine Blocks ».
3. Dans l'éditeur : Insérer (+) > Compositions > Vitrine.

== Changer de style ==
Chaque composition est un bloc Groupe pleine largeur. Sélectionnez ce Groupe, puis Styles dans la barre latérale :
Minimal, Swiss, Material, Bento, Éditorial, Scroll storytelling, Dark mode, Aurora, Mesh gradient.

== Modifier le contenu ==
Le contenu est un bloc HTML personnalisé : textes, liens et images se modifient dans le code du bloc.
Remplacez un <div class="vx-media"> par <div class="vx-media"><img src="..." alt="..."></div> pour mettre une photo.

== Formulaire de contact ==
La composition Contact fournit le style (.vx-form, .vx-field). Branchez-la sur votre extension de formulaire
(action du formulaire) ou reprenez ces classes dans le gabarit de votre extension.

== Animations ==
Tout est piloté par des attributs data-vx-* (voir README du système de design). prefers-reduced-motion est respecté.
