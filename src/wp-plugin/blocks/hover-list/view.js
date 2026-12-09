/* Liste à aperçu : l'aperçu suit le curseur (variables --vx-x et --vx-y sur le bloc), avec un léger
   retard pour l'effet de traîne. Seulement avec une souris, et pas si moins d'animations est demandé. */
const fine = window.matchMedia( '(hover: hover) and (pointer: fine)' );
const reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' );

document.querySelectorAll( '.wp-block-vitrine-hover-list[data-vx-follow]' ).forEach( ( root ) => {
	if ( ! fine.matches || reduce.matches ) return;
	const list = root.querySelector( '.wp-block-vitrine-hover-list__items' );
	let tx = 0, ty = 0, x = 0, y = 0, raf = 0, inside = false;
	const step = () => {
		x += ( tx - x ) * 0.2;
		y += ( ty - y ) * 0.2;
		root.style.setProperty( '--vx-x', x.toFixed( 1 ) + 'px' );
		root.style.setProperty( '--vx-y', y.toFixed( 1 ) + 'px' );
		raf = Math.abs( tx - x ) + Math.abs( ty - y ) > 0.5 ? requestAnimationFrame( step ) : 0;
	};
	list.addEventListener( 'pointermove', ( e ) => {
		const r = list.getBoundingClientRect();
		tx = e.clientX - r.left;
		ty = e.clientY - r.top;
		if ( ! inside ) { x = tx; y = ty; inside = true; root.classList.add( 'is-following' ); }
		if ( ! raf ) raf = requestAnimationFrame( step );
	} );
	list.addEventListener( 'pointerleave', () => { inside = false; } );
	/* Au clavier, l'aperçu revient à droite de la ligne focalisée. */
	list.addEventListener( 'focusin', () => { if ( ! inside ) root.classList.remove( 'is-following' ); } );
} );
