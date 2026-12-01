<?php
/**
 * Theme functions.
 *
 * Senior-developer note:
 * This theme does NOT auto-create WordPress pages and does NOT force custom routes.
 * Create each page manually in WordPress, then choose the matching template.
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Add basic WordPress theme support.
 */
function jmt_theme_setup() {
    add_theme_support( 'title-tag' );
    add_theme_support( 'post-thumbnails' );
}
add_action( 'after_setup_theme', 'jmt_theme_setup' );

/**
 * Hide the admin bar on the front-end so the Webflow layout is not pushed down.
 */
add_filter( 'show_admin_bar', '__return_false' );

/**
 * Remove default WordPress extras that are not needed for this static-style theme.
 */
remove_action( 'wp_head', 'wp_generator' );
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );

/**
 * Helper function used inside templates to build theme asset URLs.
 */
function jmt_asset_url( $path ) {
    return esc_url( get_template_directory_uri() . '/' . ltrim( $path, '/' ) );
}

/**
 * Helper function used inside templates to build site page URLs.
 */
function jmt_page_url( $slug = '' ) {
    return esc_url( home_url( '/' . trim( $slug, '/' ) . ( $slug ? '/' : '' ) ) );
}
