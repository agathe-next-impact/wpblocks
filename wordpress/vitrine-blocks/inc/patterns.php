<?php
/** Compositions : catégories et enregistrement depuis data/patterns.json. */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	$categories = array(
		'vitrine'           => 'Vitrine',
		'vitrine-natifs'    => 'Vitrine · Blocs natifs (éditables)',
		'vitrine-heros'     => 'Vitrine · Héros (HTML)',
		'vitrine-sections'  => 'Vitrine · Sections (HTML)',
		'vitrine-signature' => 'Vitrine · Mises en page signature (HTML)',
		'vitrine-micro'     => 'Vitrine · Micro-animations (HTML)',
	);
	foreach ( $categories as $slug => $label ) {
		register_block_pattern_category( $slug, array( 'label' => $label ) );
	}

	foreach ( vitrine_blocks_data( 'patterns.json' ) as $p ) {
		$file = VITRINE_BLOCKS_DIR . '/patterns/' . basename( $p['file'] );
		if ( ! is_readable( $file ) ) {
			continue;
		}
		$args = array(
			'title'         => $p['title'],
			'description'   => $p['description'],
			'categories'    => $p['categories'],
			'content'       => file_get_contents( $file ),
			'viewportWidth' => $p['viewportWidth'],
			'keywords'      => array( 'vitrine', $p['style'] ),
		);
		if ( ! empty( $p['blockTypes'] ) ) {
			$args['blockTypes'] = $p['blockTypes'];
		}
		register_block_pattern( $p['slug'], $args );
	}
} );
