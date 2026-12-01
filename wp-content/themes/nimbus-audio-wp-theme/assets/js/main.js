/*
==================================================
Nimbus Audio WordPress theme - main.js
==================================================
Small compatibility helpers for the static design when rendered inside WordPress.
The original animation/runtime file is loaded from the CDN by functions.php.
*/

(function () {
  "use strict";

  function revealArchivePage() {
    if (!document.body || !document.body.classList.contains("archive")) return;

    document.documentElement.classList.add("archive-local-ready");

    var animatedElements = document.querySelectorAll(
      ".js-in, .grid, .grid__item, .site-header, [data-barba='container']"
    );

    animatedElements.forEach(function (el) {
      el.style.opacity = "1";
      el.style.visibility = "visible";
      el.style.transform = "none";
    });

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

  window.addEventListener("load", revealArchivePage);
})();
