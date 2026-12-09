/* Horaires d'ouverture : édition. Aperçu rendu par le serveur ; les horaires eux-mêmes se
   saisissent dans Réglages › Général (une seule source pour tout le site). */
( function ( wp ) {
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var C = wp.components;
	var __ = wp.i18n.__;
	var SSR = wp.serverSideRender;
	var settingsUrl = ( window.ajaxurl || '/wp-admin/admin-ajax.php' ).replace( 'admin-ajax.php', 'options-general.php#vx-day-0' );
	var toggle = function ( a, set, key, label, help ) {
		return el( C.ToggleControl, { label: label, help: help, checked: !! a[ key ], onChange: function ( v ) { var o = {}; o[ key ] = v; set( o ); }, __nextHasNoMarginBottom: true } );
	};
	wp.blocks.registerBlockType( 'vitrine/hours', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			return el( 'div', be.useBlockProps(),
				el( be.InspectorControls, null,
					el( C.PanelBody, { title: __( 'Horaires', 'vitrine-blocks' ) },
						el( 'p', null, __( 'Les horaires et les fermetures exceptionnelles se saisissent une seule fois pour tout le site.', 'vitrine-blocks' ) ),
						el( C.Button, { variant: 'secondary', href: settingsUrl, target: '_blank', icon: 'clock' }, __( 'Modifier les horaires', 'vitrine-blocks' ) ) ),
					el( C.PanelBody, { title: __( 'Affichage', 'vitrine-blocks' ) },
						el( C.__experimentalVStack || 'div', { spacing: 4 },
							toggle( a, set, 'showStatus', __( 'Statut « Ouvert » ou « Fermé »', 'vitrine-blocks' ), __( 'Recalculé chaque minute chez le visiteur, à l’heure du site.', 'vitrine-blocks' ) ),
							toggle( a, set, 'showTable', __( 'Horaires de la semaine', 'vitrine-blocks' ) ),
							a.showTable && toggle( a, set, 'groupDays', __( 'Regrouper les jours identiques', 'vitrine-blocks' ), __( '« Lundi au vendredi » au lieu de cinq lignes.', 'vitrine-blocks' ) ),
							toggle( a, set, 'showClosures', __( 'Fermetures exceptionnelles à venir', 'vitrine-blocks' ), __( 'Celles des 90 prochains jours.', 'vitrine-blocks' ) ),
							toggle( a, set, 'structuredData', __( 'Données structurées pour Google', 'vitrine-blocks' ), __( 'Horaires lisibles par les moteurs de recherche (schema.org). Une seule fois par page.', 'vitrine-blocks' ) ) ) ) ),
				el( C.Disabled, null, el( SSR, { block: 'vitrine/hours', attributes: a, skipBlockSupportAttributes: true } ) ) );
		},
		save: function () { return null; },
	} );
} )( window.wp );
