/* Formulaire de contact : édition. Champs, paragraphes et bouton sont des blocs internes ; la grille
   est la mise en page Grille native (un champ s'étend sur deux colonnes via son réglage « Largeur »). */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var wide = { style: { layout: { columnSpan: 2 } } };
	var TEMPLATE = [
		[ 'vitrine/form-field', { type: 'text', label: 'Nom', required: true } ],
		[ 'vitrine/form-field', { type: 'email', label: 'E-mail', required: true } ],
		[ 'vitrine/form-field', { type: 'tel', label: 'Téléphone' } ],
		[ 'vitrine/form-field', { type: 'select', label: 'Votre demande', options: 'Demande de devis, Prise de rendez-vous, Autre question' } ],
		[ 'vitrine/form-field', Object.assign( { type: 'textarea', label: 'Message', required: true }, wide ) ],
		[ 'vitrine/form-field', Object.assign( { type: 'checkbox', label: 'J’accepte que mes informations soient utilisées pour répondre à ma demande.', name: 'consentement', required: true }, wide ) ],
		[ 'core/buttons', wide, [ [ 'core/button', { tagName: 'button', type: 'submit', text: 'Envoyer le message', className: 'is-style-vx-arrow' } ] ] ],
	];

	wp.blocks.registerBlockType( 'vitrine/contact-form', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var blockProps = be.useBlockProps();
			var inner = be.useInnerBlocksProps( blockProps, { template: TEMPLATE, templateInsertUpdatesSelection: false } );
			var info = window.vitrineSiteInfo || { values: {} };
			var to = ( info.values && info.values.email ) || __( 'l’e-mail d’administration', 'vitrine-blocks' );
			var text = function ( key, label, help, area ) {
				return el( area ? C.TextareaControl : C.TextControl, { label: label, help: help, value: a[ key ], onChange: function ( v ) { var o = {}; o[ key ] = v; set( o ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } );
			};
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Envoi', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							el( C.Notice, { status: 'info', isDismissible: false },
								__( 'Destinataire : ', 'vitrine-blocks' ) + to + __( ' (Réglages › Général › Coordonnées Vitrine). Chaque message est aussi enregistré dans le menu « Messages ».', 'vitrine-blocks' ) ),
							text( 'subject', __( 'Objet de l’e-mail reçu', 'vitrine-blocks' ) ),
							text( 'successTitle', __( 'Titre après envoi', 'vitrine-blocks' ) ),
							text( 'successText', __( 'Texte après envoi', 'vitrine-blocks' ), null, true ),
							text( 'errorText', __( 'Message en cas d’échec', 'vitrine-blocks' ), null, true ) ) ) ),
				el( 'div', inner ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
