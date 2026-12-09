<?php
/**
 * Préréglages Vitrine (couleurs, polices, tailles, espacements, ombres) ajoutés à la couche
 * « défaut » de theme.json : ils existent avec n'importe quel thème, et un thème peut les
 * redéclarer (même slug) pour les rendre modifiables dans l'éditeur de site.
 *
 * update_with() remplace une liste de préréglages au lieu de la compléter : on relit donc
 * les préréglages de WordPress et on y ajoute les nôtres, pour ne rien retirer aux autres thèmes.
 */

defined( 'ABSPATH' ) || exit;

add_filter( 'wp_theme_json_data_default', function ( $theme_json ) {
	$ours = vitrine_blocks_data( 'presets.json' );
	if ( empty( $ours ) ) {
		return $theme_json;
	}
	$current = $theme_json->get_data();
	$fonts   = VITRINE_BLOCKS_URL . 'assets/fonts/';

	// Polices : fichiers servis par l'extension, sauf si le thème déclare embarquer les siens.
	foreach ( $ours['typography']['fontFamilies'] as $i => $family ) {
		if ( current_theme_supports( 'vitrine-fonts' ) || empty( $family['fontFace'] ) ) {
			unset( $ours['typography']['fontFamilies'][ $i ]['fontFace'] );
			continue;
		}
		foreach ( $family['fontFace'] as $j => $face ) {
			$ours['typography']['fontFamilies'][ $i ]['fontFace'][ $j ]['src'] = array_map(
				function ( $src ) use ( $fonts ) {
					return str_replace( '{{FONTS}}', $fonts, $src );
				},
				$face['src']
			);
		}
	}

	$merge = function ( $path ) use ( $current, $ours ) {
		$existing = _wp_array_get( $current, array_merge( array( 'settings' ), $path ), array() );
		// get_data() range les préréglages par couche : on ne garde que la couche « default ».
		if ( isset( $existing['default'] ) && is_array( $existing['default'] ) ) {
			$existing = $existing['default'];
		}
		$added    = _wp_array_get( $ours, $path, array() );
		$slugs    = wp_list_pluck( $added, 'slug' );
		$kept     = array_filter( $existing, function ( $item ) use ( $slugs ) {
			return ! in_array( $item['slug'] ?? '', $slugs, true );
		} );
		return array_values( array_merge( $kept, array_values( $added ) ) );
	};

	return $theme_json->update_with( array(
		'version'  => 3,
		'settings' => array(
			'color'      => array( 'palette' => $merge( array( 'color', 'palette' ) ) ),
			'typography' => array(
				'fontFamilies' => $merge( array( 'typography', 'fontFamilies' ) ),
				'fontSizes'    => $merge( array( 'typography', 'fontSizes' ) ),
			),
			'spacing'    => array( 'spacingSizes' => $merge( array( 'spacing', 'spacingSizes' ) ) ),
			'shadow'     => array( 'presets' => $merge( array( 'shadow', 'presets' ) ) ),
			'custom'     => array( 'vitrine' => $ours['custom'] ),
		),
	) );
} );
