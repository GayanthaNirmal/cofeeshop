<?php
/**
 * Basic fallback page template.
 *
 * Create WordPress pages with slugs archive/genres/artists/labels to use the
 * automatic page-{slug}.php files, or assign the named templates manually.
 */
global $nimbus_audio_page_key;
$nimbus_audio_page_key = is_front_page() ? 'home' : get_post_field('post_name', get_queried_object_id());
get_header();
?>
<main id="main" class="main" data-barba="container" data-barba-namespace="<?php echo esc_attr(nimbus_audio_current_page()); ?>">
  <section class="container-fluid" style="padding-top: 160px;">
    <?php while (have_posts()) : the_post(); ?>
      <h1 class="display display--3 text-uppercase"><?php the_title(); ?></h1>
      <div class="content-single"><?php the_content(); ?></div>
    <?php endwhile; ?>
  </section>
</main>
<?php get_footer(); ?>
