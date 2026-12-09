<?php
/**
 * Prix : deux lignes, une seule visible selon context.yearly du bloc « Tarifs » parent.
 * Hors de ce parent (contexte absent), seule la ligne mensuelle s'affiche.
 *
 * @var array $attributes
 */
$row = static function ( $amount, $note ) {
	return '<strong>' . wp_kses_post( $amount ) . '</strong> <span>' . wp_kses_post( $note ) . '</span>';
};
?>
<div <?php echo get_block_wrapper_attributes(); ?>>
	<p class="wp-block-vitrine-price__row" data-wp-bind--hidden="context.yearly"><?php echo $row( $attributes['monthly'] ?? '', $attributes['monthlyNote'] ?? '' ); // phpcs:ignore ?></p>
	<p class="wp-block-vitrine-price__row" hidden data-wp-bind--hidden="!context.yearly"><?php echo $row( $attributes['yearly'] ?? '', $attributes['yearlyNote'] ?? '' ); // phpcs:ignore ?></p>
</div>
