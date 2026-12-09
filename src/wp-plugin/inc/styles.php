<?php
/**
 * Styles de section (9 styles Vitrine) et styles de bloc, décrits en données theme.json
 * (style_data, WordPress 6.6+). Ils apparaissent dans le panneau Styles de chaque bloc et
 * se modifient dans l'éditeur de site, Styles > Blocs.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	foreach ( vitrine_blocks_data( 'block-styles.json' ) as $style ) {
		register_block_style( $style['blockTypes'], array(
			'name'       => $style['name'],
			'label'      => $style['label'],
			'style_data' => $style['style_data'],
		) );
	}
} );
