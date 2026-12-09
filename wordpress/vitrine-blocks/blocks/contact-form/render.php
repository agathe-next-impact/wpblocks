<?php
/**
 * Formulaire de contact. Les champs (blocs Champ) et le bouton d'envoi (bloc Bouton natif,
 * type « submit ») sont des blocs internes ; la disposition est la mise en page Grille native.
 * Sans JavaScript, le formulaire est envoyé à admin-post.php et la page affiche le résultat.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */
$uid    = ! empty( $attributes['anchor'] ) ? sanitize_html_class( $attributes['anchor'] ) : wp_unique_id( 'vx-form-' );
$fields = vitrine_form_fields( $block->inner_blocks );
$token  = vitrine_form_token( array(
	'fields'  => array_values( $fields ),
	'subject' => wp_strip_all_tags( $attributes['subject'] ?? '' ),
	'success' => wp_strip_all_tags( $attributes['successText'] ?? '' ),
	'error'   => wp_strip_all_tags( $attributes['errorText'] ?? '' ),
) );
// Retour d'un envoi sans JavaScript (paramètres d'URL ajoutés par admin-post.php).
$back   = isset( $_GET['vx-form'] ) && sanitize_key( wp_unslash( $_GET['vx-form'] ) ) === $uid ? sanitize_key( wp_unslash( $_GET['vx-status'] ?? '' ) ) : ''; // phpcs:ignore
$context = array(
	'endpoint'   => esc_url_raw( rest_url( 'vitrine/v1/contact' ) ),
	'ready'      => false,
	'sending'    => false,
	'sent'       => 'sent' === $back,
	'failed'     => 'error' === $back,
	'message'    => 'error' === $back ? wp_strip_all_tags( $attributes['errorText'] ?? '' ) : '',
	'errors'     => (object) array(),
	'started'    => 0,
	'sendingMsg' => __( 'Envoi en cours…', 'vitrine-blocks' ),
	'fixMsg'     => __( 'Certains champs sont à corriger.', 'vitrine-blocks' ),
	'errorMsg'   => wp_strip_all_tags( $attributes['errorText'] ?? '' ),
);
$wrapper = get_block_wrapper_attributes( array(
	'id'     => $uid,
	'action' => esc_url( admin_url( 'admin-post.php' ) ),
	'method' => 'post',
	'class'  => 'sent' === $back ? 'is-sent' : '',
) );
?>
<form <?php echo $wrapper; ?> data-wp-interactive="vitrine/contact-form" <?php echo wp_interactivity_data_wp_context( $context ); ?> data-wp-init="callbacks.init" data-wp-on--submit="actions.submit" data-wp-bind--novalidate="context.ready" data-wp-bind--aria-busy="context.sending" data-wp-class--is-sent="context.sent" data-wp-class--is-sending="context.sending" data-wp-on--input="actions.revalidate" data-wp-on--change="actions.revalidate">
	<input type="hidden" name="action" value="vitrine_contact">
	<input type="hidden" name="vx_form" value="<?php echo esc_attr( $uid ); ?>">
	<input type="hidden" name="vx_token" value="<?php echo esc_attr( $token ); ?>">
	<input type="hidden" name="vx_page" value="<?php echo esc_url( get_permalink() ?: home_url( add_query_arg( array() ) ) ); ?>">
	<input type="hidden" name="vx_started" value="" data-wp-bind--value="context.started">
	<div class="wp-block-vitrine-contact-form__hp" aria-hidden="true"><label><?php esc_html_e( 'Ne pas remplir', 'vitrine-blocks' ); ?> <input type="text" name="vx_website" value="" tabindex="-1" autocomplete="off"></label></div>
	<?php echo $content; // phpcs:ignore ?>
	<p class="wp-block-vitrine-contact-form__status" role="status" data-wp-text="context.message" data-wp-class--is-error="context.failed"><?php echo esc_html( $context['message'] ); ?></p>
	<div class="wp-block-vitrine-contact-form__success" tabindex="-1"<?php echo 'sent' === $back ? '' : ' hidden'; ?> data-wp-bind--hidden="!context.sent">
		<p class="wp-block-vitrine-contact-form__success-title"><?php echo esc_html( $attributes['successTitle'] ?? '' ); ?></p>
		<p><?php echo esc_html( $attributes['successText'] ?? '' ); ?></p>
	</div>
</form>
