/* Onglet : édition. Le titre se modifie dans la barre du bloc Onglets ; ici, le contenu. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var __ = wp.i18n.__;
	wp.blocks.registerBlockType( 'vitrine/tab', {
		edit: function ( props ) {
			var blockProps = be.useBlockProps( { className: 'wp-block-vitrine-tab__panel' } );
			var inner = be.useInnerBlocksProps( blockProps, { template: [ [ 'core/paragraph', { placeholder: __( 'Contenu de l’onglet…', 'vitrine-blocks' ) } ] ], templateLock: false } );
			return el( 'div', inner );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
