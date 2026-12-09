/* Carte chargée au clic : l'iframe ne reçoit son adresse qu'après l'accord du visiteur. */
import { store, getContext, getElement } from '@wordpress/interactivity';

const KEY = 'vx-map-consent';
const remembered = () => { try { return localStorage.getItem( KEY ) === '1'; } catch ( e ) { return false; } };

store( 'vitrine/map', {
	state: {
		get frameSrc() {
			const ctx = getContext();
			return ctx.loaded ? ctx.src : null;
		},
	},
	actions: {
		load() {
			const ctx = getContext();
			if ( ! ctx.src ) return;
			ctx.loaded = true;
			if ( ctx.remember ) { try { localStorage.setItem( KEY, '1' ); } catch ( e ) {} }
			/* Le focus passe sur la carte, qui remplace le bouton. */
			const root = getElement().ref.closest( '.wp-block-vitrine-map' );
			requestAnimationFrame( () => root.querySelector( 'iframe' )?.focus() );
		},
	},
	callbacks: {
		init() {
			const ctx = getContext();
			ctx.ready = true;
			if ( ctx.src && ctx.remember && remembered() ) ctx.loaded = true;
		},
	},
} );
