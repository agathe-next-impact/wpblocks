<?php
/**
 * Blocs sur mesure (dossier blocks/) : Compteur, Tarifs et Prix, Défilement continu, Carrousel,
 * Galerie filtrable et son Élément, Avant / après, Horaires d'ouverture, Carte chargée au clic, Simulateur de devis et ses Questions, Onglets et Onglet, Frise chronologique, Liste à aperçu et ses Lignes, Bandeau d'annonce, Compte à rebours, Note moyenne, Formulaire de contact et ses Champs.
 * Rendu serveur (render.php) + module d'interactivité (view.js, API Interactivity de WordPress).
 */

defined( 'ABSPATH' ) || exit;

add_filter( 'block_categories_all', function ( $categories ) {
	array_unshift( $categories, array( 'slug' => 'vitrine', 'title' => 'Vitrine', 'icon' => null ) );
	return $categories;
} );

add_action( 'init', function () {
	foreach ( glob( VITRINE_BLOCKS_DIR . '/blocks/*/block.json' ) as $json ) {
		register_block_type( dirname( $json ) );
	}
} );

/**
 * Catégories d'un élément de galerie : « Maisons, Bureaux » devient
 * array( 'maisons' => 'Maisons', 'bureaux' => 'Bureaux' ). La clé sert au filtrage,
 * le libellé au bouton de filtre.
 */
function vitrine_gallery_tags( $text ) {
	$tags = array();
	foreach ( explode( ',', (string) $text ) as $label ) {
		$label = trim( wp_strip_all_tags( $label ) );
		$key   = sanitize_title( $label );
		if ( '' !== $key && ! isset( $tags[ $key ] ) ) {
			$tags[ $key ] = $label;
		}
	}
	return $tags;
}

/* État dérivé de la galerie, calculé aussi au rendu serveur (HTML juste avant tout JavaScript). */
add_action( 'init', function () {
	wp_interactivity_state( 'vitrine/gallery', array(
		'isPressed' => function () {
			$ctx = wp_interactivity_get_context();
			return ( $ctx['active'] ?? '*' ) === ( $ctx['key'] ?? '' ) ? 'true' : 'false';
		},
		'isHidden'  => function () {
			$ctx    = wp_interactivity_get_context();
			$active = $ctx['active'] ?? '*';
			return '*' !== $active && ! in_array( $active, (array) ( $ctx['tags'] ?? array() ), true );
		},
	) );
} );
