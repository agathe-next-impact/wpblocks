/* Galerie filtrable : édition. La grille est la mise en page « Grille » native ; les boutons de filtre
   sont un aperçu calculé depuis les catégories des éléments. Cliquer un filtre dans l'éditeur atténue
   les éléments qui ne le portent pas, sans les masquer : tout reste modifiable. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var useSelect = wp.data.useSelect;
	var useState = wp.element.useState;

	var slug = function ( s ) { return String( s ).toLowerCase().normalize( 'NFD' ).replace( /[̀-ͯ]/g, '' ).replace( /[^a-z0-9]+/g, '-' ).replace( /^-|-$/g, '' ); };
	var parse = function ( text ) {
		var out = [];
		String( text || '' ).split( ',' ).forEach( function ( l ) { l = l.trim(); var k = slug( l ); if ( k && ! out.some( function ( t ) { return t.key === k; } ) ) out.push( { key: k, label: l } ); } );
		return out;
	};
	var item = function ( title, meta, tags, h ) {
		return [ 'vitrine/gallery-item', { tags: tags }, [
			[ 'core/group', { className: 'is-style-vx-card', templateLock: 'contentOnly', layout: { type: 'flex', orientation: 'vertical', justifyContent: 'stretch' } }, [
				[ 'core/cover', { dimRatio: 0, minHeight: h, className: 'is-style-vx-frame' }, [ [ 'core/paragraph', { placeholder: __( 'Photo', 'vitrine-blocks' ) } ] ] ],
				[ 'core/heading', { level: 3, content: title, fontSize: 'title' } ],
				[ 'core/paragraph', { content: meta, className: 'is-style-vx-muted' } ],
			] ],
		] ];
	};

	wp.blocks.registerBlockType( 'vitrine/gallery', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var state = useState( '*' ), active = state[ 0 ], setActive = state[ 1 ];
			var children = useSelect( function ( select ) { return select( be.store ).getBlocks( props.clientId ); }, [ props.clientId ] );
			var filters = [], counts = {};
			children.forEach( function ( b ) { parse( b.attributes.tags ).forEach( function ( t ) { if ( ! counts[ t.key ] ) { counts[ t.key ] = 0; filters.push( t ); } counts[ t.key ]++; } ); } );
			if ( active !== '*' && ! counts[ active ] ) active = '*';

			var blockProps = be.useBlockProps( { 'data-vx-active': active } );
			var inner = be.useInnerBlocksProps( blockProps, {
				template: [
					item( 'Maison Sablière', 'Maison · 2026', 'Maisons', 320 ),
					item( 'Boulangerie Fournil', 'Commerce · 2025', 'Commerces', 240 ),
					item( 'Plateau Kerpen', 'Bureaux · 2025', 'Bureaux', 280 ),
				],
				templateInsertUpdatesSelection: false,
			} );
			var chip = function ( key, label, n ) {
				return el( 'button', { key: key, type: 'button', className: 'wp-block-vitrine-gallery__chip', 'aria-pressed': String( active === key ), onClick: function () { setActive( key ); } },
					label, a.showCount ? el( 'span', { className: 'wp-block-vitrine-gallery__count' }, n ) : null );
			};
			var dimRule = active !== '*' ? '#block-' + props.clientId + ' > .wp-block-vitrine-gallery-item:not([data-vx-tags~="' + active + '"]) { opacity: .28; }' : '';
			var bar = filters.length > 1 ? el( 'div', { key: 'vx-filters', className: 'wp-block-vitrine-gallery__filters', contentEditable: false },
				dimRule ? el( 'style', null, dimRule ) : null,
				[ chip( '*', a.allLabel || __( 'Tout', 'vitrine-blocks' ), children.length ) ].concat( filters.map( function ( t ) { return chip( t.key, t.label, counts[ t.key ] ); } ) ) ) : null;

			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Filtres', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							el( 'p', { className: 'components-base-control__help', style: { marginTop: 0 } }, filters.length
								? __( 'Boutons créés depuis les catégories des éléments : ', 'vitrine-blocks' ) + filters.map( function ( t ) { return t.label; } ).join( ', ' ) + '.'
								: __( 'Sélectionnez un élément de la galerie et saisissez ses catégories pour créer les boutons de filtre.', 'vitrine-blocks' ) ),
							el( C.TextControl, { label: __( 'Libellé du bouton « tout »', 'vitrine-blocks' ), value: a.allLabel, onChange: function ( v ) { set( { allLabel: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
							el( C.TextControl, { label: __( 'Nom accessible des filtres', 'vitrine-blocks' ), help: __( 'Annoncé par les lecteurs d’écran, par exemple « Filtrer les réalisations ».', 'vitrine-blocks' ), value: a.label, onChange: function ( v ) { set( { label: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
							el( C.ToggleControl, { label: __( 'Afficher le nombre d’éléments', 'vitrine-blocks' ), checked: a.showCount, onChange: function ( v ) { set( { showCount: v } ); }, __nextHasNoMarginBottom: true } ) ) ) ),
				el( 'div', Object.assign( {}, inner, { children: undefined } ), bar, inner.children ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
