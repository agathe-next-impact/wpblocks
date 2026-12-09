/* Tarifs mensuel ou annuel : édition. L'interrupteur de l'éditeur prévisualise les montants annuels. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var TEMPLATE = [ [ 'core/group', { layout: { type: 'grid', minimumColumnWidth: '20rem' } }, [
		[ 'core/group', { className: 'is-style-vx-card', layout: { type: 'flex', orientation: 'vertical', justifyContent: 'stretch' } }, [
			[ 'core/heading', { level: 3, content: 'Essentiel' } ],
			[ 'vitrine/price', {} ],
			[ 'core/buttons', {}, [ [ 'core/button', { text: 'Choisir', width: 100 } ] ] ],
		] ],
	] ] ];

	wp.blocks.registerBlockType( 'vitrine/pricing', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var blockProps = be.useBlockProps( { className: a.yearlyDefault ? 'is-yearly' : '' } );
			var inner = be.useInnerBlocksProps( { className: 'wp-block-vitrine-pricing__plans' }, { template: TEMPLATE } );
			var text = function ( key, label ) {
				return el( C.TextControl, { key: key, label: label, value: a[ key ], onChange: function ( v ) { var o = {}; o[ key ] = v; set( o ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } );
			};
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Interrupteur', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							text( 'monthlyLabel', __( 'Libellé mensuel', 'vitrine-blocks' ) ),
							text( 'yearlyLabel', __( 'Libellé annuel', 'vitrine-blocks' ) ),
							text( 'saving', __( 'Avantage annuel (pastille)', 'vitrine-blocks' ) ),
							el( C.ToggleControl, { label: __( 'Afficher l’annuel par défaut', 'vitrine-blocks' ), help: __( 'Aussi utile pour prévisualiser les montants annuels ici.', 'vitrine-blocks' ), checked: a.yearlyDefault, onChange: function ( v ) { set( { yearlyDefault: v } ); }, __nextHasNoMarginBottom: true } ) ) ) ),
				el( 'div', blockProps,
					el( 'div', { className: 'wp-block-vitrine-pricing__switch' },
						el( 'span', null, a.monthlyLabel ),
						el( 'button', { type: 'button', role: 'switch', className: 'vx-switch', 'aria-checked': a.yearlyDefault ? 'true' : 'false', 'aria-label': a.yearlyLabel, onClick: function () { set( { yearlyDefault: ! a.yearlyDefault } ); } } ),
						el( 'span', null, a.yearlyLabel ),
						a.saving ? el( 'span', { className: 'vx-save' }, a.saving ) : null ),
					el( 'div', inner ) ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
