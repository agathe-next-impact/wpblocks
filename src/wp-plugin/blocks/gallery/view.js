/* Galerie filtrable : module d'interactivité. Le filtre actif vit dans le contexte de la galerie ;
   chaque bouton et chaque élément lit ce contexte (contextes imbriqués de l'API Interactivity). */
import { store, getContext } from '@wordpress/interactivity';

store( 'vitrine/gallery', {
	state: {
		get isPressed() {
			const ctx = getContext();
			return ctx.active === ctx.key ? 'true' : 'false';
		},
		get isHidden() {
			const ctx = getContext();
			return ctx.active !== '*' && ! ctx.tags.includes( ctx.active );
		},
	},
	callbacks: {
		ready() {
			getContext().ready = true;
		},
	},
	actions: {
		select() {
			const ctx = getContext();
			ctx.active = ctx.key;
			ctx.touched = true;
			const n = ctx.key === '*' ? ctx.items.length : ctx.items.filter( ( t ) => t.includes( ctx.key ) ).length;
			ctx.status = ( n === 1 ? ctx.one : ctx.many ).replace( '%d', n );
		},
	},
} );
