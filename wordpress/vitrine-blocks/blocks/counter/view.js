/* Compteur animé : module d'interactivité. */
import { store, getContext, getElement, withScope } from '@wordpress/interactivity';

const reduce = () => window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
const format = ( n, d ) => new Intl.NumberFormat( document.documentElement.lang || undefined, { minimumFractionDigits: d, maximumFractionDigits: d } ).format( n );
const ease = ( t ) => 1 - Math.pow( 1 - t, 4 );

store( 'vitrine/counter', {
	callbacks: {
		init() {
			const ctx = getContext();
			const { ref } = getElement();
			if ( reduce() || ! ( 'IntersectionObserver' in window ) ) return;
			const box = ref.getBoundingClientRect();
			if ( box.top < window.innerHeight && box.bottom > 0 ) return; // déjà visible : on garde la valeur finale
			ctx.text = format( ctx.start, ctx.decimals );
			const run = withScope( () => {
				const t0 = performance.now();
				const tick = withScope( ( now ) => {
					const p = Math.min( 1, ( now - t0 ) / ctx.duration );
					ctx.text = format( ctx.start + ( ctx.target - ctx.start ) * ease( p ), ctx.decimals );
					if ( p < 1 ) requestAnimationFrame( tick );
				} );
				requestAnimationFrame( tick );
			} );
			const io = new IntersectionObserver( ( entries ) => {
				if ( entries.some( ( e ) => e.isIntersecting ) ) { io.disconnect(); run(); }
			}, { threshold: 0.4 } );
			io.observe( ref );
		},
	},
} );
