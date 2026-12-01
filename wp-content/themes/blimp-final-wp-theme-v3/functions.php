<?php
/**
 * Blimp Exact Final V3 functions.
 * All visual CSS is also printed inline inside templates to avoid the plain HTML error.
 */
if (!defined('ABSPATH')) { exit; }

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
});

add_filter('show_admin_bar', '__return_false');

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
        } else {
            $page_ids[$slug] = wp_insert_post(array(
                'post_title'   => $title,
                'post_name'    => $slug,
                'post_status'  => 'publish',
                'post_type'    => 'page',
                'post_content' => '',
            ));
        }
    }
    if (!empty($page_ids['home']) && !is_wp_error($page_ids['home'])) {
        update_option('show_on_front', 'page');
        update_option('page_on_front', (int) $page_ids['home']);
    }
    flush_rewrite_rules();
});

add_filter('template_include', function ($template) {
    if (is_front_page() || is_home()) {
        $front = get_template_directory() . '/front-page.php';
        return file_exists($front) ? $front : $template;
    }
    if (is_page()) {
        $slug = get_post_field('post_name', get_queried_object_id());
        $map = array(
            'archive' => 'page-archive.php',
            'genres'  => 'page-genres.php',
            'artists' => 'page-artists.php',
            'labels'  => 'page-labels.php',
        );
        if (isset($map[$slug])) {
            $file = get_template_directory() . '/' . $map[$slug];
            if (file_exists($file)) { return $file; }
        }
    }
    return $template;
}, 999);
