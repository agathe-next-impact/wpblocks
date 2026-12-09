<?php
/**
 * Feuilles de style en façade et dans l'éditeur (iframe).
 *
 * Le script d'animation n'est chargé que sur les pages qui en ont besoin : inc/motion.php
 * l'ajoute dès qu'un bloc rendu porte une animation (attribut vxMotion, classe vx-*, section HTML).
 * Dans l'éditeur, il n'est jamais chargé : les textes restent intacts et modifiables.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	wp_register_script( 'vitrine', VITRINE_BLOCKS_URL . 'assets/vitrine.js', array(), VITRINE_BLOCKS_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
} );

add_action( 'enqueue_block_assets', function () {
	$base = VITRINE_BLOCKS_URL . 'assets/';
	wp_enqueue_style( 'vitrine-tokens', $base . 'vitrine-tokens.css', array(), VITRINE_BLOCKS_VERSION );
	wp_enqueue_style( 'vitrine', $base . 'vitrine.css', array( 'vitrine-tokens' ), VITRINE_BLOCKS_VERSION );
	if ( is_admin() ) {
		// Repères d'animation dans le canevas de l'éditeur (iframe).
		wp_enqueue_style( 'vitrine-editor-canvas', $base . 'vitrine-editor-canvas.css', array(), VITRINE_BLOCKS_VERSION );
	}
} );

/** Panneau « Animation » de l'éditeur (JavaScript sans compilation, dépendances du cœur). */
add_action( 'enqueue_block_editor_assets', function () {
	wp_enqueue_script(
		'vitrine-editor',
		VITRINE_BLOCKS_URL . 'assets/vitrine-editor.js',
		array( 'wp-hooks', 'wp-compose', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-blocks', 'wp-data', 'wp-core-data', 'wp-i18n' ),
		VITRINE_BLOCKS_VERSION,
		true
	);
} );

/** Classe vx-js au plus tôt, seulement si le script sera chargé : sinon rien n'est masqué. */
add_action( 'wp_footer', function () {
	if ( wp_script_is( 'vitrine', 'enqueued' ) && ! did_action( 'vitrine_head_flag' ) ) {
		echo "<script>document.documentElement.classList.add('vx-js');</script>\n";
	}
}, 1 );
add_action( 'wp_head', function () {
	if ( wp_script_is( 'vitrine', 'enqueued' ) ) {
		do_action( 'vitrine_head_flag' );
		echo "<script>document.documentElement.classList.add('vx-js');</script>\n";
	}
}, 1 );
