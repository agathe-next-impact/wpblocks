=== Vitrine Blocks ===
Requires at least: {{REQUIRES}}
Tested up to: 6.9
Stable tag: {{VERSION}}
License: GPLv2 or later

Sections de site vitrine animées en 9 styles, construites sur les fonctions natives de WordPress.

== Ce que l'extension ajoute ==
* Préréglages (couleurs, polices locales, tailles fluides, espacements, ombres) dans la couche « défaut » de theme.json,
  disponibles avec n'importe quel thème. Les préréglages de WordPress sont conservés.
* 9 styles de section (Groupe, Colonnes, Colonne, Couverture) : Minimal, Swiss, Material, Bento, Éditorial,
  Storytelling, Sombre, Aurora, Mesh. Décrits en données theme.json : modifiables dans l'éditeur de site,
  Styles > Blocs > Groupe.
* Styles de bloc : Bouton (Contour, Tonal, Flèche), Groupe et Colonne (Carte), Paragraphe (Sur-titre, Accroche,
  Atténué), Liste (Coches), Citation (Témoignage). Ils s'adaptent au style de la section qui les contient.
* {{COUNT_NATIVE}} compositions en blocs natifs (catégorie « Vitrine · Blocs natifs »), {{COUNT_PAGES}} pages complètes proposées à la création d’une page, et {{COUNT_HTML}} compositions HTML.
* 22 blocs sur mesure : Bandeau d'annonce, Compte à rebours, Note moyenne, Liste à aperçu, Ligne à aperçu, Frise chronologique, Compteur animé, Tarifs mensuel ou annuel, Prix, Défilement continu, Carrousel, Galerie filtrable, Élément de galerie, Avant / après, Horaires d'ouverture, Carte chargée au clic, Simulateur de devis, Question du simulateur, Onglets, Onglet, Formulaire de contact, Champ.
* Formulaire de contact natif : envoi sans rechargement, e-mail à l'adresse des Coordonnées, messages enregistrés dans le menu « Messages », antispam sans service externe.
* Coordonnées et mentions légales (raison sociale, SIRET, hébergeur, directeur de la publication, médiateur…) saisies une fois (Réglages › Général) et liées aux blocs par l'API Block Bindings.
* 2 compositions synchronisées avec champs remplaçables par page.
* Structure de chaque composition verrouillée (templateLock « all ») : contenus et apparence modifiables, blocs ni ajoutés, ni déplacés, ni supprimés.

== Thème compagnon ==
Le thème bloc « Vitrine » (dossier vitrine-theme) redéclare les mêmes préréglages pour les rendre modifiables,
embarque les polices, et propose les 9 ambiances en variations de style du site entier, plus « Minimal nuit ».

== Installation ==
1. Compresser le dossier vitrine-blocks en .zip, puis Extensions > Ajouter > Téléverser, et activer.
2. Facultatif : compresser vitrine-theme, Apparence > Thèmes > Ajouter > Téléverser, et activer.

== Changer de style ==
Sélectionner le Groupe de la section, panneau Styles, choisir un style. Pour tout le site avec le thème Vitrine :
Apparence > Éditeur > Styles > Parcourir les styles.

== Animations ==
Classes vx-reveal, vx-split, vx-count, vx-stagger… (voir la documentation). prefers-reduced-motion est respecté.
