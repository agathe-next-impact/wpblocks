<?php
/**
 * Feuilles de style en façade et dans l'éditeur (iframe). Le script n'est chargé qu'en façade :
 * dans l'éditeur, les textes restent intacts et modifiables.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'enqueue_block_assets', function () {
	$base = VITRINE_BLOCKS_URL . 'assets/';
	wp_enqueue_style( 'vitrine-tokens', $base . 'vitrine-tokens.css', array(), VITRINE_BLOCKS_VERSION );
	wp_enqueue_style( 'vitrine', $base . 'vitrine.css', array( 'vitrine-tokens' ), VITRINE_BLOCKS_VERSION );
	if ( is_admin() ) {
		return;
	}
	wp_enqueue_script( 'vitrine', $base . 'vitrine.js', array(), VITRINE_BLOCKS_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
} );

/** Ajoute la classe vx-js au plus tôt pour éviter un flash de contenu avant les révélations. */
add_action( 'wp_head', function () {
	echo "<script>document.documentElement.classList.add('vx-js');</script>\n";
}, 1 );
