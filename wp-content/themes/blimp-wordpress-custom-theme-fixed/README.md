# Blimp WordPress Custom Theme - Fixed

No auto pages are created. No front page is auto-set.

Fixes added:
- WordPress enqueue added for original CDN CSS/JS and local CSS/JS.
- Extra wp-fix.css added to prevent raw/white-page state if animations/preloader fail.
- wp_body_open added safely.
- Page templates remain manual.

Manual setup:
1. Upload and activate theme.
2. Create pages manually: Home, Archive, Genres, Artists, Labels.
3. Settings > Reading: set Home manually if needed.
4. Assign templates manually:
   - Archive -> Blimp Archive
   - Genres -> Blimp Genres
   - Artists -> Blimp Artists
   - Labels -> Blimp Labels

Important: The original site images/CSS still use blimp.b-cdn.net URLs because your uploaded ZIP did not include the real image files or compiled main CSS file. Your hosting/browser must allow that CDN for 100% exact visual match.
