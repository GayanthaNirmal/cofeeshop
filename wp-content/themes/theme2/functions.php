<?php
function brewed_scripts() {
    wp_enqueue_style( 'brewed-style', get_stylesheet_uri() );
    wp_enqueue_style( 'brewed-main', get_template_directory_uri() . '/assets/css/main.css', array(), '1.0' );
    
    // GSAP
    wp_enqueue_script( 'gsap', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js', array(), null, true );
    wp_enqueue_script( 'scrolltrigger', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js', array('gsap'), null, true );
    
    // Custom JS
    wp_enqueue_script( 'brewed-main-js', get_template_directory_uri() . '/assets/js/main.js', array('gsap', 'scrolltrigger'), '1.0', true );
}
add_action( 'wp_enqueue_scripts', 'brewed_scripts' );
?>
