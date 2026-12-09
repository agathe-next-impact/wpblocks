<?php
/**
 * Note moyenne. Valeurs saisies par l'entreprise à partir de sa source publique ; le lien
 * permet au visiteur de vérifier. Aucune donnée structurée (schema.org AggregateRating) :
 * Google ne retient pas les avis qu'une entreprise publie sur elle-même.
 *
 * @var array $attributes
 */
$value = round( (float) ( $attributes['value'] ?? 0 ), 1 );
if ( $value <= 0 || $value > 5 ) {
	return;
}
$count  = max( 0, (int) ( $attributes['count'] ?? 0 ) );
$source = trim( wp_strip_all_tags( (string) ( $attributes['source'] ?? '' ) ) );
$url    = trim( (string) ( $attributes['url'] ?? '' ) );
$as_of  = trim( wp_strip_all_tags( (string) ( $attributes['asOf'] ?? '' ) ) );
$shown  = number_format_i18n( $value, 1 );
if ( $count ) {
	/* translators: 1: nombre d'avis, 2: source (Google…). « avis » est invariable. */
	$meta = trim( sprintf( _n( '%1$s avis %2$s', '%1$s avis %2$s', $count, 'vitrine-blocks' ), number_format_i18n( $count ), $source ) );
} else {
	$meta = $source;
}
$tag  = $url ? 'a' : 'div';
$href = $url ? ' href="' . esc_url( $url ) . '"' : '';
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore ?>>
	<<?php echo $tag . $href; // phpcs:ignore ?> class="wp-block-vitrine-rating__main">
		<span class="wp-block-vitrine-rating__value" aria-hidden="true"><?php echo esc_html( $shown ); ?></span>
		<span class="wp-block-vitrine-rating__body">
			<span class="wp-block-vitrine-rating__stars" role="img" style="--vx-rate:<?php echo esc_attr( $value * 20 ); ?>%" aria-label="<?php echo esc_attr( sprintf( __( 'Note moyenne : %s sur 5', 'vitrine-blocks' ), $shown ) ); ?>"></span>
			<?php if ( $meta ) : ?><span class="wp-block-vitrine-rating__meta"><?php echo esc_html( $meta ); ?></span><?php endif; ?>
		</span>
	</<?php echo $tag; // phpcs:ignore ?>>
	<?php if ( $as_of ) : ?><span class="wp-block-vitrine-rating__asof"><?php echo esc_html( sprintf( __( 'Relevé : %s', 'vitrine-blocks' ), $as_of ) ); ?></span><?php endif; ?>
</div>
