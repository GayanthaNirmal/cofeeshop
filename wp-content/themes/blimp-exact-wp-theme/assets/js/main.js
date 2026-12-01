/*
==================================================
Blimp local project - main.js
==================================================
This single JS file contains all executable inline JavaScript extracted from the uploaded pages.
The original external theme JS is still loaded from the CDN in the HTML files.
*/

/* ==================================================
   index.html: script block
   Moved from original inline <script> tag.
   ================================================== */
window.dataLayer = window.dataLayer || [];
	function gtag(){dataLayer.push(arguments);}
	gtag('js', new Date());

	gtag('config', 'G-2T57BR1NK2');

/* ==================================================
   index.html: sage/main.js-js-extra
   Moved from original inline <script> tag.
   ================================================== */
var app = {"environment":"production"};
//# sourceURL=sage%2Fmain.js-js-extra

/* ===== Fixed Archive page fallback added ===== */
/* ==========================================================
   Archive page local fallback JavaScript
   ----------------------------------------------------------
   Purpose:
   This file does not rebuild the original site's animations.
   It only prevents localhost preview from staying white if the
   original WordPress theme animation/preloader script fails.
   ========================================================== */

(function () {
  "use strict";

  function revealArchivePage() {
    // Run this only for the Archive page.
    if (!document.body || !document.body.classList.contains("archive")) return;

    // Add a helper class for debugging/custom targeting if needed.
    document.documentElement.classList.add("archive-local-ready");

    // Force common animated elements to become visible.
    var animatedElements = document.querySelectorAll(
      ".js-in, .grid, .grid__item, .site-header, [data-barba='container']"
    );

    animatedElements.forEach(function (el) {
      el.style.opacity = "1";
      el.style.visibility = "visible";
      el.style.transform = "none";
    });

    // Remove or hide the preloader if it remains above the page.
    var preloaders = document.querySelectorAll(".preloader, [data-component='Preloader']");
    preloaders.forEach(function (preloader) {
      preloader.style.opacity = "0";
      preloader.style.visibility = "hidden";
      preloader.style.pointerEvents = "none";
      preloader.style.display = "none";
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", revealArchivePage);
  } else {
    revealArchivePage();
  }

  // Run once more after external theme scripts finish loading.
  window.addEventListener("load", revealArchivePage);
})();

