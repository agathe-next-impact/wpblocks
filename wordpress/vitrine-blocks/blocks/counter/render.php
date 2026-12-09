<?php
/**
 * Compteur animé. Le serveur imprime la valeur finale (lisible sans JavaScript, indexable) ;
 * le module d'interactivité repart de « start » quand le bloc entre dans l'écran.
 *
 * @var array $attributes
 */
$value    = (float) ( $attributes['value'] ?? 0 );
$decimals = max( 0, min( 3, (int) ( $attributes['decimals'] ?? 0 ) ) );
$context  = array(
	'target'   => $value,
	'start'    => (float) ( $attributes['start'] ?? 0 ),
	'decimals' => $decimals,
	'duration' => max( 200, (int) ( $attributes['duration'] ?? 1600 ) ),
	'text'     => number_format_i18n( $value, $decimals ),
);
$label = $attributes['label'] ?? '';
?>
<div <?php echo get_block_wrapper_attributes(); ?> data-wp-interactive="vitrine/counter" <?php echo wp_interactivity_data_wp_context( $context ); ?> data-wp-init="callbacks.init">
	<p class="wp-block-vitrine-counter__value">
		<?php if ( ! empty( $attributes['prefix'] ) ) : ?><span class="wp-block-vitrine-counter__affix"><?php echo esc_html( $attributes['prefix'] ); ?></span><?php endif; ?><span class="wp-block-vitrine-counter__number" data-wp-text="context.text"><?php echo esc_html( $context['text'] ); ?></span><?php if ( ! empty( $attributes['suffix'] ) ) : ?><span class="wp-block-vitrine-counter__affix"><?php echo esc_html( $attributes['suffix'] ); ?></span><?php endif; ?>
	</p>
	<?php if ( '' !== trim( wp_strip_all_tags( $label ) ) ) : ?>
		<p class="wp-block-vitrine-counter__label"><?php echo wp_kses_post( $label ); ?></p>
	<?php endif; ?>
</div>
