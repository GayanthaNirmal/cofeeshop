/* About Page - JavaScript block 11
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

Object.assign(ProjectApp.pageSpecificModule, {

// LENIS
        lenis: {
            state: {
                boundAnchorHandler: null
            },

            anchorHandler(e) {
                const a = e.target.closest('a[href^="#"]');
                if (!a) return;

                const href = a.getAttribute('href');
                if (href === '#') return;

                const target = document.querySelector(href);
                if (!target) return;

                const lenis = ProjectApp.pageSpecificModule.state.lenisInstance;
                if (!lenis) return;

                e.preventDefault();
                lenis.scrollTo(target, { offset: 0, immediate: false, lock: false, force: true });
            },

            init() {
                const state = ProjectApp.pageSpecificModule.state;

                if (state.lenisInstance) return;
                if (typeof Lenis === 'undefined') return;

                const lenis = new Lenis({
                    lerp: 0.1,
                    normalizeWheel: true,
                    wheelMultiplier: 1.1,
                    smoothWheel: true,
                    syncTouchLerp: 0.1,
                    gestureOrientation: 'vertical',
                });

                state.lenisInstance = lenis;

                const raf = (time) => {
                    lenis.raf(time);
                    state.lenisRafId = requestAnimationFrame(raf);
                };

                state.lenisRafId = requestAnimationFrame(raf);

                this.state.boundAnchorHandler = this.anchorHandler.bind(this);
                document.addEventListener('click', this.state.boundAnchorHandler, true);
            },

            cleanup() {
                const state = ProjectApp.pageSpecificModule.state;

                if (this.state.boundAnchorHandler) {
                    document.removeEventListener('click', this.state.boundAnchorHandler, true);
                    this.state.boundAnchorHandler = null;
                }

                if (state.lenisRafId) {
                    cancelAnimationFrame(state.lenisRafId);
                    state.lenisRafId = null;
                }

                const lenis = state.lenisInstance;
                if (lenis && typeof lenis.destroy === 'function') {
                    lenis.destroy();
                }

                state.lenisInstance = null;
            }
        },

    init: function() {
        this.cleanup();
        this.lenis.init();
        this.scrollingWrapper.init();
        this.audioPlayer.init();
        this.destinations.init();
        this.destinationsHover.init();
        this.press.init();
        this.awards.init();
        this.partners.init();
        this.topButton.init();
        this.navbar.init();
        this.visuals.init();
        this.textScrollAnimation.init();
    },

    cleanup: function() {
    const state = this.state;
    
    if (state.audioInstance) {
        state.audioInstance.pause();
        state.audioInstance.src = '';
    }
    
    if (state.audioRafId) cancelAnimationFrame(state.audioRafId);
    if (state.lenisRafId) cancelAnimationFrame(state.lenisRafId);
    
    if (state.partnersAutoplayInterval) {
        clearTimeout(state.partnersAutoplayInterval);
    }
    
    if (state.lenisInstance && typeof state.lenisInstance.destroy === 'function') {
        state.lenisInstance.destroy();
    }
    
    this.press.state.marqueeAnimations.forEach(tween => {
        if (tween && tween.kill) tween.kill();
    });
	}
});
