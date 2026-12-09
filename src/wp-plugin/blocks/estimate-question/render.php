<?php
/**
 * Question du simulateur : un fieldset avec légende. Chaque réponse porte ses prix en
 * attributs data-*, lus par le simulateur pour le calcul.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */
$mode     = in_array( $attributes['mode'] ?? '', array( 'single', 'multiple', 'quantity' ), true ) ? $attributes['mode'] : 'single';
$currency = (string) ( $block->context['vitrine/estimate-currency'] ?? '€' );
$prices   = (bool) ( $block->context['vitrine/estimate-prices'] ?? true );
$label    = wp_kses( (string) ( $attributes['label'] ?? '' ), array( 'strong' => array(), 'em' => array() ) );
$plain    = trim( wp_strip_all_tags( $label ) );
$name     = wp_unique_id( 'vx-q-' );
$help     = trim( wp_strip_all_tags( (string) ( $attributes['help'] ?? '' ) ) );
$wrapper  = get_block_wrapper_attributes( array(
	'class'      => 'is-mode-' . $mode,
	'data-vx-q'  => $plain,
	'data-vx-mode' => $mode,
) );
?>
<fieldset <?php echo $wrapper; // phpcs:ignore ?>>
	<legend class="wp-block-vitrine-estimate-question__label"><?php echo $label; // phpcs:ignore ?></legend>
	<?php if ( $help ) : ?><p class="wp-block-vitrine-estimate-question__help" id="<?php echo esc_attr( $name . '-help' ); ?>"><?php echo esc_html( $help ); ?></p><?php endif; ?>
	<?php if ( 'quantity' === $mode ) :
		$min  = (float) $attributes['qtyMin'];
		$max  = max( $min, (float) $attributes['qtyMax'] );
		$step = max( 0.01, (float) $attributes['qtyStep'] );
		$val  = min( $max, max( $min, (float) $attributes['qty'] ) );
		$umin = (float) $attributes['unitMin'];
		$umax = max( $umin, (float) $attributes['unitMax'] );
		$unit = (string) $attributes['unit'];
		$data = sprintf( ' data-umin="%s" data-umax="%s" data-unit="%s"', esc_attr( $umin ), esc_attr( $umax ), esc_attr( $unit ) );
		?>
		<div class="wp-block-vitrine-estimate-question__qty" data-wp-context='<?php echo wp_json_encode( array( 'qty' => $val ), JSON_HEX_APOS ); ?>'>
			<input type="range" class="wp-block-vitrine-estimate-question__range" min="<?php echo esc_attr( $min ); ?>" max="<?php echo esc_attr( $max ); ?>" step="<?php echo esc_attr( $step ); ?>" value="<?php echo esc_attr( $val ); ?>" aria-label="<?php echo esc_attr( $plain ); ?>" data-wp-bind--value="context.qty" data-wp-on--input="actions.qty"<?php echo $data; // phpcs:ignore ?>>
			<label class="wp-block-vitrine-estimate-question__num">
				<span class="screen-reader-text"><?php echo esc_html( $plain ); ?></span>
				<input type="number" name="<?php echo esc_attr( $name ); ?>" min="<?php echo esc_attr( $min ); ?>" max="<?php echo esc_attr( $max ); ?>" step="<?php echo esc_attr( $step ); ?>" value="<?php echo esc_attr( $val ); ?>" inputmode="decimal" data-wp-bind--value="context.qty" data-wp-on--input="actions.qty" data-wp-on--change="actions.clamp" data-vx-qty<?php echo $data; // phpcs:ignore ?><?php echo $help ? ' aria-describedby="' . esc_attr( $name . '-help' ) . '"' : ''; ?>>
				<span aria-hidden="true"><?php echo esc_html( $unit ); ?></span>
			</label>
			<?php if ( $prices && $umax > 0 ) : ?>
				<span class="wp-block-vitrine-estimate-question__price"><?php echo esc_html( ( $umin === $umax ? vitrine_money( $umin, $currency ) : sprintf( /* translators: 1: min, 2: max */ __( '%1$s à %2$s', 'vitrine-blocks' ), number_format( $umin, 0, ',', "\u{202F}" ), vitrine_money( $umax, $currency ) ) ) . ' / ' . $unit ); ?></span>
			<?php endif; ?>
		</div>
	<?php else :
		$type = 'single' === $mode ? 'radio' : 'checkbox';
		?>
		<div class="wp-block-vitrine-estimate-question__options">
		<?php foreach ( vitrine_estimate_options( $attributes ) as $i => $o ) : ?>
			<label class="wp-block-vitrine-estimate-question__option">
				<input type="<?php echo esc_attr( $type ); ?>" name="<?php echo esc_attr( $name . ( 'checkbox' === $type ? '[]' : '' ) ); ?>" value="<?php echo esc_attr( $o['label'] ); ?>" data-min="<?php echo esc_attr( $o['min'] ); ?>" data-max="<?php echo esc_attr( $o['max'] ); ?>"<?php checked( 'radio' === $type && 0 === $i ); ?>>
				<span class="wp-block-vitrine-estimate-question__text"><?php echo esc_html( $o['label'] ); ?></span>
				<?php if ( $prices ) : ?><span class="wp-block-vitrine-estimate-question__price"><?php echo esc_html( vitrine_price_hint( $o['min'], $o['max'], $currency ) ); ?></span><?php endif; ?>
			</label>
		<?php endforeach; ?>
		</div>
	<?php endif; ?>
</fieldset>
