<?php
/**
 * Carrousel. Le défilement est natif (scroll-snap, clavier, tactile, molette) ; l'API
 * Interactivity ajoute les boutons, la position « 2 / 5 » et l'état des boutons.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */
$total   = max( 1, count( $block->inner_blocks ) );
$per     = max( 1, min( 4, (int) ( $attributes['perView'] ?? 3 ) ) );
$label   = $attributes['label'] ?? 'Carrousel';
$wrapper = get_block_wrapper_attributes( array(
	'class'                => ! empty( $attributes['peek'] ) ? 'has-peek' : '',
	'style'                => '--vx-per-view:' . $per,
	'role'                 => 'region',
	'aria-roledescription' => 'carrousel',
	'aria-label'           => $label,
) );
$context = array( 'index' => 1, 'total' => $total, 'atStart' => true, 'atEnd' => $total <= $per );
?>
<div <?php echo $wrapper; ?> data-wp-interactive="vitrine/carousel" <?php echo wp_interactivity_data_wp_context( $context ); ?>>
	<div class="wp-block-vitrine-carousel__track" tabindex="0" data-wp-on-async--scroll="callbacks.sync" data-wp-init="callbacks.sync"><?php echo $content; // phpcs:ignore ?></div>
	<div class="wp-block-vitrine-carousel__nav">
		<button type="button" class="wp-block-vitrine-carousel__btn is-prev" aria-label="<?php esc_attr_e( 'Diapositive précédente', 'vitrine-blocks' ); ?>" disabled data-wp-bind--disabled="context.atStart" data-wp-on--click="actions.prev"></button>
		<p class="wp-block-vitrine-carousel__status" aria-live="polite"><span data-wp-text="context.index">1</span> / <?php echo (int) $total; ?></p>
		<button type="button" class="wp-block-vitrine-carousel__btn is-next" aria-label="<?php esc_attr_e( 'Diapositive suivante', 'vitrine-blocks' ); ?>" data-wp-bind--disabled="context.atEnd" data-wp-on--click="actions.next"></button>
	</div>
</div>
