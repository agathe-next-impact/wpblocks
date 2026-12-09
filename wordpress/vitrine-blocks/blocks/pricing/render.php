<?php
/**
 * Tarifs mensuel ou annuel. État partagé : context.yearly. Les blocs « Prix » à l'intérieur
 * lisent ce contexte (contexte imbriqué de l'API Interactivity).
 *
 * @var array  $attributes
 * @var string $content
 */
$yearly = ! empty( $attributes['yearlyDefault'] );
?>
<div <?php echo get_block_wrapper_attributes(); ?> data-wp-interactive="vitrine/pricing" <?php echo wp_interactivity_data_wp_context( array( 'yearly' => $yearly ) ); ?> data-wp-class--is-yearly="context.yearly">
	<div class="wp-block-vitrine-pricing__switch">
		<span><?php echo esc_html( $attributes['monthlyLabel'] ?? 'Mensuel' ); ?></span>
		<button type="button" role="switch" class="vx-switch" aria-checked="<?php echo $yearly ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( $attributes['yearlyLabel'] ?? 'Annuel' ); ?>" data-wp-bind--aria-checked="context.yearly" data-wp-on--click="actions.toggle"></button>
		<span><?php echo esc_html( $attributes['yearlyLabel'] ?? 'Annuel' ); ?></span>
		<?php if ( ! empty( $attributes['saving'] ) ) : ?><span class="vx-save"><?php echo esc_html( $attributes['saving'] ); ?></span><?php endif; ?>
	</div>
	<div class="wp-block-vitrine-pricing__plans"><?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput -- blocs enfants déjà rendus. ?></div>
</div>
