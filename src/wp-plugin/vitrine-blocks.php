<?php
/**
 * Plugin Name:       Vitrine Blocks
 * Description:       Sections de site vitrine animées en 9 styles (Minimal, Swiss, Material, Bento, Éditorial, Storytelling, Sombre, Aurora, Mesh) : préréglages theme.json, styles de section, styles de bloc, compositions natives et HTML.
 * Version:           {{VERSION}}
 * Requires at least: {{REQUIRES}}
 * Requires PHP:      7.4
 * License:           GPL-2.0-or-later
 * Text Domain:       vitrine-blocks
 */

defined( 'ABSPATH' ) || exit;

define( 'VITRINE_BLOCKS_VERSION', '{{VERSION}}' );
define( 'VITRINE_BLOCKS_DIR', __DIR__ );
define( 'VITRINE_BLOCKS_URL', plugin_dir_url( __FILE__ ) );

/** Lit un fichier JSON généré dans data/. */
function vitrine_blocks_data( $file ) {
	static $cache = array();
	if ( ! isset( $cache[ $file ] ) ) {
		$path           = VITRINE_BLOCKS_DIR . '/data/' . $file;
		$cache[ $file ] = is_readable( $path ) ? json_decode( file_get_contents( $path ), true ) : array();
	}
	return $cache[ $file ];
}

require __DIR__ . '/inc/presets.php';
require __DIR__ . '/inc/styles.php';
require __DIR__ . '/inc/assets.php';
require __DIR__ . '/inc/patterns.php';
require __DIR__ . '/inc/motion.php';
require __DIR__ . '/inc/backdrop.php';
require __DIR__ . '/inc/blocks.php';
require __DIR__ . '/inc/bindings.php';
require __DIR__ . '/inc/synced.php';
require __DIR__ . '/inc/contact.php';
require __DIR__ . '/inc/hours.php';
require __DIR__ . '/inc/geocode.php';
require __DIR__ . '/inc/estimate.php';
