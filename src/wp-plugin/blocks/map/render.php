<?php
/**
 * Carte chargée au clic. Avant le clic, tout vient du site : fond de plan dessiné en SVG,
 * adresse, bouton. L'iframe OpenStreetMap n'a pas d'attribut src tant que le visiteur ne l'a
 * pas demandée : aucune requête, aucun cookie, aucune adresse IP transmise à un tiers.
 * Sans JavaScript, le bouton reste masqué ; les liens Itinéraire et OpenStreetMap fonctionnent.
 * Option « Se souvenir » : l'accord est gardé dans le navigateur (localStorage) et les cartes
 * suivantes s'affichent directement.
 *
 * @var array    $attributes
 * @var WP_Block $block
 */
$address = trim( (string) ( $attributes['address'] ?? '' ) );
$own     = '' !== $address;
$address = $own ? $address : (string) vitrine_site_info( 'address' );
$lat     = (string) ( $attributes['lat'] ?? '' );
$lon     = (string) ( $attributes['lon'] ?? '' );
if ( ! vitrine_valid_latlon( $lat, $lon ) ) {
	$geo = $own ? null : vitrine_site_geo();
	if ( $own ) {
		$cached = get_transient( 'vitrine_geo_' . md5( strtolower( $address ) ) );
		$geo    = is_array( $cached ) ? $cached : null;
	}
	$lat = $geo['lat'] ?? '';
	$lon = $geo['lon'] ?? '';
}
$has_geo = vitrine_valid_latlon( $lat, $lon );
$zoom    = max( 3, min( 19, (int) ( $attributes['zoom'] ?? 16 ) ) );
$ratio   = in_array( $attributes['ratio'] ?? '', array( '16/9', '3/2', '4/3', '1/1' ), true ) ? $attributes['ratio'] : '4/3';

$embed = '';
$large = 'https://www.openstreetmap.org/search?query=' . rawurlencode( $address );
if ( $has_geo ) {
	$la    = (float) $lat;
	$lo    = (float) $lon;
	$dlon  = 360 / pow( 2, $zoom ) * 2.2; // environ deux tuiles de large
	$dlat  = $dlon * cos( deg2rad( $la ) ) * 0.75;
	$bbox  = implode( ',', array_map( function ( $n ) { return round( $n, 6 ); }, array( $lo - $dlon / 2, $la - $dlat / 2, $lo + $dlon / 2, $la + $dlat / 2 ) ) );
	$embed = 'https://www.openstreetmap.org/export/embed.html?bbox=' . rawurlencode( $bbox ) . '&layer=mapnik&marker=' . rawurlencode( $la . ',' . $lo );
	$large = sprintf( 'https://www.openstreetmap.org/?mlat=%1$s&mlon=%2$s#map=%3$d/%1$s/%2$s', $la, $lo, $zoom );
}
$route   = 'https://www.google.com/maps/dir/?api=1&destination=' . rawurlencode( $has_geo ? $lat . ',' . $lon : $address );
$button  = (string) ( $attributes['buttonText'] ?? '' ) ?: __( 'Afficher la carte', 'vitrine-blocks' );
// Dans l'aperçu de l'éditeur (rendu REST), le bouton est affiché d'emblée.
$context = array(
	'src'      => $embed,
	'loaded'   => false,
	'ready'    => wp_is_serving_rest_request(),
	'remember' => ! empty( $attributes['remember'] ),
);
// État dérivé déclaré côté serveur : sans lui, le rendu serveur des directives écrirait src="".
wp_interactivity_state( 'vitrine/map', array(
	'frameSrc' => function () {
		$ctx = wp_interactivity_get_context();
		return ! empty( $ctx['loaded'] ) ? $ctx['src'] : null;
	},
) );
$wrapper = get_block_wrapper_attributes( array( 'style' => '--vx-ratio:' . $ratio ) );
?>
<div <?php echo $wrapper; ?> data-wp-interactive="vitrine/map" <?php echo wp_interactivity_data_wp_context( $context ); ?> data-wp-init="callbacks.init" data-wp-class--is-loaded="context.loaded">
	<div class="wp-block-vitrine-map__frame">
		<?php if ( $has_geo ) : ?>
			<iframe class="wp-block-vitrine-map__iframe" title="<?php echo esc_attr( sprintf( /* translators: %s: adresse */ __( 'Carte : %s', 'vitrine-blocks' ), $address ) ); ?>" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" hidden data-wp-bind--hidden="!context.loaded" data-wp-bind--src="state.frameSrc"></iframe>
		<?php endif; ?>
		<div class="wp-block-vitrine-map__consent" data-wp-bind--hidden="context.loaded">
			<svg class="wp-block-vitrine-map__art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
				<rect width="400" height="300" class="is-land"/>
				<path class="is-park" d="M18 196c22-14 58-10 74 8s6 50-22 56-66-8-68-30 0-24 16-34z"/>
				<path class="is-park" d="M300 28c30-6 70 8 72 34s-30 40-58 34-44-20-40-40 10-24 26-28z"/>
				<path class="is-water" d="M-10 92c60 20 110 6 160 28s90 70 150 76 90-14 120-6v30c-36-6-70 18-124 8s-96-58-150-78S40 132-10 116z"/>
				<g class="is-road"><path d="M-10 236L410 168"/><path d="M118-10L206 310"/><path d="M262-10l-24 320"/><path d="M-10 40l420 70"/></g>
				<g class="is-street"><path d="M-10 150l140 -24"/><path d="M60 -10l26 320"/><path d="M330 120l80 -16"/><path d="M170 210l240 40"/><path d="M300 -10l60 320"/><path d="M-10 280l200 -40"/></g>
				<g class="is-pin" transform="translate(200 150)"><ellipse cx="0" cy="22" rx="10" ry="4" class="is-pin-shadow"/><path d="M0 22c-14-16-22-27-22-38a22 22 0 1 1 44 0c0 11-8 22-22 38z"/><circle cx="0" cy="-16" r="7" class="is-pin-dot"/></g>
			</svg>
			<div class="wp-block-vitrine-map__panel">
				<p class="wp-block-vitrine-map__address"><?php echo esc_html( $address ); ?></p>
				<?php if ( $has_geo ) : ?>
					<button type="button" class="wp-block-vitrine-map__load" hidden data-wp-bind--hidden="!context.ready" data-wp-on--click="actions.load"><?php echo esc_html( $button ); ?></button>
					<p class="wp-block-vitrine-map__note"><?php esc_html_e( 'La carte est fournie par OpenStreetMap : votre adresse IP lui sera transmise.', 'vitrine-blocks' ); ?></p>
				<?php endif; ?>
			</div>
		</div>
	</div>
	<p class="wp-block-vitrine-map__links">
		<a href="<?php echo esc_url( $route ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Itinéraire', 'vitrine-blocks' ); ?><span class="screen-reader-text"> <?php esc_html_e( '(nouvel onglet)', 'vitrine-blocks' ); ?></span></a>
		<a href="<?php echo esc_url( $large ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Voir sur OpenStreetMap', 'vitrine-blocks' ); ?><span class="screen-reader-text"> <?php esc_html_e( '(nouvel onglet)', 'vitrine-blocks' ); ?></span></a>
	</p>
</div>
