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
} )( window.wp );
