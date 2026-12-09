/* Champ : édition. L'étiquette se tape dans le bloc ; type, obligation, nom et options dans les réglages.
   L'aperçu du champ est inactif dans l'éditeur. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var TYPES = [
		{ value: 'text', label: __( 'Texte court', 'vitrine-blocks' ) },
		{ value: 'email', label: __( 'E-mail', 'vitrine-blocks' ) },
		{ value: 'tel', label: __( 'Téléphone', 'vitrine-blocks' ) },
		{ value: 'textarea', label: __( 'Message (plusieurs lignes)', 'vitrine-blocks' ) },
		{ value: 'select', label: __( 'Liste de choix', 'vitrine-blocks' ) },
		{ value: 'checkbox', label: __( 'Case à cocher (consentement)', 'vitrine-blocks' ) },
	];
	var slug = function ( s ) { return String( s || '' ).replace( /<[^>]*>/g, '' ).toLowerCase().normalize( 'NFD' ).replace( /[̀-ͯ]/g, '' ).replace( /[^a-z0-9]+/g, '_' ).replace( /^_|_$/g, '' ); };

	wp.blocks.registerBlockType( 'vitrine/form-field', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var blockProps = be.useBlockProps( { className: 'is-type-' + a.type } );
			var label = el( 'label', null,
				el( be.RichText, { tagName: 'span', value: a.label, onChange: function ( v ) { set( { label: v } ); }, placeholder: __( 'Étiquette du champ', 'vitrine-blocks' ), allowedFormats: a.type === 'checkbox' ? [ 'core/link', 'core/bold', 'core/italic' ] : [ 'core/bold', 'core/italic' ] } ),
				a.required ? el( 'span', { className: 'wp-block-vitrine-form-field__req', 'aria-hidden': true }, '*' ) : null );
			var control;
			if ( a.type === 'textarea' ) control = el( 'textarea', { rows: 5, placeholder: a.placeholder, readOnly: true, tabIndex: -1 } );
			else if ( a.type === 'select' ) control = el( 'select', { tabIndex: -1, disabled: true }, el( 'option', null, a.placeholder || __( 'Choisir…', 'vitrine-blocks' ) ) );
			else if ( a.type === 'checkbox' ) control = el( 'input', { type: 'checkbox', tabIndex: -1, readOnly: true } );
			else control = el( 'input', { type: a.type, placeholder: a.placeholder, readOnly: true, tabIndex: -1 } );
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Champ', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							el( C.SelectControl, { label: __( 'Type', 'vitrine-blocks' ), value: a.type, options: TYPES, onChange: function ( v ) { set( { type: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
							el( C.ToggleControl, { label: __( 'Obligatoire', 'vitrine-blocks' ), checked: a.required, onChange: function ( v ) { set( { required: v } ); }, __nextHasNoMarginBottom: true } ),
							a.type === 'select' ? el( C.TextareaControl, { label: __( 'Choix proposés', 'vitrine-blocks' ), help: __( 'Séparés par des virgules.', 'vitrine-blocks' ), value: a.options, onChange: function ( v ) { set( { options: v } ); }, __nextHasNoMarginBottom: true } ) : null,
							a.type !== 'checkbox' ? el( C.TextControl, { label: a.type === 'select' ? __( 'Texte de la première ligne', 'vitrine-blocks' ) : __( 'Texte d’exemple', 'vitrine-blocks' ), value: a.placeholder, onChange: function ( v ) { set( { placeholder: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ) : null,
							el( C.TextControl, { label: __( 'Nom technique', 'vitrine-blocks' ), help: __( 'Laissez vide : déduit de l’étiquette (« ', 'vitrine-blocks' ) + ( slug( a.label ) || a.type ) + ' »). ' + __( 'Deux champs d’un même formulaire doivent avoir des noms différents.', 'vitrine-blocks' ), value: a.name, onChange: function ( v ) { set( { name: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ) ) ) ),
				a.type === 'checkbox' ? el( 'div', blockProps, control, label ) : el( 'div', blockProps, label, control ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
