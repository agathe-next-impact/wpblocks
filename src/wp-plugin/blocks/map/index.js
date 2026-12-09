/* Carte chargée au clic : édition. Aperçu serveur (état avant clic) ; adresse, localisation,
   coordonnées et cadrage dans les réglages. La carte elle-même n'est jamais chargée ici. */
( function ( wp ) {
	var el = wp.element.createElement;
	var useState = wp.element.useState;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var SSR = wp.serverSideRender;
	var ctl = { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };
	var RATIOS = [ { label: '16:9', value: '16/9' }, { label: '3:2', value: '3/2' }, { label: '4:3', value: '4/3' }, { label: '1:1 (carré)', value: '1/1' } ];
	var siteAddress = function () { var i = window.vitrineSiteInfo; return ( i && i.values && i.values.address ) || ''; };

	wp.blocks.registerBlockType( 'vitrine/map', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var st = useState( { busy: false, msg: null, ok: false } ), s = st[ 0 ], setS = st[ 1 ];
			var address = a.address || siteAddress();
			var locate = function () {
				setS( { busy: true, msg: null } );
				wp.apiFetch( { path: '/vitrine/v1/geocode', method: 'POST', data: { address: address } } )
					.then( function ( r ) { set( { lat: r.lat, lon: r.lon } ); setS( { busy: false, ok: true, msg: __( 'Trouvé : ', 'vitrine-blocks' ) + r.label } ); } )
					.catch( function ( e ) { setS( { busy: false, ok: false, msg: ( e && e.message ) || __( 'Localisation impossible.', 'vitrine-blocks' ) } ); } );
			};
			var check = a.lat && a.lon ? 'https://www.openstreetmap.org/?mlat=' + a.lat + '&mlon=' + a.lon + '#map=' + a.zoom + '/' + a.lat + '/' + a.lon : null;
			return el( 'div', be.useBlockProps(),
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Adresse', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							el( C.TextControl, Object.assign( { label: __( 'Adresse affichée', 'vitrine-blocks' ), help: __( 'Laisser vide pour reprendre l’adresse des Coordonnées Vitrine, localisée automatiquement.', 'vitrine-blocks' ), placeholder: siteAddress(), value: a.address, onChange: function ( v ) { set( { address: v } ); } }, ctl ) ),
							el( C.Button, { variant: 'secondary', isBusy: s.busy, disabled: s.busy || ! address, onClick: locate, icon: 'location' }, __( 'Localiser l’adresse', 'vitrine-blocks' ) ),
							s.msg && el( C.Notice, { status: s.ok ? 'success' : 'warning', isDismissible: false }, s.msg ),
							el( C.__experimentalHStack || 'div', { alignment: 'top' },
								el( C.TextControl, Object.assign( { label: __( 'Latitude', 'vitrine-blocks' ), value: a.lat, onChange: function ( v ) { set( { lat: v.replace( ',', '.' ) } ); } }, ctl ) ),
								el( C.TextControl, Object.assign( { label: __( 'Longitude', 'vitrine-blocks' ), value: a.lon, onChange: function ( v ) { set( { lon: v.replace( ',', '.' ) } ); } }, ctl ) ) ),
							el( 'p', { className: 'components-base-control__help' }, __( 'Coordonnées vides : celles de l’adresse des Coordonnées Vitrine. Pour placer le repère plus précisément, copiez les coordonnées depuis OpenStreetMap (clic droit, « Afficher l’adresse »).', 'vitrine-blocks' ) ),
							check && el( C.ExternalLink, { href: check }, __( 'Vérifier le repère sur OpenStreetMap', 'vitrine-blocks' ) ) ) ),
					el( C.PanelBody, { title: __( 'Carte', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							el( C.RangeControl, Object.assign( { label: __( 'Zoom', 'vitrine-blocks' ), help: __( '13 : quartier, 16 : rue, 18 : bâtiment.', 'vitrine-blocks' ), value: a.zoom, min: 10, max: 19, onChange: function ( v ) { set( { zoom: v } ); } }, ctl ) ),
							el( C.SelectControl, Object.assign( { label: __( 'Format', 'vitrine-blocks' ), value: a.ratio, options: RATIOS, onChange: function ( v ) { set( { ratio: v } ); } }, ctl ) ),
							el( C.TextControl, Object.assign( { label: __( 'Texte du bouton', 'vitrine-blocks' ), value: a.buttonText, onChange: function ( v ) { set( { buttonText: v } ); } }, ctl ) ),
							el( C.ToggleControl, { label: __( 'Se souvenir de l’accord', 'vitrine-blocks' ), help: __( 'Après un premier clic, les cartes du site s’affichent directement pour ce visiteur (mémorisé dans son navigateur, sans cookie).', 'vitrine-blocks' ), checked: a.remember, onChange: function ( v ) { set( { remember: v } ); }, __nextHasNoMarginBottom: true } ) ) ) ),
				el( C.Disabled, null, el( SSR, { block: 'vitrine/map', attributes: a, skipBlockSupportAttributes: true } ) ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
