/* Work Page - JavaScript block 15
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

(function() {    
    const hasGSAP = () => typeof window.gsap !== 'undefined';
    const twoDigit = (n) => (Number(n) || 0) < 10 ? '0' + n : String(n);
    
    let isFilterAnimating = false;
    let pendingCategory = null;
    
    function normalizeCategory(v) {
        const s = String(v || 'all').trim().toLowerCase();
        const map = {
            'tv & film': 'tv-film',
            'tv film': 'tv-film',
            'tvfilm': 'tv-film',
            'tv_and_film': 'tv-film',
            'editorials': 'editorial',
            'ads': 'commercial',
            'ad': 'commercial'
        };
        return map[s] || s || 'all';
    }

    function getVisibleSwiper() {
        return document.querySelector('.project-swiper.is--all.is--visible');
    }

    function getListRoot() {
        return document.querySelector('.project-list');
    }

    function countSlidesByFilter(swiperEl, filterValue) {
        if (!swiperEl) return 0;
        const slides = Array.from(swiperEl.querySelectorAll('.swiper-wrapper .swiper-slide'));
        
        if (!filterValue || filterValue === 'all') return slides.length;
        
        const normalized = normalizeCategory(filterValue);
        return slides.filter(slide => 
            normalizeCategory(slide.getAttribute('data-filter')) === normalized
        ).length;
    }

    function readAllCountsFromDOM() {
        const swiperEl = document.querySelector('.project-swiper.is--all');
        return {
            all: countSlidesByFilter(swiperEl, 'all'),
            editorial: countSlidesByFilter(swiperEl, 'editorial'),
            'tv-film': countSlidesByFilter(swiperEl, 'tv-film'),
            commercial: countSlidesByFilter(swiperEl, 'commercial')
        };
    }

    function initializeTotalCounts() {
        if (ProjectApp.state.countsInitialized) return;
        
        ProjectApp.state.totalCounts = readAllCountsFromDOM();
        updateAllCountDisplays();
        ProjectApp.state.countsInitialized = true;
    }

    function updateAllCountDisplays() {
        const tc = ProjectApp.state.totalCounts;
        if (!tc) return;
        
        document.querySelectorAll('[data-total]').forEach(el => el.textContent = twoDigit(tc.all));
        document.querySelectorAll('[data-editorial]').forEach(el => el.textContent = twoDigit(tc.editorial));
        document.querySelectorAll('[data-tv-film]').forEach(el => el.textContent = twoDigit(tc['tv-film']));
        document.querySelectorAll('[data-commercial]').forEach(el => el.textContent = twoDigit(tc.commercial));
        
        updateCurrentTotalCount();
    }

    function updateCurrentTotalCount() {
        const swiperEl = document.querySelector('.project-swiper.is--all');
        if (!swiperEl) return;

        const cat = normalizeCategory(ProjectApp.state.currentCategory || 'all');

        const slides = Array.from(swiperEl.querySelectorAll('.swiper-wrapper .swiper-slide'));
        const count = slides.filter(slide => !slide.classList.contains('is--filtered-out')).length;

        document.querySelectorAll('[data-current-total]').forEach(el => {
            el.textContent = twoDigit(count);
        });
    }

    function collapseBlocks(root) {
        if (!root) return;
        
        root.querySelectorAll(
            '.project-block, .background-block, .background-block .background-video, .video-spacer, .video-wrapper'
        ).forEach(el => {
            el.style.transition = 'none';
            el.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
        });
        
        root.querySelectorAll('.preview-block .preview-video').forEach(p => {
            const isTop = p.closest('.preview-block')?.classList.contains('is--top');
            p.style.transition = 'none';
            p.style.clipPath = isTop
                ? 'polygon(0 0%, 100% 0%, 100% 0%, 0 0%)'
                : 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)';
        });
        
        const wrapper = root.querySelector('.preview-wrapper');
        if (wrapper) wrapper.style.opacity = '0';
    }

    function expandBlocks(root, opts = {}) {
        if (!root) return Promise.resolve();
        
        const fullClip = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
        
        if (!hasGSAP()) {
            root.querySelectorAll('.project-block, .background-block').forEach(el => {
                el.style.clipPath = fullClip;
            });
            const wrapper = root.querySelector('.preview-wrapper');
            if (wrapper) wrapper.style.opacity = '1';
            return Promise.resolve();
        }
        
        const duration = opts.duration || 0.8;
        const ease = opts.ease || 'headingHoverEase';
        
        return new Promise(resolve => {
            const tl = gsap.timeline({ onComplete: resolve });
            
            root.querySelectorAll('.project-block, .background-block').forEach((block, i) => {
                tl.to(block, { clipPath: fullClip, duration, ease, delay: i * 0.02 }, 0);
            });
            
            root.querySelectorAll('.preview-block .preview-video').forEach(p => {
                tl.to(p, { clipPath: fullClip, duration, ease }, 0);
            });
        });
    }

    async function animateOutCurrentView(currentView) {
        if (currentView === 'swiper') {
            const swiperEl = getVisibleSwiper();
            if (!swiperEl) return;
            
            const active = swiperEl.querySelector('.swiper-slide-active, .is--active-logical') || swiperEl;
            collapseBlocks(active);
            await expandBlocks(active, { duration: 0.01 });
            
            if (ProjectApp.swiperModule?.animateSwiperOut) {
                await ProjectApp.swiperModule.animateSwiperOut(swiperEl);
            }
        } else if (currentView === 'list') {
            const list = getListRoot();
            if (!list) return;
            
            collapseBlocks(list);
            await expandBlocks(list, { duration: 0.4 });
        }
    }

    async function animateInNextView(nextView) {
        if (nextView === 'swiper') {
            let swiperEl = getVisibleSwiper();
            
            if (!swiperEl && ProjectApp.swiperModule?.initAll) {
                ProjectApp.swiperModule.initAll();
                swiperEl = getVisibleSwiper();
            }
            
            if (swiperEl) {
                const active = swiperEl.querySelector('.swiper-slide-active, .is--active-logical') || swiperEl;
                collapseBlocks(active);
                
                if (ProjectApp.swiperModule?.animateActiveSlideIn) {
                    await ProjectApp.swiperModule.animateActiveSlideIn(swiperEl);
                } else {
                    await expandBlocks(active, { duration: 0.8 });
                }
            }
        } else if (nextView === 'list') {
            const list = getListRoot();
            if (list) {
                collapseBlocks(list);
                await expandBlocks(list, { duration: 0.6 });
            }
        }
    }

    function showOnly(view) {
        const swiper = document.querySelector('.project-swiper.is--all');
        const list = getListRoot();
        
        if (swiper) swiper.style.display = view === 'swiper' ? '' : 'none';
        if (list) list.style.display = view === 'list' ? '' : 'none';
    }

async function setCategory(newCat) {
    const next = normalizeCategory(newCat);
    const prev = normalizeCategory(ProjectApp.state.currentCategory || 'all');
    
    if (prev === next) {
        updateCurrentTotalCount();
        return;
    }
    
    if (isFilterAnimating) {
        pendingCategory = next;
        return;
    }
    
    isFilterAnimating = true;
    
    try {
        ProjectApp.state.currentCategory = next;
        updateCurrentTotalCount();
        
        const view = ProjectApp.state.currentView || 'list';
        
        if (view === 'list' && ProjectApp.listModule?.rebuildListForCurrentFilter) {
            await ProjectApp.listModule.rebuildListForCurrentFilter();
        } else if (view === 'swiper' && ProjectApp.swiperModule?.switchToCategory) {
            await ProjectApp.swiperModule.switchToCategory(next, prev);
        }
    } finally {
        setTimeout(() => {
            isFilterAnimating = false;
            
            if (pendingCategory !== null && pendingCategory !== next) {
                const nextPending = pendingCategory;
                pendingCategory = null;
                setCategory(nextPending);
            } else {
                pendingCategory = null;
            }
        }, 600);
    }
}
    
    async function switchView(toView) {
        if (ProjectApp.viewSwitcher?.switchView) {
            return ProjectApp.viewSwitcher.switchView(toView);
        }
    }
    
    function isAnimating() {
        return isFilterAnimating;
    }
    
    function resetAnimationState() {
        isFilterAnimating = false;
        pendingCategory = null;
    }

    ProjectApp.filterModule = {
        initializeTotalCounts,
        updateAllCountDisplays,
        updateCurrentTotalCount,
        setCategory,
        switchView,
        normalizeCategory,
        isAnimating,
        resetAnimationState
    };
})();
