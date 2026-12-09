/* Formulaire de contact : validation accessible et envoi sans rechargement (API Interactivity).
   Le contexte du formulaire est partagé avec chaque Champ (contextes imbriqués) : un champ lit
   son erreur dans context.errors[ context.name ]. */
import { store, getContext, getElement, withSyncEvent } from '@wordpress/interactivity';

const tick = () => new Promise( ( r ) => setTimeout( r, 0 ) );

/* Détail transmis par le Simulateur de devis : placé en tête du premier champ Message.
   Une estimation déjà présente (même intitulé) est remplacée, le texte du visiteur est gardé. */
function prefill( form, text, focus ) {
	const area = form.querySelector( 'textarea[name]' );
	if ( ! area || ! text ) return;
	const head = text.split( ' : ' )[ 0 ];
	let rest = area.value;
	if ( rest.startsWith( head ) ) {
		const end = rest.indexOf( '\n\n' );
		rest = end < 0 ? '' : rest.slice( end + 2 );
	}
	area.value = text + rest;
	try { sessionStorage.removeItem( 'vx-estimate' ); } catch ( e ) {}
	if ( focus ) {
		area.focus( { preventScroll: true } );
		area.setSelectionRange( area.value.length, area.value.length );
	}
}

store( 'vitrine/contact-form', {
	state: {
		get fieldError() {
			const ctx = getContext();
			return ( ctx.errors && ctx.errors[ ctx.name ] ) || '';
		},
		get fieldInvalid() {
			const ctx = getContext();
			return ctx.errors && ctx.errors[ ctx.name ] ? 'true' : 'false';
		},
	},
	callbacks: {
		init() {
			const ctx = getContext();
			ctx.ready = true;
			ctx.started = Date.now();
			const form = getElement().ref;
			let stored = null;
			try { stored = sessionStorage.getItem( 'vx-estimate' ); } catch ( e ) {}
			if ( stored ) prefill( form, stored, false );
			window.addEventListener( 'vx-estimate', ( e ) => { if ( form === document.querySelector( '.wp-block-vitrine-contact-form' ) ) prefill( form, e.detail, true ); } );
		},
	},
	actions: {
		submit: withSyncEvent( function* ( event ) {
			event.preventDefault();
			const ctx = getContext();
			const form = getElement().ref;
			if ( ctx.sending ) return;

			// Validation du navigateur (required, type email…), messages dans la langue du visiteur.
			const errors = {};
			form.querySelectorAll( 'input[name], textarea[name], select[name]' ).forEach( ( el ) => {
				if ( el.type !== 'hidden' && el.willValidate && ! el.checkValidity() && ! errors[ el.name ] ) errors[ el.name ] = el.validationMessage;
			} );
			ctx.errors = errors;
			if ( Object.keys( errors ).length ) {
				ctx.failed = true;
				ctx.message = ctx.fixMsg;
				form.querySelector( ':invalid:not(fieldset)' )?.focus();
				return;
			}

			ctx.sending = true;
			ctx.failed = false;
			ctx.message = ctx.sendingMsg;
			try {
				const body = new FormData( form );
				body.set( 'vx_started', String( ctx.started ) );
				const res = yield fetch( ctx.endpoint, { method: 'POST', body, credentials: 'same-origin' } );
				const json = yield res.json();
				if ( json && json.ok ) {
					ctx.sent = true;
					ctx.message = '';
					yield tick();
					form.querySelector( '.wp-block-vitrine-contact-form__success' )?.focus();
				} else {
					ctx.errors = ( json && json.errors ) || {};
					ctx.failed = true;
					ctx.message = ( json && json.message ) || ctx.errorMsg;
					yield tick();
					form.querySelector( '[aria-invalid="true"]' )?.focus();
				}
			} catch ( e ) {
				ctx.failed = true;
				ctx.message = ctx.errorMsg;
			}
			ctx.sending = false;
		} ),
		/* Une erreur disparaît dès que le champ est corrigé. */
		revalidate: withSyncEvent( ( event ) => {
			const ctx = getContext();
			const el = event.target;
			if ( ctx.errors && ctx.errors[ el.name ] && el.checkValidity() ) {
				const next = { ...ctx.errors };
				delete next[ el.name ];
				ctx.errors = next;
			}
		} ),
	},
} );
