/* Simulateur de devis : édition. Les questions sont des blocs internes ; l'encadré
   d'estimation est un aperçu calculé avec les choix par défaut (même formule que le site). */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var nf = new Intl.NumberFormat( 'fr-FR', { maximumFractionDigits: 0 } );
	var money = function ( n, cur ) { return nf.format( n ) + ' ' + cur; };
	var strip = function ( s ) { return String( s || '' ).replace( /<[^>]*>/g, '' ).trim(); };
	var TEMPLATE = [
		[ 'vitrine/estimate-question', { label: 'Surface concernée', mode: 'quantity', unit: 'm²', unitMin: 25, unitMax: 40, qty: 30, qtyMin: 5, qtyMax: 200, qtyStep: 5 } ],
		[ 'vitrine/estimate-question', { label: 'Niveau de finition', mode: 'single', options: [ { label: 'Standard', min: 0, max: 0 }, { label: 'Soignée', min: 300, max: 600 }, { label: 'Haut de gamme', min: 900, max: 1500 } ] } ],
	];

	/* Estimation des choix par défaut, comme vitrine_estimate_initial() en PHP. */
	function preview( a, questions ) {
		var min = Number( a.baseMin ) || 0, max = Math.max( min, Number( a.baseMax ) || 0 ), lines = [];
		questions.forEach( function ( b ) {
			var q = b.attributes, label = strip( q.label );
			if ( q.mode === 'quantity' ) {
				var n = Math.min( q.qtyMax, Math.max( q.qtyMin, q.qty ) );
				min += n * ( q.unitMin || 0 ); max += n * Math.max( q.unitMin || 0, q.unitMax || 0 );
				lines.push( label + ' : ' + n + ' ' + ( q.unit || '' ) );
			} else if ( q.mode === 'single' && q.options && q.options.length ) {
				var o = q.options[ 0 ];
				min += Number( o.min ) || 0; max += Math.max( Number( o.min ) || 0, Number( o.max ) || 0 );
				lines.push( label + ' : ' + o.label );
			}
		} );
		var r = Math.max( 1, Number( a.round ) || 1 );
		min = Math.floor( min / r ) * r; max = Math.ceil( max / r ) * r;
		var tax = a.taxLabel ? ' ' + a.taxLabel : '';
		return { text: ( max - min < 0.5 ? money( min, a.currency ) : 'Entre ' + money( min, a.currency ) + ' et ' + money( max, a.currency ) ) + tax, lines: lines };
	}

	wp.blocks.registerBlockType( 'vitrine/estimate', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var questions = wp.data.useSelect( function ( select ) { return select( 'core/block-editor' ).getBlocks( props.clientId ); }, [ props.clientId ] );
			var p = preview( a, questions );
			var blockProps = be.useBlockProps();
			var inner = be.useInnerBlocksProps( { className: 'wp-block-vitrine-estimate__questions' }, { template: TEMPLATE, allowedBlocks: [ 'vitrine/estimate-question' ], templateInsertUpdatesSelection: false } );
			var num = function ( key, label, help ) {
				return el( C.__experimentalNumberControl || C.TextControl, { label: label, help: help, value: a[ key ], min: 0, type: 'number', __next40pxDefaultSize: true, onChange: function ( v ) { set( ( function () { var o = {}; o[ key ] = Number( v ) || 0; return o; } )() ); } } );
			};
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Calcul', 'vitrine-blocks' ) },
						el( C.Flex, { align: 'flex-start' }, el( C.FlexBlock, null, num( 'baseMin', __( 'Forfait minimum', 'vitrine-blocks' ) ) ), el( C.FlexBlock, null, num( 'baseMax', __( 'Forfait maximum', 'vitrine-blocks' ) ) ) ),
						el( C.TextControl, { label: __( 'Ce que comprend le forfait', 'vitrine-blocks' ), help: __( 'Affiché sous l’estimation, par exemple « Déplacement et protection du chantier inclus ». Vide : rien n’est affiché.', 'vitrine-blocks' ), value: a.baseLabel, onChange: function ( v ) { set( { baseLabel: v } ); }, __nextHasNoMarginBottom: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.SelectControl, { label: __( 'Arrondi de la fourchette', 'vitrine-blocks' ), value: String( a.round ), options: [ 1, 10, 50, 100, 500 ].map( function ( n ) { return { value: String( n ), label: n === 1 ? __( 'Aucun', 'vitrine-blocks' ) : __( 'À ', 'vitrine-blocks' ) + n + ' ' + a.currency }; } ), onChange: function ( v ) { set( { round: Number( v ) } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.Flex, null,
							el( C.FlexBlock, null, el( C.TextControl, { label: __( 'Devise', 'vitrine-blocks' ), value: a.currency, onChange: function ( v ) { set( { currency: v } ); }, __nextHasNoMarginBottom: true } ) ),
							el( C.FlexBlock, null, el( C.TextControl, { label: __( 'Mention de taxe', 'vitrine-blocks' ), value: a.taxLabel, placeholder: 'HT, TTC', onChange: function ( v ) { set( { taxLabel: v } ); }, __nextHasNoMarginBottom: true } ) ) ),
						el( 'div', { style: { height: 16 } } ),
						el( C.ToggleControl, { label: __( 'Afficher le prix de chaque réponse', 'vitrine-blocks' ), checked: a.showPrices, onChange: function ( v ) { set( { showPrices: v } ); }, __nextHasNoMarginBottom: true } ) ),
					el( C.PanelBody, { title: __( 'Encadré d’estimation', 'vitrine-blocks' ) },
						el( C.TextControl, { label: __( 'Titre', 'vitrine-blocks' ), value: a.resultTitle, onChange: function ( v ) { set( { resultTitle: v } ); } } ),
						el( C.TextControl, { label: __( 'Texte du bouton', 'vitrine-blocks' ), help: __( 'Vide : pas de bouton.', 'vitrine-blocks' ), value: a.ctaText, onChange: function ( v ) { set( { ctaText: v } ); } } ),
						el( C.TextControl, { label: __( 'Lien du bouton', 'vitrine-blocks' ), help: __( 'Vide : le formulaire de contact de la page s’il y en a un, sinon la page « contact ». Le détail de l’estimation est placé dans le champ Message du formulaire.', 'vitrine-blocks' ), value: a.ctaUrl, placeholder: '#contact, /contact/', onChange: function ( v ) { set( { ctaUrl: v } ); } } ),
						el( C.TextareaControl, { label: __( 'Mention', 'vitrine-blocks' ), value: a.note, onChange: function ( v ) { set( { note: v } ); }, rows: 3 } ) ) ),
				el( 'div', blockProps,
					el( 'div', inner ),
					el( 'aside', { className: 'wp-block-vitrine-estimate__result' },
						el( be.RichText, { tagName: 'p', className: 'wp-block-vitrine-estimate__title', value: a.resultTitle, onChange: function ( v ) { set( { resultTitle: v } ); }, allowedFormats: [], placeholder: __( 'Votre estimation', 'vitrine-blocks' ) } ),
						el( 'p', { className: 'wp-block-vitrine-estimate__total' }, p.text ),
						p.lines.length ? el( 'ul', { className: 'wp-block-vitrine-estimate__lines' }, p.lines.map( function ( l, i ) { return el( 'li', { key: i }, l ); } ) ) : null,
						a.baseLabel ? el( 'p', { className: 'wp-block-vitrine-estimate__base' }, a.baseLabel ) : null,
						el( 'div', { className: 'wp-block-buttons' }, el( 'div', { className: 'wp-block-button is-style-vx-arrow wp-block-vitrine-estimate__cta' },
							el( be.RichText, { tagName: 'span', className: 'wp-block-button__link wp-element-button', value: a.ctaText, onChange: function ( v ) { set( { ctaText: v } ); }, allowedFormats: [], placeholder: __( 'Texte du bouton', 'vitrine-blocks' ) } ) ) ),
						el( be.RichText, { tagName: 'p', className: 'wp-block-vitrine-estimate__note', value: a.note, onChange: function ( v ) { set( { note: v } ); }, allowedFormats: [], placeholder: __( 'Mention (facultative)', 'vitrine-blocks' ) } ) ) ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
