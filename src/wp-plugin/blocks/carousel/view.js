/* Carrousel : boutons, position et état, au-dessus du défilement natif. */
import { store, getContext, getElement } from '@wordpress/interactivity';

const trackOf = ( node ) => node.closest( '.wp-block-vitrine-carousel' ).querySelector( '.wp-block-vitrine-carousel__track' );
const step = ( track ) => {
	const first = track.firstElementChild;
	if ( ! first ) return track.clientWidth;
	const gap = parseFloat( getComputedStyle( track ).columnGap ) || 0;
	return first.getBoundingClientRect().width + gap;
};
const smooth = () => ( window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ? 'auto' : 'smooth' );

store( 'vitrine/carousel', {
	actions: {
		prev() {
			const track = trackOf( getElement().ref );
			track.scrollBy( { left: -step( track ), behavior: smooth() } );
		},
		next() {
			const track = trackOf( getElement().ref );
			track.scrollBy( { left: step( track ), behavior: smooth() } );
		},
	},
	callbacks: {
		sync() {
			const ctx = getContext();
			const track = trackOf( getElement().ref );
			const max = track.scrollWidth - track.clientWidth;
			const x = Math.abs( track.scrollLeft );
			ctx.index = Math.min( ctx.total, Math.round( x / step( track ) ) + 1 );
			ctx.atStart = x <= 2;
			ctx.atEnd = x >= max - 2;
		},
	},
} );
