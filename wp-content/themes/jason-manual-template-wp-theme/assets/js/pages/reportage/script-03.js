/* Reportage Page - JavaScript block 3
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

window.ProjectApp = window.ProjectApp || {
        state: {
            cachedItemHeight: null,
            scrollInitialized: false,
            scrollListener: null,
            swiper: null,
            isTransitioning: false,
            currentView: 'swiper',
            currentCategory: 'all',
            blockAlignmentState: 'initial',
            listTemplates: [],
            swiperTemplates: [],
            backgroundHoverHandler: null,
            totalCounts: { all: 0, editorial: 0, 'tv-film': 0, commercial: 0 },
            countsInitialized: false,
            linkHoverState: { items: [] },
            timelineState: { timers: [], visibilityHandler: null },
            switchAnim: { modeBlock: null, filterButtons: [], optionBlocks: [], listeners: [] },
            swiperBuildInProgress: false,
            isScrolling: false,
            scrollTimeout: null
        },
        utils: {},
        templateManager: {},
        listModule: {},
        slideAnimations: {},
        slidePresets: {},
        swiperModule: {},
        filterModule: {},
        animations: {},
        viewSwitcher: {},
        timeline: {},
        eventHandlers: {},
        pageAnimations: {},
        init: {}
    };
