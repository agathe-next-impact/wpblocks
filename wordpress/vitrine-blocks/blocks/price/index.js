/* Prix : édition. Les deux montants restent modifiables ; l'interrupteur du conteneur choisit celui qui est mis en avant. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var __ = wp.i18n.__;
	wp.blocks.registerBlockType( 'vitrine/price', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var yearly = !! ( props.context && props.context[ 'vitrine/yearlyPreview' ] );
			var blockProps = be.useBlockProps( { className: yearly ? 'is-yearly' : '' } );
			var row = function ( amountKey, noteKey, label, active ) {
				return el( 'p', { className: 'wp-block-vitrine-price__row' + ( active ? ' is-active' : '' ), 'data-period': label },
					el( be.RichText, { tagName: 'strong', value: a[ amountKey ], allowedFormats: [], withoutInteractiveFormatting: true, placeholder: '0 €', 'aria-label': label, onChange: function ( v ) { var o = {}; o[ amountKey ] = v; set( o ); } } ),
					' ',
					el( be.RichText, { tagName: 'span', value: a[ noteKey ], allowedFormats: [], withoutInteractiveFormatting: true, placeholder: __( '/ mois', 'vitrine-blocks' ), onChange: function ( v ) { var o = {}; o[ noteKey ] = v; set( o ); } } ) );
			};
			return el( 'div', blockProps,
				row( 'monthly', 'monthlyNote', __( 'Mensuel', 'vitrine-blocks' ), ! yearly ),
				row( 'yearly', 'yearlyNote', __( 'Annuel', 'vitrine-blocks' ), yearly ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
