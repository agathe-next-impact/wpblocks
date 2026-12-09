<?php
/**
 * Plugin Name:       Vitrine Blocks
 * Description:       29 sections de site vitrine animées et 8 sections en blocs natifs éditables (héros, services, tarifs, galerie, FAQ, contact…) en 9 styles : Minimal, Swiss, Material, Bento, Éditorial, Scroll storytelling, Dark mode, Aurora, Mesh gradient.
 * Version:           1.1.0
 * Requires at least: 6.6
 * Requires PHP:      7.4
 * License:           GPL-2.0-or-later
 * Text Domain:       vitrine-blocks
 */

defined( 'ABSPATH' ) || exit;

define( 'VITRINE_BLOCKS_VERSION', '1.1.0' );

/** Les 9 styles, proposés comme variations du bloc Groupe. */
function vitrine_blocks_styles() {
	return array(
		'minimal' => 'Minimal',
		'swiss' => 'Swiss',
		'material' => 'Material',
		'bento' => 'Bento',
		'editorial' => 'Éditorial',
		'story' => 'Scroll storytelling',
		'dark' => 'Dark mode',
		'aurora' => 'Aurora',
		'mesh' => 'Mesh gradient',
	);
}

/**
 * Feuilles de style en façade comme dans l'éditeur (iframe).
 * Le script n'est chargé qu'en façade : dans l'éditeur, les textes restent intacts et modifiables
 * (le découpage des titres en mots et les compteurs ne s'y appliquent pas).
 */
add_action( 'enqueue_block_assets', function () {
	$base = plugin_dir_url( __FILE__ ) . 'assets/';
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

add_action( 'init', function () {
	foreach ( vitrine_blocks_styles() as $slug => $label ) {
		register_block_style( 'core/group', array( 'name' => 'vx-' . $slug, 'label' => 'Vitrine · ' . $label ) );
	}

	register_block_pattern_category( 'vitrine', array( 'label' => 'Vitrine' ) );
	register_block_pattern_category( 'vitrine-heros', array( 'label' => 'Vitrine · Héros' ) );
	register_block_pattern_category( 'vitrine-sections', array( 'label' => 'Vitrine · Sections' ) );
	register_block_pattern_category( 'vitrine-signature', array( 'label' => 'Vitrine · Mises en page signature' ) );
	register_block_pattern_category( 'vitrine-micro', array( 'label' => 'Vitrine · Micro-animations' ) );
	register_block_pattern_category( 'vitrine-natifs', array( 'label' => 'Vitrine · Blocs natifs (éditables)' ) );

	$manifest = json_decode( file_get_contents( __DIR__ . '/patterns.json' ), true );
	if ( ! is_array( $manifest ) ) {
		return;
	}
	foreach ( $manifest as $p ) {
		$file = __DIR__ . '/patterns/' . basename( $p['file'] );
		if ( ! is_readable( $file ) ) {
			continue;
		}
		register_block_pattern( $p['slug'], array(
			'title'         => $p['title'],
			'description'   => $p['description'],
			'categories'    => $p['categories'],
			'content'       => file_get_contents( $file ),
			'viewportWidth' => $p['viewportWidth'],
			'keywords'      => array( 'vitrine', $p['style'] ),
		) );
	}
} );
