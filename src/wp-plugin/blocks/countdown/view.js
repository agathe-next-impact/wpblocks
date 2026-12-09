/* Compte à rebours : recalculé chaque seconde depuis l'échéance absolue, calé sur le changement
   de seconde de l'horloge. Rien n'est animé : aucun réglage « moins d'animations » à respecter. */
const pad = ( n ) => String( n ).padStart( 2, '0' );

document.querySelectorAll( '.wp-block-vitrine-countdown[data-vx-target]' ).forEach( ( el ) => {
	const target = +el.dataset.vxTarget;
	const after = el.dataset.vxAfter;
	const units = el.querySelector( '.wp-block-vitrine-countdown__units' );
	const end = el.querySelector( '.wp-block-vitrine-countdown__end' );
	const cells = {};
	el.querySelectorAll( '[data-u]' ).forEach( ( u ) => { cells[ u.dataset.u ] = [ u.querySelector( '.wp-block-vitrine-countdown__num' ), u.querySelector( '.wp-block-vitrine-countdown__label' ) ]; } );
	const set = ( k, n, padded ) => {
		const c = cells[ k ];
		if ( ! c ) return;
		const text = padded ? pad( n ) : String( n );
		if ( c[ 0 ].textContent !== text ) c[ 0 ].textContent = text;
		c[ 1 ].textContent = n > 1 ? c[ 1 ].dataset.many : c[ 1 ].dataset.one;
	};
	let timer;
	const tick = () => {
		const ms = Math.max( 0, target - Date.now() );
		const t = Math.ceil( ms / 1000 );
		const days = !! cells.d;
		set( 'd', Math.floor( t / 86400 ), false );
		set( 'h', days ? Math.floor( ( t % 86400 ) / 3600 ) : Math.floor( t / 3600 ), days );
		set( 'm', Math.floor( ( t % 3600 ) / 60 ), true );
		set( 's', t % 60, true );
		if ( ms === 0 ) {
			if ( after === 'hide' ) el.hidden = true;
			else if ( after === 'message' && end ) { units.hidden = true; end.hidden = false; el.classList.add( 'is-ended' ); }
			return;
		}
		timer = setTimeout( tick, ( ms % 1000 ) || 1000 );
	};
	tick();
	/* Onglet remis au premier plan : les minuteries ont pu être ralenties, on recale. */
	document.addEventListener( 'visibilitychange', () => { if ( ! document.hidden ) { clearTimeout( timer ); tick(); } } );
} );
