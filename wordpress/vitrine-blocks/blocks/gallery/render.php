<?php
/**
 * Galerie filtrable. La grille est la mise en page « Grille » native (réglages de colonnes dans
 * l'éditeur) ; les boutons de filtre sont déduits des catégories des éléments, dans l'ordre
 * d'apparition. Sans JavaScript, tous les éléments restent visibles et les boutons sont masqués.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */
$filters = array();
$counts  = array();
$items   = array();
foreach ( $block->inner_blocks as $inner ) {
	if ( 'vitrine/gallery-item' !== $inner->name ) {
		continue;
	}
	$tags    = vitrine_gallery_tags( $inner->attributes['tags'] ?? '' );
	$items[] = array_keys( $tags );
	foreach ( $tags as $key => $label ) {
		$filters[ $key ] = $filters[ $key ] ?? $label;
		$counts[ $key ]  = ( $counts[ $key ] ?? 0 ) + 1;
	}
}
$total = count( $items );
/* translators: %d: nombre d'éléments affichés. */
$one  = __( '%d élément affiché', 'vitrine-blocks' );
/* translators: %d: nombre d'éléments affichés. */
$many = __( '%d éléments affichés', 'vitrine-blocks' );

$context = array(
	'active'  => '*',
	'ready'   => false,
	'touched' => false,
	'items'   => $items,
	'one'     => $one,
	'many'    => $many,
	'status'  => sprintf( 1 === $total ? $one : $many, $total ),
);
$show_count = ! empty( $attributes['showCount'] );
$chip       = function ( $key, $label, $count ) use ( $show_count ) {
	printf(
		'<button type="button" class="wp-block-vitrine-gallery__chip" %1$s data-wp-bind--aria-pressed="state.isPressed" data-wp-on--click="actions.select">%2$s%3$s</button>',
		wp_interactivity_data_wp_context( array( 'key' => $key ) ),
		esc_html( $label ),
		$show_count ? '<span class="wp-block-vitrine-gallery__count" aria-hidden="true">' . (int) $count . '</span>' : ''
	);
};
$wrapper = get_block_wrapper_attributes();
?>
<div <?php echo $wrapper; ?> data-wp-interactive="vitrine/gallery" <?php echo wp_interactivity_data_wp_context( $context ); ?> data-wp-class--is-filtered="context.touched" data-wp-init="callbacks.ready">
	<?php if ( count( $filters ) > 1 ) : ?>
	<div class="wp-block-vitrine-gallery__filters" role="group" hidden data-wp-bind--hidden="!context.ready" aria-label="<?php echo esc_attr( $attributes['label'] ?? '' ); ?>">
		<?php
		$chip( '*', $attributes['allLabel'] ?? __( 'Tout', 'vitrine-blocks' ), $total );
		foreach ( $filters as $key => $label ) {
			$chip( $key, $label, $counts[ $key ] );
		}
		?>
		<p class="wp-block-vitrine-gallery__status screen-reader-text" aria-live="polite" data-wp-text="context.status"></p>
	</div>
	<?php endif; ?>
	<?php echo $content; // phpcs:ignore ?>
</div>
