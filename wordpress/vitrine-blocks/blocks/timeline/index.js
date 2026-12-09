/* Frise chronologique : édition. Chaque étape est un groupe (année, titre, texte, photo) ;
   dans l'éditeur, la ligne est pleine. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var step = function ( year, title, text ) {
		return [ 'core/group', { layout: { type: 'flex', orientation: 'vertical', justifyContent: 'stretch' } }, [
			[ 'core/paragraph', { content: year, className: 'is-style-vx-eyebrow' } ],
			[ 'core/heading', { level: 3, content: title, fontSize: 'title' } ],
			[ 'core/paragraph', { content: text } ],
		] ];
	};
	var TEMPLATE = [
		step( '1987', 'Création de l’atelier', 'Les débuts, dans un petit local du quartier.' ),
		step( '2004', 'Une deuxième adresse', 'L’équipe s’agrandit et ouvre un second atelier.' ),
		step( '2026', 'Aujourd’hui', 'Douze personnes et le même goût du travail bien fait.' ),
	];
	wp.blocks.registerBlockType( 'vitrine/timeline', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var blockProps = be.useBlockProps( { className: 'is-layout-' + a.layout } );
			var inner = be.useInnerBlocksProps( { className: 'wp-block-vitrine-timeline__steps' }, { template: TEMPLATE, allowedBlocks: [ 'core/group' ], templateInsertUpdatesSelection: false } );
			var children = inner.children;
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Frise', 'vitrine-blocks' ) },
						el( C.SelectControl, { label: __( 'Disposition', 'vitrine-blocks' ), help: __( 'Alternée : une étape sur deux à droite de la ligne. Sous 640 px de large, la frise passe toujours sur une colonne.', 'vitrine-blocks' ), value: a.layout, options: [
							{ value: 'alternate', label: __( 'Alternée', 'vitrine-blocks' ) },
							{ value: 'left', label: __( 'Ligne à gauche', 'vitrine-blocks' ) },
						], onChange: function ( v ) { set( { layout: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.ToggleControl, { label: __( 'Ligne qui se remplit au défilement', 'vitrine-blocks' ), help: __( 'Désactivée, ou si le visiteur demande moins d’animations : ligne pleine.', 'vitrine-blocks' ), checked: a.progress, onChange: function ( v ) { set( { progress: v } ); }, __nextHasNoMarginBottom: true } ) ) ),
				el( 'div', blockProps,
					el( 'div', Object.assign( {}, inner, { children: undefined } ),
						el( 'div', { className: 'wp-block-vitrine-timeline__track', 'aria-hidden': true }, el( 'span', { className: 'wp-block-vitrine-timeline__fill' } ) ),
						children ) ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
