<?php
/**
 * Shared site header.
 */
$config = nimbus_audio_page_config();
?>
<!doctype html>
<html lang="en-US">
  <head>
  <meta charset="utf-8">
  <meta http-equiv="x-ua-compatible" content="ie=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
  <link rel="icon" type="image/svg+xml" href="https://blimp.b-cdn.net/wp-content/themes/theblimp/dist/images/favicon_9263d6e7.svg">
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-2T57BR1NK2"></script>
  <script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-2T57BR1NK2');
  </script>
  <meta name='robots' content='index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' />
  <title><?php echo esc_html($config['title']); ?></title>
  <?php if (!empty($config['description'])) : ?>
  <meta name="description" content="<?php echo esc_attr($config['description']); ?>" />
  <?php endif; ?>
  <link rel='preconnect' href='https://blimp.b-cdn.net' />
  <?php wp_head(); ?>
  </head>
  <body data-barba="wrapper" class="<?php echo esc_attr($config['body']); ?>">
    <header id="site-header" class="site-header container-fluid display display--b text-uppercase js-in" data-component="SiteHeader">
      <a href="<?php echo esc_url(home_url('/')); ?>" class="d-block site-header__l">
        <div class="site-header__brand display--brand">
          <span class="position-relative">
            THE
            <span class="site-header__tagline lead lead--2 crops-h">
              s oo n o ver ba balu ma
            </span>
          </span>
          <span>BLIMP</span>
        </div>
        <div class="d-md-none text-center">
          <span class="site-header__tagline-m lead lead--2 crops-h position-relative text-center">
            s oo n o ver ba balu ma
          </span>
        </div>
      </a>
      <div class="row align-items-center lead lead--1">
        <div class="col-md-6">
          <ul id="menu-primary-navigation" class="site-header__menu-list nav">
            <?php
            nimbus_audio_nav_item('home', 'Home', '/');
            nimbus_audio_nav_item('archive', 'Archive', '/archive/');
            nimbus_audio_nav_item('genres', 'Genres', '/genres/', ' data-barba-prevent="self"');
            nimbus_audio_nav_item('artists', 'Artists', '/artists/');
            nimbus_audio_nav_item('labels', 'Labels', '/labels/');
            nimbus_audio_nav_item('years', 'Years', '/years/');
            nimbus_audio_nav_item('locales', 'Locales', '/locations/');
            ?>
          </ul>
        </div>
        <div class="col-md-6 text-lg-right d-flex justify-content-center justify-content-md-end">
          <div class="last-updated text-lg-right">
            Last Updated: <time datetime="2026-04-15">15/04/2026</time>
          </div>
          <div class="s-links d-flex">
            <a href="https://www.instagram.com/blimp_gr/" target="_blank">IG</a>
            <a href="https://www.mixcloud.com/blimp_gr" target="_blank">MX</a>
          </div>
        </div>
      </div>
    </header>
