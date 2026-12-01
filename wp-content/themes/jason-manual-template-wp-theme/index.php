<?php
/**
 * Fallback template.
 * If no page template is chosen, WordPress loads this simple fallback.
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}
?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo( 'charset' ); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
    <main style="padding:40px;font-family:Arial,sans-serif;line-height:1.6;">
        <h1>Jason Manual Template Theme</h1>
        <p>Create a WordPress page and choose one of the custom templates: Work, Reportage, Archive, About, or Contact.</p>
    </main>
    <?php wp_footer(); ?>
</body>
</html>
