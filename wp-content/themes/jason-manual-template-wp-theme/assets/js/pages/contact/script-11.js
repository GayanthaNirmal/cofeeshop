/* Contact Page - JavaScript block 11
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

document.addEventListener('DOMContentLoaded', function() {
	ProjectApp.init.initAll();
  
const navbarModule = {
    state: {
        navbarScrollHandler: null,
        lastScrollY: 0,
        navbarHidden: false
    },

    isActiveOnScreenSize() {
        return window.innerWidth <= 991;
    },

    isPageScrollable() {
        return document.documentElement.scrollHeight > window.innerHeight;
    },

    init() {
        const nav = document.querySelector('.navbar');
        if (!nav) return;

        const state = this.state;

        const reveal = () => {
            if (!state.navbarHidden) return;
            state.navbarHidden = false;
            gsap.to(nav, { opacity: 1, duration: 0.35 });
            nav.style.pointerEvents = '';
        };

        const hide = () => {
            if (!this.isPageScrollable()) return;
            if (state.navbarHidden) return;
            state.navbarHidden = true;
            gsap.to(nav, { opacity: 0, duration: 0.35 });
            nav.style.pointerEvents = 'none';
        };

        const handler = () => {
            if (!this.isActiveOnScreenSize()) {
                reveal();
                return;
            }

            if (!this.isPageScrollable()) {
                reveal();
                return;
            }

            const y = window.scrollY || document.documentElement.scrollTop || 0;
            const dy = y - state.lastScrollY;
            state.lastScrollY = y;
            const nearTop = y < 10;

            if (nearTop) {
                reveal();
                return;
            }

            if (dy > 2) hide();
            else if (dy < -2) reveal();
        };

        state.navbarScrollHandler = handler;
        window.addEventListener('scroll', handler, { passive: true });
        gsap.set(nav, { opacity: 1 });
        state.lastScrollY = window.scrollY || 0;
    },

    cleanup() {
        const state = this.state;

        if (state.navbarScrollHandler) {
            window.removeEventListener('scroll', state.navbarScrollHandler);
        }

        state.navbarScrollHandler = null;
        state.navbarHidden = false;
    }
};

navbarModule.init();
});
