/* Défilement continu : édition. Dans l'éditeur, les éléments restent immobiles et modifiables. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var item = function ( t ) { return [ 'core/paragraph', { content: t, className: 'is-style-vx-eyebrow' } ]; };
	wp.blocks.registerBlockType( 'vitrine/marquee', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var blockProps = be.useBlockProps();
			var inner = be.useInnerBlocksProps( { className: 'wp-block-vitrine-marquee__track' }, {
				orientation: 'horizontal',
				template: [ item( 'Atelier Lumen' ), item( 'Maison Brune' ), item( 'Studio Nord' ), item( 'Café Lune' ), item( 'Kinésis' ) ],
			} );
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Défilement', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							el( C.RangeControl, { label: __( 'Durée d’un tour (s)', 'vitrine-blocks' ), help: __( 'Plus la valeur est grande, plus le défilement est lent.', 'vitrine-blocks' ), value: a.speed, min: 10, max: 120, onChange: function ( v ) { set( { speed: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
							el( C.ToggleControl, { label: __( 'Sens inverse', 'vitrine-blocks' ), checked: a.reverse, onChange: function ( v ) { set( { reverse: v } ); }, __nextHasNoMarginBottom: true } ),
							el( C.ToggleControl, { label: __( 'Pause au survol', 'vitrine-blocks' ), checked: a.pauseOnHover, onChange: function ( v ) { set( { pauseOnHover: v } ); }, __nextHasNoMarginBottom: true } ),
							el( C.ToggleControl, { label: __( 'Fondu sur les bords', 'vitrine-blocks' ), checked: a.fade, onChange: function ( v ) { set( { fade: v } ); }, __nextHasNoMarginBottom: true } ),
							el( C.TextControl, { label: __( 'Libellé du bouton pause (lecteurs d’écran)', 'vitrine-blocks' ), value: a.pauseLabel, onChange: function ( v ) { set( { pauseLabel: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ) ) ) ),
				el( 'div', blockProps, el( 'div', inner ) ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
