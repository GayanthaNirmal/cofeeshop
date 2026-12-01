/* Reportage Page - JavaScript block 12
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

CustomEase.create("mainEase", "0.65, 0, 0, 1");
CustomEase.create("headingHoverEase", "0.75, 0, 0.25, 1");
CustomEase.create("transitionEase", "0.75, 0, 0, 1");

ProjectApp.transitionModule = (function() {
    const STORAGE_KEY = 'decorOffsets_v3';
    const TRANSITION_DURATION = 1350;
    const DECOR_SPEED = 0.02;
    const DECOR_FRICTION = 0.85;
    const DECOR_STEP_ANIM = 200;
    
    const MENU_STEP_1_DURATION = 1200;
    const MENU_STEP_2_DURATION = 800;
    const MENU_PAUSE = 10;
    const MENU_STEP_1_AMOUNT = 80;
	const MENU_STEP_2_AMOUNT = 40;
    
    const DESKTOP_BREAKPOINT = 992;

    const state = {
        isTransitioning: false,
        blockAlignmentState: 'initial',
        leftOffset: 0,
        rightOffset: 0,
        wheelDelta: 0,
        leftRange: 0,
        rightRange: 0,
        touchStartY: 0,
        lastTouchY: 0,
        menuOpen: false,
        menuAnimating: false,
        menuOffsetLeft: 0,
        menuOffsetRight: 0,
        decorInitialized: false
    };

    let transitionBlocks = null;
    let leftInner = null;
    let rightInner = null;
    let decorWrapper = null;
    let menuButton = null;

    function isDesktop() {
        return window.innerWidth >= DESKTOP_BREAKPOINT;
    }

    function setBlockAlignments() {
        if (!transitionBlocks) return;
        transitionBlocks.forEach((block, index) => {
            if (!isDesktop()) {
                block.style.alignSelf = 'flex-start';
            } else if (state.blockAlignmentState === 'initial') {
                block.style.alignSelf = index % 2 === 0 ? 'flex-end' : 'flex-start';
            } else {
                block.style.alignSelf = index % 2 === 0 ? 'flex-start' : 'flex-end';
            }
        });
    }

    function swapBlockAlignments() {
        if (!isDesktop()) return;
        state.blockAlignmentState = state.blockAlignmentState === 'initial' ? 'swapped' : 'initial';
        setBlockAlignments();
    }

    function animateBlocksOut() {
        if (!transitionBlocks || !transitionBlocks.length) return Promise.resolve();
        
        transitionBlocks.forEach(block => {
            gsap.set(block, { clearProps: 'height' });
        });
        setBlockAlignments();

        return new Promise(resolve => {
            gsap.timeline({
                onComplete: () => {
                    swapBlockAlignments();
                    resolve();
                }
            }).fromTo(transitionBlocks,
                { height: '0%' },
                { height: '100%', duration: TRANSITION_DURATION / 1000, ease: 'transitionEase' }
            );
        });
    }

    function animateBlocksIn() {
        if (!transitionBlocks || !transitionBlocks.length) return Promise.resolve();

        return new Promise(resolve => {
            gsap.timeline({
                onComplete: () => {
                    swapBlockAlignments();
                    resolve();
                }
            }).fromTo(transitionBlocks,
                { height: '100%' },
                { height: '0%', duration: TRANSITION_DURATION / 1000, ease: 'transitionEase' }
            );
        });
    }

    function getStepHeight(items) {
        if (!items || !items.length) return 1;
        if (items.length < 2) {
            const r = items[0].getBoundingClientRect();
            return r.height || 1;
        }
        const r1 = items[0].getBoundingClientRect();
        const r2 = items[1].getBoundingClientRect();
        return Math.abs(r2.top - r1.top) || r1.height || 1;
    }

    function saveDecorOffsets() {
        try {
            if (state.leftRange > 0 && Math.abs(state.leftOffset) > state.leftRange) {
                state.leftOffset = state.leftOffset % state.leftRange;
            }
            if (state.rightRange > 0 && Math.abs(state.rightOffset) > state.rightRange) {
                state.rightOffset = state.rightOffset % state.rightRange;
            }
            
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
                left: state.leftOffset,
                right: state.rightOffset
            }));
        } catch (e) {}
    }

    function loadDecorOffsets() {
        try {
            const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
            if (saved) {
                if (typeof saved.left === 'number') state.leftOffset = saved.left;
                if (typeof saved.right === 'number') state.rightOffset = saved.right;
                return true;
            }
        } catch (e) {}
        return false;
    }

    function applyDecorWrap() {
        if (state.leftRange > 0 && Math.abs(state.leftOffset) > state.leftRange) {
            state.leftOffset = state.leftOffset % state.leftRange;
        }
        if (state.rightRange > 0 && Math.abs(state.rightOffset) > state.rightRange) {
            state.rightOffset = state.rightOffset % state.rightRange;
        }
    }

    function decorLoop() {
        if (state.isTransitioning || state.menuAnimating || !leftInner || !rightInner) return;

        state.leftOffset += state.wheelDelta * DECOR_SPEED;
        state.rightOffset -= state.wheelDelta * DECOR_SPEED;

        state.wheelDelta *= DECOR_FRICTION;
        if (Math.abs(state.wheelDelta) < 0.01) state.wheelDelta = 0;

        applyDecorWrap();

        leftInner.style.transform = `translateY(${state.leftOffset}px)`;
        rightInner.style.transform = `translateY(${state.rightOffset}px)`;

        requestAnimationFrame(decorLoop);
    }

    function handleTouchStart(e) {
        if (state.isTransitioning || state.menuAnimating) return;
        const touch = e.touches[0];
        state.touchStartY = touch.clientY;
        state.lastTouchY = touch.clientY;
    }

    function handleTouchMove(e) {
        if (state.isTransitioning || state.menuAnimating) return;
        const touch = e.touches[0];
        const deltaY = state.lastTouchY - touch.clientY;
        state.wheelDelta += deltaY * 2;
        state.lastTouchY = touch.clientY;
    }

    function handleTouchEnd() {
        state.touchStartY = 0;
        state.lastTouchY = 0;
    }

    function animateMenuOpen() {
        if (!leftInner || !rightInner || state.menuAnimating) return Promise.resolve();
        
        state.menuAnimating = true;
        state.wheelDelta = 0;
        
        const startLeft = state.leftOffset;
        const startRight = state.rightOffset;
        
        return new Promise(resolve => {
            gsap.to(leftInner, {
                y: startLeft + MENU_STEP_1_AMOUNT,
                duration: MENU_STEP_1_DURATION / 1000,
                ease: 'transitionEase',
                onUpdate: function() {
                    state.leftOffset = gsap.getProperty(leftInner, 'y');
                }
            });
            gsap.to(rightInner, {
                y: startRight - MENU_STEP_1_AMOUNT,
                duration: MENU_STEP_1_DURATION / 1000,
                ease: 'transitionEase',
                onUpdate: function() {
                    state.rightOffset = gsap.getProperty(rightInner, 'y');
                }
            });
            
            gsap.delayedCall((MENU_STEP_1_DURATION + MENU_PAUSE) / 1000, () => {
                gsap.to(leftInner, {
                    y: startLeft + MENU_STEP_1_AMOUNT + MENU_STEP_2_AMOUNT,
                    duration: MENU_STEP_2_DURATION / 1000,
                    ease: 'transitionEase',
                    onUpdate: function() {
                        state.leftOffset = gsap.getProperty(leftInner, 'y');
                    },
                    onComplete: () => {
                        state.menuOffsetLeft = MENU_STEP_1_AMOUNT + MENU_STEP_2_AMOUNT;
                        state.menuOffsetRight = -(MENU_STEP_1_AMOUNT + MENU_STEP_2_AMOUNT);
                        state.menuAnimating = false;
                        state.menuOpen = true;
                        saveDecorOffsets();
                        requestAnimationFrame(decorLoop);
                        resolve();
                    }
                });
                gsap.to(rightInner, {
                    y: startRight - MENU_STEP_1_AMOUNT - MENU_STEP_2_AMOUNT,
                    duration: MENU_STEP_2_DURATION / 1000,
                    ease: 'transitionEase',
                    onUpdate: function() {
                        state.rightOffset = gsap.getProperty(rightInner, 'y');
                    }
                });
            });
        });
    }

    function animateMenuClose() {
        if (!leftInner || !rightInner || state.menuAnimating) return Promise.resolve();
        
        state.menuAnimating = true;
        state.wheelDelta = 0;
        
        const startLeft = state.leftOffset;
        const startRight = state.rightOffset;
        
        return new Promise(resolve => {
            gsap.to(leftInner, {
                y: startLeft - MENU_STEP_2_AMOUNT,
                duration: MENU_STEP_2_DURATION / 1000,
                ease: 'transitionEase',
                onUpdate: function() {
                    state.leftOffset = gsap.getProperty(leftInner, 'y');
                }
            });
            gsap.to(rightInner, {
                y: startRight + MENU_STEP_2_AMOUNT,
                duration: MENU_STEP_2_DURATION / 1000,
                ease: 'transitionEase',
                onUpdate: function() {
                    state.rightOffset = gsap.getProperty(rightInner, 'y');
                }
            });
            
            gsap.delayedCall((MENU_STEP_2_DURATION + MENU_PAUSE) / 1000, () => {
                gsap.to(leftInner, {
                    y: startLeft - MENU_STEP_2_AMOUNT - MENU_STEP_1_AMOUNT,
                    duration: MENU_STEP_1_DURATION / 1000,
                    ease: 'transitionEase',
                    onUpdate: function() {
                        state.leftOffset = gsap.getProperty(leftInner, 'y');
                    },
                    onComplete: () => {
                        state.menuOffsetLeft = 0;
                        state.menuOffsetRight = 0;
                        state.menuAnimating = false;
                        state.menuOpen = false;
                        saveDecorOffsets();
                        requestAnimationFrame(decorLoop);
                        resolve();
                    }
                });
                gsap.to(rightInner, {
                    y: startRight + MENU_STEP_2_AMOUNT + MENU_STEP_1_AMOUNT,
                    duration: MENU_STEP_1_DURATION / 1000,
                    ease: 'transitionEase',
                    onUpdate: function() {
                        state.rightOffset = gsap.getProperty(rightInner, 'y');
                    }
                });
            });
        });
    }

    function handleMenuButtonClick() {
        if (state.isTransitioning || state.menuAnimating) return;
        
        if (state.menuOpen) {
            animateMenuClose();
        } else {
            animateMenuOpen();
        }
    }

    function animateDecorOut() {
        if (!leftInner || !rightInner) return Promise.resolve();

        state.wheelDelta = 0;
        
        gsap.killTweensOf([leftInner, rightInner]);
        state.menuAnimating = false;

        applyDecorWrap();

        const targetLeft = state.leftOffset + DECOR_STEP_ANIM;
        const targetRight = state.rightOffset - DECOR_STEP_ANIM;

        state.leftOffset = targetLeft;
        state.rightOffset = targetRight;
        
        applyDecorWrap();
        
        saveDecorOffsets();

        leftInner.style.transition = `transform ${TRANSITION_DURATION}ms ease`;
        rightInner.style.transition = `transform ${TRANSITION_DURATION}ms ease`;
        leftInner.style.transform = `translateY(${state.leftOffset}px)`;
        rightInner.style.transform = `translateY(${state.rightOffset}px)`;

        return Promise.resolve();
    }

    function animateDecorIn() {
        if (!leftInner || !rightInner) return Promise.resolve();

        const hasSaved = loadDecorOffsets();
        const isContinuing = document.documentElement.getAttribute('data-decor-continuing') === '1';

        if (state.decorInitialized && state.leftRange > 0) {
            if (Math.abs(state.leftOffset) > state.leftRange) {
                state.leftOffset = state.leftOffset % state.leftRange;
            }
        }
        if (state.decorInitialized && state.rightRange > 0) {
            if (Math.abs(state.rightOffset) > state.rightRange) {
                state.rightOffset = state.rightOffset % state.rightRange;
            }
        }

        leftInner.style.transition = 'none';
        rightInner.style.transition = 'none';

        leftInner.style.transform = `translateY(${state.leftOffset}px)`;
        rightInner.style.transform = `translateY(${state.rightOffset}px)`;

        leftInner.offsetHeight;
        rightInner.offsetHeight;

        if (decorWrapper) {
            decorWrapper.setAttribute('data-decor-visible', '1');
        }

        state.menuOpen = false;
        state.menuOffsetLeft = 0;
        state.menuOffsetRight = 0;

        if (hasSaved) {
            const targetLeft = state.leftOffset + DECOR_STEP_ANIM;
            const targetRight = state.rightOffset - DECOR_STEP_ANIM;

            if (isContinuing && decorWrapper) {
                decorWrapper.setAttribute('data-infinite-ready', '1');
            }

            return new Promise(resolve => {
                requestAnimationFrame(() => {
                    leftInner.style.transition = `transform ${TRANSITION_DURATION}ms ease`;
                    rightInner.style.transition = `transform ${TRANSITION_DURATION}ms ease`;
                    leftInner.style.transform = `translateY(${targetLeft}px)`;
                    rightInner.style.transform = `translateY(${targetRight}px)`;
                });

                setTimeout(() => {
                    leftInner.style.transition = '';
                    rightInner.style.transition = '';
                    state.leftOffset = targetLeft;
                    state.rightOffset = targetRight;
                    applyDecorWrap();
                    saveDecorOffsets();
                    requestAnimationFrame(decorLoop);
                    resolve();
                }, TRANSITION_DURATION);
            });
        } else {
            requestAnimationFrame(decorLoop);
            return Promise.resolve();
        }
    }

    function initDecor() {
        const leftDecor = document.querySelector('.decor-numbers.is--left');
        const rightDecor = document.querySelector('.decor-numbers.is--right');
        if (!leftDecor || !rightDecor) return;

        decorWrapper = leftDecor.closest('.background-decor') || rightDecor.closest('.background-decor');
        if (decorWrapper) decorWrapper.setAttribute('data-infinite-ready', '0');

        leftInner = leftDecor.querySelector('.decor-inner');
        rightInner = rightDecor.querySelector('.decor-inner');
        if (!leftInner || !rightInner) {
            if (decorWrapper) {
                decorWrapper.setAttribute('data-infinite-ready', '1');
                decorWrapper.setAttribute('data-decor-visible', '1');
            }
            return;
        }

        const leftTexts = Array.from(leftInner.querySelectorAll('.text-decor'));
        const rightTexts = Array.from(rightInner.querySelectorAll('.text-decor'));
        if (!leftTexts.length || !rightTexts.length) {
            if (decorWrapper) {
                decorWrapper.setAttribute('data-infinite-ready', '1');
                decorWrapper.setAttribute('data-decor-visible', '1');
            }
            return;
        }

        const leftItemHeight = getStepHeight(leftTexts);
        const rightItemHeight = getStepHeight(rightTexts);

        leftTexts.forEach(el => {
            el.style.transform = `translateY(${2 * leftItemHeight}px)`;
        });
        rightTexts.forEach(el => {
            el.style.transform = `translateY(${-2 * rightItemHeight}px)`;
        });

        state.leftRange = leftItemHeight;
        state.rightRange = rightItemHeight;
        state.decorInitialized = true;

        const hasSaved = loadDecorOffsets();
        if (hasSaved) {
            applyDecorWrap();
            leftInner.style.transform = `translateY(${state.leftOffset}px)`;
            rightInner.style.transform = `translateY(${state.rightOffset}px)`;
        }

        if (decorWrapper) {
            decorWrapper.setAttribute('data-decor-visible', '1');
        }

        window.addEventListener('wheel', (e) => {
            if (state.menuAnimating) return;
            state.wheelDelta += e.deltaY;
        }, { passive: true });

        window.addEventListener('touchstart', handleTouchStart, { passive: true });
        window.addEventListener('touchmove', handleTouchMove, { passive: true });
        window.addEventListener('touchend', handleTouchEnd, { passive: true });

        window.addEventListener('beforeunload', saveDecorOffsets);

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
                saveDecorOffsets();
            }
        });

        const isContinuing = document.documentElement.getAttribute('data-decor-continuing') === '1';
        if (!isContinuing) {
            setTimeout(() => {
                if (decorWrapper) decorWrapper.setAttribute('data-infinite-ready', '1');
            }, 50);
        }
    }

    function initMenuButton() {
        menuButton = document.querySelector('.menu-button');
        if (menuButton) {
            menuButton.addEventListener('click', handleMenuButtonClick);
        }
    }

    function handleResize() {
        setBlockAlignments();
    }

    async function animateOut() {
        if (state.isTransitioning) return;
        state.isTransitioning = true;

        await Promise.all([
            animateBlocksOut(),
            animateDecorOut()
        ]);
    }

    async function animateIn() {
        await new Promise(resolve => setTimeout(resolve, 500));

        if (!state.decorInitialized && leftInner && rightInner) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        await Promise.all([
            animateBlocksIn(),
            animateDecorIn()
        ]);

        state.isTransitioning = false;
    }

    async function navigateWithTransition(url) {
        if (state.isTransitioning) return;
        await animateOut();
        window.location.href = url;
    }

    function handleLinkClick(e) {
        if (state.isTransitioning) return;

        const link = e.target.closest('a');
        if (!link) return;

        const href = link.getAttribute('href');

        if (!href ||
            href === '#' ||
            href.startsWith('#') ||
            href.startsWith('mailto:') ||
            href.startsWith('tel:') ||
            link.getAttribute('target') === '_blank' ||
            link.hasAttribute('download') ||
            e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
            return;
        }

        e.preventDefault();

        const isNavLink = link.closest('.nav-link-block');
        if (!isDesktop() && isNavLink) {
            setTimeout(() => {
                window.location.href = href;
            }, 2000);
            return;
        }

        navigateWithTransition(href);
    }

    function init() {
        transitionBlocks = Array.from(document.querySelectorAll('.transition-block'));
        transitionBlocks.forEach(block => {
            block.classList.remove('is--hidden');
            gsap.set(block, { height: '100%' });
        });
        setBlockAlignments();

        window.addEventListener('resize', handleResize);

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                initDecor();
                initMenuButton();
            });
        } else {
            window.addEventListener('load', () => {
                initDecor();
                initMenuButton();
            });
        }

        document.addEventListener('click', handleLinkClick, true);

        window.addEventListener('load', animateIn);

        window.addEventListener('pageshow', (e) => {
            if (e.persisted) {
                state.isTransitioning = false;

                if (transitionBlocks) {
                    transitionBlocks.forEach(block => {
                        gsap.set(block, { height: '100%' });
                    });
                }

                animateIn();
            }
        });
    }

    return {
        init,
        animateOut,
        animateIn,
        navigateWithTransition,
        animateMenuOpen,
        animateMenuClose,
        state
    };
})();



ProjectApp.init = {
  initAll() {
	ProjectApp.transitionModule.init();
    //this.initWebflowBadgeRemover();
    this.initNavLinkTracking();
    const isDesktop = window.innerWidth > 991;
    if (isDesktop) {
    	this.initPageAnimations();
    }
    this.initModeSwitch();
    ProjectApp.timeline.initTimeline();
  },
  
  initModeSwitch() {
    if (ProjectApp.modeSwitchModule?.init) {
      ProjectApp.modeSwitchModule.init();
    }
  },
  
  initPageAnimations() {
    const isDesktop = window.innerWidth > 991;
    if (isDesktop) {
      ProjectApp.animations.initBackgroundHoverBlock();
      ProjectApp.animations.initLinkHover();
      ProjectApp.pageAnimations.initAll();
    }
  },
  
  initWebflowBadgeRemover() {
    let deleteCount = 0;
    const observer = new MutationObserver(() => {
      const body = document.body;
      const lastChild = body.lastElementChild;

      if (lastChild && lastChild.matches('a.w-webflow-badge')) {
        lastChild.remove();
        deleteCount++;

        if (deleteCount === 2) {
          observer.disconnect();
        }
      }
    });

    observer.observe(document.body, { childList: true });
  },
  
  initNavLinkTracking() {
    document.addEventListener('click', function(e) {
      const navLink = e.target.closest('.nav-link-block');
      if (!navLink) return;
      
      const href = navLink.getAttribute('href');
      if (!href) return;
      if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

    });
  }
};
