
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
