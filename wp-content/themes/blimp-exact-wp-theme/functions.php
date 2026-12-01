<?php
/**
 * Blimp Exact Static Theme functions.
 *
 * The page templates intentionally keep the supplied HTML almost unchanged.
 * Most CSS/JS is loaded inside each template in the same order as the local preview.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
});

// Hide the WordPress admin bar on the front end so the preview matches the supplied static files.
add_filter('show_admin_bar', '__return_false');

/**
 * Create the needed pages automatically when the theme is activated.
 * This lets /archive/, /genres/, /artists/, and /labels/ resolve to the matching page-*.php files.
 */
add_action('after_switch_theme', function () {
    $pages = array(
        'home'    => 'Home',
        'archive' => 'Archive',
        'genres'  => 'Genres',
        'artists' => 'Artists',
        'labels'  => 'Labels',
    );

    $page_ids = array();

    foreach ($pages as $slug => $title) {
        $existing = get_page_by_path($slug, OBJECT, 'page');

        if ($existing) {
            $page_ids[$slug] = $existing->ID;
            continue;
        }

        $page_ids[$slug] = wp_insert_post(array(
            'post_title'   => $title,
            'post_name'    => $slug,
            'post_status'  => 'publish',
            'post_type'    => 'page',
            'post_content' => '',
        ));
    }

    if (!empty($page_ids['home']) && !is_wp_error($page_ids['home'])) {
        update_option('show_on_front', 'page');
        update_option('page_on_front', (int) $page_ids['home']);
    }
});
