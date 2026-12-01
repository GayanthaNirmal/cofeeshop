/* Reportage Page - JavaScript block 4
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

(function () {
  const favicons = {
    light: {
      32: 'https://cdn.prod.website-files.com/68f0d57c588577c0f74716f9/69256a6759d738ccad8f1599_Favicon256.png',
      256: 'https://cdn.prod.website-files.com/68f0d57c588577c0f74716f9/69256a6995ffed749223a13d_Favicon32.png',
      512: 'https://cdn.prod.website-files.com/68f0d57c588577c0f74716f9/695291c927b8e0f645d7e078_light512.png'
    },
    dark: {
      32: 'https://cdn.prod.website-files.com/68f0d57c588577c0f74716f9/695291c93b68f2c636607c28_dark32.png',
      256: 'https://cdn.prod.website-files.com/68f0d57c588577c0f74716f9/695291c9df826ad2440fa6c0_dark256.png',
      512: 'https://cdn.prod.website-files.com/68f0d57c588577c0f74716f9/695291c985820fe8bb20463c_dark512.png'
    }
  };

  function setFavicons() {
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = isDark ? 'dark' : 'light';
    
    document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach(el => el.remove());
    
    const icon32 = document.createElement('link');
    icon32.rel = 'icon';
    icon32.type = 'image/png';
    icon32.sizes = '32x32';
    icon32.href = favicons[theme][32];
    document.head.appendChild(icon32);
    
    const iconApple = document.createElement('link');
    iconApple.rel = 'apple-touch-icon';
    iconApple.sizes = '180x180';
    iconApple.href = favicons[theme][256];
    document.head.appendChild(iconApple);
    
    const icon512 = document.createElement('link');
    icon512.rel = 'icon';
    icon512.type = 'image/png';
    icon512.sizes = '512x512';
    icon512.href = favicons[theme][512];
    document.head.appendChild(icon512);
    
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = isDark ? '#1E1E1C' : '#FFEEC8';
  }

  setFavicons();

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) {
      mq.addEventListener('change', setFavicons);
    } else if (mq.addListener) {
      mq.addListener(setFavicons);
    }
  }
})();
