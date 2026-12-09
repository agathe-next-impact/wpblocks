/* Carrousel : édition. Les diapositives sont les blocs enfants ; elles défilent aussi dans l'éditeur. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var slide = function ( n ) {
		return [ 'core/group', { className: 'is-style-vx-card', layout: { type: 'flex', orientation: 'vertical' } }, [
			[ 'core/cover', { dimRatio: 0, minHeight: 220, className: 'is-style-vx-frame' }, [ [ 'core/paragraph', { placeholder: __( 'Image du projet', 'vitrine-blocks' ) } ] ] ],
			[ 'core/heading', { level: 3, content: 'Projet ' + n } ],
			[ 'core/paragraph', { content: __( 'Une phrase qui résume le projet.', 'vitrine-blocks' ), className: 'is-style-vx-muted' } ],
		] ];
	};
	wp.blocks.registerBlockType( 'vitrine/carousel', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var blockProps = be.useBlockProps( { style: { '--vx-per-view': a.perView }, className: a.peek ? 'has-peek' : '' } );
			var inner = be.useInnerBlocksProps( { className: 'wp-block-vitrine-carousel__track' }, { orientation: 'horizontal', template: [ slide( 1 ), slide( 2 ), slide( 3 ), slide( 4 ) ] } );
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Carrousel', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							el( C.RangeControl, { label: __( 'Diapositives visibles', 'vitrine-blocks' ), help: __( 'Sur mobile, une seule diapositive est visible.', 'vitrine-blocks' ), value: a.perView, min: 1, max: 4, onChange: function ( v ) { set( { perView: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
							el( C.ToggleControl, { label: __( 'Laisser deviner la suivante', 'vitrine-blocks' ), checked: a.peek, onChange: function ( v ) { set( { peek: v } ); }, __nextHasNoMarginBottom: true } ),
							el( C.TextControl, { label: __( 'Nom accessible', 'vitrine-blocks' ), help: __( 'Annoncé par les lecteurs d’écran, par exemple « Nos réalisations ».', 'vitrine-blocks' ), value: a.label, onChange: function ( v ) { set( { label: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ) ) ) ),
				el( 'div', blockProps, el( 'div', inner ) ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
