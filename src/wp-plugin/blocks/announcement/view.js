/* Bandeau d'annonce : fermeture mémorisée dans le navigateur (pas de cookie), apparition au début
   et disparition à la fin pendant que la page reste ouverte. */
const MAX = 2147483647; // délai maximal de setTimeout

document.querySelectorAll( '.wp-block-vitrine-announcement' ).forEach( ( el ) => {
	const start = +el.dataset.vxStart || 0;
	const end = +el.dataset.vxEnd || 0;
	const dismissed = () => { try { return localStorage.getItem( el.dataset.vxKey ) === '1'; } catch ( e ) { return false; } };
	const now = Date.now();
	if ( start > now && start - now < MAX ) setTimeout( () => { if ( ! dismissed() ) el.hidden = false; }, start - now );
	if ( end > now && end - now < MAX ) setTimeout( () => { el.hidden = true; }, end - now );
	el.querySelector( '.wp-block-vitrine-announcement__close' )?.addEventListener( 'click', () => {
		try { localStorage.setItem( el.dataset.vxKey, '1' ); } catch ( e ) {}
		/* Le focus ne doit pas se perdre : il passe au contenu qui suit. */
		const next = el.nextElementSibling?.nextElementSibling || document.querySelector( 'main' ) || document.body;
		el.hidden = true;
		if ( ! next.hasAttribute( 'tabindex' ) ) next.setAttribute( 'tabindex', '-1' );
		next.focus( { preventScroll: true } );
	} );
} );
