<?php
/**
 * Horaires d'ouverture. Le serveur calcule le statut au moment du rendu (lisible sans
 * JavaScript et par les moteurs) ; view.js le recalcule à l'affichage puis chaque minute,
 * dans le fuseau du site, pour qu'une page servie depuis un cache reste juste.
 *
 * @var array    $attributes
 * @var WP_Block $block
 */
$hours  = vitrine_hours();
$status = vitrine_open_status( $hours );
$names  = vitrine_day_names();
$now    = new DateTimeImmutable( 'now', wp_timezone() );
$today  = (int) $now->format( 'N' ) - 1;

/* Lignes du tableau : jours consécutifs aux horaires identiques regroupés si demandé. */
$rows = array();
foreach ( $hours['week'] as $i => $ranges ) {
	$last = end( $rows );
	if ( ! empty( $attributes['groupDays'] ) && $last && $last['ranges'] === $ranges ) {
		$rows[ key( $rows ) ]['days'][] = $i;
	} else {
		$rows[] = array( 'days' => array( $i ), 'ranges' => $ranges );
	}
}
$day_span = function ( $days ) use ( $names ) {
	$first = $names[ $days[0] ];
	$lastn = strtolower( $names[ end( $days ) ] );
	if ( 1 === count( $days ) ) {
		return $first;
	}
	/* translators: 1: premier jour, 2: dernier jour */
	return 2 === count( $days ) ? sprintf( __( '%1$s et %2$s', 'vitrine-blocks' ), $first, $lastn ) : sprintf( __( '%1$s au %2$s', 'vitrine-blocks' ), $first, $lastn );
};

/* Fermetures exceptionnelles des 90 prochains jours. */
$horizon  = $now->modify( '+90 days' )->format( 'Y-m-d' );
$upcoming = array_values( array_filter( $hours['closures'], function ( $c ) use ( $now, $horizon ) {
	return $c['to'] >= $now->format( 'Y-m-d' ) && $c['from'] <= $horizon;
} ) );
$fmt_date = function ( $ymd ) {
	return wp_date( 'j F', ( new DateTimeImmutable( $ymd . ' 12:00', wp_timezone() ) )->getTimestamp() );
};

$tz      = wp_timezone_string();
$context = array(
	'week'     => $hours['week'],
	'closures' => array_map( function ( $c ) { return array( $c['from'], $c['to'], $c['label'] ); }, $hours['closures'] ),
	'tz'       => false !== strpos( $tz, '/' ) ? $tz : '',
	'offset'   => (int) $now->getOffset() / 60,
	'state'    => $status['state'],
	'text'     => $status['text'],
	'closure'  => $status['closure'],
	'today'    => $today,
	'l'        => array(
		'open'      => __( 'Ouvert, ferme à %s', 'vitrine-blocks' ),
		'soon'      => __( 'Ferme bientôt, à %s', 'vitrine-blocks' ),
		'closed'    => __( 'Fermé, ouvre %s', 'vitrine-blocks' ),
		'exc'       => __( 'Fermeture exceptionnelle, réouverture %s', 'vitrine-blocks' ),
		'excOnly'   => __( 'Fermeture exceptionnelle', 'vitrine-blocks' ),
		'closedAll' => __( 'Fermé', 'vitrine-blocks' ),
		'h24'       => __( 'Ouvert 24 h sur 24', 'vitrine-blocks' ),
		'at'        => __( '%1$s à %2$s', 'vitrine-blocks' ),
		'today'     => __( 'aujourd’hui', 'vitrine-blocks' ),
		'tomorrow'  => __( 'demain', 'vitrine-blocks' ),
		'midnight'  => __( 'minuit', 'vitrine-blocks' ),
		'days'      => array_map( 'strtolower', $names ),
	),
);
/* État dérivé aussi côté serveur : les directives data-wp-class sont évaluées au rendu PHP. */
$is = function ( $s ) { return function () use ( $s ) { return $s === ( wp_interactivity_get_context()['state'] ?? '' ); }; };
wp_interactivity_state( 'vitrine/hours', array(
	'isOpen'        => $is( 'open' ),
	'isSoon'        => $is( 'soon' ),
	'isClosed'      => $is( 'closed' ),
	'isExceptional' => $is( 'exceptional' ),
	'isToday'       => function () {
		$c = wp_interactivity_get_context();
		return in_array( $c['today'] ?? -1, $c['days'] ?? array(), true );
	},
) );
$wrapper = get_block_wrapper_attributes( array( 'class' => 'is-' . $status['state'] ) );
?>
<div <?php echo $wrapper; ?> data-wp-interactive="vitrine/hours" <?php echo wp_interactivity_data_wp_context( $context ); ?> data-wp-init="callbacks.start"
	data-wp-class--is-open="state.isOpen" data-wp-class--is-soon="state.isSoon" data-wp-class--is-closed="state.isClosed" data-wp-class--is-exceptional="state.isExceptional">
	<?php if ( ! empty( $attributes['showStatus'] ) ) : ?>
		<p class="wp-block-vitrine-hours__status"><span class="wp-block-vitrine-hours__dot" aria-hidden="true"></span><span data-wp-text="context.text"><?php echo esc_html( $status['text'] ); ?></span><span class="wp-block-vitrine-hours__reason" data-wp-text="context.closure" data-wp-bind--hidden="!context.closure"<?php echo $status['closure'] ? '' : ' hidden'; ?>><?php echo esc_html( $status['closure'] ); ?></span></p>
	<?php endif; ?>
	<?php if ( ! empty( $attributes['showTable'] ) ) : ?>
		<table class="wp-block-vitrine-hours__table">
			<caption class="screen-reader-text"><?php esc_html_e( 'Horaires d’ouverture', 'vitrine-blocks' ); ?></caption>
			<tbody>
				<?php foreach ( $rows as $row ) : ?>
					<tr <?php echo wp_interactivity_data_wp_context( array( 'days' => $row['days'] ) ); ?> class="<?php echo in_array( $today, $row['days'], true ) ? 'is-today' : ''; ?>" data-wp-class--is-today="state.isToday">
						<th scope="row"><?php echo esc_html( $day_span( $row['days'] ) ); ?></th>
						<td><?php echo esc_html( vitrine_fmt_ranges( $row['ranges'] ) ); ?></td>
					</tr>
				<?php endforeach; ?>
			</tbody>
		</table>
	<?php endif; ?>
	<?php if ( ! empty( $attributes['showClosures'] ) && $upcoming ) : ?>
		<ul class="wp-block-vitrine-hours__closures">
			<?php foreach ( $upcoming as $c ) : ?>
				<li><?php
					$when = $c['from'] === $c['to']
						/* translators: %s: date */
						? sprintf( __( 'Fermé le %s', 'vitrine-blocks' ), $fmt_date( $c['from'] ) )
						/* translators: 1: date de début, 2: date de fin */
						: sprintf( __( 'Fermé du %1$s au %2$s', 'vitrine-blocks' ), $fmt_date( $c['from'] ), $fmt_date( $c['to'] ) );
					echo esc_html( $c['label'] ? $when . ' (' . $c['label'] . ')' : $when );
				?></li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>
</div>
<?php
/* Données structurées (une fois par page) : horaires et fermetures pour les moteurs de recherche. */
if ( ! empty( $attributes['structuredData'] ) && empty( $GLOBALS['vitrine_hours_ld'] ) && ! wp_is_serving_rest_request() ) {
	$GLOBALS['vitrine_hours_ld'] = true;
	$spec  = array();
	$iso   = array( 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday' );
	$hhmm  = function ( $m ) { return 1440 === $m ? '23:59' : sprintf( '%02d:%02d', intdiv( $m, 60 ), $m % 60 ); };
	foreach ( $hours['week'] as $i => $ranges ) {
		foreach ( $ranges as $r ) {
			$spec[] = array( '@type' => 'OpeningHoursSpecification', 'dayOfWeek' => 'https://schema.org/' . $iso[ $i ], 'opens' => $hhmm( $r[0] ), 'closes' => $hhmm( $r[1] ) );
		}
	}
	foreach ( $hours['closures'] as $c ) {
		if ( $c['to'] >= $now->format( 'Y-m-d' ) ) {
			$spec[] = array( '@type' => 'OpeningHoursSpecification', 'opens' => '00:00', 'closes' => '00:00', 'validFrom' => $c['from'], 'validThrough' => $c['to'] );
		}
	}
	$ld = array_filter( array(
		'@context'                  => 'https://schema.org',
		'@type'                     => 'LocalBusiness',
		'name'                      => get_bloginfo( 'name' ),
		'url'                       => home_url( '/' ),
		'telephone'                 => vitrine_site_info( 'phone' ),
		'address'                   => vitrine_site_info( 'address' ),
		'openingHoursSpecification' => $spec,
	) );
	echo '<script type="application/ld+json">' . wp_json_encode( $ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG ) . '</script>';
}
