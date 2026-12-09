/* Frise chronologique : remplit la ligne selon la position de la frise dans l'écran et marque
   les étapes atteintes. Rien n'est animé si le visiteur demande moins d'animations. */
const reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' );

function setup( root ) {
	if ( ! root.classList.contains( 'has-progress' ) || reduce.matches ) return;
	root.classList.add( 'is-live' );
	const steps = [ ...root.querySelector( '.wp-block-vitrine-timeline__steps' ).children ].filter( ( el ) => ! el.classList.contains( 'wp-block-vitrine-timeline__track' ) );
	let queued = false;
	const update = () => {
		queued = false;
		const line = innerHeight * 0.6; // repère : 60 % de la hauteur de l'écran
		const r = root.getBoundingClientRect();
		const p = Math.min( 1, Math.max( 0, ( line - r.top ) / r.height ) );
		root.style.setProperty( '--vx-p', p.toFixed( 4 ) );
		steps.forEach( ( s ) => s.classList.toggle( 'is-passed', s.getBoundingClientRect().top < line ) );
	};
	const queue = () => { if ( ! queued ) { queued = true; requestAnimationFrame( update ); } };
	/* Écoute du défilement seulement quand la frise est proche de l'écran. */
	new IntersectionObserver( ( entries ) => {
		entries.forEach( ( e ) => {
			if ( e.isIntersecting ) { addEventListener( 'scroll', queue, { passive: true } ); addEventListener( 'resize', queue ); queue(); }
			else { removeEventListener( 'scroll', queue ); removeEventListener( 'resize', queue ); queue(); }
		} );
	}, { rootMargin: '20% 0px' } ).observe( root );
	update();
}

document.querySelectorAll( '.wp-block-vitrine-timeline' ).forEach( setup );
