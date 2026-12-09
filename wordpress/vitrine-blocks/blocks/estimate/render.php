<?php
/**
 * Simulateur de devis. Les questions (blocs internes) sont dans un formulaire sans envoi ;
 * la fourchette est calculée au rendu pour les choix par défaut, puis recalculée à chaque
 * changement (view.js, même formule). Le bouton transmet le détail au formulaire de contact.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */
$currency = (string) ( $attributes['currency'] ?? '€' );
$tax      = (string) ( $attributes['taxLabel'] ?? '' );
$round    = max( 1, (float) ( $attributes['round'] ?? 10 ) );
$init     = vitrine_estimate_initial( $block );
list( $min, $max ) = vitrine_round_range( $init['min'], $init['max'], $round );
$cta_url  = trim( (string) ( $attributes['ctaUrl'] ?? '' ) );
$title    = trim( wp_strip_all_tags( (string) ( $attributes['resultTitle'] ?? '' ) ) );
$base     = trim( wp_strip_all_tags( (string) ( $attributes['baseLabel'] ?? '' ) ) );
$context  = array(
	'ready'    => false,
	'text'     => vitrine_range_text( $min, $max, $currency, $tax ),
	'lines'    => $init['lines'],
	'baseMin'  => (float) ( $attributes['baseMin'] ?? 0 ),
	'baseMax'  => (float) ( $attributes['baseMax'] ?? 0 ),
	'round'    => $round,
	'cur'      => $currency,
	'tax'      => $tax,
	'title'    => $title,
	'between'  => __( 'Entre %1$s et %2$s', 'vitrine-blocks' ),
	'intro'    => __( 'Estimation en ligne', 'vitrine-blocks' ),
	'flash'    => false,
);
$wrapper = get_block_wrapper_attributes();
?>
<div <?php echo $wrapper; // phpcs:ignore ?> data-wp-interactive="vitrine/estimate" data-wp-context='<?php echo wp_json_encode( $context, JSON_HEX_APOS ); ?>' data-wp-init="callbacks.init">
	<form class="wp-block-vitrine-estimate__questions" data-wp-on--change="actions.recalc" data-wp-on--input="actions.recalc" data-wp-on--submit="actions.noSubmit">
		<?php echo $content; // phpcs:ignore ?>
	</form>
	<?php $uid = wp_unique_id( 'vx-est-' ); ?>
	<?php /* Mobile : fourchette visible pendant les réponses ; s'arrête sur l'encadré (position collante). */ ?>
	<a class="wp-block-vitrine-estimate__bar" href="#<?php echo esc_attr( $uid ); ?>-box" aria-hidden="true" tabindex="-1">
		<span><?php echo esc_html( $title ); ?></span>
		<strong data-wp-text="context.text"><?php echo esc_html( $context['text'] ); ?></strong>
	</a>
	<aside class="wp-block-vitrine-estimate__result" id="<?php echo esc_attr( $uid ); ?>-box" aria-labelledby="<?php echo esc_attr( $uid ); ?>">
		<p class="wp-block-vitrine-estimate__title" id="<?php echo esc_attr( $uid ); ?>"><?php echo esc_html( $title ); ?></p>
		<p class="wp-block-vitrine-estimate__total" aria-live="polite" aria-atomic="true" data-wp-text="context.text"><?php echo esc_html( $context['text'] ); ?></p>
		<ul class="wp-block-vitrine-estimate__lines">
			<template data-wp-each--line="context.lines"><li data-wp-text="context.line"></li></template>
		</ul>
		<?php if ( $base ) : ?><p class="wp-block-vitrine-estimate__base"><?php echo esc_html( $base ); ?></p><?php endif; ?>
		<?php if ( ! empty( $attributes['ctaText'] ) ) : ?>
			<div class="wp-block-buttons"><div class="wp-block-button is-style-vx-arrow wp-block-vitrine-estimate__cta">
				<a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( $cta_url ? $cta_url : vitrine_estimate_contact_url() ); ?>"<?php echo $cta_url ? '' : ' data-vx-auto'; ?> data-wp-on--click="actions.send"><?php echo esc_html( wp_strip_all_tags( $attributes['ctaText'] ) ); ?></a>
			</div></div>
		<?php endif; ?>
		<?php if ( ! empty( $attributes['note'] ) ) : ?><p class="wp-block-vitrine-estimate__note"><?php echo esc_html( wp_strip_all_tags( $attributes['note'] ) ); ?></p><?php endif; ?>
	</aside>
</div>
