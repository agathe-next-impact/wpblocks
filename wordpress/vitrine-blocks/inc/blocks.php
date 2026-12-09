<?php
/**
 * Blocs sur mesure (dossier blocks/) : Compteur, Tarifs et Prix, Défilement continu, Carrousel.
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
