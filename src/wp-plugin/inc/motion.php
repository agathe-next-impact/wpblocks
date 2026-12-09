<?php
/**
 * Animations déclarées dans le panneau « Animation » de l'éditeur.
 *
 * L'éditeur enregistre un attribut de bloc, vxMotion, et ne touche jamais au balisage enregistré
 * (fonction save inchangée : aucun risque de bloc invalide). Au rendu, ce filtre traduit
 * l'attribut en attributs data-vx-* sur la première balise du bloc, lus par vitrine.js.
 *
 * vxMotion = {
 *   reveal:  fade | blur | scale | left | right | mask | wipe   apparition au défilement
 *   delay:   0 à 1200                                            retard en millisecondes
 *   split:   true                                                titre découpé mot à mot
 *   stagger: fade | blur | scale | left | right                  enfants en cascade
 *   count:   true                                                le premier nombre compte
 *   hover:   spotlight | tilt | magnetic | zoom                   effet au survol
 * }
 */

defined( 'ABSPATH' ) || exit;

const VITRINE_REVEALS = array( 'fade', 'blur', 'scale', 'left', 'right', 'mask', 'wipe' );
const VITRINE_HOVERS  = array( 'spotlight', 'tilt', 'magnetic', 'zoom' );

/** Déclare l'attribut côté serveur : rendu dynamique, API REST et validation des attributs. */
add_filter( 'register_block_type_args', function ( $args, $name ) {
	if ( ! isset( $args['attributes'] ) || ! is_array( $args['attributes'] ) ) {
		$args['attributes'] = array();
	}
	$args['attributes']['vxMotion'] = array( 'type' => 'object' );
	return $args;
}, 10, 2 );

/** Traduit vxMotion en attributs data-vx-*, puis charge le script si la page en a besoin. */
add_filter( 'render_block', function ( $content, $block ) {
	if ( '' === $content || is_admin() ) {
		return $content;
	}
	$motion = isset( $block['attrs']['vxMotion'] ) && is_array( $block['attrs']['vxMotion'] ) ? $block['attrs']['vxMotion'] : array();

	if ( $motion ) {
		$tags = new WP_HTML_Tag_Processor( $content );
		if ( $tags->next_tag() ) {
			$reveal = isset( $motion['reveal'] ) && in_array( $motion['reveal'], VITRINE_REVEALS, true ) ? $motion['reveal'] : '';
			if ( $reveal ) {
				$tags->set_attribute( 'data-vx-reveal', 'fade' === $reveal ? '' : $reveal );
			}
			$stagger = isset( $motion['stagger'] ) && in_array( $motion['stagger'], VITRINE_REVEALS, true ) ? $motion['stagger'] : '';
			if ( $stagger ) {
				$tags->set_attribute( 'data-vx-stagger', 'fade' === $stagger ? '' : $stagger );
			}
			if ( ! empty( $motion['split'] ) ) {
				$tags->set_attribute( 'data-vx-split', '' );
			}
			if ( ! empty( $motion['count'] ) ) {
				$tags->add_class( 'vx-count' );
			}
			$hover = isset( $motion['hover'] ) && in_array( $motion['hover'], VITRINE_HOVERS, true ) ? $motion['hover'] : '';
			if ( $hover ) {
				$tags->set_attribute( 'data-vx-' . $hover, '' );
			}
			$delay = isset( $motion['delay'] ) ? max( 0, min( 2000, (int) $motion['delay'] ) ) : 0;
			if ( $delay ) {
				$style = (string) $tags->get_attribute( 'style' );
				$tags->set_attribute( 'style', rtrim( $style, '; ' ) . ( $style ? ';' : '' ) . '--vx-delay:' . $delay . 'ms' );
			}
			$content = $tags->get_updated_html();
		}
	}

	// Script à la demande : animation déclarée, classe vx-* (compositions natives) ou section HTML.
	if ( $motion || false !== strpos( $content, 'data-vx' ) || preg_match( '/class="(?:[^"]*\s)?vx(?:-host|-reveal[\w-]*|-split|-stagger|-count|-billing|-spotlight|-tilt|-magnetic)?[\s"]/', $content ) ) {
		wp_enqueue_script( 'vitrine' );
	}
	return $content;
}, 10, 2 );
