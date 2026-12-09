/* Défilement continu : pause accessible. */
import { store, getContext } from '@wordpress/interactivity';

store( 'vitrine/marquee', {
	actions: {
		toggle() {
			const ctx = getContext();
			ctx.paused = ! ctx.paused;
		},
	},
} );
