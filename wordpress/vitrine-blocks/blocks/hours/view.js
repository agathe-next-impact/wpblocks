/* Horaires : statut recalculé dans le fuseau du site, à l'affichage puis chaque minute.
   Même algorithme que vitrine_open_status() (inc/hours.php). */
import { store, getContext } from '@wordpress/interactivity';

const pad = ( n ) => String( n ).padStart( 2, '0' );
const fill = ( s, ...v ) => { let i = 0; return s.replace( /%(\d)\$s|%s/g, ( m, n ) => v[ n ? n - 1 : i++ ] ); };

/* Date et heure « murales » du site : fuseau IANA si connu, sinon décalage fixe transmis par PHP. */
function siteNow( ctx ) {
	const d = new Date();
	if ( ctx.tz ) {
		try {
			const p = Object.fromEntries( new Intl.DateTimeFormat( 'en-GB', { timeZone: ctx.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } ).formatToParts( d ).map( ( x ) => [ x.type, x.value ] ) );
			return new Date( Date.UTC( +p.year, +p.month - 1, +p.day, +p.hour, +p.minute ) );
		} catch ( e ) {}
	}
	return new Date( d.getTime() + ctx.offset * 60000 );
}
const ymd = ( u ) => `${ u.getUTCFullYear() }-${ pad( u.getUTCMonth() + 1 ) }-${ pad( u.getUTCDate() ) }`;
const dow = ( u ) => ( u.getUTCDay() + 6 ) % 7; // 0 = lundi

function compute( ctx ) {
	const L = ctx.l;
	const now = siteNow( ctx );
	const min = now.getUTCHours() * 60 + now.getUTCMinutes();
	const fmt = ( m ) => ( m === 1440 ? L.midnight : m % 60 ? `${ Math.floor( m / 60 ) } h ${ pad( m % 60 ) }` : `${ Math.floor( m / 60 ) } h` );
	const closedOn = ( key ) => ctx.closures.find( ( c ) => key >= c[ 0 ] && key <= c[ 1 ] );
	const lang = document.documentElement.lang || undefined;
	const dayLabel = ( off, d ) => ( off === 0 ? L.today : off === 1 ? L.tomorrow : off < 7 ? L.days[ dow( d ) ]
		: new Intl.DateTimeFormat( lang, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' } ).format( d ) );
	const todayClosure = closedOn( ymd( now ) );
	if ( ! todayClosure ) {
		for ( const r of ctx.week[ dow( now ) ] ) {
			if ( min >= r[ 0 ] && min < r[ 1 ] ) {
				if ( r[ 0 ] === 0 && r[ 1 ] === 1440 ) return [ 'open', L.h24, '' ];
				const left = r[ 1 ] - min;
				return [ left <= 30 ? 'soon' : 'open', fill( left <= 30 ? L.soon : L.open, fmt( r[ 1 ] ) ), '' ];
			}
		}
	}
	for ( let off = 0; off < 60; off++ ) {
		const d = new Date( now.getTime() + off * 86400000 );
		if ( closedOn( ymd( d ) ) ) continue;
		for ( const r of ctx.week[ dow( d ) ] ) {
			if ( off === 0 && r[ 0 ] <= min ) continue;
			const when = fill( L.at, dayLabel( off, d ), fmt( r[ 0 ] ) );
			return todayClosure ? [ 'exceptional', fill( L.exc, when ), todayClosure[ 2 ] ] : [ 'closed', fill( L.closed, when ), '' ];
		}
	}
	return todayClosure ? [ 'exceptional', L.excOnly, todayClosure[ 2 ] ] : [ 'closed', L.closedAll, '' ];
}

const { state } = store( 'vitrine/hours', {
	state: {
		get isOpen() { return getContext().state === 'open'; },
		get isSoon() { return getContext().state === 'soon'; },
		get isClosed() { return getContext().state === 'closed'; },
		get isExceptional() { return getContext().state === 'exceptional'; },
		get isToday() { const c = getContext(); return ( c.days || [] ).includes( c.today ); },
	},
	callbacks: {
		start() {
			const ctx = getContext();
			const tick = () => {
				const [ s, text, closure ] = compute( ctx );
				ctx.state = s;
				ctx.text = text;
				ctx.closure = closure;
				ctx.today = dow( siteNow( ctx ) );
			};
			tick();
			const id = setInterval( tick, 60000 );
			const vis = () => document.visibilityState === 'visible' && tick();
			document.addEventListener( 'visibilitychange', vis );
			return () => { clearInterval( id ); document.removeEventListener( 'visibilitychange', vis ); };
		},
	},
} );
