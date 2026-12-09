<?php
/**
 * Onglets (modèle ARIA « Tabs ») : barre role="tablist" générée depuis les titres des onglets,
 * panneaux role="tabpanel". Sous la largeur choisie, la barre laisse place aux en-têtes
 * d'accordéon de chaque onglet (requête de conteneur en CSS, rôles mis à jour par view.js).
 * Sans JavaScript : tous les panneaux restent visibles, chacun sous son titre.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */
$uid    = wp_unique_id( 'vx-tabs-' );
$labels = array();
foreach ( $block->inner_blocks as $inner ) {
	if ( 'vitrine/tab' === $inner->name ) {
		$labels[] = wp_kses( (string) ( $inner->attributes['label'] ?? '' ), array( 'strong' => array(), 'em' => array() ) );
	}
}
if ( ! $labels ) {
	return;
}

/* Numérotation des onglets de ce bloc (data-vx-tab="new" : un bloc Onglets imbriqué a déjà traité les siens). */
$p = new WP_HTML_Tag_Processor( $content );
$i = -1;
while ( $p->next_tag() ) {
	if ( 'SECTION' === $p->get_tag() && 'new' === $p->get_attribute( 'data-vx-tab' ) ) {
		++$i;
		$p->set_attribute( 'data-vx-tab', 'done' );
		$p->set_attribute( 'data-wp-context', wp_json_encode( array( 'i' => $i, 'tab' => "$uid-tab-$i", 'btn' => "$uid-btn-$i" ) ) );
		continue;
	}
	if ( $i < 0 ) {
		continue;
	}
	if ( $p->has_class( 'wp-block-vitrine-tab__toggle' ) && ! $p->get_attribute( 'id' ) ) {
		$p->set_attribute( 'id', "$uid-btn-$i" );
		$p->set_attribute( 'aria-controls', "$uid-panel-$i" );
	} elseif ( $p->has_class( 'wp-block-vitrine-tab__panel' ) && ! $p->get_attribute( 'id' ) ) {
		$p->set_attribute( 'id', "$uid-panel-$i" );
		$p->set_attribute( 'aria-labelledby', "$uid-tab-$i" );
		$p->set_attribute( 'role', 'tabpanel' );
	}
}
$content = $p->get_updated_html();

/* État dérivé déclaré côté serveur pour le rendu des directives (sinon ces attributs seraient retirés). */
$cur = function ( $ctx ) {
	$a = (int) ( $ctx['active'] ?? 0 );
	return $a < 0 ? ( empty( $ctx['narrow'] ) ? 0 : -1 ) : $a;
};
wp_interactivity_state( 'vitrine/tabs', array(
	'selected'   => function () use ( $cur ) { $c = wp_interactivity_get_context(); return empty( $c['narrow'] ) && $cur( $c ) === $c['i'] ? 'true' : 'false'; },
	'tabindex'   => function () use ( $cur ) { $c = wp_interactivity_get_context(); return $cur( $c ) === $c['i'] ? '0' : '-1'; },
	'expanded'   => function () use ( $cur ) { $c = wp_interactivity_get_context(); return $cur( $c ) === $c['i'] ? 'true' : 'false'; },
	'hidden'     => function () use ( $cur ) { $c = wp_interactivity_get_context(); return ! empty( $c['ready'] ) && $cur( $c ) !== $c['i']; },
	'panelRole'  => function () { $c = wp_interactivity_get_context(); return empty( $c['narrow'] ) ? 'tabpanel' : 'region'; },
	'labelledby' => function () { $c = wp_interactivity_get_context(); return empty( $c['narrow'] ) ? $c['tab'] : $c['btn']; },
) );

$collapse = (int) ( $attributes['collapseBelow'] ?? 600 );
$extra    = array( 'class' => 'is-collapse-' . $collapse . ' is-justify-' . sanitize_html_class( $attributes['justify'] ?? 'start' ) );
if ( ! empty( $attributes['anchor'] ) ) {
	$extra['id'] = sanitize_html_class( $attributes['anchor'] );
}
$wrapper  = get_block_wrapper_attributes( $extra );
$context  = array( 'active' => 0, 'ready' => false, 'narrow' => false, 'collapse' => $collapse );
$label    = trim( wp_strip_all_tags( (string) ( $attributes['label'] ?? '' ) ) );
?>
<div <?php echo $wrapper; // phpcs:ignore ?> data-wp-interactive="vitrine/tabs" data-wp-context='<?php echo wp_json_encode( $context, JSON_HEX_APOS ); ?>' data-wp-init="callbacks.init" data-wp-class--is-ready="context.ready" data-wp-class--is-narrow="context.narrow">
	<div class="wp-block-vitrine-tabs__list" role="tablist"<?php echo $label ? ' aria-label="' . esc_attr( $label ) . '"' : ''; ?> data-wp-on--keydown="actions.key">
		<?php foreach ( $labels as $n => $text ) : ?>
			<button type="button" role="tab" class="wp-block-vitrine-tabs__tab" id="<?php echo esc_attr( "$uid-tab-$n" ); ?>" aria-controls="<?php echo esc_attr( "$uid-panel-$n" ); ?>" data-wp-context='<?php echo wp_json_encode( array( 'i' => $n ) ); ?>' data-wp-bind--aria-selected="state.selected" data-wp-bind--tabindex="state.tabindex" data-wp-on--click="actions.select"><span><?php echo $text; // phpcs:ignore ?></span></button>
		<?php endforeach; ?>
	</div>
	<div class="wp-block-vitrine-tabs__panels">
		<?php echo $content; // phpcs:ignore ?>
	</div>
</div>
