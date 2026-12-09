<?php
/**
 * Ligne à aperçu : lien sur toute la ligne (s'il est renseigné), numéro, titre, détail, flèche
 * et photo d'aperçu (srcset généré pour les images de la médiathèque).
 *
 * @var array    $attributes
 * @var WP_Block $block
 */
$title = wp_kses( (string) ( $attributes['title'] ?? '' ), array( 'strong' => array(), 'em' => array() ) );
$meta  = wp_strip_all_tags( (string) ( $attributes['meta'] ?? '' ) );
$url   = trim( (string) ( $attributes['url'] ?? '' ) );
$alt   = (string) ( $attributes['imageAlt'] ?? '' );
$img   = '';
if ( ! empty( $attributes['imageId'] ) ) {
	$img = wp_get_attachment_image( (int) $attributes['imageId'], 'medium_large', false, array( 'alt' => $alt, 'loading' => 'lazy', 'sizes' => '(max-width: 640px) 96px, 320px', 'class' => 'wp-block-vitrine-hover-item__img' ) );
} elseif ( ! empty( $attributes['imageUrl'] ) ) {
	$img = sprintf( '<img class="wp-block-vitrine-hover-item__img" src="%s" alt="%s" loading="lazy">', esc_url( $attributes['imageUrl'] ), esc_attr( $alt ) );
}
$tag  = $url ? 'a' : 'div';
$href = $url ? ' href="' . esc_url( $url ) . '"' : '';
?>
<li <?php echo get_block_wrapper_attributes( array( 'class' => $img ? 'has-image' : '' ) ); // phpcs:ignore ?>>
	<<?php echo $tag . $href; ?> class="wp-block-vitrine-hover-item__row">
		<?php if ( ! empty( $block->context['vitrine/hover-numbered'] ) ) : ?><span class="wp-block-vitrine-hover-item__num" aria-hidden="true"></span><?php endif; ?>
		<span class="wp-block-vitrine-hover-item__title"><?php echo $title; // phpcs:ignore ?></span>
		<?php if ( $meta ) : ?><span class="wp-block-vitrine-hover-item__meta"><?php echo esc_html( $meta ); ?></span><?php endif; ?>
		<?php if ( $url ) : ?><span class="wp-block-vitrine-hover-item__arrow" aria-hidden="true"></span><?php endif; ?>
		<?php if ( $img ) : ?><span class="wp-block-vitrine-hover-item__media"><?php echo $img; // phpcs:ignore ?></span><?php endif; ?>
	</<?php echo $tag; ?>>
</li>
