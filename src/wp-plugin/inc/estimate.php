<?php
/**
 * Simulateur de devis : mise en forme des montants (identique à view.js) et calcul initial
 * côté serveur, pour que l'estimation des choix par défaut soit lisible sans JavaScript.
 *
 * @package VitrineBlocks
 */

defined( 'ABSPATH' ) || exit;

/** « 2 400 € » : espace fine insécable entre les milliers, espace insécable avant le symbole. */
function vitrine_money( $n, $currency = '€' ) {
	return number_format( (float) $n, 0, ',', "\u{202F}" ) . "\u{00A0}" . $currency;
}

/** Arrondit une fourchette : minimum vers le bas, maximum vers le haut. */
function vitrine_round_range( $min, $max, $round ) {
	$round = max( 1, (float) $round );
	return array( floor( $min / $round ) * $round, ceil( $max / $round ) * $round );
}

/** « Entre 2 400 € et 3 100 € HT » ou « 2 400 € HT ». */
function vitrine_range_text( $min, $max, $currency, $tax ) {
	$tax = '' !== trim( (string) $tax ) ? ' ' . trim( $tax ) : '';
	if ( abs( $max - $min ) < 0.5 ) {
		return vitrine_money( $min, $currency ) . $tax;
	}
	/* translators: 1: montant minimum, 2: montant maximum */
	return sprintf( __( 'Entre %1$s et %2$s', 'vitrine-blocks' ), vitrine_money( $min, $currency ), vitrine_money( $max, $currency ) ) . $tax;
}

/** Indication de prix d'une réponse : « Inclus », « + 250 € », « + 300 à 600 € ». */
function vitrine_price_hint( $min, $max, $currency ) {
	$min = (float) $min;
	$max = max( $min, (float) $max );
	if ( 0.0 === $min && 0.0 === $max ) {
		return __( 'Inclus', 'vitrine-blocks' );
	}
	if ( $min === $max ) {
		return '+ ' . vitrine_money( $min, $currency );
	}
	/* translators: 1: montant minimum, 2: montant maximum */
	return '+ ' . sprintf( __( '%1$s à %2$s', 'vitrine-blocks' ), number_format( $min, 0, ',', "\u{202F}" ), vitrine_money( $max, $currency ) );
}

/** Réponses d'une question, nettoyées. */
function vitrine_estimate_options( $attrs ) {
	$out = array();
	foreach ( (array) ( $attrs['options'] ?? array() ) as $o ) {
		$label = trim( wp_strip_all_tags( (string) ( $o['label'] ?? '' ) ) );
		if ( '' === $label ) {
			continue;
		}
		$min   = (float) ( $o['min'] ?? 0 );
		$out[] = array( 'label' => $label, 'min' => $min, 'max' => max( $min, (float) ( $o['max'] ?? $min ) ) );
	}
	return $out;
}

/** Estimation des choix par défaut : première réponse des choix uniques, aucune des choix multiples, quantité initiale. */
function vitrine_estimate_initial( WP_Block $block ) {
	$min   = (float) ( $block->attributes['baseMin'] ?? 0 );
	$max   = max( $min, (float) ( $block->attributes['baseMax'] ?? 0 ) );
	$lines = array();
	foreach ( $block->inner_blocks as $q ) {
		if ( 'vitrine/estimate-question' !== $q->name ) {
			continue;
		}
		$a     = $q->attributes;
		$label = trim( wp_strip_all_tags( (string) ( $a['label'] ?? '' ) ) );
		if ( 'quantity' === ( $a['mode'] ?? 'single' ) ) {
			$n    = (float) ( $a['qty'] ?? 1 );
			$umin = (float) ( $a['unitMin'] ?? 0 );
			$min += $n * $umin;
			$max += $n * max( $umin, (float) ( $a['unitMax'] ?? 0 ) );
			$lines[] = $label . ' : ' . rtrim( rtrim( number_format( $n, 2, ',', "\u{202F}" ), '0' ), ',' ) . ' ' . ( $a['unit'] ?? '' );
		} elseif ( 'single' === ( $a['mode'] ?? 'single' ) ) {
			$opts = vitrine_estimate_options( $a );
			if ( $opts ) {
				$min    += $opts[0]['min'];
				$max    += $opts[0]['max'];
				$lines[] = $label . ' : ' . $opts[0]['label'];
			}
		}
	}
	return array( 'min' => $min, 'max' => $max, 'lines' => $lines );
}

/** Adresse par défaut du bouton : page « contact » si elle existe. */
function vitrine_estimate_contact_url() {
	$page = get_page_by_path( 'contact' );
	return $page ? get_permalink( $page ) : home_url( '/contact/' );
}
