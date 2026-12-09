/* Avant / après : édition. Deux zones de dépôt d'image, puis le même rendu que sur le site ;
   la poignée déplacée dans l'éditeur règle la position initiale. */
( function ( wp ) {
	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var RATIOS = [
		{ label: '16:9 (paysage large)', value: '16/9' },
		{ label: '3:2 (photo)', value: '3/2' },
		{ label: '4:3', value: '4/3' },
		{ label: '1:1 (carré)', value: '1/1' },
		{ label: '4:5 (portrait)', value: '4/5' },
	];
	var ctl = { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };
	var pick = function ( side, set ) {
		return function ( media ) {
			var o = {};
			o[ side + 'Id' ] = media && media.id ? media.id : undefined;
			o[ side + 'Url' ] = media ? ( ( media.sizes && media.sizes.large && media.sizes.large.url ) || media.url || '' ) : '';
			o[ side + 'Alt' ] = media && media.alt ? media.alt : '';
			set( o );
		};
	};

	wp.blocks.registerBlockType( 'vitrine/before-after', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var blockProps = be.useBlockProps( { style: { '--vx-pos': a.position + '%', '--vx-ratio': a.ratio }, className: a.followPointer ? 'follows-pointer' : '' } );
			var img = function ( side ) {
				var url = a[ side + 'Url' ];
				var cls = 'wp-block-vitrine-before-after__img is-' + side;
				return url ? el( 'img', { className: cls, src: url, alt: a[ side + 'Alt' ], draggable: false } ) : el( 'span', { className: cls + ' is-empty' } );
			};
			var placeholder = function ( side, title ) {
				return el( be.MediaPlaceholder, {
					icon: 'format-image', labels: { title: title, instructions: __( 'Glissez une photo, choisissez-la dans la médiathèque ou importez-la.', 'vitrine-blocks' ) },
					accept: 'image/*', allowedTypes: [ 'image' ], onSelect: pick( side, set ),
				} );
			};
			var replace = function ( side, label ) {
				return el( be.MediaReplaceFlow, {
					mediaId: a[ side + 'Id' ], mediaURL: a[ side + 'Url' ], allowedTypes: [ 'image' ], accept: 'image/*',
					onSelect: pick( side, set ), name: label,
				} );
			};
			var empty = ! a.beforeUrl || ! a.afterUrl;
			return el( Fragment, null,
				el( be.BlockControls, { group: 'other' },
					a.beforeUrl && replace( 'before', __( 'Remplacer « avant »', 'vitrine-blocks' ) ),
					a.afterUrl && replace( 'after', __( 'Remplacer « après »', 'vitrine-blocks' ) ) ),
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Comparaison', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							el( C.RangeControl, Object.assign( { label: __( 'Position initiale de la poignée (%)', 'vitrine-blocks' ), help: __( 'Vous pouvez aussi faire glisser la poignée dans l’aperçu.', 'vitrine-blocks' ), value: a.position, min: 0, max: 100, onChange: function ( v ) { set( { position: v } ); } }, ctl ) ),
							el( C.SelectControl, Object.assign( { label: __( 'Format', 'vitrine-blocks' ), value: a.ratio, options: RATIOS, onChange: function ( v ) { set( { ratio: v } ); } }, ctl ) ),
							el( C.ToggleControl, { label: __( 'Suivre la souris', 'vitrine-blocks' ), help: __( 'Sur ordinateur, la poignée suit le pointeur sans clic. Le toucher et le clavier fonctionnent toujours.', 'vitrine-blocks' ), checked: a.followPointer, onChange: function ( v ) { set( { followPointer: v } ); }, __nextHasNoMarginBottom: true } ) ) ),
					el( C.PanelBody, { title: __( 'Textes', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							el( C.TextControl, Object.assign( { label: __( 'Étiquette de gauche', 'vitrine-blocks' ), help: __( 'Laisser vide pour la masquer.', 'vitrine-blocks' ), value: a.beforeLabel, onChange: function ( v ) { set( { beforeLabel: v } ); } }, ctl ) ),
							el( C.TextControl, Object.assign( { label: __( 'Étiquette de droite', 'vitrine-blocks' ), value: a.afterLabel, onChange: function ( v ) { set( { afterLabel: v } ); } }, ctl ) ),
							el( C.TextareaControl, { label: __( 'Texte alternatif « avant »', 'vitrine-blocks' ), help: __( 'Décrit la photo pour les personnes qui ne la voient pas.', 'vitrine-blocks' ), value: a.beforeAlt, onChange: function ( v ) { set( { beforeAlt: v } ); }, __nextHasNoMarginBottom: true } ),
							el( C.TextareaControl, { label: __( 'Texte alternatif « après »', 'vitrine-blocks' ), value: a.afterAlt, onChange: function ( v ) { set( { afterAlt: v } ); }, __nextHasNoMarginBottom: true } ),
							el( C.TextControl, Object.assign( { label: __( 'Nom accessible du curseur', 'vitrine-blocks' ), value: a.label, onChange: function ( v ) { set( { label: v } ); } }, ctl ) ) ) ) ),
				el( 'figure', blockProps,
					empty && props.isSelected && el( 'div', { className: 'wp-block-vitrine-before-after__pickers' },
						! a.beforeUrl && placeholder( 'before', __( 'Photo « avant »', 'vitrine-blocks' ) ),
						! a.afterUrl && placeholder( 'after', __( 'Photo « après »', 'vitrine-blocks' ) ) ),
					el( 'div', { className: 'wp-block-vitrine-before-after__stage' },
						img( 'after' ),
						el( 'div', { className: 'wp-block-vitrine-before-after__before' }, img( 'before' ) ),
						a.beforeLabel && el( 'span', { className: 'wp-block-vitrine-before-after__tag is-before' }, a.beforeLabel ),
						a.afterLabel && el( 'span', { className: 'wp-block-vitrine-before-after__tag is-after' }, a.afterLabel ),
						el( 'span', { className: 'wp-block-vitrine-before-after__handle' } ),
						el( 'input', { className: 'wp-block-vitrine-before-after__range', type: 'range', min: 0, max: 100, value: a.position, 'aria-label': a.label,
							onChange: function ( e ) { set( { position: Number( e.target.value ) } ); } } ) ) ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
