<?php
/**
 * Horaires d'ouverture structurés : saisis une fois (Réglages › Général › Coordonnées Vitrine),
 * repris par le bloc « Horaires » (statut ouvert ou fermé, tableau de la semaine, fermetures
 * exceptionnelles) et par la clé liée « open_status » (Block Bindings).
 *
 * Stockage : option vitrine_opening_hours
 *   days     : 7 chaînes saisies, lundi à dimanche (« 9h-12h30, 14h-18h », vide = fermé)
 *   closures : fermetures exceptionnelles, une par ligne (« 24/12/2026 au 26/12/2026 : Noël »)
 * Les heures sont celles du fuseau du site (Réglages › Général › Fuseau horaire).
 */

defined( 'ABSPATH' ) || exit;

const VITRINE_DAY_KEYS = array( 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun' );

function vitrine_day_names() {
	return array( __( 'Lundi', 'vitrine-blocks' ), __( 'Mardi', 'vitrine-blocks' ), __( 'Mercredi', 'vitrine-blocks' ), __( 'Jeudi', 'vitrine-blocks' ), __( 'Vendredi', 'vitrine-blocks' ), __( 'Samedi', 'vitrine-blocks' ), __( 'Dimanche', 'vitrine-blocks' ) );
}

function vitrine_hours_defaults() {
	return array(
		'days'     => array( '9h-12h30, 14h-18h', '9h-12h30, 14h-18h', '9h-12h30, 14h-18h', '9h-12h30, 14h-18h', '9h-12h30, 14h-18h', '9h-12h', '' ),
		'closures' => '',
	);
}

function vitrine_hours_raw() {
	$v = get_option( 'vitrine_opening_hours', array() );
	$v = is_array( $v ) ? $v : array();
	return wp_parse_args( $v, vitrine_hours_defaults() );
}

/**
 * « 9h-12h30, 14h-18h », « 09:00-12:00 / 14:00-18:00 », « 9h à 12h et 14h à 18h », « fermé ».
 * Renvoie une liste de plages [début, fin] en minutes, ou false si la saisie est illisible.
 */
function vitrine_parse_day( $text ) {
	$text = strtolower( trim( remove_accents( (string) $text ) ) );
	if ( '' === $text || preg_match( '/^(ferme|closed|-)$/', $text ) ) {
		return array();
	}
	if ( preg_match( '/^(24 ?h ?\/ ?24|24h|ouvert 24h)$/', $text ) ) {
		return array( array( 0, 1440 ) );
	}
	$time   = '(\d{1,2})(?:\s*[h:]\s*(\d{2})?)?';
	$parts  = preg_split( '/\s*(?:,|;|\/|\bet\b)\s*/', $text );
	$ranges = array();
	foreach ( $parts as $part ) {
		if ( '' === $part ) {
			continue;
		}
		if ( ! preg_match( '/^' . $time . '\s*(?:-|a|au|jusqu\'a)\s*' . $time . '$/', $part, $m ) ) {
			return false;
		}
		$start = (int) $m[1] * 60 + (int) ( $m[2] ?? 0 );
		$end   = (int) $m[3] * 60 + (int) ( $m[4] ?? 0 );
		if ( (int) $m[1] > 24 || (int) $m[3] > 24 || ( $m[2] ?? 0 ) > 59 || ( $m[4] ?? 0 ) > 59 ) {
			return false;
		}
		if ( 0 === $end ) {
			$end = 1440; // « 18h-0h » : jusqu'à minuit
		}
		if ( $end <= $start || $end > 1440 ) {
			return false;
		}
		$ranges[] = array( $start, $end );
	}
	usort( $ranges, function ( $a, $b ) { return $a[0] - $b[0]; } );
	return $ranges;
}

/** « 24/12/2026 », « 2026-12-24 », « 24/12/2026 au 26/12/2026 : Noël ». false si illisible. */
function vitrine_parse_closures( $text ) {
	$out  = array();
	$date = '(\d{1,2})\/(\d{1,2})\/(\d{4})|(\d{4})-(\d{2})-(\d{2})';
	foreach ( preg_split( '/\R/', (string) $text ) as $line ) {
		$line = trim( $line );
		if ( '' === $line ) {
			continue;
		}
		$label = '';
		if ( preg_match( '/^(.*?)\s*:\s*(.+)$/u', $line, $lm ) && preg_match( '/\d/', $lm[1] ) ) {
			$line  = $lm[1];
			$label = $lm[2];
		}
		if ( ! preg_match( '/^(?:' . $date . ')(?:\s*(?:au|a|à|->|→| - )\s*(?:' . $date . '))?$/u', trim( $line ), $m ) ) {
			return false;
		}
		$mk = function ( $d, $mo, $y ) { return checkdate( (int) $mo, (int) $d, (int) $y ) ? sprintf( '%04d-%02d-%02d', $y, $mo, $d ) : false; };
		$from = '' !== ( $m[1] ?? '' ) ? $mk( $m[1], $m[2], $m[3] ) : $mk( $m[6], $m[5], $m[4] );
		$to   = $from;
		if ( isset( $m[7] ) && '' !== $m[7] ) {
			$to = $mk( $m[7], $m[8], $m[9] );
		} elseif ( isset( $m[10] ) && '' !== $m[10] ) {
			$to = $mk( $m[12], $m[11], $m[10] );
		}
		if ( ! $from || ! $to || $to < $from ) {
			return false;
		}
		$out[] = array( 'from' => $from, 'to' => $to, 'label' => sanitize_text_field( $label ) );
	}
	usort( $out, function ( $a, $b ) { return strcmp( $a['from'], $b['from'] ); } );
	return $out;
}

/** Horaires prêts à l'emploi : plages en minutes par jour (0 = lundi) et fermetures. */
function vitrine_hours() {
	$raw  = vitrine_hours_raw();
	$week = array();
	for ( $i = 0; $i < 7; $i++ ) {
		$r        = vitrine_parse_day( $raw['days'][ $i ] ?? '' );
		$week[ $i ] = false === $r ? array() : $r;
	}
	$closures = vitrine_parse_closures( $raw['closures'] );
	return array( 'week' => $week, 'closures' => false === $closures ? array() : $closures );
}

/** « 9 h », « 9 h 30 », « minuit ». */
function vitrine_fmt_time( $min ) {
	if ( 1440 === (int) $min ) {
		return __( 'minuit', 'vitrine-blocks' );
	}
	$h = intdiv( (int) $min, 60 );
	$m = (int) $min % 60;
	return $m ? sprintf( '%d h %02d', $h, $m ) : sprintf( '%d h', $h );
}

function vitrine_fmt_ranges( $ranges ) {
	if ( ! $ranges ) {
		return __( 'Fermé', 'vitrine-blocks' );
	}
	if ( 1 === count( $ranges ) && 0 === $ranges[0][0] && 1440 === $ranges[0][1] ) {
		return __( 'Ouvert 24 h sur 24', 'vitrine-blocks' );
	}
	return implode( ', ', array_map( function ( $r ) {
		/* translators: 1: heure d'ouverture, 2: heure de fermeture */
		return sprintf( __( '%1$s à %2$s', 'vitrine-blocks' ), vitrine_fmt_time( $r[0] ), vitrine_fmt_time( $r[1] ) );
	}, $ranges ) );
}

/**
 * Statut à un instant donné (fuseau du site). Même algorithme que view.js du bloc Horaires.
 * Renvoie state (open, soon, closed, exceptional), text, closure (libellé éventuel).
 */
function vitrine_open_status( $hours = null, $now = null ) {
	$hours = $hours ?: vitrine_hours();
	$now   = $now ?: new DateTimeImmutable( 'now', wp_timezone() );
	$names = vitrine_day_names();
	$min   = (int) $now->format( 'G' ) * 60 + (int) $now->format( 'i' );
	$closed_on = function ( $ymd ) use ( $hours ) {
		foreach ( $hours['closures'] as $c ) {
			if ( $ymd >= $c['from'] && $ymd <= $c['to'] ) {
				return $c;
			}
		}
		return null;
	};
	$today_closure = $closed_on( $now->format( 'Y-m-d' ) );
	$day_label     = function ( $offset, DateTimeImmutable $d ) use ( $names ) {
		if ( 0 === $offset ) {
			return __( 'aujourd’hui', 'vitrine-blocks' );
		}
		if ( 1 === $offset ) {
			return __( 'demain', 'vitrine-blocks' );
		}
		if ( $offset < 7 ) {
			return strtolower( $names[ (int) $d->format( 'N' ) - 1 ] );
		}
		return wp_date( 'l j F', $d->getTimestamp(), wp_timezone() );
	};
	if ( ! $today_closure ) {
		foreach ( $hours['week'][ (int) $now->format( 'N' ) - 1 ] as $r ) {
			if ( $min >= $r[0] && $min < $r[1] ) {
				$left = $r[1] - $min;
				return array(
					'state'   => $left <= 30 ? 'soon' : 'open',
					/* translators: %s: heure de fermeture */
					'text'    => 1440 === $r[1] && 0 === $r[0] ? __( 'Ouvert 24 h sur 24', 'vitrine-blocks' ) : sprintf( $left <= 30 ? __( 'Ferme bientôt, à %s', 'vitrine-blocks' ) : __( 'Ouvert, ferme à %s', 'vitrine-blocks' ), vitrine_fmt_time( $r[1] ) ),
					'closure' => '',
				);
			}
		}
	}
	for ( $offset = 0; $offset < 60; $offset++ ) {
		$d = $now->modify( '+' . $offset . ' days' );
		if ( $closed_on( $d->format( 'Y-m-d' ) ) ) {
			continue;
		}
		foreach ( $hours['week'][ (int) $d->format( 'N' ) - 1 ] as $r ) {
			if ( 0 === $offset && $r[0] <= $min ) {
				continue;
			}
			/* translators: 1: jour (aujourd'hui, demain, mardi), 2: heure */
			$when = sprintf( __( '%1$s à %2$s', 'vitrine-blocks' ), $day_label( $offset, $d ), vitrine_fmt_time( $r[0] ) );
			if ( $today_closure ) {
				return array(
					'state'   => 'exceptional',
					/* translators: %s: prochaine ouverture (demain à 9 h) */
					'text'    => sprintf( __( 'Fermeture exceptionnelle, réouverture %s', 'vitrine-blocks' ), $when ),
					'closure' => $today_closure['label'],
				);
			}
			/* translators: %s: prochaine ouverture */
			return array( 'state' => 'closed', 'text' => sprintf( __( 'Fermé, ouvre %s', 'vitrine-blocks' ), $when ), 'closure' => '' );
		}
	}
	return array( 'state' => $today_closure ? 'exceptional' : 'closed', 'text' => $today_closure ? __( 'Fermeture exceptionnelle', 'vitrine-blocks' ) : __( 'Fermé', 'vitrine-blocks' ), 'closure' => $today_closure ? $today_closure['label'] : '' );
}

/* ---------- Saisie : Réglages › Général ---------- */

add_action( 'init', function () {
	register_setting( 'general', 'vitrine_opening_hours', array(
		'type'              => 'object',
		'label'             => __( 'Horaires d’ouverture', 'vitrine-blocks' ),
		'default'           => vitrine_hours_defaults(),
		'show_in_rest'      => false,
		'sanitize_callback' => function ( $value ) {
			$prev  = vitrine_hours_raw();
			$value = is_array( $value ) ? $value : array();
			$days  = array();
			$names = vitrine_day_names();
			for ( $i = 0; $i < 7; $i++ ) {
				$v = sanitize_text_field( (string) ( $value['days'][ $i ] ?? '' ) );
				if ( false === vitrine_parse_day( $v ) ) {
					/* translators: 1: jour, 2: saisie */
					add_settings_error( 'vitrine_opening_hours', 'day-' . $i, sprintf( __( 'Horaires du %1$s illisibles (« %2$s ») : saisie précédente conservée. Exemple : 9h-12h30, 14h-18h.', 'vitrine-blocks' ), strtolower( $names[ $i ] ), $v ) );
					$v = $prev['days'][ $i ] ?? '';
				}
				$days[] = $v;
			}
			$closures = sanitize_textarea_field( (string) ( $value['closures'] ?? '' ) );
			if ( false === vitrine_parse_closures( $closures ) ) {
				add_settings_error( 'vitrine_opening_hours', 'closures', __( 'Fermetures exceptionnelles illisibles : saisie précédente conservée. Une par ligne, par exemple « 24/12/2026 au 26/12/2026 : Noël ».', 'vitrine-blocks' ) );
				$closures = $prev['closures'];
			}
			return array( 'days' => $days, 'closures' => $closures );
		},
	) );
} );

add_action( 'admin_init', function () {
	add_settings_field( 'vitrine_opening_hours', __( 'Horaires d’ouverture', 'vitrine-blocks' ), function () {
		$raw   = vitrine_hours_raw();
		$names = vitrine_day_names();
		echo '<fieldset><legend class="screen-reader-text">' . esc_html__( 'Horaires d’ouverture', 'vitrine-blocks' ) . '</legend><table class="vx-hours-admin" role="presentation">';
		foreach ( $names as $i => $name ) {
			printf(
				'<tr><th scope="row" style="padding:4px 12px 4px 0;width:auto;font-weight:400"><label for="vx-day-%1$d">%2$s</label></th><td style="padding:4px 0"><input type="text" class="regular-text" id="vx-day-%1$d" name="vitrine_opening_hours[days][%1$d]" value="%3$s" placeholder="%4$s"> <span class="description">%5$s</span></td></tr>',
				(int) $i,
				esc_html( $name ),
				esc_attr( $raw['days'][ $i ] ?? '' ),
				esc_attr__( 'Fermé', 'vitrine-blocks' ),
				esc_html( vitrine_fmt_ranges( vitrine_parse_day( $raw['days'][ $i ] ?? '' ) ?: array() ) )
			);
		}
		echo '</table>';
		echo '<p class="description">' . esc_html__( 'Une ou plusieurs plages par jour, séparées par des virgules : « 9h-12h30, 14h-18h ». Vide ou « fermé » pour un jour de fermeture, « 24h/24 » pour une ouverture continue. Heures du fuseau horaire du site.', 'vitrine-blocks' ) . '</p>';
		printf(
			'<p style="margin-top:14px"><label for="vx-closures"><strong>%1$s</strong></label></p><textarea id="vx-closures" class="large-text" rows="3" name="vitrine_opening_hours[closures]" placeholder="24/12/2026 au 26/12/2026 : Noël">%2$s</textarea><p class="description">%3$s</p>',
			esc_html__( 'Fermetures exceptionnelles', 'vitrine-blocks' ),
			esc_textarea( $raw['closures'] ),
			esc_html__( 'Une par ligne : une date ou « du au », suivie d’un motif facultatif après deux-points. Les fermetures passées sont ignorées.', 'vitrine-blocks' )
		);
		$s = vitrine_open_status();
		/* translators: %s: statut actuel */
		echo '<p class="description">' . esc_html( sprintf( __( 'Statut affiché en ce moment : %s.', 'vitrine-blocks' ), $s['text'] ) ) . '</p></fieldset>';
	}, 'general', 'vitrine_site_info' );
}, 20 );
