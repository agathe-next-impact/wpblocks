<?php
/**
 * Formulaire de contact natif : blocs vitrine/contact-form et vitrine/form-field.
 *
 * - La configuration du formulaire (champs, objet, messages) est sérialisée et signée au rendu
 *   (wp_hash) : le serveur n'accepte que les champs qu'il a lui-même imprimés, sans relire la page
 *   (le formulaire fonctionne donc aussi dans un gabarit, une partie ou une composition synchronisée).
 * - Destinataire : l'e-mail des Coordonnées Vitrine (Réglages › Général), sinon l'e-mail
 *   d'administration. Aucune adresse n'apparaît dans la page.
 * - Chaque message est aussi enregistré (type vitrine_message, menu « Messages ») : rien n'est perdu
 *   si l'envoi de l'e-mail échoue.
 * - Antispam : champ piège invisible, délai minimal de 3 secondes, 5 envois par adresse IP et par
 *   tranche de 10 minutes.
 * - Envoi : REST (vitrine/v1/contact) depuis l'API Interactivity, ou admin-post.php sans JavaScript.
 */

defined( 'ABSPATH' ) || exit;

const VITRINE_FIELD_TYPES = array( 'text', 'email', 'tel', 'textarea', 'select', 'checkbox' );

/** Configuration normalisée d'un champ, partagée par le rendu du champ et celui du formulaire. */
function vitrine_field_config( $attrs ) {
	$type  = in_array( $attrs['type'] ?? 'text', VITRINE_FIELD_TYPES, true ) ? $attrs['type'] : 'text';
	$label = trim( wp_strip_all_tags( (string) ( $attrs['label'] ?? '' ) ) );
	$name  = substr( sanitize_key( str_replace( '-', '_', sanitize_title( (string) ( ( $attrs['name'] ?? '' ) ?: $label ) ) ) ), 0, 40 );
	$opts  = array();
	if ( 'select' === $type ) {
		foreach ( explode( ',', (string) ( $attrs['options'] ?? '' ) ) as $o ) {
			$o = trim( wp_strip_all_tags( $o ) );
			if ( '' !== $o ) {
				$opts[] = $o;
			}
		}
	}
	return array(
		'name'     => $name ?: $type,
		'label'    => $label ?: $type,
		'type'     => $type,
		'required' => ! empty( $attrs['required'] ),
		'options'  => $opts,
	);
}

/** Champs d'un bloc formulaire, à toute profondeur (un champ peut être placé dans un Groupe). */
function vitrine_form_fields( $blocks ) {
	$fields = array();
	foreach ( $blocks as $b ) {
		if ( 'vitrine/form-field' === $b->name ) {
			$f                     = vitrine_field_config( $b->attributes );
			$fields[ $f['name'] ] = $f;
		}
		if ( ! empty( $b->inner_blocks ) ) {
			$fields += vitrine_form_fields( $b->inner_blocks );
		}
	}
	return $fields;
}

/** Jeton signé : configuration en base64 + signature HMAC. */
function vitrine_form_token( array $config ) {
	$data = base64_encode( wp_json_encode( $config ) ); // phpcs:ignore
	return $data . '.' . wp_hash( $data, 'nonce' );
}

function vitrine_form_read_token( $token ) {
	$parts = explode( '.', (string) $token );
	if ( 2 !== count( $parts ) || ! hash_equals( wp_hash( $parts[0], 'nonce' ), $parts[1] ) ) {
		return null;
	}
	$config = json_decode( base64_decode( $parts[0] ), true ); // phpcs:ignore
	return is_array( $config ) && isset( $config['fields'] ) ? $config : null;
}

function vitrine_form_recipient() {
	$email = function_exists( 'vitrine_site_info' ) ? vitrine_site_info( 'email' ) : '';
	return is_email( $email ) ? $email : get_option( 'admin_email' );
}

/**
 * Valide et traite un envoi. Renvoie array( 'ok' => bool, 'message' => string, 'errors' => array ).
 *
 * @param array $data Valeurs reçues (non échappées).
 */
function vitrine_form_process( array $data ) {
	$fail = array( 'ok' => false, 'message' => __( 'L’envoi a échoué. Réessayez dans un instant ou écrivez-nous directement.', 'vitrine-blocks' ), 'errors' => array() );

	$config = vitrine_form_read_token( wp_unslash( $data['vx_token'] ?? '' ) );
	if ( ! $config ) {
		return $fail;
	}
	if ( ! empty( $config['error'] ) ) {
		$fail['message'] = $config['error'];
	}
	// Antispam : champ piège rempli ou envoi trop rapide. Réponse « succès » pour ne rien apprendre au robot.
	$sent_ok = array( 'ok' => true, 'message' => $config['success'] ?? '', 'errors' => array() );
	if ( '' !== trim( (string) ( $data['vx_website'] ?? '' ) ) ) {
		return $sent_ok;
	}
	$started = (int) ( $data['vx_started'] ?? 0 );
	if ( $started && time() - (int) floor( $started / 1000 ) < 3 ) {
		return $sent_ok;
	}
	$ip   = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$rate = 'vx_form_' . md5( $ip );
	$hits = (int) get_transient( $rate );
	if ( $hits >= 5 ) {
		$fail['message'] = __( 'Trop d’envois depuis votre connexion. Réessayez dans quelques minutes.', 'vitrine-blocks' );
		return $fail;
	}

	$values = array();
	$errors = array();
	$reply  = '';
	foreach ( (array) $config['fields'] as $f ) {
		$name = $f['name'];
		$raw  = $data[ $name ] ?? '';
		$raw  = is_array( $raw ) ? '' : wp_unslash( (string) $raw );
		switch ( $f['type'] ) {
			case 'textarea':
				$value = sanitize_textarea_field( $raw );
				break;
			case 'email':
				$value = sanitize_email( $raw );
				break;
			case 'checkbox':
				$value = '' !== $raw ? __( 'Oui', 'vitrine-blocks' ) : '';
				break;
			default:
				$value = sanitize_text_field( $raw );
		}
		$value = mb_substr( $value, 0, 'textarea' === $f['type'] ? 5000 : 300 );
		if ( 'email' === $f['type'] && '' !== trim( $raw ) && ! is_email( trim( $raw ) ) ) {
			$errors[ $name ] = __( 'Saisissez une adresse e-mail valide, par exemple nom@exemple.fr.', 'vitrine-blocks' );
		} elseif ( $f['required'] && '' === $value ) {
			$errors[ $name ] = 'checkbox' === $f['type'] ? __( 'Cochez cette case pour continuer.', 'vitrine-blocks' ) : __( 'Ce champ est obligatoire.', 'vitrine-blocks' );
		} elseif ( 'tel' === $f['type'] && '' !== $value && ! preg_match( '/^[0-9 +().\-]{6,25}$/', $value ) ) {
			$errors[ $name ] = __( 'Saisissez un numéro de téléphone valide.', 'vitrine-blocks' );
		} elseif ( 'select' === $f['type'] && '' !== $value && ! in_array( $value, (array) $f['options'], true ) ) {
			$errors[ $name ] = __( 'Choisissez une option de la liste.', 'vitrine-blocks' );
		}
		if ( 'email' === $f['type'] && ! isset( $errors[ $name ] ) && $value && ! $reply ) {
			$reply = $value;
		}
		$values[ $name ] = array( 'label' => $f['label'], 'value' => $value );
	}
	if ( $errors ) {
		return array( 'ok' => false, 'message' => __( 'Certains champs sont à corriger.', 'vitrine-blocks' ), 'errors' => $errors );
	}
	set_transient( $rate, $hits + 1, 10 * MINUTE_IN_SECONDS );

	$page  = esc_url_raw( wp_unslash( (string) ( $data['vx_page'] ?? '' ) ) );
	$lines = array();
	$html  = '<table>';
	foreach ( $values as $v ) {
		$lines[] = $v['label'] . ' : ' . $v['value'];
		$html   .= '<tr><th>' . esc_html( $v['label'] ) . '</th><td>' . nl2br( esc_html( $v['value'] ) ) . '</td></tr>';
	}
	$html .= '</table>';

	$subject = $config['subject'] ?? __( 'Nouveau message', 'vitrine-blocks' );
	$first   = reset( $values );
	$id      = wp_insert_post( array(
		'post_type'    => 'vitrine_message',
		'post_status'  => 'publish', // type non public : jamais visible en façade
		'post_title'   => wp_strip_all_tags( $subject . ' · ' . ( $first['value'] ?? '' ) ),
		'post_content' => $html,
	) );
	if ( $id && ! is_wp_error( $id ) ) {
		update_post_meta( $id, '_vx_page', $page );
		update_post_meta( $id, '_vx_reply', $reply );
	}

	$headers = array();
	if ( $reply ) {
		$headers[] = 'Reply-To: ' . $reply;
	}
	$body = implode( "\n\n", $lines ) . ( $page ? "\n\n" . __( 'Page :', 'vitrine-blocks' ) . ' ' . $page : '' );
	$mail = wp_mail( vitrine_form_recipient(), '[' . wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) . '] ' . $subject, $body, $headers );
	if ( $id && ! is_wp_error( $id ) ) {
		update_post_meta( $id, '_vx_mail', $mail ? 1 : 0 );
	}
	if ( ! $mail && ( ! $id || is_wp_error( $id ) ) ) {
		return $fail;
	}
	return $sent_ok;
}

/* État dérivé des champs, calculé aussi au rendu serveur (aucune erreur au chargement). */
add_action( 'init', function () {
	wp_interactivity_state( 'vitrine/contact-form', array(
		'fieldError'   => function () {
			$ctx = wp_interactivity_get_context();
			$err = (array) ( $ctx['errors'] ?? array() );
			return (string) ( $err[ $ctx['name'] ?? '' ] ?? '' );
		},
		'fieldInvalid' => function () {
			$ctx = wp_interactivity_get_context();
			$err = (array) ( $ctx['errors'] ?? array() );
			return empty( $err[ $ctx['name'] ?? '' ] ) ? 'false' : 'true';
		},
	) );
} );

/* ---------- Envoi depuis l'API Interactivity ---------- */
add_action( 'rest_api_init', function () {
	register_rest_route( 'vitrine/v1', '/contact', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'callback'            => function ( WP_REST_Request $request ) {
			$result = vitrine_form_process( (array) $request->get_body_params() );
			return new WP_REST_Response( $result, 200 ); // Le résultat est dans « ok » : pas d'erreur réseau affichée.
		},
	) );
} );

/* ---------- Envoi sans JavaScript ---------- */
$vitrine_form_post = function () {
	$result = vitrine_form_process( $_POST ); // phpcs:ignore WordPress.Security.NonceVerification
	$back   = wp_get_referer() ?: home_url( '/' );
	$form   = sanitize_key( wp_unslash( $_POST['vx_form'] ?? '' ) ); // phpcs:ignore
	$back   = add_query_arg( array( 'vx-form' => $form, 'vx-status' => $result['ok'] ? 'sent' : 'error' ), remove_query_arg( array( 'vx-form', 'vx-status' ), $back ) );
	wp_safe_redirect( $back . '#' . $form );
	exit;
};
add_action( 'admin_post_vitrine_contact', $vitrine_form_post );
add_action( 'admin_post_nopriv_vitrine_contact', $vitrine_form_post );

/* ---------- Messages reçus : menu « Messages » de l'administration ---------- */
add_action( 'init', function () {
	register_post_type( 'vitrine_message', array(
		'labels'          => array(
			'name'          => __( 'Messages', 'vitrine-blocks' ),
			'singular_name' => __( 'Message', 'vitrine-blocks' ),
			'all_items'     => __( 'Tous les messages', 'vitrine-blocks' ),
			'edit_item'     => __( 'Message', 'vitrine-blocks' ),
			'not_found'     => __( 'Aucun message pour l’instant.', 'vitrine-blocks' ),
			'search_items'  => __( 'Rechercher', 'vitrine-blocks' ),
		),
		'public'          => false,
		'show_ui'         => true,
		'show_in_rest'    => false,
		'menu_icon'       => 'dashicons-email-alt',
		'menu_position'   => 26,
		'supports'        => array( 'title', 'editor' ),
		'capability_type' => 'post',
		'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
		'map_meta_cap'    => true,
	) );
} );

add_filter( 'manage_vitrine_message_posts_columns', function ( $cols ) {
	return array(
		'cb'        => $cols['cb'] ?? '',
		'title'     => __( 'Message', 'vitrine-blocks' ),
		'vx_reply'  => __( 'Répondre à', 'vitrine-blocks' ),
		'vx_mail'   => __( 'E-mail', 'vitrine-blocks' ),
		'vx_page'   => __( 'Page', 'vitrine-blocks' ),
		'date'      => $cols['date'] ?? __( 'Date', 'vitrine-blocks' ),
	);
} );
add_action( 'manage_vitrine_message_posts_custom_column', function ( $col, $id ) {
	if ( 'vx_reply' === $col ) {
		$r = get_post_meta( $id, '_vx_reply', true );
		echo $r ? '<a href="mailto:' . esc_attr( $r ) . '">' . esc_html( $r ) . '</a>' : '';
	} elseif ( 'vx_mail' === $col ) {
		echo get_post_meta( $id, '_vx_mail', true ) ? esc_html__( 'Envoyé', 'vitrine-blocks' ) : '<strong>' . esc_html__( 'Échec : lire le message ici', 'vitrine-blocks' ) . '</strong>';
	} elseif ( 'vx_page' === $col ) {
		$p = get_post_meta( $id, '_vx_page', true );
		echo $p ? '<a href="' . esc_url( $p ) . '">' . esc_html( wp_parse_url( $p, PHP_URL_PATH ) ?: '/' ) . '</a>' : '';
	}
}, 10, 2 );

/* Lecture seule : le message s'affiche, sans éditeur de contenu. */
add_action( 'edit_form_after_title', function ( $post ) {
	if ( 'vitrine_message' !== $post->post_type ) {
		return;
	}
	echo '<div class="postbox" style="margin-top:16px;padding:8px 16px">' . wp_kses_post( $post->post_content ) . '</div>';
} );
add_action( 'admin_head', function () {
	$screen = get_current_screen();
	if ( $screen && 'vitrine_message' === $screen->post_type ) {
		echo '<style>#postdivrich,#titlediv{display:none}.postbox table th{text-align:left;padding:6px 16px 6px 0;vertical-align:top}</style>';
	}
} );
add_filter( 'use_block_editor_for_post_type', function ( $use, $type ) {
	return 'vitrine_message' === $type ? false : $use;
}, 10, 2 );
