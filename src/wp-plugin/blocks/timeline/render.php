<?php
/**
 * Frise chronologique : chaque enfant (groupe) est une étape. La ligne de progression
 * est pilotée par view.js (variable --vx-p) ; sans script, elle est pleine.
 *
 * @var array    $attributes
 * @var string   $content
 */
$layout = 'left' === ( $attributes['layout'] ?? '' ) ? 'left' : 'alternate';
$extra  = array( 'class' => 'is-layout-' . $layout . ( ! empty( $attributes['progress'] ) ? ' has-progress' : '' ) );
if ( ! empty( $attributes['anchor'] ) ) {
	$extra['id'] = sanitize_html_class( $attributes['anchor'] );
}
?>
<div <?php echo get_block_wrapper_attributes( $extra ); // phpcs:ignore ?>>
	<div class="wp-block-vitrine-timeline__steps">
		<div class="wp-block-vitrine-timeline__track" aria-hidden="true"><span class="wp-block-vitrine-timeline__fill"></span></div>
		<?php echo $content; // phpcs:ignore ?>
	</div>
</div>
