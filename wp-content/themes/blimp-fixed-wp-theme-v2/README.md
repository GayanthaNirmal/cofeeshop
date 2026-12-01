Blimp Exact Fixed V2 WordPress Theme

Install:
1. WordPress Dashboard > Appearance > Themes > Add New > Upload Theme.
2. Upload blimp-fixed-wp-theme-v2.zip and activate.
3. Go to Settings > Reading and confirm Homepage is set to Home.
4. Open /, /archive/, /genres/, /artists/, /labels/.

Fix in this version:
- The previous version relied too much on the external CDN CSS. If that CSS failed, the site appeared as plain HTML.
- This version keeps the original CDN CSS but also injects a local critical CSS fallback directly into the page head.
- It also injects small fallback JS to make .js-in / .gl-plane animated elements visible if the original JS fails.

Notes:
- External album images still come from the original CDN URLs in the supplied source.
- For 100% offline use, those image/CDN assets must be downloaded separately and paths replaced.
