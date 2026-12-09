<?php
/**
 * Compositions synchronisées (« Mes compositions », type wp_block) créées une fois par version.
 *
 * Une composition synchronisée se modifie à un seul endroit et se met à jour sur toutes les pages.
 * Les blocs nommés et liés à la source core/pattern-overrides (titre, texte, bouton…) restent
 * modifiables page par page : c'est la fonction « substitutions » de WordPress.
 * Une composition déjà présente (même titre) n'est jamais écrasée : vos modifications sont gardées.
 */

defined( 'ABSPATH' ) || exit;

function vitrine_blocks_install_synced() {
	if ( ! post_type_exists( 'wp_block' ) ) {
		return;
	}
	$done = (array) get_option( 'vitrine_blocks_synced', array() );
	$term = term_exists( 'vitrine', 'wp_pattern_category' );
	if ( ! $term ) {
		$term = wp_insert_term( 'Vitrine', 'wp_pattern_category', array( 'slug' => 'vitrine' ) );
	}
	foreach ( vitrine_blocks_data( 'synced.json' ) as $p ) {
		if ( in_array( $p['slug'], $done, true ) ) {
			continue;
		}
		$file = VITRINE_BLOCKS_DIR . '/synced/' . basename( $p['file'] );
		if ( ! is_readable( $file ) ) {
			continue;
		}
		$existing = get_posts( array( 'post_type' => 'wp_block', 'title' => $p['title'], 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids' ) );
		if ( ! $existing ) {
			$id = wp_insert_post( wp_slash( array(
				'post_type'    => 'wp_block',
				'post_status'  => 'publish',
				'post_title'   => $p['title'],
				'post_excerpt' => $p['description'],
				'post_content' => file_get_contents( $file ),
			) ), true );
			if ( ! is_wp_error( $id ) && $term && ! is_wp_error( $term ) ) {
				wp_set_object_terms( $id, (int) $term['term_id'], 'wp_pattern_category' );
			}
		}
		$done[] = $p['slug'];
	}
	update_option( 'vitrine_blocks_synced', array_values( array_unique( $done ) ), false );
}

/** À l'activation, puis à chaque version qui ajoute une composition. */
add_action( 'admin_init', function () {
	if ( current_user_can( 'edit_posts' ) && get_option( 'vitrine_blocks_synced_version' ) !== VITRINE_BLOCKS_VERSION ) {
		vitrine_blocks_install_synced();
		update_option( 'vitrine_blocks_synced_version', VITRINE_BLOCKS_VERSION, false );
	}
} );
