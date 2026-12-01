<?php
/**
 * Theme functions for Nimbus Audio Archive.
 *
 * This file keeps WordPress-specific setup in one place:
 * assets, support flags, and small helpers used by templates.
 */

if (!defined('ABSPATH')) {
    exit;
}

define('NIMBUS_AUDIO_VERSION', '1.0.0');
define('NIMBUS_AUDIO_CDN', 'https://blimp.b-cdn.net/wp-content/themes/theblimp/dist');

require_once get_template_directory() . '/inc/template-tags.php';

/**
 * Keep the static design clean on the front end.
 */
add_action('after_setup_theme', function () {
    add_theme_support('post-thumbnails');
    add_theme_support('html5', array('script', 'style', 'search-form', 'gallery', 'caption'));
    show_admin_bar(false);
});

/**
 * Load the original runtime assets plus the local compatibility files.
 */
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style(
        'nimbus-audio-original-main',
        NIMBUS_AUDIO_CDN . '/styles/main_fd66f174.css',
        array(),
        NIMBUS_AUDIO_VERSION
    );

    wp_enqueue_style(
        'nimbus-audio-local-style',
        get_template_directory_uri() . '/assets/css/style.css',
        array('nimbus-audio-original-main'),
        NIMBUS_AUDIO_VERSION
    );

    wp_enqueue_script(
        'nimbus-audio-original-main',
        NIMBUS_AUDIO_CDN . '/scripts/main_fd66f174.js',
        array(),
        NIMBUS_AUDIO_VERSION,
        true
    );

    wp_add_inline_script(
        'nimbus-audio-original-main',
        'var app = {"environment":"production"};',
        'before'
    );

    wp_enqueue_script(
        'nimbus-audio-local-main',
        get_template_directory_uri() . '/assets/js/main.js',
        array('nimbus-audio-original-main'),
        NIMBUS_AUDIO_VERSION,
        true
    );
}, 20);

/**
 * Remove extra WordPress defaults that can visually affect a pixel-style static layout.
 */
add_action('wp_enqueue_scripts', function () {
    wp_dequeue_style('wp-block-library');
    wp_dequeue_style('wp-block-library-theme');
    wp_dequeue_style('global-styles');
}, 100);
