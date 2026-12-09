/* Élément de galerie : édition. Catégories dans les réglages du bloc ; leur libellé s'affiche en
   pastille sur l'élément dans l'éditeur (jamais sur la page publiée). */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var slug = function ( s ) { return String( s ).toLowerCase().normalize( 'NFD' ).replace( /[̀-ͯ]/g, '' ).replace( /[^a-z0-9]+/g, '-' ).replace( /^-|-$/g, '' ); };

	wp.blocks.registerBlockType( 'vitrine/gallery-item', {
		edit: function ( props ) {
			var tags = String( props.attributes.tags || '' ).split( ',' ).map( function ( s ) { return s.trim(); } ).filter( Boolean );
			var keys = tags.map( slug );
			var blockProps = be.useBlockProps( { 'data-vx-label': tags.length ? tags.join( ' · ' ) : __( 'Sans catégorie', 'vitrine-blocks' ), 'data-vx-tags': keys.join( ' ' ) } );
			var inner = be.useInnerBlocksProps( blockProps, { templateLock: false, template: [ [ 'core/image', {} ] ] } );
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Catégories', 'vitrine-blocks' ) },
						el( C.TextControl, {
							label: __( 'Catégories de l’élément', 'vitrine-blocks' ),
							help: __( 'Séparées par des virgules, par exemple « Maisons, Rénovation ». Chaque catégorie nouvelle crée un bouton de filtre.', 'vitrine-blocks' ),
							value: props.attributes.tags, onChange: function ( v ) { props.setAttributes( { tags: v } ); },
							__nextHasNoMarginBottom: true, __next40pxDefaultSize: true,
						} ) ) ),
				el( 'div', inner ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
