/* Tarifs mensuel ou annuel : module d'interactivité. */
import { store, getContext } from '@wordpress/interactivity';

store( 'vitrine/pricing', {
	actions: {
		toggle() {
			const ctx = getContext();
			ctx.yearly = ! ctx.yearly;
		},
	},
} );
