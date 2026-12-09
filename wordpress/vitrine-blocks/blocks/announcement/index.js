/* Bandeau d'annonce : édition. Message et lien se tapent dans le bandeau ; dates, couleur,
   fermeture et position dans les réglages. L'état de la programmation est rappelé en tête. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var fmt = function ( v ) { return v ? wp.date.dateI18n( 'j F Y à G \\h i', wp.date.getDate( v ) ).replace( ' h 00', ' h' ) : ''; };
	wp.blocks.registerBlockType( 'vitrine/announcement', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			/* Heure actuelle du site, au même format que les champs (AAAA-MM-JJTHH:MM). */
			var now = wp.date.date( 'Y-m-d\\TH:i' );
			var status, kind;
			if ( a.end && a.start && a.end <= a.start ) { status = __( 'La fin est avant le début : le bandeau ne s’affichera jamais.', 'vitrine-blocks' ); kind = 'error'; }
			else if ( a.end && now >= a.end ) { status = __( 'Terminé : le bandeau n’est plus affiché sur le site.', 'vitrine-blocks' ); kind = 'warning'; }
			else if ( a.start && now < a.start ) { status = __( 'Programmé : affiché à partir du ', 'vitrine-blocks' ) + fmt( a.start ) + ( a.end ? __( ' jusqu’au ', 'vitrine-blocks' ) + fmt( a.end ) : '' ) + '.'; kind = 'info'; }
			else { status = a.end ? __( 'Affiché sur le site jusqu’au ', 'vitrine-blocks' ) + fmt( a.end ) + '.' : __( 'Affiché sur le site, sans date de fin.', 'vitrine-blocks' ); kind = 'success'; }
			var blockProps = be.useBlockProps( { className: 'is-tone-' + a.tone, role: 'region' } );
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Programmation', 'vitrine-blocks' ) },
						el( C.Notice, { status: kind, isDismissible: false }, status ),
						el( 'div', { style: { height: 12 } } ),
						el( C.TextControl, { type: 'datetime-local', label: __( 'Début', 'vitrine-blocks' ), help: __( 'Vide : dès maintenant. Heure du site.', 'vitrine-blocks' ), value: a.start, onChange: function ( v ) { set( { start: v } ); } } ),
						el( C.TextControl, { type: 'datetime-local', label: __( 'Fin', 'vitrine-blocks' ), help: __( 'Vide : sans fin. Après cette date, le bandeau n’est plus envoyé aux visiteurs.', 'vitrine-blocks' ), value: a.end, onChange: function ( v ) { set( { end: v } ); } } ) ),
					el( C.PanelBody, { title: __( 'Bandeau', 'vitrine-blocks' ) },
						el( C.TextControl, { label: __( 'Lien', 'vitrine-blocks' ), help: __( 'Adresse du lien affiché après le message. Le texte du lien se tape dans le bandeau.', 'vitrine-blocks' ), value: a.linkUrl, placeholder: '/contact/', onChange: function ( v ) { set( { linkUrl: v } ); } } ),
						el( C.SelectControl, { label: __( 'Couleur', 'vitrine-blocks' ), value: a.tone, options: [
							{ value: 'accent', label: __( 'Accent', 'vitrine-blocks' ) },
							{ value: 'ink', label: __( 'Foncé', 'vitrine-blocks' ) },
							{ value: 'soft', label: __( 'Doux', 'vitrine-blocks' ) },
						], onChange: function ( v ) { set( { tone: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.ToggleControl, { label: __( 'Le visiteur peut le fermer', 'vitrine-blocks' ), help: __( 'Choix gardé dans son navigateur ; modifier le message ou les dates le réaffiche.', 'vitrine-blocks' ), checked: a.dismissible, onChange: function ( v ) { set( { dismissible: v } ); }, __nextHasNoMarginBottom: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.ToggleControl, { label: __( 'Reste visible en haut de l’écran', 'vitrine-blocks' ), checked: a.sticky, onChange: function ( v ) { set( { sticky: v } ); }, __nextHasNoMarginBottom: true } ) ) ),
				el( 'div', blockProps,
					el( 'div', { className: 'wp-block-vitrine-announcement__inner' },
						el( be.RichText, { tagName: 'p', className: 'wp-block-vitrine-announcement__text', value: a.message, onChange: function ( v ) { set( { message: v } ); }, allowedFormats: [ 'core/bold', 'core/italic', 'core/link' ], placeholder: __( 'Message de l’annonce', 'vitrine-blocks' ) } ),
						el( be.RichText, { tagName: 'span', className: 'wp-block-vitrine-announcement__link', value: a.linkText, onChange: function ( v ) { set( { linkText: v } ); }, allowedFormats: [], placeholder: __( 'Texte du lien (facultatif)', 'vitrine-blocks' ) } ) ),
					a.dismissible ? el( 'span', { className: 'wp-block-vitrine-announcement__close', 'aria-hidden': true }, el( 'span' ) ) : null ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
