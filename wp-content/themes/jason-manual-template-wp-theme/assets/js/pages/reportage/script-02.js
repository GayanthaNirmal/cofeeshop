/* Reportage Page - JavaScript block 2
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

(function() {
  const STORAGE_KEY = 'decorOffsets_v3';
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved.left === 'number') {
      document.documentElement.setAttribute('data-decor-continuing', '1');
      document.documentElement.style.setProperty('--decor-left-offset', saved.left + 'px');
      document.documentElement.style.setProperty('--decor-right-offset', saved.right + 'px');
    } else {
      document.documentElement.setAttribute('data-decor-continuing', '0');
    }
  } catch (e) {
    document.documentElement.setAttribute('data-decor-continuing', '0');
  }
})();
