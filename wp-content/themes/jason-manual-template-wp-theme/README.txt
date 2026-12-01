Jason Manual Template Theme
===========================

This is the simpler manual WordPress theme version.

How it works
------------
- No automatic page creation.
- No custom rewrite/router logic.
- You manually create WordPress pages and choose the correct template.
- Each page template contains the page HTML directly, so it is easier to find and edit content.
- Each page has its own CSS folder and JS folder.

Create these WordPress pages manually
------------------------------------
1. Page title: Work
   Slug: work or leave it as the homepage page
   Template: Work Page

2. Page title: Reportage
   Slug: reportage
   Template: Reportage Page

3. Page title: Archive
   Slug: archive
   Template: Archive Page

4. Page title: About
   Slug: about
   Template: About Page

5. Page title: Contact
   Slug: contact
   Template: Contact Page

Recommended homepage setup
--------------------------
WordPress Dashboard > Settings > Reading:
- Your homepage displays: A static page
- Homepage: choose your Work page

Where to edit files
-------------------
HTML / page content:
- template-work.php
- template-reportage.php
- template-archive.php
- template-about.php
- template-contact.php

CSS:
- assets/css/pages/work/
- assets/css/pages/reportage/
- assets/css/pages/archive/
- assets/css/pages/about/
- assets/css/pages/contact/

JavaScript:
- assets/js/pages/work/
- assets/js/pages/reportage/
- assets/js/pages/archive/
- assets/js/pages/about/
- assets/js/pages/contact/

Important notes
---------------
- The original Webflow external CDN links are preserved.
- Internet connection is required for CDN fonts/images/videos/scripts.
- Do not enable cache/minify/optimization plugins while testing because they can change script order and break animations.
- The original website look is preserved as much as possible; edit carefully.
