<?php
/**
 * Défilement continu. Le contenu est imprimé deux fois : la copie est masquée aux lecteurs
 * d'écran (aria-hidden) et sortie de l'ordre de tabulation (inert). Animation en CSS ;
 * l'API Interactivity ne gère que la pause (critère WCAG 2.2.2).
 *
 * @var array  $attributes
 * @var string $content
 */
$classes = array( 'wp-block-vitrine-marquee' );
if ( ! empty( $attributes['reverse'] ) ) {
	$classes[] = 'is-reverse';
}
if ( ! empty( $attributes['pauseOnHover'] ) ) {
	$classes[] = 'has-hover-pause';
}
if ( ! empty( $attributes['fade'] ) ) {
	$classes[] = 'has-edge-fade';
}
$wrapper = get_block_wrapper_attributes( array(
	'class' => implode( ' ', $classes ),
	'style' => '--vx-marquee-duration:' . max( 5, (int) ( $attributes['speed'] ?? 40 ) ) . 's',
) );
?>
<div <?php echo $wrapper; ?> data-wp-interactive="vitrine/marquee" <?php echo wp_interactivity_data_wp_context( array( 'paused' => false ) ); ?> data-wp-class--is-paused="context.paused">
	<div class="wp-block-vitrine-marquee__viewport">
		<div class="wp-block-vitrine-marquee__track"><?php echo $content; // phpcs:ignore ?></div>
		<div class="wp-block-vitrine-marquee__track" aria-hidden="true" inert><?php echo $content; // phpcs:ignore ?></div>
	</div>
	<button type="button" class="wp-block-vitrine-marquee__pause" aria-pressed="false" data-wp-bind--aria-pressed="context.paused" data-wp-on--click="actions.toggle">
		<span class="screen-reader-text"><?php echo esc_html( $attributes['pauseLabel'] ?? 'Mettre en pause le défilement' ); ?></span>
	</button>
</div>
