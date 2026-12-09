/**
 * Vitrine Blocks : panneau « Animation » de l'éditeur.
 *
 * - ajoute l'attribut vxMotion (objet) à chaque bloc qui produit du balisage ;
 * - affiche un panneau Animation dans l'onglet Réglages du bloc sélectionné ;
 * - marque les blocs animés dans le canevas (pastille) et permet de prévisualiser l'effet.
 *
 * La fonction save des blocs n'est pas modifiée : le rendu passe par le filtre PHP render_block
 * (inc/motion.php). JavaScript sans compilation : uniquement les paquets globaux du cœur.
 */
( function ( wp ) {
	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var addFilter = wp.hooks.addFilter;
	var createHOC = wp.compose.createHigherOrderComponent;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var C = wp.components;
	var __ = wp.i18n.__;

	/* Blocs sans balisage propre, ou dont le rendu ne doit pas être animé. */
	var SKIP = [
		'core/html', 'core/freeform', 'core/shortcode', 'core/block', 'core/missing', 'core/template-part',
		'core/post-content', 'core/navigation-link', 'core/navigation-submenu', 'core/page-list-item',
		'core/list-item', 'core/column', 'core/accordion-item', 'core/accordion-heading', 'core/accordion-panel',
	];
	var TEXT = [ 'core/heading', 'core/paragraph', 'core/post-title', 'core/site-title' ];
	var CONTAINERS = [ 'core/group', 'core/columns', 'core/buttons', 'core/list', 'core/gallery', 'core/social-links', 'core/query', 'core/post-template', 'core/accordion' ];
	var HOVERABLE = [ 'core/group', 'core/column', 'core/cover', 'core/image', 'core/button', 'core/media-text' ];

	var REVEALS = [
		{ value: '', label: __( 'Aucune', 'vitrine-blocks' ) },
		{ value: 'fade', label: __( 'Fondu montant', 'vitrine-blocks' ) },
		{ value: 'blur', label: __( 'Flou', 'vitrine-blocks' ) },
		{ value: 'scale', label: __( 'Agrandissement', 'vitrine-blocks' ) },
		{ value: 'left', label: __( 'Depuis la gauche', 'vitrine-blocks' ) },
		{ value: 'right', label: __( 'Depuis la droite', 'vitrine-blocks' ) },
		{ value: 'mask', label: __( 'Rideau vertical', 'vitrine-blocks' ) },
		{ value: 'wipe', label: __( 'Rideau horizontal', 'vitrine-blocks' ) },
	];
	var HOVERS = [
		{ value: '', label: __( 'Aucun', 'vitrine-blocks' ) },
		{ value: 'spotlight', label: __( 'Halo qui suit le pointeur', 'vitrine-blocks' ) },
		{ value: 'tilt', label: __( 'Inclinaison 3D', 'vitrine-blocks' ) },
		{ value: 'magnetic', label: __( 'Aimantation', 'vitrine-blocks' ) },
		{ value: 'zoom', label: __( 'Zoom lent de l’image', 'vitrine-blocks' ) },
	];

	var supports = function ( name ) { return SKIP.indexOf( name ) === -1; };
	var has = function ( m ) { return !! m && Object.keys( m ).some( function ( k ) { return !! m[ k ]; } ); };

	/* 1. Attribut */
	addFilter( 'blocks.registerBlockType', 'vitrine/motion-attribute', function ( settings, name ) {
		if ( ! supports( name ) ) return settings;
		settings.attributes = Object.assign( {}, settings.attributes, { vxMotion: { type: 'object' } } );
		return settings;
	} );

	/* Prévisualisation dans le canevas : Web Animations API, sans toucher au DOM de l'éditeur. */
	var FRAMES = {
		fade: [ { opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' } ],
		blur: [ { opacity: 0, filter: 'blur(14px)', transform: 'translateY(10px)' }, { opacity: 1, filter: 'none', transform: 'none' } ],
		scale: [ { opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' } ],
		left: [ { opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'none' } ],
		right: [ { opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' } ],
		mask: [ { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' } ],
		wipe: [ { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' } ],
	};
	function canvasNode( clientId ) {
		var frame = document.querySelector( 'iframe[name="editor-canvas"]' );
		var doc = frame && frame.contentDocument ? frame.contentDocument : document;
		return doc.getElementById( 'block-' + clientId );
	}
	function preview( clientId, m ) {
		var node = canvasNode( clientId );
		if ( ! node || ! node.animate ) return;
		var opts = { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', delay: m.delay || 0, fill: 'backwards' };
		if ( m.reveal && FRAMES[ m.reveal ] ) node.animate( FRAMES[ m.reveal ], opts );
		if ( m.stagger && FRAMES[ m.stagger ] ) {
			var kids = node.querySelectorAll( ':scope > .block-editor-inner-blocks > .block-editor-block-list__layout > [data-block], :scope > [data-block]' );
			Array.prototype.forEach.call( kids, function ( k, i ) { k.animate( FRAMES[ m.stagger ], Object.assign( {}, opts, { delay: ( m.delay || 0 ) + i * 90 } ) ); } );
		}
		if ( m.split ) node.animate( [ { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(.3em)' }, { clipPath: 'inset(0)', transform: 'none' } ], opts );
	}

	/* 2. Panneau */
	var withPanel = createHOC( function ( BlockEdit ) {
		return function ( props ) {
			if ( ! supports( props.name ) || ! props.isSelected ) return el( BlockEdit, props );
			var m = props.attributes.vxMotion || {};
			var set = function ( key, value ) {
				var next = Object.assign( {}, m );
				if ( value === '' || value === false || value === 0 || value === undefined ) delete next[ key ];
				else next[ key ] = value;
				props.setAttributes( { vxMotion: Object.keys( next ).length ? next : undefined } );
			};
			var isText = TEXT.indexOf( props.name ) !== -1;
			var isContainer = CONTAINERS.indexOf( props.name ) !== -1;
			var isHoverable = HOVERABLE.indexOf( props.name ) !== -1;

			var controls = [
				el( C.SelectControl, {
					key: 'reveal', label: __( 'Apparition au défilement', 'vitrine-blocks' ),
					value: m.reveal || '', options: REVEALS, onChange: function ( v ) { set( 'reveal', v ); },
					__nextHasNoMarginBottom: true, __next40pxDefaultSize: true,
				} ),
			];
			if ( isContainer ) controls.push( el( C.SelectControl, {
				key: 'stagger', label: __( 'Enfants en cascade', 'vitrine-blocks' ),
				help: __( 'Chaque bloc enfant apparaît 90 ms après le précédent.', 'vitrine-blocks' ),
				value: m.stagger || '', options: REVEALS.filter( function ( o ) { return [ 'mask', 'wipe' ].indexOf( o.value ) === -1; } ),
				onChange: function ( v ) { set( 'stagger', v ); }, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true,
			} ) );
			if ( isText ) {
				controls.push( el( C.ToggleControl, {
					key: 'split', label: __( 'Découper mot à mot', 'vitrine-blocks' ),
					help: __( 'Chaque mot glisse depuis le bas, l’un après l’autre.', 'vitrine-blocks' ),
					checked: !! m.split, onChange: function ( v ) { set( 'split', v ); }, __nextHasNoMarginBottom: true,
				} ) );
				controls.push( el( C.ToggleControl, {
					key: 'count', label: __( 'Compteur', 'vitrine-blocks' ),
					help: __( 'Le premier nombre du texte compte jusqu’à sa valeur (« 1240 », « 4,9 », « 98 % »).', 'vitrine-blocks' ),
					checked: !! m.count, onChange: function ( v ) { set( 'count', v ); }, __nextHasNoMarginBottom: true,
				} ) );
			}
			if ( isHoverable ) controls.push( el( C.SelectControl, {
				key: 'hover', label: __( 'Au survol', 'vitrine-blocks' ),
				value: m.hover || '', options: HOVERS, onChange: function ( v ) { set( 'hover', v ); },
				__nextHasNoMarginBottom: true, __next40pxDefaultSize: true,
			} ) );
			if ( m.reveal || m.stagger || m.split ) controls.push( el( C.RangeControl, {
				key: 'delay', label: __( 'Retard (ms)', 'vitrine-blocks' ),
				value: m.delay || 0, min: 0, max: 1200, step: 50, onChange: function ( v ) { set( 'delay', v ); },
				__nextHasNoMarginBottom: true, __next40pxDefaultSize: true,
			} ) );
			if ( m.reveal || m.stagger || m.split ) controls.push( el( C.Button, {
				key: 'preview', variant: 'secondary', icon: 'controls-play',
				onClick: function () { preview( props.clientId, m ); },
			}, __( 'Prévisualiser', 'vitrine-blocks' ) ) );
			controls.push( el( 'p', { key: 'note', className: 'components-base-control__help', style: { margin: 0 } },
				__( 'Les animations jouent sur la page publiée et respectent le réglage « réduire les animations » du visiteur.', 'vitrine-blocks' ) ) );

			return el( Fragment, null,
				el( BlockEdit, props ),
				el( InspectorControls, null,
					el( C.PanelBody, { title: __( 'Animation', 'vitrine-blocks' ), initialOpen: has( m ), icon: has( m ) ? 'yes-alt' : undefined },
						el( C.__experimentalVStack || 'div', { spacing: 4 }, controls ) ) ) );
		};
	}, 'withVitrineMotionPanel' );
	addFilter( 'editor.BlockEdit', 'vitrine/motion-panel', withPanel );

	/* 3. Repère dans le canevas : classe vx-has-motion sur l'enveloppe du bloc (pas enregistrée). */
	var withMark = createHOC( function ( BlockListBlock ) {
		return function ( props ) {
			if ( ! has( props.attributes.vxMotion ) ) return el( BlockListBlock, props );
			return el( BlockListBlock, Object.assign( {}, props, { className: [ props.className, 'vx-has-motion' ].filter( Boolean ).join( ' ' ) } ) );
		};
	}, 'withVitrineMotionMark' );
	addFilter( 'editor.BlockListBlock', 'vitrine/motion-mark', withMark );
	/* 4. Liaisons de données : source « vitrine/site-info » (coordonnées de l'entreprise).
	   Lecture : réglage vitrine_site_info de l'entité « site » (valeurs en cours de modification),
	   ou valeurs imprimées par PHP pour les rôles qui ne lisent pas les réglages.
	   Écriture : editEntityRecord, enregistrée avec la page (fenêtre « Enregistrer » multi-entités). */
	var info = window.vitrineSiteInfo || { values: {}, fields: {}, derived: {} };
	var coreStore = wp.coreData && wp.coreData.store;
	function siteValues( select ) {
		var rec = coreStore && select( coreStore ).getEditedEntityRecord( 'root', 'site' );
		return Object.assign( {}, info.values, rec && rec.vitrine_site_info ? rec.vitrine_site_info : {} );
	}
	function derive( v, key ) {
		if ( key === 'phone_link' ) { var d = String( v.phone || '' ).replace( /[^\d+]/g, '' ); if ( d.charAt( 0 ) === '0' && /^fr/i.test( document.documentElement.lang || '' ) ) d = '+33' + d.slice( 1 ); return d ? 'tel:' + d : ''; }
		if ( key === 'email_link' ) return v.email ? 'mailto:' + v.email : '';
		if ( key === 'map_link' ) return v.address ? 'https://www.openstreetmap.org/search?query=' + encodeURIComponent( v.address ) : '';
		return v[ key ];
	}
	if ( wp.blocks.registerBlockBindingsSource ) {
		wp.blocks.registerBlockBindingsSource( {
			name: 'vitrine/site-info',
			label: __( 'Coordonnées Vitrine', 'vitrine-blocks' ),
			getValues: function ( o ) {
				var v = siteValues( o.select ), out = {};
				Object.keys( o.bindings ).forEach( function ( attr ) {
					var key = o.bindings[ attr ].args && o.bindings[ attr ].args.key;
					var val = key in info.derived ? derive( v, key ) : v[ key ];
					out[ attr ] = val === undefined || val === null ? key : val;
				} );
				return out;
			},
			setValues: function ( o ) {
				var v = siteValues( o.select ), next = {};
				Object.keys( info.fields ).forEach( function ( k ) { next[ k ] = v[ k ] || ''; } );
				Object.keys( o.bindings ).forEach( function ( attr ) {
					var key = o.bindings[ attr ].args && o.bindings[ attr ].args.key;
					if ( key in info.fields ) next[ key ] = wp.richText ? String( o.bindings[ attr ].newValue ).replace( /<[^>]+>/g, '' ) : o.bindings[ attr ].newValue;
				} );
				o.dispatch( coreStore ).editEntityRecord( 'root', 'site', undefined, { vitrine_site_info: next } );
			},
			canUserEditValue: function ( o ) {
				var key = o.args && o.args.key;
				if ( ! ( key in info.fields ) ) return false; // liens dérivés : lecture seule
				return !! ( coreStore && o.select( coreStore ).canUser( 'update', { kind: 'root', name: 'site' } ) );
			},
			getFieldsList: function () {
				return Object.keys( info.fields ).map( function ( k ) { return { label: info.fields[ k ], type: 'string', args: { key: k } }; } )
					.concat( Object.keys( info.derived ).map( function ( k ) { return { label: info.derived[ k ], type: 'string', args: { key: k } }; } ) );
			},
		} );
	}

	/* 5. Verrou de structure des compositions Vitrine.
	   Chaque composition porte templateLock « all » sur son bloc racine et la marque metadata.vxLocked.
	   WordPress laisse trois contournements, annulés ici dès qu'ils se produisent :
	   - cadenas d'un bloc interne (lock.move ou lock.remove à false) : il l'emporte sur le verrou parent ;
	   - option « Appliquer à tous les blocs à l'intérieur » décochée sur la racine : templateLock retiré ;
	   - « Dissocier » ou transformation de la racine : les blocs internes restent dans la page ;
	     la composition est alors reconstruite à sa place, dans son dernier état.
	   Supprimer une composition entière reste possible. */
	( function () {
		var beStore = wp.blockEditor.store;
		var known = {}; // racine marquée -> { block, parent, ids } au dernier passage
		var alias = {}; // copie reconstruite -> identifiants des blocs d'origine (cas d'un Ctrl+Z)
		var lastTree = null;
		var busy = false;
		var isMarked = function ( b ) { return !! ( b.attributes.metadata && b.attributes.metadata.vxLocked ); };
		var warn = function () {
			wp.data.dispatch( 'core/notices' ).createWarningNotice(
				__( 'La structure des compositions Vitrine est verrouillée : textes, liens, images et styles restent modifiables, mais les blocs ne peuvent être ni ajoutés, ni déplacés, ni supprimés.', 'vitrine-blocks' ),
				{ id: 'vitrine-structure-lock', type: 'snackbar' } );
		};
		wp.data.subscribe( function () {
			if ( busy ) return;
			var sel = wp.data.select( beStore );
			var tree = sel.getBlocks();
			if ( tree === lastTree ) return;
			lastTree = tree;
			var fixes = [], roots = {}, present = {};
			var collect = function ( list, ids ) { list.forEach( function ( b ) { ids.push( b.clientId ); collect( b.innerBlocks, ids ); } ); };
			var walk = function ( list, parent ) {
				list.forEach( function ( b ) {
					present[ b.clientId ] = true;
					if ( isMarked( b ) ) {
						if ( b.attributes.templateLock !== 'all' ) fixes.push( [ b.clientId, { templateLock: 'all' } ] );
						var ids = [];
						collect( b.innerBlocks, ids );
						roots[ b.clientId ] = { block: b, parent: parent, ids: ids.concat( alias[ b.clientId ] || [] ) };
						ids.forEach( function ( id ) {
							var l = sel.getBlockAttributes( id );
							l = l && l.lock;
							if ( l && ( l.move === false || l.remove === false ) ) fixes.push( [ id, { lock: undefined } ] );
						} );
					}
					walk( b.innerBlocks, b.clientId );
				} );
			};
			walk( tree, '' );
			// Racine disparue alors que ses blocs internes sont toujours là (« Dissocier », transformation) :
			// les blocs qui les contiennent, au niveau où se trouvait la racine, sont remplacés par la
			// composition telle qu'elle était au passage précédent.
			var restore = [];
			Object.keys( known ).forEach( function ( id ) {
				if ( roots[ id ] ) return;
				var k = known[ id ], tops = [];
				k.ids.forEach( function ( c ) {
					if ( ! present[ c ] ) return;
					var top = c, up = sel.getBlockRootClientId( top ) || '', guard = 0;
					while ( up !== k.parent && up && guard++ < 50 ) { top = up; up = sel.getBlockRootClientId( top ) || ''; }
					if ( up === k.parent && tops.indexOf( top ) === -1 ) tops.push( top );
				} );
				if ( tops.length ) restore.push( { tops: tops, block: k.block, ids: k.ids } );
			} );
			known = roots;
			if ( ! fixes.length && ! restore.length ) return;
			busy = true;
			try {
				var act = wp.data.dispatch( beStore );
				restore.forEach( function ( r ) {
					var order = r.tops.slice().sort( function ( x, y ) { return sel.getBlockIndex( x ) - sel.getBlockIndex( y ); } );
					var copy = wp.blocks.cloneBlock( r.block );
					alias[ copy.clientId ] = r.ids;
					act.replaceBlocks( order, copy );
				} );
				fixes.forEach( function ( f ) {
					if ( act.__unstableMarkNextChangeAsNotPersistent ) act.__unstableMarkNextChangeAsNotPersistent();
					act.updateBlockAttributes( f[ 0 ], f[ 1 ] );
				} );
				warn();
			} finally {
				busy = false;
				lastTree = null;
			}
		} );
	} )();
} )( window.wp );

/* 5. Motif de fond du bloc Groupe : attribut vxBackdrop (inc/backdrop.php), panneau « Motif de fond »
   dans l'onglet Styles, aperçu par les mêmes classes CSS sur l'enveloppe du bloc dans le canevas. */
( function ( wp ) {
	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var addFilter = wp.hooks.addFilter;
	var createHOC = wp.compose.createHigherOrderComponent;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var C = wp.components;
	var __ = wp.i18n.__;
	var MOTIFS = [
		{ value: '', label: __( 'Aucun', 'vitrine-blocks' ) },
		{ value: 'grid', label: __( 'Grille', 'vitrine-blocks' ) },
		{ value: 'dots', label: __( 'Points', 'vitrine-blocks' ) },
		{ value: 'cross', label: __( 'Croisillons', 'vitrine-blocks' ) },
		{ value: 'halo', label: __( 'Halo coloré en haut', 'vitrine-blocks' ) },
		{ value: 'fade', label: __( 'Fondu coloré vers le bas', 'vitrine-blocks' ) },
	];
	var valid = function ( v ) { return MOTIFS.some( function ( m ) { return m.value && m.value === v; } ); };

	addFilter( 'blocks.registerBlockType', 'vitrine/backdrop-attribute', function ( settings, name ) {
		if ( name !== 'core/group' ) return settings;
		settings.attributes = Object.assign( {}, settings.attributes, { vxBackdrop: { type: 'string' } } );
		return settings;
	} );

	addFilter( 'editor.BlockEdit', 'vitrine/backdrop-panel', createHOC( function ( BlockEdit ) {
		return function ( props ) {
			if ( props.name !== 'core/group' || ! props.isSelected ) return el( BlockEdit, props );
			var v = props.attributes.vxBackdrop || '';
			return el( Fragment, null,
				el( BlockEdit, props ),
				el( InspectorControls, { group: 'styles' },
					el( C.PanelBody, { title: __( 'Motif de fond', 'vitrine-blocks' ), initialOpen: !! v },
						el( C.SelectControl, {
							label: __( 'Motif', 'vitrine-blocks' ), value: v, options: MOTIFS,
							help: __( 'Dessiné sous le contenu, à la couleur du texte (grille, points, croisillons, estompés vers les bords) ou dans les couleurs d’ambiance du style de section (halo, fondu). S’ajoute au style de section.', 'vitrine-blocks' ),
							onChange: function ( x ) { props.setAttributes( { vxBackdrop: x || undefined } ); },
							__nextHasNoMarginBottom: true, __next40pxDefaultSize: true,
						} ) ) ) );
		};
	}, 'withVitrineBackdropPanel' ) );

	addFilter( 'editor.BlockListBlock', 'vitrine/backdrop-preview', createHOC( function ( BlockListBlock ) {
		return function ( props ) {
			var v = props.name === 'core/group' ? props.attributes.vxBackdrop : '';
			if ( ! valid( v ) ) return el( BlockListBlock, props );
			return el( BlockListBlock, Object.assign( {}, props, { className: [ props.className, 'has-vx-backdrop', 'has-vx-backdrop-' + v ].filter( Boolean ).join( ' ' ) } ) );
		};
	}, 'withVitrineBackdropPreview' ) );
} )( window.wp );
