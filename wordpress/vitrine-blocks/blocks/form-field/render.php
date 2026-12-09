<?php
/**
 * Champ du formulaire de contact. Étiquette liée (for/id), message d'erreur relié au champ
 * (aria-describedby, aria-invalid), autocomplétion selon le type.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */
$f     = vitrine_field_config( $attributes );
$id    = wp_unique_id( 'vx-field-' );
$err   = $id . '-err';
$label = wp_kses( (string) ( $attributes['label'] ?? '' ), array( 'a' => array( 'href' => true, 'target' => true, 'rel' => true ), 'strong' => array(), 'em' => array(), 'br' => array() ) );
$label = '' !== trim( wp_strip_all_tags( $label ) ) ? $label : esc_html( $f['label'] );
$req   = $f['required'] ? ' required' : '';
$mark  = $f['required'] ? '<span class="wp-block-vitrine-form-field__req" aria-hidden="true">*</span>' : '';
$ph    = '' !== ( $attributes['placeholder'] ?? '' ) ? ' placeholder="' . esc_attr( $attributes['placeholder'] ) . '"' : '';
$auto  = array( 'email' => 'email', 'tel' => 'tel' )[ $f['type'] ] ?? ( in_array( $f['name'], array( 'nom', 'name', 'nom_prenom', 'prenom_nom' ), true ) ? 'name' : '' );
$common = sprintf(
	' id="%1$s" name="%2$s" aria-describedby="%3$s" data-wp-bind--aria-invalid="state.fieldInvalid"%4$s',
	esc_attr( $id ), esc_attr( $f['name'] ), esc_attr( $err ), $req
);
$wrapper = get_block_wrapper_attributes( array( 'class' => 'is-type-' . $f['type'] ) );
?>
<div <?php echo $wrapper; ?> <?php echo wp_interactivity_data_wp_context( array( 'name' => $f['name'] ) ); ?>>
<?php if ( 'checkbox' === $f['type'] ) : ?>
	<input type="checkbox" value="1"<?php echo $common; // phpcs:ignore ?>>
	<label for="<?php echo esc_attr( $id ); ?>"><?php echo $label . $mark; // phpcs:ignore ?></label>
<?php else : ?>
	<label for="<?php echo esc_attr( $id ); ?>"><?php echo $label . $mark; // phpcs:ignore ?></label>
	<?php if ( 'textarea' === $f['type'] ) : ?>
	<textarea rows="5"<?php echo $common . $ph; // phpcs:ignore ?>></textarea>
	<?php elseif ( 'select' === $f['type'] ) : ?>
	<select<?php echo $common; // phpcs:ignore ?>>
		<option value=""><?php echo esc_html( $attributes['placeholder'] ?? '' ?: __( 'Choisir…', 'vitrine-blocks' ) ); ?></option>
		<?php foreach ( $f['options'] as $o ) : ?>
		<option value="<?php echo esc_attr( $o ); ?>"><?php echo esc_html( $o ); ?></option>
		<?php endforeach; ?>
	</select>
	<?php else : ?>
	<input type="<?php echo esc_attr( $f['type'] ); ?>"<?php echo $common . $ph . ( $auto ? ' autocomplete="' . esc_attr( $auto ) . '"' : '' ); // phpcs:ignore ?>>
	<?php endif; ?>
<?php endif; ?>
	<p id="<?php echo esc_attr( $err ); ?>" class="wp-block-vitrine-form-field__error" hidden data-wp-bind--hidden="!state.fieldError" data-wp-text="state.fieldError"></p>
</div>
