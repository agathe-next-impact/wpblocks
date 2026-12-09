/* Question du simulateur : édition. La question se tape dans le bloc ; le type de réponse,
   les réponses et leurs prix se règlent dans le panneau latéral. Aperçu inactif. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var nf = new Intl.NumberFormat( 'fr-FR', { maximumFractionDigits: 0 } );
	var hint = function ( o, cur ) {
		var min = Number( o.min ) || 0, max = Math.max( min, Number( o.max ) || 0 );
		if ( ! min && ! max ) return __( 'Inclus', 'vitrine-blocks' );
		return '+ ' + ( min === max ? nf.format( min ) : nf.format( min ) + ' à ' + nf.format( max ) ) + ' ' + cur;
	};
	var Num = function ( p ) {
		return el( C.TextControl, { label: p.label, type: 'number', min: 0, step: p.step || 'any', value: p.value, onChange: function ( v ) { p.onChange( v === '' ? 0 : Number( v ) ); }, __nextHasNoMarginBottom: true, hideLabelFromVision: p.hide } );
	};

	wp.blocks.registerBlockType( 'vitrine/estimate-question', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var cur = props.context[ 'vitrine/estimate-currency' ] || '€';
			var prices = props.context[ 'vitrine/estimate-prices' ] !== false;
			var opts = a.options || [];
			var setOpt = function ( i, patch ) { set( { options: opts.map( function ( o, j ) { return j === i ? Object.assign( {}, o, patch ) : o; } ) } ); };
			var move = function ( i, d ) { var n = opts.slice(), t = n[ i ]; n[ i ] = n[ i + d ]; n[ i + d ] = t; set( { options: n } ); };
			var blockProps = be.useBlockProps( { className: 'is-mode-' + a.mode } );

			var editor = a.mode === 'quantity'
				? el( C.PanelBody, { title: __( 'Quantité et prix', 'vitrine-blocks' ) },
					el( C.TextControl, { label: __( 'Unité', 'vitrine-blocks' ), value: a.unit, placeholder: 'm², pièces, jours', onChange: function ( v ) { set( { unit: v } ); } } ),
					el( C.Flex, { align: 'flex-start' },
						el( C.FlexBlock, null, Num( { label: __( 'Prix unitaire min.', 'vitrine-blocks' ), value: a.unitMin, onChange: function ( v ) { set( { unitMin: v } ); } } ) ),
						el( C.FlexBlock, null, Num( { label: __( 'Prix unitaire max.', 'vitrine-blocks' ), value: a.unitMax, onChange: function ( v ) { set( { unitMax: v } ); } } ) ) ),
					el( 'div', { style: { height: 16 } } ),
					el( C.Flex, { align: 'flex-start' },
						el( C.FlexBlock, null, Num( { label: __( 'Minimum', 'vitrine-blocks' ), value: a.qtyMin, onChange: function ( v ) { set( { qtyMin: v } ); } } ) ),
						el( C.FlexBlock, null, Num( { label: __( 'Maximum', 'vitrine-blocks' ), value: a.qtyMax, onChange: function ( v ) { set( { qtyMax: v } ); } } ) ) ),
					el( 'div', { style: { height: 16 } } ),
					el( C.Flex, { align: 'flex-start' },
						el( C.FlexBlock, null, Num( { label: __( 'Valeur initiale', 'vitrine-blocks' ), value: a.qty, onChange: function ( v ) { set( { qty: v } ); } } ) ),
						el( C.FlexBlock, null, Num( { label: __( 'Pas', 'vitrine-blocks' ), value: a.qtyStep, onChange: function ( v ) { set( { qtyStep: v || 1 } ); } } ) ) ) )
				: el( C.PanelBody, { title: __( 'Réponses et prix', 'vitrine-blocks' ) },
					el( 'p', { className: 'components-base-control__help', style: { marginTop: 0 } }, a.mode === 'single'
						? __( 'La première réponse est cochée au départ. Prix ajoutés à l’estimation : minimum et maximum (0 et 0 : « Inclus »).', 'vitrine-blocks' )
						: __( 'Aucune réponse cochée au départ. Prix ajoutés à l’estimation : minimum et maximum (0 et 0 : « Inclus »).', 'vitrine-blocks' ) ),
					opts.map( function ( o, i ) {
						return el( 'div', { key: i, style: { borderTop: '1px solid #ddd', padding: '12px 0', display: 'grid', gap: 8 } },
							el( C.TextControl, { label: __( 'Réponse', 'vitrine-blocks' ) + ' ' + ( i + 1 ), value: o.label, onChange: function ( v ) { setOpt( i, { label: v } ); }, __nextHasNoMarginBottom: true } ),
							el( C.Flex, { align: 'flex-end' },
								el( C.FlexBlock, null, Num( { label: __( 'Min.', 'vitrine-blocks' ), value: o.min, onChange: function ( v ) { setOpt( i, { min: v } ); } } ) ),
								el( C.FlexBlock, null, Num( { label: __( 'Max.', 'vitrine-blocks' ), value: o.max, onChange: function ( v ) { setOpt( i, { max: v } ); } } ) ),
								el( C.Button, { icon: 'arrow-up-alt2', label: __( 'Monter', 'vitrine-blocks' ), size: 'small', disabled: i === 0, onClick: function () { move( i, -1 ); } } ),
								el( C.Button, { icon: 'arrow-down-alt2', label: __( 'Descendre', 'vitrine-blocks' ), size: 'small', disabled: i === opts.length - 1, onClick: function () { move( i, 1 ); } } ),
								el( C.Button, { icon: 'trash', label: __( 'Supprimer la réponse', 'vitrine-blocks' ), size: 'small', isDestructive: true, onClick: function () { set( { options: opts.filter( function ( x, j ) { return j !== i; } ) } ); } } ) ) );
					} ),
					el( C.Button, { variant: 'secondary', icon: 'plus', onClick: function () { set( { options: opts.concat( [ { label: '', min: 0, max: 0 } ] ) } ); } }, __( 'Ajouter une réponse', 'vitrine-blocks' ) ) );

			var preview;
			if ( a.mode === 'quantity' ) {
				preview = el( 'div', { className: 'wp-block-vitrine-estimate-question__qty' },
					el( 'input', { type: 'range', className: 'wp-block-vitrine-estimate-question__range', min: a.qtyMin, max: a.qtyMax, step: a.qtyStep, value: a.qty, readOnly: true, tabIndex: -1 } ),
					el( 'span', { className: 'wp-block-vitrine-estimate-question__num' }, el( 'input', { type: 'number', value: a.qty, readOnly: true, tabIndex: -1 } ), el( 'span', null, a.unit ) ),
					prices && a.unitMax ? el( 'span', { className: 'wp-block-vitrine-estimate-question__price' }, ( a.unitMin === a.unitMax ? nf.format( a.unitMin ) : nf.format( a.unitMin ) + ' à ' + nf.format( a.unitMax ) ) + ' ' + cur + ' / ' + a.unit ) : null );
			} else {
				preview = el( 'div', { className: 'wp-block-vitrine-estimate-question__options' },
					opts.length ? opts.map( function ( o, i ) {
						return el( 'label', { key: i, className: 'wp-block-vitrine-estimate-question__option' },
							el( 'input', { type: a.mode === 'single' ? 'radio' : 'checkbox', checked: a.mode === 'single' && i === 0, readOnly: true, tabIndex: -1 } ),
							el( 'span', { className: 'wp-block-vitrine-estimate-question__text' }, o.label || __( '(réponse sans texte)', 'vitrine-blocks' ) ),
							prices ? el( 'span', { className: 'wp-block-vitrine-estimate-question__price' }, hint( o, cur ) ) : null );
					} ) : el( 'p', { className: 'wp-block-vitrine-estimate-question__help' }, __( 'Ajoutez les réponses dans le panneau « Réponses et prix ».', 'vitrine-blocks' ) ) );
			}

			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Question', 'vitrine-blocks' ) },
						el( C.SelectControl, { label: __( 'Type de réponse', 'vitrine-blocks' ), value: a.mode, options: [
							{ value: 'single', label: __( 'Choix unique', 'vitrine-blocks' ) },
							{ value: 'multiple', label: __( 'Choix multiples (options)', 'vitrine-blocks' ) },
							{ value: 'quantity', label: __( 'Quantité (surface, nombre…)', 'vitrine-blocks' ) },
						], onChange: function ( v ) { set( { mode: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.TextControl, { label: __( 'Aide sous la question', 'vitrine-blocks' ), value: a.help, onChange: function ( v ) { set( { help: v } ); }, __nextHasNoMarginBottom: true } ) ),
					editor ),
				el( 'fieldset', blockProps,
					el( be.RichText, { tagName: 'legend', className: 'wp-block-vitrine-estimate-question__label', value: a.label, onChange: function ( v ) { set( { label: v } ); }, allowedFormats: [ 'core/bold', 'core/italic' ], placeholder: __( 'Votre question', 'vitrine-blocks' ) } ),
					a.help ? el( 'p', { className: 'wp-block-vitrine-estimate-question__help' }, a.help ) : null,
					preview ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
