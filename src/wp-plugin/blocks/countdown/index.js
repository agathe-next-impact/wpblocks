/* Compte à rebours : édition. Aperçu en direct dans l'éditeur, message de fin tapé dans le bloc,
   date et comportement à l'échéance dans les réglages. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var fmt = function ( v ) { return wp.date.dateI18n( 'j F Y à G \\h i', wp.date.getDate( v ) ).replace( ' h 00', ' h' ); };
	var pad = function ( n ) { return ( n < 10 ? '0' : '' ) + n; };
	var LABELS = { d: [ __( 'jour', 'vitrine-blocks' ), __( 'jours', 'vitrine-blocks' ) ], h: [ __( 'heure', 'vitrine-blocks' ), __( 'heures', 'vitrine-blocks' ) ], m: [ __( 'minute', 'vitrine-blocks' ), __( 'minutes', 'vitrine-blocks' ) ], s: [ __( 'seconde', 'vitrine-blocks' ), __( 'secondes', 'vitrine-blocks' ) ] };

	wp.blocks.registerBlockType( 'vitrine/countdown', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var nowState = wp.element.useState( Date.now() );
			wp.element.useEffect( function () {
				var id = setInterval( function () { nowState[ 1 ]( Date.now() ); }, 1000 );
				return function () { clearInterval( id ); };
			}, [] );
			/* La date est lue dans le fuseau du site, comme sur le site public. */
			var target = a.target ? wp.date.getDate( a.target ).getTime() : 0;
			var t = target ? Math.max( 0, Math.ceil( ( target - nowState[ 0 ] ) / 1000 ) ) : 0;
			var ended = target && t === 0;
			var units = [];
			if ( a.showDays ) units.push( [ 'd', Math.floor( t / 86400 ), false ] );
			units.push( [ 'h', a.showDays ? Math.floor( ( t % 86400 ) / 3600 ) : Math.floor( t / 3600 ), a.showDays ] );
			units.push( [ 'm', Math.floor( ( t % 3600 ) / 60 ), true ] );
			if ( a.showSeconds ) units.push( [ 's', t % 60, true ] );

			var status, kind;
			if ( ! a.target ) { status = __( 'Choisissez la date et l’heure de l’événement. Sans date, le bloc n’est pas affiché sur le site.', 'vitrine-blocks' ); kind = 'warning'; }
			else if ( ended ) { status = a.afterEnd === 'hide' ? __( 'Échéance passée : le bloc n’est plus affiché sur le site.', 'vitrine-blocks' ) : ( a.afterEnd === 'message' ? __( 'Échéance passée : le message de fin est affiché.', 'vitrine-blocks' ) : __( 'Échéance passée : le compteur reste à zéro.', 'vitrine-blocks' ) ); kind = 'info'; }
			else { status = __( 'Échéance le ', 'vitrine-blocks' ) + fmt( a.target ) + '.'; kind = 'success'; }

			var blockProps = be.useBlockProps( { className: 'is-look-' + a.look } );
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Échéance', 'vitrine-blocks' ) },
						el( C.Notice, { status: kind, isDismissible: false }, status ),
						el( 'div', { style: { height: 12 } } ),
						el( C.TextControl, { type: 'datetime-local', label: __( 'Date et heure', 'vitrine-blocks' ), help: __( 'Heure du site (Réglages › Général).', 'vitrine-blocks' ), value: a.target, onChange: function ( v ) { set( { target: v } ); } } ),
						el( C.SelectControl, { label: __( 'Une fois la date passée', 'vitrine-blocks' ), value: a.afterEnd, options: [
							{ value: 'message', label: __( 'Afficher le message de fin', 'vitrine-blocks' ) },
							{ value: 'hide', label: __( 'Masquer le bloc', 'vitrine-blocks' ) },
							{ value: 'zeros', label: __( 'Laisser le compteur à zéro', 'vitrine-blocks' ) },
						], onChange: function ( v ) { set( { afterEnd: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ) ),
					el( C.PanelBody, { title: __( 'Affichage', 'vitrine-blocks' ) },
						el( C.SelectControl, { label: __( 'Présentation', 'vitrine-blocks' ), value: a.look, options: [
							{ value: 'cards', label: __( 'Cartes', 'vitrine-blocks' ) },
							{ value: 'plain', label: __( 'Sobre (chiffres séparés par deux points)', 'vitrine-blocks' ) },
						], onChange: function ( v ) { set( { look: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.ToggleControl, { label: __( 'Jours', 'vitrine-blocks' ), help: a.showDays ? '' : __( 'Les heures comptent alors le total (par exemple 52 heures).', 'vitrine-blocks' ), checked: a.showDays, onChange: function ( v ) { set( { showDays: v } ); }, __nextHasNoMarginBottom: true } ),
						el( 'div', { style: { height: 12 } } ),
						el( C.ToggleControl, { label: __( 'Secondes', 'vitrine-blocks' ), checked: a.showSeconds, onChange: function ( v ) { set( { showSeconds: v } ); }, __nextHasNoMarginBottom: true } ),
						el( 'div', { style: { height: 12 } } ),
						el( C.ToggleControl, { label: __( 'Date en toutes lettres sous le compteur', 'vitrine-blocks' ), checked: a.showDate, onChange: function ( v ) { set( { showDate: v } ); }, __nextHasNoMarginBottom: true } ) ) ),
				el( 'div', blockProps,
					el( 'div', { className: 'wp-block-vitrine-countdown__units' }, units.map( function ( u ) {
						return el( 'span', { key: u[ 0 ], className: 'wp-block-vitrine-countdown__unit' },
							el( 'span', { className: 'wp-block-vitrine-countdown__num' }, u[ 2 ] ? pad( u[ 1 ] ) : String( u[ 1 ] ) ),
							el( 'span', { className: 'wp-block-vitrine-countdown__label' }, LABELS[ u[ 0 ] ][ u[ 1 ] > 1 ? 1 : 0 ] ) );
					} ) ),
					a.showDate && a.target ? el( 'p', { className: 'wp-block-vitrine-countdown__date' }, __( 'Le ', 'vitrine-blocks' ) + fmt( a.target ) ) : null,
					a.afterEnd === 'message' ? el( 'div', { className: 'wp-block-vitrine-countdown__end-edit' },
						el( 'span', { className: 'wp-block-vitrine-countdown__end-label' }, __( 'Message affiché à l’échéance', 'vitrine-blocks' ) ),
						el( be.RichText, { tagName: 'p', className: 'wp-block-vitrine-countdown__end', value: a.endMessage, onChange: function ( v ) { set( { endMessage: v } ); }, allowedFormats: [ 'core/bold', 'core/italic', 'core/link' ], placeholder: __( 'C’est aujourd’hui ! Nous vous attendons…', 'vitrine-blocks' ) } ) ) : null ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
