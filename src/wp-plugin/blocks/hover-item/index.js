/* Ligne à aperçu : titre et détail se tapent dans la ligne ; photo dans la miniature
   (ou « Remplacer » dans la barre d'outils) ; lien et texte alternatif dans les réglages. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	wp.blocks.registerBlockType( 'vitrine/hover-item', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var numbered = props.context[ 'vitrine/hover-numbered' ];
			var pick = function ( m ) { set( { imageId: m.id || 0, imageUrl: ( m.sizes && m.sizes.medium_large && m.sizes.medium_large.url ) || m.url || '', imageAlt: m.alt || a.imageAlt } ); };
			var blockProps = be.useBlockProps( { className: 'has-image is-editing' } );
			var media = a.imageUrl
				? el( 'span', { className: 'wp-block-vitrine-hover-item__media' }, el( 'img', { className: 'wp-block-vitrine-hover-item__img', src: a.imageUrl, alt: a.imageAlt } ) )
				: el( 'span', { className: 'wp-block-vitrine-hover-item__media' }, el( be.MediaUploadCheck, null, el( be.MediaUpload, { onSelect: pick, allowedTypes: [ 'image' ], value: a.imageId, render: function ( o ) { return el( C.Button, { onClick: o.open, icon: 'format-image', label: __( 'Choisir la photo d’aperçu', 'vitrine-blocks' ), style: { width: '100%', height: '100%', justifyContent: 'center' } } ); } } ) ) );
			return el( wp.element.Fragment, null,
				el( be.BlockControls, null, a.imageUrl ? el( be.MediaReplaceFlow, { mediaId: a.imageId, mediaURL: a.imageUrl, allowedTypes: [ 'image' ], accept: 'image/*', onSelect: pick, name: __( 'Remplacer la photo', 'vitrine-blocks' ) },
					el( C.MenuItem, { onClick: function () { set( { imageId: 0, imageUrl: '', imageAlt: '' } ); } }, __( 'Retirer la photo', 'vitrine-blocks' ) ) ) : null ),
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Ligne', 'vitrine-blocks' ) },
						el( C.TextControl, { label: __( 'Lien', 'vitrine-blocks' ), help: __( 'Toute la ligne devient un lien. Vide : ligne sans lien ni flèche.', 'vitrine-blocks' ), value: a.url, placeholder: '/services/peinture/', onChange: function ( v ) { set( { url: v } ); } } ),
						el( C.TextareaControl, { label: __( 'Texte alternatif de la photo', 'vitrine-blocks' ), help: __( 'Décrit la photo pour qui ne la voit pas. Vide si elle est décorative.', 'vitrine-blocks' ), value: a.imageAlt, onChange: function ( v ) { set( { imageAlt: v } ); }, rows: 2 } ) ) ),
				el( 'li', blockProps,
					el( 'div', { className: 'wp-block-vitrine-hover-item__row' },
						numbered ? el( 'span', { className: 'wp-block-vitrine-hover-item__num' } ) : null,
						el( be.RichText, { tagName: 'span', className: 'wp-block-vitrine-hover-item__title', value: a.title, onChange: function ( v ) { set( { title: v } ); }, allowedFormats: [ 'core/italic', 'core/bold' ], placeholder: __( 'Titre', 'vitrine-blocks' ) } ),
						el( be.RichText, { tagName: 'span', className: 'wp-block-vitrine-hover-item__meta', value: a.meta, onChange: function ( v ) { set( { meta: v } ); }, allowedFormats: [], placeholder: __( 'Détail', 'vitrine-blocks' ) } ),
						a.url ? el( 'span', { className: 'wp-block-vitrine-hover-item__arrow' } ) : null,
						media ) ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
