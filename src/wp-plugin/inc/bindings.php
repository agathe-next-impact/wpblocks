<?php
/**
 * Coordonnées de l'entreprise, saisies une fois et reprises partout par liaison de données
 * (Block Bindings) : source « vitrine/site-info ».
 *
 * - Stockage : option vitrine_site_info (API Réglages, exposée à l'API REST).
 * - Saisie : Réglages › Général › Coordonnées Vitrine, ou directement dans l'éditeur sur un bloc
 *   lié (assets/vitrine-editor.js déclare la source côté éditeur, lecture et écriture).
 * - Rendu : get_value_callback ci-dessous. Clés dérivées en lecture seule : phone_link (tel:),
 *   email_link (mailto:), map_link (recherche OpenStreetMap de l'adresse), open_status (statut
 *   d'ouverture calculé depuis les horaires structurés, inc/hours.php).
 */

defined( 'ABSPATH' ) || exit;

/** Champs modifiables : clé => libellé. */
function vitrine_site_info_fields() {
	return array(
		'phone'   => __( 'Téléphone', 'vitrine-blocks' ),
		'email'   => __( 'Courriel', 'vitrine-blocks' ),
		'address' => __( 'Adresse', 'vitrine-blocks' ),
		'hours'   => __( 'Horaires (texte court)', 'vitrine-blocks' ),
	);
}

/** Valeurs de démonstration, remplacées à la première saisie. */
function vitrine_site_info_defaults() {
	return array(
		'phone'   => '04 78 00 00 00',
		'email'   => 'bonjour@exemple.fr',
		'address' => '12 rue des Tanneurs, 69002 Lyon',
		'hours'   => 'du lundi au vendredi, 9h à 18h',
	);
}

/** Valeur d'une clé, dérivées comprises. */
function vitrine_site_info( $key ) {
	$info = wp_parse_args( (array) get_option( 'vitrine_site_info', array() ), vitrine_site_info_defaults() );
	switch ( $key ) {
		case 'phone_link':
			$digits = preg_replace( '/[^\d+]/', '', (string) $info['phone'] );
			if ( 0 === strpos( $digits, '0' ) && 'fr' === substr( get_locale(), 0, 2 ) ) {
				$digits = '+33' . substr( $digits, 1 );
			}
			return $digits ? 'tel:' . $digits : '';
		case 'email_link':
			return is_email( $info['email'] ) ? 'mailto:' . $info['email'] : '';
		case 'open_status':
			return function_exists( 'vitrine_open_status' ) ? vitrine_open_status()['text'] : '';
		case 'map_link':
			return $info['address'] ? 'https://www.openstreetmap.org/search?query=' . rawurlencode( $info['address'] ) : '';
		default:
			return isset( $info[ $key ] ) ? (string) $info[ $key ] : null;
	}
}

add_action( 'init', function () {
	$properties = array();
	foreach ( array_keys( vitrine_site_info_fields() ) as $key ) {
		$properties[ $key ] = array( 'type' => 'string' );
	}
	register_setting( 'general', 'vitrine_site_info', array(
		'type'              => 'object',
		'label'             => __( 'Coordonnées Vitrine', 'vitrine-blocks' ),
		'default'           => vitrine_site_info_defaults(),
		'sanitize_callback' => function ( $value ) {
			$clean = array();
			foreach ( array_keys( vitrine_site_info_fields() ) as $key ) {
				$v             = isset( $value[ $key ] ) ? (string) $value[ $key ] : '';
				$clean[ $key ] = 'email' === $key ? sanitize_email( $v ) : sanitize_text_field( $v );
			}
			return $clean;
		},
		'show_in_rest'      => array(
			'schema' => array(
				'type'                 => 'object',
				'properties'           => $properties,
				'additionalProperties' => false,
			),
		),
	) );

	register_block_bindings_source( 'vitrine/site-info', array(
		'label'              => __( 'Coordonnées Vitrine', 'vitrine-blocks' ),
		'get_value_callback' => function ( array $args, $block, string $attribute ) {
			$value = isset( $args['key'] ) ? vitrine_site_info( $args['key'] ) : null;
			if ( null === $value ) {
				return null; // clé inconnue : WordPress garde la valeur enregistrée dans le bloc
			}
			return in_array( $attribute, array( 'url', 'href' ), true ) ? esc_url( $value ) : esc_html( $value );
		},
	) );
} );

/** Réglages › Général : une section « Coordonnées Vitrine » (API Réglages native). */
add_action( 'admin_init', function () {
	add_settings_section( 'vitrine_site_info', __( 'Coordonnées Vitrine', 'vitrine-blocks' ), function () {
		echo '<p>' . esc_html__( 'Reprises automatiquement dans les blocs liés (compositions Contact, Coordonnées, pied de page). Modifiables aussi directement dans l\'éditeur.', 'vitrine-blocks' ) . '</p>';
	}, 'general' );
	$info = wp_parse_args( (array) get_option( 'vitrine_site_info', array() ), vitrine_site_info_defaults() );
	foreach ( vitrine_site_info_fields() as $key => $label ) {
		add_settings_field( 'vitrine_site_info_' . $key, $label, function () use ( $key, $info ) {
			printf(
				'<input type="%1$s" class="regular-text" id="vitrine_site_info_%2$s" name="vitrine_site_info[%2$s]" value="%3$s">',
				'email' === $key ? 'email' : 'text',
				esc_attr( $key ),
				esc_attr( $info[ $key ] )
			);
		}, 'general', 'vitrine_site_info', array( 'label_for' => 'vitrine_site_info_' . $key ) );
	}
} );

/** Valeurs et droits pour l'éditeur (aussi pour les rôles qui ne lisent pas les réglages du site). */
add_action( 'enqueue_block_editor_assets', function () {
	$data = array(
		'values'  => array(),
		'fields'  => vitrine_site_info_fields(),
		'derived' => array(
			'phone_link' => __( 'Lien d\'appel (tel:)', 'vitrine-blocks' ),
			'email_link' => __( 'Lien de courriel (mailto:)', 'vitrine-blocks' ),
			'map_link'   => __( 'Lien d\'itinéraire (carte)', 'vitrine-blocks' ),
			'open_status' => __( 'Statut d\'ouverture (Ouvert, ferme à 18 h)', 'vitrine-blocks' ),
		),
	);
	foreach ( array_merge( array_keys( $data['fields'] ), array_keys( $data['derived'] ) ) as $key ) {
		$data['values'][ $key ] = vitrine_site_info( $key );
	}
	wp_add_inline_script( 'vitrine-editor', 'window.vitrineSiteInfo = ' . wp_json_encode( $data ) . ';', 'before' );
}, 20 );
