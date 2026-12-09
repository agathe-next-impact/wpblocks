<?php
/**
 * Avant / après. Les deux images sont superposées ; l'image « avant » est découpée par
 * clip-path selon --vx-pos. Un vrai <input type="range"> transparent couvre l'image :
 * glisser à la souris ou au doigt, flèches, Origine et Fin au clavier, valeur annoncée
 * par les lecteurs d'écran. Sans JavaScript, la comparaison reste figée à la position initiale.
 *
 * @var array    $attributes
 * @var WP_Block $block
 */
$pos    = max( 0, min( 100, (int) ( $attributes['position'] ?? 50 ) ) );
$ratios = array( '16/9', '3/2', '4/3', '1/1', '4/5' );
$ratio  = in_array( $attributes['ratio'] ?? '', $ratios, true ) ? $attributes['ratio'] : '3/2';
$b_lab  = $attributes['beforeLabel'] ?? 'Avant';
$a_lab  = $attributes['afterLabel'] ?? 'Après';
$label  = $attributes['label'] ?? 'Comparer avant et après';

/* Une image de la médiathèque passe par wp_get_attachment_image (srcset, sizes, lazy). */
$picture = function ( $side ) use ( $attributes ) {
	$id  = (int) ( $attributes[ $side . 'Id' ] ?? 0 );
	$alt = (string) ( $attributes[ $side . 'Alt' ] ?? '' );
	$cls = 'wp-block-vitrine-before-after__img is-' . $side;
	if ( $id && wp_attachment_is_image( $id ) ) {
		return wp_get_attachment_image( $id, 'large', false, array( 'class' => $cls, 'alt' => $alt, 'sizes' => '(max-width: 1280px) 100vw, 1280px', 'draggable' => 'false' ) );
	}
	$url = (string) ( $attributes[ $side . 'Url' ] ?? '' );
	if ( $url ) {
		return sprintf( '<img class="%s" src="%s" alt="%s" loading="lazy" decoding="async" draggable="false">', esc_attr( $cls ), esc_url( $url ), esc_attr( $alt ) );
	}
	return '<span class="' . esc_attr( $cls ) . ' is-empty" aria-hidden="true"></span>';
};

$wrapper = get_block_wrapper_attributes( array(
	'class' => ! empty( $attributes['followPointer'] ) ? 'follows-pointer' : '',
	'style' => '--vx-pos:' . $pos . '%;--vx-ratio:' . $ratio,
) );
$context = array( 'pos' => $pos, 'before' => $b_lab, 'after' => $a_lab, 'follow' => ! empty( $attributes['followPointer'] ) );
$id      = wp_unique_id( 'vx-ba-' );
?>
<figure <?php echo $wrapper; ?> data-wp-interactive="vitrine/before-after" <?php echo wp_interactivity_data_wp_context( $context ); ?> data-wp-on--pointermove="actions.follow">
	<div class="wp-block-vitrine-before-after__stage">
		<?php echo $picture( 'after' ); // phpcs:ignore ?>
		<div class="wp-block-vitrine-before-after__before"><?php echo $picture( 'before' ); // phpcs:ignore ?></div>
		<?php if ( '' !== $b_lab ) : ?><span class="wp-block-vitrine-before-after__tag is-before" aria-hidden="true"><?php echo esc_html( $b_lab ); ?></span><?php endif; ?>
		<?php if ( '' !== $a_lab ) : ?><span class="wp-block-vitrine-before-after__tag is-after" aria-hidden="true"><?php echo esc_html( $a_lab ); ?></span><?php endif; ?>
		<span class="wp-block-vitrine-before-after__handle" aria-hidden="true"></span>
		<label class="screen-reader-text" for="<?php echo esc_attr( $id ); ?>"><?php echo esc_html( $label ); ?></label>
		<input id="<?php echo esc_attr( $id ); ?>" class="wp-block-vitrine-before-after__range" type="range" min="0" max="100" step="1" value="<?php echo (int) $pos; ?>"
			aria-valuetext="<?php echo esc_attr( sprintf( '%1$s %2$d %%, %3$s %4$d %%', $b_lab, $pos, $a_lab, 100 - $pos ) ); ?>"
			data-wp-bind--value="context.pos" data-wp-bind--aria-valuetext="state.valueText" data-wp-on--input="actions.slide">
	</div>
</figure>
