/* Liste à aperçu : édition. Les lignes s'affichent avec leur miniature pour être modifiées. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var TEMPLATE = [
		[ 'vitrine/hover-item', { title: 'Premier service', meta: 'Détail', url: '#' } ],
		[ 'vitrine/hover-item', { title: 'Deuxième service', meta: 'Détail', url: '#' } ],
		[ 'vitrine/hover-item', { title: 'Troisième service', meta: 'Détail', url: '#' } ],
	];
	wp.blocks.registerBlockType( 'vitrine/hover-list', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var blockProps = be.useBlockProps( { style: { '--vx-ratio': a.ratio } } );
			var inner = be.useInnerBlocksProps( { className: 'wp-block-vitrine-hover-list__items', role: 'list' }, { template: TEMPLATE, allowedBlocks: [ 'vitrine/hover-item' ], templateInsertUpdatesSelection: false } );
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Liste', 'vitrine-blocks' ) },
						el( C.ToggleControl, { label: __( 'Numéroter les lignes', 'vitrine-blocks' ), checked: a.numbered, onChange: function ( v ) { set( { numbered: v } ); }, __nextHasNoMarginBottom: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.ToggleControl, { label: __( 'Aperçu qui suit le curseur', 'vitrine-blocks' ), help: __( 'Désactivé : l’aperçu apparaît à droite de la ligne survolée. Sur écran tactile ou étroit, la photo est toujours une miniature dans la ligne.', 'vitrine-blocks' ), checked: a.follow, onChange: function ( v ) { set( { follow: v } ); }, __nextHasNoMarginBottom: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.SelectControl, { label: __( 'Format des photos', 'vitrine-blocks' ), value: a.ratio, options: [ '4/5', '1/1', '4/3', '3/2' ].map( function ( r ) { return { value: r, label: r.replace( '/', ':' ) }; } ), onChange: function ( v ) { set( { ratio: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ) ) ),
				el( 'div', blockProps, el( a.numbered ? 'ol' : 'ul', inner ) ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
