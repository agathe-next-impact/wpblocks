<?php
/**
 * Thème Vitrine. La présentation vient de theme.json ; ce fichier ne fait que déclarer
 * que le thème embarque ses polices (l'extension Vitrine Blocks ne charge alors pas les siennes).
 */

defined( 'ABSPATH' ) || exit;

add_action( 'after_setup_theme', function () {
	add_theme_support( 'vitrine-fonts' );
	add_editor_style( 'style.css' );
} );

/** Prévient si l'extension compagnon n'est pas active (styles de section, compositions, animations). */
add_action( 'admin_notices', function () {
	if ( defined( 'VITRINE_BLOCKS_VERSION' ) || ! current_user_can( 'activate_plugins' ) ) {
		return;
	}
	echo '<div class="notice notice-warning"><p>Le thème Vitrine fonctionne avec l\'extension <strong>Vitrine Blocks</strong> (styles de section, compositions, animations). Activez-la depuis Extensions.</p></div>';
} );
