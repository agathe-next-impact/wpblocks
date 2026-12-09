<?php
/**
 * Compte à rebours. Date saisie à l'heure du site (Réglages › Général › Fuseau).
 * Le serveur écrit les valeurs du moment ; le module view.js les recalcule dès le chargement
 * puis chaque seconde à partir de l'échéance absolue (data-vx-target, en millisecondes) :
 * une page servie depuis un cache affiche donc le bon temps restant.
 *
 * @var array $attributes
 */
$value = trim( (string) ( $attributes['target'] ?? '' ) );
$date  = '' !== $value ? date_create_immutable( $value, wp_timezone() ) : false;
if ( ! $date ) {
	return;
}
$target = $date->getTimestamp();
$left   = max( 0, $target - time() );
$after  = in_array( $attributes['afterEnd'] ?? '', array( 'message', 'hide', 'zeros' ), true ) ? $attributes['afterEnd'] : 'message';
$msg    = wp_kses( (string) ( $attributes['endMessage'] ?? '' ), array( 'strong' => array(), 'em' => array(), 'a' => array( 'href' => array() ), 'br' => array() ) );
if ( 'message' === $after && '' === trim( wp_strip_all_tags( $msg ) ) ) {
	$after = 'zeros';
}
if ( 0 === $left && 'hide' === $after ) {
	return;
}
$ended = 0 === $left && 'message' === $after;
$days  = ! empty( $attributes['showDays'] );
$secs  = ! empty( $attributes['showSeconds'] );

/* Unités affichées : sans les jours, les heures comptent le total. */
$units = array();
if ( $days ) {
	$units['d'] = array( intdiv( $left, 86400 ), __( 'jour', 'vitrine-blocks' ), __( 'jours', 'vitrine-blocks' ) );
}
$units['h'] = array( $days ? intdiv( $left % 86400, 3600 ) : intdiv( $left, 3600 ), __( 'heure', 'vitrine-blocks' ), __( 'heures', 'vitrine-blocks' ) );
$units['m'] = array( intdiv( $left % 3600, 60 ), __( 'minute', 'vitrine-blocks' ), __( 'minutes', 'vitrine-blocks' ) );
if ( $secs ) {
	$units['s'] = array( $left % 60, __( 'seconde', 'vitrine-blocks' ), __( 'secondes', 'vitrine-blocks' ) );
}

$when = wp_date( 'j F Y', $target ) . ' ' . __( 'à', 'vitrine-blocks' ) . ' ' . wp_date( 'G', $target ) . ' h' . ( '00' === wp_date( 'i', $target ) ? '' : ' ' . wp_date( 'i', $target ) );
$look = 'plain' === ( $attributes['look'] ?? '' ) ? 'plain' : 'cards';
$wrap = get_block_wrapper_attributes( array(
	'class'          => 'is-look-' . $look . ( $ended ? ' is-ended' : '' ),
	'data-vx-target' => $target * 1000,
	'data-vx-after'  => $after,
) );
?>
<div <?php echo $wrap; // phpcs:ignore ?>>
	<div class="wp-block-vitrine-countdown__units" role="timer" aria-label="<?php echo esc_attr( sprintf( __( 'Temps restant avant le %s', 'vitrine-blocks' ), $when ) ); ?>"<?php echo $ended ? ' hidden' : ''; ?>>
		<?php foreach ( $units as $key => $u ) : ?>
			<span class="wp-block-vitrine-countdown__unit" data-u="<?php echo esc_attr( $key ); ?>">
				<span class="wp-block-vitrine-countdown__num"><?php echo esc_html( 'd' === $key || ( 'h' === $key && ! $days ) ? $u[0] : str_pad( (string) $u[0], 2, '0', STR_PAD_LEFT ) ); ?></span>
				<span class="wp-block-vitrine-countdown__label" data-one="<?php echo esc_attr( $u[1] ); ?>" data-many="<?php echo esc_attr( $u[2] ); ?>"><?php echo esc_html( $u[0] > 1 ? $u[2] : $u[1] ); ?></span>
			</span>
		<?php endforeach; ?>
	</div>
	<?php if ( ! empty( $attributes['showDate'] ) ) : ?>
		<p class="wp-block-vitrine-countdown__date"><time datetime="<?php echo esc_attr( $date->format( 'c' ) ); ?>"><?php echo esc_html( sprintf( __( 'Le %s', 'vitrine-blocks' ), $when ) ); ?></time></p>
	<?php endif; ?>
	<?php if ( 'message' === $after ) : ?>
		<p class="wp-block-vitrine-countdown__end" role="status"<?php echo $ended ? '' : ' hidden'; ?>><?php echo $msg; // phpcs:ignore ?></p>
	<?php endif; ?>
</div>
