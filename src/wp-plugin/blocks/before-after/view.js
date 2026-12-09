/* Avant / après : la valeur du curseur natif pilote la variable --vx-pos. */
import { store, getContext, getElement } from '@wordpress/interactivity';

const apply = ( node, pos ) => node.closest( '.wp-block-vitrine-before-after' ).style.setProperty( '--vx-pos', pos + '%' );

const { state } = store( 'vitrine/before-after', {
	state: {
		get valueText() {
			const ctx = getContext();
			return `${ ctx.before } ${ ctx.pos } %, ${ ctx.after } ${ 100 - ctx.pos } %`;
		},
	},
	actions: {
		slide( event ) {
			const ctx = getContext();
			ctx.pos = Math.round( Number( event.target.value ) );
			apply( event.target, ctx.pos );
		},
		/* Option « Suivre la souris » : la poignée suit le pointeur sans clic (souris seulement). */
		follow( event ) {
			const ctx = getContext();
			if ( ! ctx.follow || event.pointerType !== 'mouse' ) return;
			const stage = getElement().ref.querySelector( '.wp-block-vitrine-before-after__stage' );
			const r = stage.getBoundingClientRect();
			ctx.pos = Math.max( 0, Math.min( 100, Math.round( ( ( event.clientX - r.left ) / r.width ) * 100 ) ) );
			stage.querySelector( 'input' ).value = ctx.pos;
			apply( stage, ctx.pos );
		},
	},
} );
