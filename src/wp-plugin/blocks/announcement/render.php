<?php
/**
 * Bandeau d'annonce programmé. Dates saisies à l'heure du site (Réglages › Général › Fuseau).
 * Après la fin : rien n'est écrit. Avant le début : écrit masqué. Un court script placé juste
 * après le bandeau revérifie les dates et la fermeture mémorisée avant l'affichage : une page
 * servie depuis un cache reste juste, sans apparition furtive.
 *
 * @var array $attributes
 */
$message = wp_kses( (string) ( $attributes['message'] ?? '' ), array( 'strong' => array(), 'em' => array(), 'a' => array( 'href' => array(), 'target' => array(), 'rel' => array() ), 'br' => array() ) );
if ( '' === trim( wp_strip_all_tags( $message ) ) ) {
	return;
}
$tz    = wp_timezone();
$stamp = function ( $value ) use ( $tz ) {
	$value = trim( (string) $value );
	if ( '' === $value ) {
		return 0;
	}
	$d = date_create_immutable( $value, $tz );
	return $d ? $d->getTimestamp() : 0;
};
$start = $stamp( $attributes['start'] ?? '' );
$end   = $stamp( $attributes['end'] ?? '' );
$now   = time();
if ( $end && $now >= $end ) {
	return;
}
$tone   = in_array( $attributes['tone'] ?? '', array( 'accent', 'ink', 'soft' ), true ) ? $attributes['tone'] : 'accent';
$key    = 'vx-ann-' . substr( md5( $message . '|' . $start . '|' . $end ), 0, 10 );
$hidden = $start && $now < $start;
$extra  = array(
	'class'           => 'is-tone-' . $tone . ( ! empty( $attributes['sticky'] ) ? ' is-sticky' : '' ),
	'role'            => 'region',
	'aria-label'      => __( 'Annonce', 'vitrine-blocks' ),
	'data-vx-key'     => $key,
	'data-vx-start'   => $start ? $start * 1000 : '',
	'data-vx-end'     => $end ? $end * 1000 : '',
);
$url  = trim( (string) ( $attributes['linkUrl'] ?? '' ) );
$link = trim( wp_strip_all_tags( (string) ( $attributes['linkText'] ?? '' ) ) );
?>
<div <?php echo get_block_wrapper_attributes( $extra ); // phpcs:ignore ?><?php echo $hidden ? ' hidden' : ''; ?>>
	<div class="wp-block-vitrine-announcement__inner">
		<p class="wp-block-vitrine-announcement__text"><?php echo $message; // phpcs:ignore ?></p>
		<?php if ( $url && $link ) : ?><a class="wp-block-vitrine-announcement__link" href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( $link ); ?></a><?php endif; ?>
	</div>
	<?php if ( ! empty( $attributes['dismissible'] ) ) : ?>
		<button type="button" class="wp-block-vitrine-announcement__close" aria-label="<?php esc_attr_e( 'Fermer l’annonce', 'vitrine-blocks' ); ?>"><span aria-hidden="true"></span></button>
	<?php endif; ?>
</div>
<?php /* Sans « & », « < » ni guillemets : les filtres du contenu (wptexturize) ne le modifient pas. */ ?>
<script>(function(e){try{var n=Date.now(),d=e.dataset,s=+d.vxStart||0,t=+d.vxEnd||0;e.hidden=s>n||(t?n>=t:false)||!!localStorage.getItem(d.vxKey)}catch(x){}})(document.currentScript.previousElementSibling);</script>
