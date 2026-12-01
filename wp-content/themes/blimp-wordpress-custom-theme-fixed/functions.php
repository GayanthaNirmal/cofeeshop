<?php
/**
 * Blimp Custom Theme functions.
 * No auto page creation. No auto front-page setting.
 */

if (!defined('ABSPATH')) {
    exit;
}

function blimp_custom_theme_setup() {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', array('search-form', 'gallery', 'caption', 'style', 'script'));
}
add_action('after_setup_theme', 'blimp_custom_theme_setup');

function blimp_custom_theme_asset_uri($path = '') {
    return esc_url(get_template_directory_uri() . '/' . ltrim($path, '/'));
}

/**
 * Load the exact original Blimp assets plus local extracted/fix assets through WordPress.
 * The page templates also keep their original asset tags, but enqueueing here makes
 * the theme safer when WordPress/plugins alter the document head.
 */
function blimp_custom_theme_enqueue_assets() {
    $theme_version = '1.0.2';

    wp_enqueue_style(
        'blimp-original-main',
        'https://blimp.b-cdn.net/wp-content/themes/theblimp/dist/styles/main_fd66f174.css',
        array(),
        'fd66f174'
    );

    wp_enqueue_style(
        'blimp-local-style',
        get_template_directory_uri() . '/assets/css/style.css',
        array('blimp-original-main'),
        $theme_version
    );

    wp_enqueue_style(
        'blimp-wp-fix',
        get_template_directory_uri() . '/assets/css/wp-fix.css',
        array('blimp-original-main', 'blimp-local-style'),
        $theme_version
    );

    wp_enqueue_script(
        'blimp-original-main',
        'https://blimp.b-cdn.net/wp-content/themes/theblimp/dist/scripts/main_fd66f174.js',
        array(),
        'fd66f174',
        true
    );

    wp_enqueue_script(
        'blimp-local-main',
        get_template_directory_uri() . '/assets/js/main.js',
        array('blimp-original-main'),
        $theme_version,
        true
    );
}
add_action('wp_enqueue_scripts', 'blimp_custom_theme_enqueue_assets', 1);
