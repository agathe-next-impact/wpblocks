<?php
/**
 * Motif de fond d'un bloc Groupe : grille, points, croisillons, halo ou fondu.
 *
 * Un Groupe-section porte déjà un style de section (is-style-vx-*) et WordPress n'accepte qu'un
 * style par bloc : le motif est donc un attribut à part, vxBackdrop, réglé dans le panneau
 * « Motif de fond ». La fonction save n'est pas modifiée ; ce filtre ajoute au rendu les classes
 * has-vx-backdrop et has-vx-backdrop-{motif}, dessinées en CSS pur (vitrine.css, pseudo-élément
 * ::after, sous le contenu). Aucun script.
 */

defined( 'ABSPATH' ) || exit;

const VITRINE_BACKDROPS = array( 'grid', 'dots', 'cross', 'halo', 'fade' );

add_filter( 'register_block_type_args', function ( $args, $name ) {
	if ( 'core/group' === $name ) {
		$args['attributes']['vxBackdrop'] = array( 'type' => 'string' );
	}
	return $args;
}, 10, 2 );

add_filter( 'render_block_core/group', function ( $content, $block ) {
	$motif = isset( $block['attrs']['vxBackdrop'] ) ? (string) $block['attrs']['vxBackdrop'] : '';
	if ( '' === $content || ! in_array( $motif, VITRINE_BACKDROPS, true ) ) {
		return $content;
	}
	$tags = new WP_HTML_Tag_Processor( $content );
	if ( $tags->next_tag() ) {
		$tags->add_class( 'has-vx-backdrop' );
		$tags->add_class( 'has-vx-backdrop-' . $motif );
		$content = $tags->get_updated_html();
	}
	return $content;
}, 10, 2 );
