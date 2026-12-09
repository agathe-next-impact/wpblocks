<?php
/**
 * Onglet : en-tête d'accordéon (affiché sur petit écran) et panneau. Les identifiants et le
 * numéro de l'onglet sont posés par le bloc Onglets (render.php), qui connaît l'ordre.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */
$label   = wp_kses( (string) ( $attributes['label'] ?? '' ), array( 'strong' => array(), 'em' => array() ) );
$extra   = array( 'data-vx-tab' => 'new' );
if ( ! empty( $attributes['anchor'] ) ) {
	$extra['id'] = sanitize_html_class( $attributes['anchor'] ); // ouvre l'onglet par un lien #ancre
}
$wrapper = get_block_wrapper_attributes( $extra );
?>
<section <?php echo $wrapper; // phpcs:ignore ?>>
	<h3 class="wp-block-vitrine-tab__heading"><button type="button" class="wp-block-vitrine-tab__toggle" data-wp-bind--aria-expanded="state.expanded" data-wp-on--click="actions.toggle"><span><?php echo $label; // phpcs:ignore ?></span></button></h3>
	<div class="wp-block-vitrine-tab__panel" tabindex="0" data-wp-bind--role="state.panelRole" data-wp-bind--aria-labelledby="state.labelledby" data-wp-bind--hidden="state.hidden">
		<?php echo $content; // phpcs:ignore ?>
	</div>
</section>
