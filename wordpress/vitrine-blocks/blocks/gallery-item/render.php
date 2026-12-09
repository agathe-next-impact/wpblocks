<?php
/**
 * Élément de galerie : enveloppe ses blocs et porte ses catégories dans le contexte
 * d'interactivité. Masqué (attribut hidden) quand le filtre actif ne le concerne pas.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */
$tags    = vitrine_gallery_tags( $attributes['tags'] ?? '' );
$wrapper = get_block_wrapper_attributes( array( 'data-vx-tags' => implode( ' ', array_keys( $tags ) ) ) );
?>
<div <?php echo $wrapper; ?> <?php echo wp_interactivity_data_wp_context( array( 'tags' => array_keys( $tags ) ) ); ?> data-wp-bind--hidden="state.isHidden"><?php echo $content; // phpcs:ignore ?></div>
