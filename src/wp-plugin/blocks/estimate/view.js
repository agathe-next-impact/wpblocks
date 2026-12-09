/* Simulateur de devis : recalcul de la fourchette à chaque changement et transmission du
   détail au formulaire de contact (même page : remplissage direct ; autre page : sessionStorage). */
import { store, getContext, getElement, withSyncEvent } from '@wordpress/interactivity';

const KEY = 'vx-estimate';
const nf = new Intl.NumberFormat( 'fr-FR', { maximumFractionDigits: 0 } );
const qf = new Intl.NumberFormat( 'fr-FR', { maximumFractionDigits: 2 } );
const money = ( n, cur ) => nf.format( n ) + ' ' + cur;

function compute( ctx, root ) {
	let min = Number( ctx.baseMin ) || 0;
	let max = Math.max( min, Number( ctx.baseMax ) || 0 );
	const lines = [];
	root.querySelectorAll( '[data-vx-q]' ).forEach( ( q ) => {
		const label = q.dataset.vxQ;
		const mode = q.dataset.vxMode;
		if ( mode === 'quantity' ) {
			const input = q.querySelector( '[data-vx-qty]' );
			if ( ! input ) return;
			let n = parseFloat( String( input.value ).replace( ',', '.' ) );
			if ( Number.isNaN( n ) ) n = parseFloat( input.min ) || 0;
			n = Math.min( parseFloat( input.max ), Math.max( parseFloat( input.min ), n ) );
			const umin = parseFloat( input.dataset.umin ) || 0;
			min += n * umin;
			max += n * Math.max( umin, parseFloat( input.dataset.umax ) || 0 );
			lines.push( `${ label } : ${ qf.format( n ) } ${ input.dataset.unit || '' }`.trim() );
			return;
		}
		const picked = [ ...q.querySelectorAll( 'input:checked' ) ];
		picked.forEach( ( i ) => {
			const a = parseFloat( i.dataset.min ) || 0;
			min += a;
			max += Math.max( a, parseFloat( i.dataset.max ) || 0 );
		} );
		if ( picked.length ) lines.push( `${ label } : ${ picked.map( ( i ) => i.value ).join( ', ' ) }` );
	} );
	const r = Math.max( 1, Number( ctx.round ) || 1 );
	min = Math.floor( min / r ) * r;
	max = Math.ceil( max / r ) * r;
	const tax = ctx.tax ? ' ' + ctx.tax : '';
	ctx.text = ( max - min < 0.5 ? money( min, ctx.cur ) : ctx.between.replace( '%1$s', money( min, ctx.cur ) ).replace( '%2$s', money( max, ctx.cur ) ) ) + tax;
	ctx.lines = lines;
}

const rootOf = ( el ) => el.closest( '.wp-block-vitrine-estimate' );

store( 'vitrine/estimate', {
	actions: {
		recalc() {
			compute( getContext(), rootOf( getElement().ref ) );
		},
		qty( event ) {
			const ctx = getContext();
			const v = parseFloat( String( event.target.value ).replace( ',', '.' ) );
			if ( Number.isNaN( v ) ) return;
			ctx.qty = v;
			/* Les deux champs (curseur et nombre) sont tenus égaux tout de suite, avant le rendu. */
			event.target.closest( '.wp-block-vitrine-estimate-question__qty' ).querySelectorAll( 'input' ).forEach( ( i ) => { if ( i !== event.target ) i.value = v; } );
		},
		clamp( event ) {
			const ctx = getContext();
			const i = event.target;
			const v = Math.min( parseFloat( i.max ), Math.max( parseFloat( i.min ), parseFloat( String( i.value ).replace( ',', '.' ) ) || parseFloat( i.min ) ) );
			ctx.qty = v;
			i.value = v;
		},
		noSubmit: withSyncEvent( ( event ) => event.preventDefault() ),
		send: withSyncEvent( ( event ) => {
			const ctx = getContext();
			const link = getElement().ref;
			compute( ctx, rootOf( link ) );
			const total = ctx.text.charAt( 0 ).toLowerCase() + ctx.text.slice( 1 );
			const text = `${ ctx.intro } : ${ total }\n${ ctx.lines.map( ( l ) => '- ' + l ).join( '\n' ) }\n\n`;
			try { sessionStorage.setItem( KEY, text ); } catch ( e ) {}
			/* Un formulaire sur la même page : on le remplit et on y va, sans changer de page. */
			const href = link.getAttribute( 'href' ) || '';
			const hash = href.startsWith( '#' ) ? document.getElementById( href.slice( 1 ) ) : null;
			const form = hash?.closest( '.wp-block-vitrine-contact-form' ) || hash?.querySelector( '.wp-block-vitrine-contact-form' ) || ( link.hasAttribute( 'data-vx-auto' ) || hash ? document.querySelector( '.wp-block-vitrine-contact-form' ) : null );
			if ( ! form ) return;
			event.preventDefault();
			window.dispatchEvent( new CustomEvent( 'vx-estimate', { detail: text } ) );
			form.scrollIntoView( { behavior: window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ? 'auto' : 'smooth', block: 'start' } );
		} ),
	},
	callbacks: {
		init() {
			const ctx = getContext();
			ctx.ready = true;
			compute( ctx, getElement().ref );
		},
	},
} );
