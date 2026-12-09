/* Compteur animé : édition (JavaScript sans compilation). Rendu : render.php. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var fmt = function ( n, d ) { return new Intl.NumberFormat( document.documentElement.lang || undefined, { minimumFractionDigits: d, maximumFractionDigits: d } ).format( n ); };

	wp.blocks.registerBlockType( 'vitrine/counter', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var blockProps = be.useBlockProps();
			var num = function ( key, label, opts ) {
				return el( C.__experimentalNumberControl || C.TextControl, Object.assign( {
					key: key, label: label, value: a[ key ], __next40pxDefaultSize: true,
					onChange: function ( v ) { set( ( function () { var o = {}; o[ key ] = v === '' ? 0 : Number( String( v ).replace( ',', '.' ) ); return o; } )() ); },
				}, opts || {} ) );
			};
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Valeur', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							num( 'value', __( 'Valeur finale', 'vitrine-blocks' ), { step: 'any' } ),
							num( 'start', __( 'Départ', 'vitrine-blocks' ), { step: 'any' } ),
							num( 'decimals', __( 'Décimales', 'vitrine-blocks' ), { min: 0, max: 3 } ),
							el( C.TextControl, { label: __( 'Préfixe', 'vitrine-blocks' ), value: a.prefix, onChange: function ( v ) { set( { prefix: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
							el( C.TextControl, { label: __( 'Suffixe', 'vitrine-blocks' ), help: __( 'Exemples : « + », « % », « /5 », « ans ».', 'vitrine-blocks' ), value: a.suffix, onChange: function ( v ) { set( { suffix: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
							el( C.RangeControl, { label: __( 'Durée (ms)', 'vitrine-blocks' ), value: a.duration, min: 400, max: 4000, step: 100, onChange: function ( v ) { set( { duration: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ) ) ) ),
				el( 'div', blockProps,
					el( 'p', { className: 'wp-block-vitrine-counter__value' },
						a.prefix ? el( 'span', { className: 'wp-block-vitrine-counter__affix' }, a.prefix ) : null,
						el( 'span', { className: 'wp-block-vitrine-counter__number' }, fmt( a.value || 0, a.decimals || 0 ) ),
						a.suffix ? el( 'span', { className: 'wp-block-vitrine-counter__affix' }, a.suffix ) : null ),
					el( be.RichText, {
						tagName: 'p', className: 'wp-block-vitrine-counter__label', value: a.label,
						placeholder: __( 'Légende du chiffre', 'vitrine-blocks' ),
						onChange: function ( v ) { set( { label: v } ); },
					} ) ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
