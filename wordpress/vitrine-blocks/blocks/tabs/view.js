/* Onglets : sélection à la souris et au clavier (flèches, Origine, Fin : activation immédiate),
   bascule en accordéon sous la largeur choisie, ouverture par lien (#ancre d'un onglet ou d'un élément qu'il contient). */
import { store, getContext, getElement } from '@wordpress/interactivity';

const cur = ( ctx ) => ( ctx.active < 0 ? ( ctx.narrow ? -1 : 0 ) : ctx.active );
const rootOf = ( el ) => el.closest( '.wp-block-vitrine-tabs' );
const ownTabs = ( root ) => [ ...root.querySelector( ':scope > .wp-block-vitrine-tabs__list' ).children ];
const ownPanels = ( root ) => [ ...root.querySelectorAll( ':scope > .wp-block-vitrine-tabs__panels > .wp-block-vitrine-tab' ) ];

/* Ouvre l'onglet qui contient la cible de l'ancre, pour ce bloc et ses parents. */
function openFromHash( root, ctx ) {
	const id = decodeURIComponent( location.hash.slice( 1 ) );
	const target = id && document.getElementById( id );
	if ( ! target || ! root.contains( target ) ) return false;
	const i = ownPanels( root ).findIndex( ( p ) => p.contains( target ) );
	if ( i < 0 ) return false;
	ctx.active = i;
	return true;
}

store( 'vitrine/tabs', {
	state: {
		get selected() { const c = getContext(); return ! c.narrow && cur( c ) === c.i ? 'true' : 'false'; },
		get tabindex() { const c = getContext(); return cur( c ) === c.i ? 0 : -1; },
		get expanded() { const c = getContext(); return cur( c ) === c.i ? 'true' : 'false'; },
		get hidden() { const c = getContext(); return c.ready && cur( c ) !== c.i; },
		get panelRole() { return getContext().narrow ? 'region' : 'tabpanel'; },
		get labelledby() { const c = getContext(); return c.narrow ? c.btn : c.tab; },
	},
	actions: {
		select() {
			const ctx = getContext();
			ctx.active = ctx.i;
		},
		/* Accordéon : un seul panneau ouvert ; cliquer l'en-tête ouvert le referme. */
		toggle() {
			const ctx = getContext();
			ctx.active = cur( ctx ) === ctx.i ? -1 : ctx.i;
		},
		key( event ) {
			const tabs = ownTabs( rootOf( getElement().ref ) );
			const from = tabs.indexOf( event.target );
			if ( from < 0 ) return;
			const last = tabs.length - 1;
			const to = { ArrowRight: from + 1, ArrowLeft: from - 1, Home: 0, End: last }[ event.key ];
			if ( to === undefined ) return;
			event.preventDefault();
			const next = tabs[ to > last ? 0 : to < 0 ? last : to ];
			next.focus();
			next.click();
		},
	},
	callbacks: {
		init() {
			const ctx = getContext();
			const root = getElement().ref;
			const apply = () => {
				const cs = getComputedStyle( root );
				const width = root.clientWidth - parseFloat( cs.paddingLeft ) - parseFloat( cs.paddingRight ); // comme la requête de conteneur
				const narrow = ctx.collapse > 0 && width < ctx.collapse;
				if ( narrow !== ctx.narrow ) {
					ctx.narrow = narrow;
					if ( ! narrow && ctx.active < 0 ) ctx.active = 0;
				}
			};
			apply();
			openFromHash( root, ctx );
			ctx.ready = true;
			new ResizeObserver( apply ).observe( root );
			window.addEventListener( 'hashchange', () => {
				if ( openFromHash( root, ctx ) ) requestAnimationFrame( () => document.getElementById( decodeURIComponent( location.hash.slice( 1 ) ) )?.scrollIntoView() );
			} );
		},
	},
} );
