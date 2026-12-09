/* Note moyenne : édition. Toutes les valeurs dans les réglages, aperçu fidèle dans le bloc. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	wp.blocks.registerBlockType( 'vitrine/rating', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var v = Math.round( ( +a.value || 0 ) * 10 ) / 10;
			var ok = v > 0 && v <= 5;
			var lang = document.documentElement.lang || 'fr';
			var shown = v.toLocaleString( lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 } );
			var meta = a.count ? ( a.count.toLocaleString( lang ) + ' ' + __( 'avis', 'vitrine-blocks' ) + ( a.source ? ' ' + a.source : '' ) ) : a.source;
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Note', 'vitrine-blocks' ) },
						el( C.Notice, { status: 'info', isDismissible: false }, __( 'Recopiez la note et le nombre d’avis exactement comme sur la source, sans arrondir, et mettez-les à jour régulièrement. Sans note, le bloc n’est pas affiché.', 'vitrine-blocks' ) ),
						el( 'div', { style: { height: 12 } } ),
						el( C.TextControl, { type: 'number', min: 0, max: 5, step: 0.1, label: __( 'Note moyenne sur 5', 'vitrine-blocks' ), value: a.value || '', onChange: function ( x ) { set( { value: Math.min( 5, Math.max( 0, parseFloat( String( x ).replace( ',', '.' ) ) || 0 ) ) } ); } } ),
						el( C.TextControl, { type: 'number', min: 0, step: 1, label: __( 'Nombre d’avis', 'vitrine-blocks' ), value: a.count || '', onChange: function ( x ) { set( { count: Math.max( 0, parseInt( x, 10 ) || 0 ) } ); } } ),
						el( C.TextControl, { label: __( 'Source', 'vitrine-blocks' ), placeholder: 'Google', value: a.source, onChange: function ( x ) { set( { source: x } ); } } ),
						el( C.TextControl, { label: __( 'Lien vers les avis', 'vitrine-blocks' ), help: __( 'Page publique où le visiteur peut lire les avis et vérifier la note.', 'vitrine-blocks' ), placeholder: 'https://g.page/r/…', value: a.url, onChange: function ( x ) { set( { url: x } ); } } ),
						el( C.TextControl, { label: __( 'Date du relevé', 'vitrine-blocks' ), help: __( 'Affiché sous la note, par exemple « décembre 2026 ». Facultatif.', 'vitrine-blocks' ), value: a.asOf, onChange: function ( x ) { set( { asOf: x } ); } } ) ) ),
				el( 'div', be.useBlockProps(),
					ok ? el( 'span', { className: 'wp-block-vitrine-rating__main' },
						el( 'span', { className: 'wp-block-vitrine-rating__value' }, shown ),
						el( 'span', { className: 'wp-block-vitrine-rating__body' },
							el( 'span', { className: 'wp-block-vitrine-rating__stars', style: { '--vx-rate': ( v * 20 ) + '%' } } ),
							meta ? el( 'span', { className: 'wp-block-vitrine-rating__meta' }, meta ) : null ) )
						: el( C.Placeholder, { icon: 'star-half', label: __( 'Note moyenne', 'vitrine-blocks' ), instructions: __( 'Saisissez la note dans les réglages du bloc.', 'vitrine-blocks' ) } ),
					ok && a.asOf ? el( 'span', { className: 'wp-block-vitrine-rating__asof' }, __( 'Relevé : ', 'vitrine-blocks' ) + a.asOf ) : null ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
