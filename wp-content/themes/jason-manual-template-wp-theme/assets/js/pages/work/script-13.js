/* Work Page - JavaScript block 13
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.mobileFilter = (function () {
  const BP = 991;
  let tl = null;
  let initialOrder = null;
  let expanded = false;
  let initializedForMobile = false;
  let isAnimating = false;

  function isMobile() {
    return window.innerWidth <= BP;
  }

  function getBlock() {
    return document.querySelector('.filter-block');
  }

  function getItems() {
    const block = getBlock();
    return block ? Array.from(block.querySelectorAll('.filter-item')) : [];
  }

  function captureInitialOrder() {
    if (initialOrder && initialOrder.length) return;
    const items = getItems();
    if (!items.length) return;
    initialOrder = items.slice();
  }

  function getActiveItem(items) {
    const list = items || getItems();
    if (!list.length) return null;
    let active = list.find(el => el.classList.contains('is--active')) || list[0];
    if (active && !active.classList.contains('is--active')) {
      active.classList.add('is--active');
    }
    return active;
  }

  function reset() {
    const items = getItems();
    if (!items.length) return;
    const block = getBlock();
    if (tl && tl.kill) tl.kill();

    if (block && initialOrder && initialOrder.length) {
      initialOrder.forEach(el => {
        if (el.parentElement === block) {
          block.appendChild(el);
        }
      });
    }

    items.forEach(el => {
      el.style.removeProperty('opacity');
      el.style.removeProperty('transform');
      el.style.removeProperty('transition');
      el.style.removeProperty('will-change');
      el.style.removeProperty('display');
      el.style.removeProperty('position');
      el.style.removeProperty('top');
      el.style.removeProperty('left');
      el.style.removeProperty('width');
    });

    expanded = false;
    isAnimating = false;
  }

  function collapse(immediate = false) {
    if (!isMobile()) {
      reset();
      return;
    }

    if (isAnimating) return;

    const items = getItems();
    if (!items.length) return;
    const block = getBlock();
    if (!block) return;

    captureInitialOrder();
    const active = getActiveItem(items);
    if (!active) return;

    if (tl && tl.kill) tl.kill();

    if (block.firstElementChild !== active) {
      block.insertBefore(active, block.firstElementChild);
    }

    if (immediate || !window.gsap) {
      items.forEach(el => {
        el.style.removeProperty('opacity');
        el.style.removeProperty('transform');
        el.style.removeProperty('transition');
        el.style.removeProperty('will-change');
        el.style.removeProperty('position');
        el.style.removeProperty('top');
        el.style.removeProperty('left');
        el.style.removeProperty('width');
        if (el === active) {
          el.style.display = '';
        } else {
          el.style.display = 'none';
        }
      });
      expanded = false;
      return;
    }

    isAnimating = true;

    const prevRects = new Map();
    items.forEach(el => prevRects.set(el, el.getBoundingClientRect()));

    items.forEach(el => {
      el.style.display = '';
    });

    if (block.firstElementChild !== active) {
      block.insertBefore(active, block.firstElementChild);
    }

    const nextRects = new Map();
    items.forEach(el => nextRects.set(el, el.getBoundingClientRect()));

    items.forEach(el => {
      const prev = prevRects.get(el);
      const next = nextRects.get(el);
      if (!prev || !next) return;
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;

      el.style.transformOrigin = 'top left';
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      el.style.opacity = 1;
    });

    const others = items.filter(el => el !== active);

    tl = gsap.timeline({
      defaults: { duration: 0.35, ease: 'power2.out' },
      onComplete() {
        items.forEach(el => {
          el.style.removeProperty('transform');
          el.style.removeProperty('will-change');
          el.style.removeProperty('transition');
          el.style.removeProperty('opacity');
          el.style.removeProperty('position');
          el.style.removeProperty('top');
          el.style.removeProperty('left');
          el.style.removeProperty('width');
          if (el !== active) {
            el.style.display = 'none';
          } else {
            el.style.display = '';
          }
        });
        expanded = false;
        isAnimating = false;
      }
    });

    tl.to(items, {
      transform: 'translate(0px, 0px)',
      willChange: 'transform,opacity'
    }, 0);

    tl.to(active, { opacity: 1 }, 0);
    if (others.length) {
      tl.to(others, { opacity: 0 }, 0.05);
    }
  }

  function expand() {
    if (!isMobile() || !window.gsap) return;
    if (isAnimating) return;

    const items = getItems();
    if (!items.length) return;
    const block = getBlock();
    if (!block) return;

    captureInitialOrder();
    const active = getActiveItem(items);
    if (!active) return;

    if (tl && tl.kill) tl.kill();

    isAnimating = true;

    if (block.firstElementChild !== active) {
      block.insertBefore(active, block.firstElementChild);
    }

    const others = items.filter(el => el !== active);

    items.forEach(el => {
      el.style.display = '';
    });

    gsap.set(active, { opacity: 1, y: 0, willChange: 'opacity,transform' });
    if (others.length) {
      gsap.set(others, { opacity: 0, y: 10, willChange: 'opacity,transform' });
    }

    tl = gsap.timeline({
      defaults: { duration: 0.25, ease: 'power2.out' },
      onComplete() {
        items.forEach(el => {
          el.style.removeProperty('will-change');
          el.style.removeProperty('transition');
          el.style.removeProperty('transform');
          el.style.removeProperty('opacity');
        });
        expanded = true;
        isAnimating = false;
      }
    });

    if (others.length) {
      tl.to(others, { opacity: 1, y: 0, stagger: 0.03 }, 0);
    }

    expanded = true;
  }

  function selectItem(newActiveEl) {
    if (!isMobile() || !window.gsap) return Promise.resolve();
    if (isAnimating) return Promise.resolve();

    const items = getItems();
    if (!items.length) return Promise.resolve();
    const block = getBlock();
    if (!block) return Promise.resolve();

    const currentActive = getActiveItem(items);
    
    if (newActiveEl === currentActive) {
      collapse();
      return Promise.resolve();
    }

    if (tl && tl.kill) tl.kill();

    isAnimating = true;

    items.forEach(el => el.classList.remove('is--active'));
    newActiveEl.classList.add('is--active');

    const firstRects = new Map();
    items.forEach(el => {
      firstRects.set(el, el.getBoundingClientRect());
    });

    block.insertBefore(newActiveEl, block.firstElementChild);

    const lastRects = new Map();
    items.forEach(el => {
      lastRects.set(el, el.getBoundingClientRect());
    });

    items.forEach(el => {
      const first = firstRects.get(el);
      const last = lastRects.get(el);
      if (!first || !last) return;
      
      const dx = first.left - last.left;
      const dy = first.top - last.top;
      
      gsap.set(el, {
        x: dx,
        y: dy,
        willChange: 'transform, opacity'
      });
    });

    const others = items.filter(el => el !== newActiveEl);

    return new Promise((resolve) => {
      tl = gsap.timeline({
        defaults: { duration: 0.35, ease: 'power2.out' },
        onComplete() {
          items.forEach(el => {
            gsap.set(el, { clearProps: 'x,y,willChange' });
          });
          
          const collapseTl = gsap.timeline({
            onComplete() {
              items.forEach(el => {
                el.style.removeProperty('transform');
                el.style.removeProperty('opacity');
                el.style.removeProperty('will-change');
                if (el !== newActiveEl) {
                  el.style.display = 'none';
                }
              });
              expanded = false;
              isAnimating = false;
              resolve();
            }
          });

          if (others.length) {
            collapseTl.to(others, { 
              opacity: 0, 
              duration: 0.25, 
              ease: 'power2.out'
            }, 0);
          }
        }
      });

      tl.to(items, {
        x: 0,
        y: 0,
        duration: 0.35,
        ease: 'power2.out'
      }, 0);
    });
  }

  function handleResize() {
    if (isMobile()) {
      if (!initializedForMobile) {
        collapse(true);
        initializedForMobile = true;
      }
    } else {
      initializedForMobile = false;
      reset();
    }
  }

  function handleDocumentClick(e) {
    if (!isMobile() || !expanded || isAnimating) return;
    const block = getBlock();
    if (!block) return;
    const target = e.target;
    if (block.contains(target)) return;
    collapse();
  }

  function init() {
    if (typeof window === 'undefined') return;
    captureInitialOrder();

    if (isMobile()) {
      collapse(true);
      initializedForMobile = true;
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('click', handleDocumentClick, true);
  }

  function isExpandedState() {
    return expanded;
  }
  
  function isAnimatingState() {
    return isAnimating;
  }

  return {
    init,
    collapse,
    expand,
    selectItem,
    isExpanded: isExpandedState,
    isAnimating: isAnimatingState
  };
})();

if (ProjectApp.mobileFilter && typeof ProjectApp.mobileFilter.init === 'function') {
  ProjectApp.mobileFilter.init();
}
