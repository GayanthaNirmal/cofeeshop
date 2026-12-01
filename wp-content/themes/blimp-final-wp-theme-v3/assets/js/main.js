
(function(){
  function blimpV3Ready(){
    document.documentElement.classList.add('blimp-v3-ready');
    document.querySelectorAll('.js-in,.g-i,.gl-plane,.c-panel,[data-barba="container"],.main,.main__inner,.homepage-grid,.grid,.genres,.artists,.labels').forEach(function(el){
      el.style.opacity='1'; el.style.visibility='visible'; el.style.transform='none';
    });
    document.querySelectorAll('.preloader,[data-component="Preloader"]').forEach(function(el){
      el.style.display='none'; el.style.opacity='0'; el.style.visibility='hidden'; el.style.pointerEvents='none';
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', blimpV3Ready); else blimpV3Ready();
  window.addEventListener('load', blimpV3Ready);
  setTimeout(blimpV3Ready, 500);
  setTimeout(blimpV3Ready, 1500);
})();


/* BLIMP EXACT FIXED V2 - small fallback JS only. It makes animated elements visible if the original animation bundle does not load. */
(function(){
  function ready(fn){ if(document.readyState !== 'loading'){fn();} else {document.addEventListener('DOMContentLoaded', fn);} }
  ready(function(){
    document.documentElement.classList.add('is-loaded');
    document.body.classList.add('is-loaded');
    document.querySelectorAll('.js-in,.g-i,.gl-plane,.c-panel').forEach(function(el){
      el.style.opacity = '1';
      el.style.visibility = 'visible';
      el.style.transform = 'none';
    });
  });
})();
