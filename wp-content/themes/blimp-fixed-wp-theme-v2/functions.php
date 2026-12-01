<?php
/**
 * Blimp Exact Fixed V2 functions.
 * This theme keeps supplied HTML pages as full templates and adds local critical CSS.
 */
if (!defined('ABSPATH')) { exit; }

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
});

add_filter('show_admin_bar', '__return_false');

function blimp_exact_print_critical_css() {
    $css_file = get_template_directory() . '/assets/css/theme-critical.css';
    $css_url  = get_template_directory_uri() . '/assets/css/theme-critical.css';
    echo "\n<!-- Blimp local critical fallback CSS: prevents the unstyled/white-page problem if CDN assets fail. -->\n";
    if (is_readable($css_file)) {
        echo '<style id="blimp-local-critical-css">' . file_get_contents($css_file) . "</style>\n";
    } else {
        echo '<link rel="stylesheet" href="' . esc_url($css_url) . '">' . "\n";
    }
}

function blimp_exact_print_fallback_js() {
    $js_file = get_template_directory() . '/assets/js/theme-fallback.js';
    echo "\n<!-- Blimp local fallback JS: keeps animation-hidden elements visible. -->\n";
    if (is_readable($js_file)) {
        echo '<script id="blimp-local-fallback-js">' . file_get_contents($js_file) . "</script>\n";
    }
}

// Create required pages and set home page automatically on activation.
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

// Route important slugs directly to their exact template files, even if page template settings are not selected.
add_filter('template_include', function ($template) {
    if (is_front_page()) {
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
}, 99);
