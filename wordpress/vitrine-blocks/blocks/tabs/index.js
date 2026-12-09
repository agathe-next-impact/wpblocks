/* Onglets : édition. La barre affiche les titres des onglets (modifiables sur place) ;
   cliquer un onglet l'affiche, sélectionner un bloc à l'intérieur affiche son onglet. */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var useState = wp.element.useState, useEffect = wp.element.useEffect;
	var TEMPLATE = [
		[ 'vitrine/tab', { label: 'Premier onglet' }, [ [ 'core/paragraph', { content: 'Contenu du premier onglet.' } ] ] ],
		[ 'vitrine/tab', { label: 'Deuxième onglet' }, [ [ 'core/paragraph', { content: 'Contenu du deuxième onglet.' } ] ] ],
		[ 'vitrine/tab', { label: 'Troisième onglet' }, [ [ 'core/paragraph', { content: 'Contenu du troisième onglet.' } ] ] ],
	];

	wp.blocks.registerBlockType( 'vitrine/tabs', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes, id = props.clientId;
			var st = useState( 0 ), active = st[ 0 ], setActive = st[ 1 ];
			var data = wp.data.useSelect( function ( select ) {
				var s = select( 'core/block-editor' );
				var sel = s.getSelectedBlockClientId();
				var path = sel ? s.getBlockParents( sel ).concat( [ sel ] ) : [];
				return { tabs: s.getBlocks( id ), path: path, locked: !! s.getTemplateLock( id ) || s.getBlockEditingMode( id ) === 'contentOnly' };
			}, [ id ] );
			var dispatch = wp.data.useDispatch( 'core/block-editor' );
			var tabs = data.tabs;
			/* Un bloc sélectionné dans un onglet : cet onglet s'affiche. */
			useEffect( function () {
				tabs.forEach( function ( t, i ) { if ( data.path.indexOf( t.clientId ) >= 0 && i !== active ) setActive( i ); } );
			}, [ data.path.join() ] );
			var shown = Math.min( active, Math.max( 0, tabs.length - 1 ) );
			var add = function () {
				var b = wp.blocks.createBlock( 'vitrine/tab', { label: __( 'Nouvel onglet', 'vitrine-blocks' ) }, [ wp.blocks.createBlock( 'core/paragraph' ) ] );
				dispatch.insertBlock( b, tabs.length, id, false );
				setActive( tabs.length );
			};
			var blockProps = be.useBlockProps( { className: 'is-ready is-collapse-0 is-justify-' + a.justify } );
			var inner = be.useInnerBlocksProps( { className: 'wp-block-vitrine-tabs__panels' }, { template: TEMPLATE, allowedBlocks: [ 'vitrine/tab' ], renderAppender: false, templateInsertUpdatesSelection: false } );
			return el( wp.element.Fragment, null,
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Onglets', 'vitrine-blocks' ) },
						el( C.SelectControl, { label: __( 'Accordéon sur petit écran', 'vitrine-blocks' ), help: __( 'Sous cette largeur du bloc, les onglets deviennent des en-têtes qui se déplient (un seul ouvert à la fois).', 'vitrine-blocks' ), value: String( a.collapseBelow ), options: [
							{ value: '0', label: __( 'Jamais (onglets défilants)', 'vitrine-blocks' ) },
							{ value: '480', label: __( 'Sous 480 px', 'vitrine-blocks' ) },
							{ value: '600', label: __( 'Sous 600 px', 'vitrine-blocks' ) },
							{ value: '782', label: __( 'Sous 782 px', 'vitrine-blocks' ) },
						], onChange: function ( v ) { set( { collapseBelow: Number( v ) } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.SelectControl, { label: __( 'Alignement des onglets', 'vitrine-blocks' ), value: a.justify, options: [
							{ value: 'start', label: __( 'À gauche', 'vitrine-blocks' ) },
							{ value: 'center', label: __( 'Centrés', 'vitrine-blocks' ) },
							{ value: 'stretch', label: __( 'Pleine largeur', 'vitrine-blocks' ) },
						], onChange: function ( v ) { set( { justify: v } ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true } ),
						el( 'div', { style: { height: 16 } } ),
						el( C.TextControl, { label: __( 'Nom de la barre d’onglets', 'vitrine-blocks' ), help: __( 'Lu par les lecteurs d’écran, par exemple « Nos formules ». Facultatif.', 'vitrine-blocks' ), value: a.label, onChange: function ( v ) { set( { label: v } ); }, __nextHasNoMarginBottom: true } ) ) ),
				el( 'div', blockProps,
					el( 'div', { className: 'wp-block-vitrine-tabs__list', role: 'tablist' },
						tabs.map( function ( t, i ) {
							return el( 'div', { key: t.clientId, role: 'tab', 'aria-selected': i === shown ? 'true' : 'false', className: 'wp-block-vitrine-tabs__tab', onClick: function () { setActive( i ); } },
								el( be.RichText, { tagName: 'span', value: t.attributes.label, allowedFormats: [ 'core/bold', 'core/italic' ], placeholder: __( 'Titre', 'vitrine-blocks' ), onChange: function ( v ) { dispatch.updateBlockAttributes( t.clientId, { label: v } ); } } ) );
						} ),
						data.locked ? null : el( C.Button, { icon: 'plus', label: __( 'Ajouter un onglet', 'vitrine-blocks' ), onClick: add, className: 'wp-block-vitrine-tabs__add' } ) ),
					el( 'style', null, '#block-' + id + ' > .wp-block-vitrine-tabs__panels > .wp-block-vitrine-tab__panel:not(:nth-child(' + ( shown + 1 ) + ')){display:none}' ),
					el( 'div', inner ) ) );
		},
		save: function () { return el( be.InnerBlocks.Content ); },
	} );
} )( window.wp );
