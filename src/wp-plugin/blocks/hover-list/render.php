<?php
/**
 * Liste à aperçu : une liste <ol>/<ul> de lignes (blocs internes). La position du curseur est
 * transmise en variables CSS par view.js ; sans script, l'aperçu s'affiche à droite de la ligne.
 *
 * @var array    $attributes
 * @var string   $content
 */
$ratio = in_array( $attributes['ratio'] ?? '', array( '4/5', '1/1', '4/3', '3/2' ), true ) ? $attributes['ratio'] : '4/5';
$tag   = ! empty( $attributes['numbered'] ) ? 'ol' : 'ul';
$extra = array( 'style' => '--vx-ratio:' . $ratio );
if ( ! empty( $attributes['anchor'] ) ) {
	$extra['id'] = sanitize_html_class( $attributes['anchor'] );
}
if ( ! empty( $attributes['follow'] ) ) {
	$extra['data-vx-follow'] = '';
}
?>
<div <?php echo get_block_wrapper_attributes( $extra ); // phpcs:ignore ?>>
	<<?php echo $tag; ?> class="wp-block-vitrine-hover-list__items" role="list"><?php echo $content; // phpcs:ignore ?></<?php echo $tag; ?>>
</div>
