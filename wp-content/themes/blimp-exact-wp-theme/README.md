# Blimp Exact Static WordPress Theme

This is an installable WordPress theme converted from the supplied static/local HTML pages.

## Included templates
- `front-page.php` — Home page
- `page-archive.php` — Archive page with the white-screen fallback fix
- `page-genres.php` — Genres page
- `page-artists.php` — Artists page
- `page-labels.php` — Labels page

## Install
1. Go to WordPress Dashboard → Appearance → Themes → Add New → Upload Theme.
2. Upload `blimp-exact-wp-theme.zip`.
3. Activate the theme.
4. The theme tries to auto-create pages: Home, Archive, Genres, Artists, Labels.
5. If pages are not created automatically, create pages with these exact slugs:
   - `/archive/`
   - `/genres/`
   - `/artists/`
   - `/labels/`
6. Set Settings → Reading → Your homepage displays → A static page → Home.

## Important
The original design depends on external CDN CSS/JS/images from `blimp.b-cdn.net`, so internet connection is required for the exact preview.
Only WordPress-required routing/assets paths were changed.
