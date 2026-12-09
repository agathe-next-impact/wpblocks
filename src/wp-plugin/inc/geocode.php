<?php
/**
 * Coordonnées géographiques d'une adresse, pour le bloc Carte.
 *
 * La recherche passe par Nominatim (OpenStreetMap), depuis le serveur et jamais depuis le
 * navigateur du visiteur : une requête par adresse, mise en cache 90 jours (transient), avec
 * l'identification demandée par la politique d'usage de Nominatim (User-Agent et Referer).
 *
 * - L'adresse des Coordonnées Vitrine est localisée dès qu'elle change (option vitrine_geo).
 * - L'éditeur peut localiser une autre adresse : POST vitrine/v1/geocode (droit edit_posts).
 * - Les coordonnées restent modifiables à la main dans les réglages du bloc.
 */

defined( 'ABSPATH' ) || exit;

/** @return array{lat:string,lon:string,label:string}|WP_Error */
function vitrine_geocode( $address ) {
	$address = trim( (string) $address );
	if ( '' === $address ) {
		return new WP_Error( 'vitrine_geo_empty', __( 'Adresse vide.', 'vitrine-blocks' ) );
	}
	$key    = 'vitrine_geo_' . md5( strtolower( $address ) );
	$cached = get_transient( $key );
	if ( is_array( $cached ) ) {
		return $cached;
	}
	$url  = add_query_arg( array( 'format' => 'jsonv2', 'limit' => 1, 'q' => rawurlencode( $address ), 'accept-language' => substr( get_locale(), 0, 2 ) ), 'https://nominatim.openstreetmap.org/search' );
	$resp = wp_remote_get( $url, array(
		'timeout'    => 6,
		'user-agent' => 'Vitrine-Blocks/' . VITRINE_BLOCKS_VERSION . '; ' . home_url( '/' ),
		'headers'    => array( 'Referer' => home_url( '/' ) ),
	) );
	if ( is_wp_error( $resp ) ) {
		return new WP_Error( 'vitrine_geo_http', __( 'Service de localisation injoignable. Réessayez plus tard ou saisissez les coordonnées à la main.', 'vitrine-blocks' ) );
	}
	$data = json_decode( wp_remote_retrieve_body( $resp ), true );
	if ( 200 !== wp_remote_retrieve_response_code( $resp ) || ! is_array( $data ) ) {
		return new WP_Error( 'vitrine_geo_http', __( 'Service de localisation indisponible. Réessayez plus tard ou saisissez les coordonnées à la main.', 'vitrine-blocks' ) );
	}
	if ( empty( $data[0]['lat'] ) ) {
		return new WP_Error( 'vitrine_geo_none', __( 'Adresse introuvable. Précisez la ville ou le code postal, ou saisissez les coordonnées à la main.', 'vitrine-blocks' ) );
	}
	$out = array(
		'lat'   => (string) round( (float) $data[0]['lat'], 6 ),
		'lon'   => (string) round( (float) $data[0]['lon'], 6 ),
		'label' => sanitize_text_field( $data[0]['display_name'] ?? '' ),
	);
	set_transient( $key, $out, 90 * DAY_IN_SECONDS );
	return $out;
}

/** Coordonnées de l'adresse des Coordonnées Vitrine (calculées à l'enregistrement de l'adresse). */
function vitrine_site_geo() {
	$geo     = get_option( 'vitrine_geo', array() );
	$address = (string) vitrine_site_info( 'address' );
	return ( is_array( $geo ) && ( $geo['address'] ?? null ) === $address && ! empty( $geo['lat'] ) ) ? $geo : null;
}

/** Valide une latitude et une longitude saisies à la main. */
function vitrine_valid_latlon( $lat, $lon ) {
	return is_numeric( $lat ) && is_numeric( $lon ) && abs( (float) $lat ) <= 90 && abs( (float) $lon ) <= 180;
}

/* L'adresse change : nouvelle localisation (une requête, puis le cache). */
add_action( 'update_option_vitrine_site_info', function ( $old, $new ) {
	$address = trim( (string) ( $new['address'] ?? '' ) );
	if ( '' === $address || ( $old['address'] ?? '' ) === $address ) {
		return;
	}
	$geo = vitrine_geocode( $address );
	update_option( 'vitrine_geo', is_wp_error( $geo ) ? array( 'address' => $address ) : array_merge( $geo, array( 'address' => $address ) ), false );
}, 10, 2 );

add_action( 'rest_api_init', function () {
	register_rest_route( 'vitrine/v1', '/geocode', array(
		'methods'             => 'POST',
		'permission_callback' => function () {
			return current_user_can( 'edit_posts' );
		},
		'args'                => array(
			'address' => array( 'type' => 'string', 'required' => true, 'sanitize_callback' => 'sanitize_text_field' ),
		),
		'callback'            => function ( WP_REST_Request $req ) {
			$geo = vitrine_geocode( $req['address'] );
			return is_wp_error( $geo ) ? new WP_Error( $geo->get_error_code(), $geo->get_error_message(), array( 'status' => 422 ) ) : $geo;
		},
	) );
} );
