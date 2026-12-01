/* About Page - JavaScript block 9
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.pageSpecificModule = {
    state: {
        truncateResizeHandler: null,
        marqueeAnimations: [],
        draggables: [],
        lenisInstance: null,
        lenisRafId: null,
        scrollTriggers: [],

        awardsScrollHandler: null,
        awardsBoundToLenis: false,

        navbarBoundToLenis: false,
        navbarScrollHandler: null,
        lastScrollY: 0,
        navbarHidden: false,

        visualsBoundToLenis: false,
        visualsScrollHandler: null,

        destinationsScrollTriggers: [],

        partnersInitialized: false,
        partnersScrollHandler: null,
        partnersBoundToLenis: false,
        partnersAutoplayInterval: null,
        partnersIsHovering: false,
        partnersCurrentImageIndex: -1,
        partnersImages: [],
        partnersWordItems: [],
        partnersEventListeners: [],
        partnersLogoVisible: false,

        audioInstance: null,
        audioRafId: null,
        audioEventListeners: [],
        audioAllLines: [],
        audioLastUpdateTime: 0,
        audioCachedElements: {
            wrapper: null,
            timeNow: null,
            timeDur: null,
            activeLine: null,
            playPauseBtn: null,
            closeBtn: null,
            bioTrigger: null,
            lineWrap: null
        }
    },

    config: {
        ANIMATION: {
            TEXT_REVEAL_DURATION: 0.6,
            TEXT_REVEAL_STAGGER: 0.06,
            FADE_DURATION: 0.3,
            CLIP_REVEAL_DURATION: 1.5,
            EASE_TEXT: 'power2.out',
            EASE_CLIP: 'power3.out'
        },
        SCROLL: {
            TRIGGER_START: 'top 85%',
            TRIGGER_START_EARLY: 'top 75%',
            VIEWPORT_FADE_IN_THRESHOLD: 0.75,
            VIEWPORT_FADE_OUT_THRESHOLD: 0.5,
            MIN_VISIBLE_PERCENTAGE: 0.15
        },
        PARTNERS: {
            AUTOPLAY_DELAY: 3000,
            SKIP_PHRASES: ['and', '. His fashion editorial films have featured']
        },
        AUDIO: {
            SRC: 'https://18dccfa619686586.cdn.express/jason-bergh/about-sound.mp3',
            RAF_UPDATE_THROTTLE: 16
        }
    },

    helpers: {
            formatTime(seconds) {
                if (!isFinite(seconds) || seconds < 0) seconds = 0;
                const m = Math.floor(seconds / 60);
                const s = Math.floor(seconds % 60);
                return `${m}:${s.toString().padStart(2, '0')}`;
            },

            splitAndWrapLines(element, options = {}) {
                const {
                    initialY = '110%',
                    skipIfAlreadySplit = true
                } = options;

                if (skipIfAlreadySplit && element.querySelector('.line')) {
                    return element.querySelectorAll('.line');
                }

                if (typeof SplitType === 'undefined') {
                    return [];
                }

                new SplitType(element, {
                    types: 'lines',
                    tagName: 'span',
                    lineClass: 'line'
                });

                const lines = element.querySelectorAll('.line');
                lines.forEach(line => {
                    if (!line.parentElement.classList.contains('overflow-hidden')) {
                        const wrapper = document.createElement('div');
                        wrapper.className = 'overflow-hidden';
                        wrapper.style.overflow = 'hidden';
                        line.parentNode.insertBefore(wrapper, line);
                        wrapper.appendChild(line);
                    }
                });

                if (window.gsap && initialY) {
                    gsap.set(lines, { y: initialY });
                }

                return lines;
            },

            createScrollReveal(element, options = {}) {
                if (typeof ScrollTrigger === 'undefined') return null;

                const config = ProjectApp.pageSpecificModule.config;
                const {
                    start = config.SCROLL.TRIGGER_START,
                    duration = config.ANIMATION.TEXT_REVEAL_DURATION,
                    ease = config.ANIMATION.EASE_TEXT,
                    stagger = config.ANIMATION.TEXT_REVEAL_STAGGER,
                    fromY = '110%',
                    onEnter = null
                } = options;

                return ScrollTrigger.create({
                    trigger: element,
                    start: start,
                    once: true,
                    onEnter: () => {
                        gsap.to(element, {
                            y: '0%',
                            duration: duration,
                            ease: ease,
                            stagger: stagger
                        });
                        if (onEnter) onEnter();
                    }
                });
            },

            throttle(func, delay) {
                let ticking = false;
                return function(...args) {
                    if (!ticking) {
                        requestAnimationFrame(() => {
                            func.apply(this, args);
                            ticking = false;
                        });
                        ticking = true;
                    }
                };
            },

            getViewportVisibility(element) {
                const rect = element.getBoundingClientRect();
                const viewportHeight = window.innerHeight;
                const visibleTop = Math.max(0, Math.min(rect.bottom, viewportHeight));
                const visibleBottom = Math.max(0, Math.min(viewportHeight - rect.top, viewportHeight));
                const percentInView = rect.height > 0 ? (Math.min(visibleTop, visibleBottom) / rect.height) : 0;

                return {
                    rect,
                    viewportHeight,
                    percentInView,
                    isVisible: percentInView > 0
                };
            }
        },

        navbar: {
            init() {
                const nav = document.querySelector('.navbar');
                if (!nav) return;

                const state = ProjectApp.pageSpecificModule.state;
                const lenis = state.lenisInstance;

                const reveal = () => {
                    if (!state.navbarHidden) return;
                    state.navbarHidden = false;
                    gsap.to(nav, { opacity: 1, duration: 0.35 });
                    nav.style.pointerEvents = '';
                };

                const hide = () => {
                    if (state.navbarHidden) return;
                    state.navbarHidden = true;
                    gsap.to(nav, { opacity: 0, duration: 0.35 });
                    nav.style.pointerEvents = 'none';
                };

                const handler = () => {
                    const y = window.scrollY || document.documentElement.scrollTop || 0;
                    const dy = y - state.lastScrollY;
                    state.lastScrollY = y;
                    const nearTop = y < 40;

                    if (nearTop) {
                        reveal();
                        return;
                    }

                    if (dy > 2) hide();
                    else if (dy < -2) reveal();
                };

                if (lenis) {
                    state.navbarScrollHandler = handler;
                    state.navbarBoundToLenis = true;
                    lenis.on('scroll', handler);
                } else {
                    state.navbarScrollHandler = handler;
                    state.navbarBoundToLenis = false;
                    window.addEventListener('scroll', handler, { passive: true });
                }

                gsap.set(nav, { opacity: 1 });
                state.lastScrollY = window.scrollY || 0;
            },

            cleanup() {
                const state = ProjectApp.pageSpecificModule.state;

                if (state.navbarScrollHandler) {
                    if (state.navbarBoundToLenis && state.lenisInstance && typeof state.lenisInstance.off === 'function') {
                        state.lenisInstance.off('scroll', state.navbarScrollHandler);
                    } else {
                        window.removeEventListener('scroll', state.navbarScrollHandler);
                    }
                }

                state.navbarScrollHandler = null;
                state.navbarBoundToLenis = false;
                state.navbarHidden = false;
            }
        },


        scrollingWrapper: {
            state: {
                timeline: null,
                resizeHandler: null,
                texts: null,
                widths: null
            },

            config: {
                PAUSE_DURATION: 2.5,
                MOVE_DURATION: 1.35,
                EASE: 'mainEase',
                LEFT_OFFSET: 1.4,
                RIGHT_OFFSET: 1.4,
                ENTER_DELAY: 0.4
            },

            calculatePositions() {
                const container = document.querySelector('.scrolling-container');
                const wrapper = document.querySelector('.scrolling-wrapper');

                if (!container || !wrapper) return false;

                const texts = wrapper.querySelectorAll('.text-medium');
                if (texts.length !== 3) return false;

                const containerWidth = container.offsetWidth;
                const vw = containerWidth / 100;
                const leftOffset = this.config.LEFT_OFFSET * vw;
                const rightOffset = this.config.RIGHT_OFFSET * vw;

                const widths = Array.from(texts).map(t => t.offsetWidth);

                this.state.texts = Array.from(texts);
                this.state.widths = widths;
                this.state.containerWidth = containerWidth;
                this.state.leftOffset = leftOffset;
                this.state.rightOffset = rightOffset;

                return true;
            },

            getSlotX(slotIndex, textWidth) {
                const { containerWidth, leftOffset, rightOffset } = this.state;

                switch(slotIndex) {
                    case 0:
                        return leftOffset;
                    case 1:
                        return (containerWidth - textWidth) / 2;
                    case 2:
                        return containerWidth - rightOffset - textWidth;
                    case -1:
                        return -textWidth - 100;
                    case 3:
                        return containerWidth + 150;
                }
            },

            buildTimeline() {
                const { texts, widths } = this.state;
                if (!texts || texts.length !== 3) return;

                if (this.state.timeline) {
                    this.state.timeline.kill();
                }

                const { PAUSE_DURATION, MOVE_DURATION, EASE, ENTER_DELAY } = this.config;

                const wrapper = document.querySelector('.scrolling-wrapper');
                wrapper.style.position = 'relative';
                wrapper.style.height = Math.max(...Array.from(texts).map(t => t.offsetHeight)) + 'px';

                texts.forEach((text) => {
                    text.style.position = 'absolute';
                    text.style.top = '0';
                    text.style.left = '0';
                    text.style.willChange = 'transform';
                });

                gsap.set(texts[0], { x: this.getSlotX(0, widths[0]) });
                gsap.set(texts[1], { x: this.getSlotX(1, widths[1]) });
                gsap.set(texts[2], { x: this.getSlotX(2, widths[2]) });

                const tl = gsap.timeline({ repeat: -1 });

                tl.to({}, { duration: PAUSE_DURATION });

                tl.to(texts[0], { 
                    x: this.getSlotX(-1, widths[0]), 
                    duration: MOVE_DURATION, 
                    ease: EASE 
                }, 'shift1');
                tl.to(texts[1], { 
                    x: this.getSlotX(0, widths[1]), 
                    duration: MOVE_DURATION, 
                    ease: EASE 
                }, 'shift1');
                tl.to(texts[2], { 
                    x: this.getSlotX(1, widths[2]), 
                    duration: MOVE_DURATION, 
                    ease: EASE 
                }, 'shift1');

                tl.set(texts[0], { x: this.getSlotX(3, widths[0]) }, `shift1+=${ENTER_DELAY}`);
                tl.to(texts[0], { 
                    x: this.getSlotX(2, widths[0]), 
                    duration: MOVE_DURATION - ENTER_DELAY, 
                    ease: EASE 
                }, `shift1+=${ENTER_DELAY}`);

                tl.to({}, { duration: PAUSE_DURATION });

                tl.to(texts[1], { 
                    x: this.getSlotX(-1, widths[1]), 
                    duration: MOVE_DURATION, 
                    ease: EASE 
                }, 'shift2');
                tl.to(texts[2], { 
                    x: this.getSlotX(0, widths[2]), 
                    duration: MOVE_DURATION, 
                    ease: EASE 
                }, 'shift2');
                tl.to(texts[0], { 
                    x: this.getSlotX(1, widths[0]), 
                    duration: MOVE_DURATION, 
                    ease: EASE 
                }, 'shift2');

                tl.set(texts[1], { x: this.getSlotX(3, widths[1]) }, `shift2+=${ENTER_DELAY}`);
                tl.to(texts[1], { 
                    x: this.getSlotX(2, widths[1]), 
                    duration: MOVE_DURATION - ENTER_DELAY, 
                    ease: EASE 
                }, `shift2+=${ENTER_DELAY}`);

                tl.to({}, { duration: PAUSE_DURATION });

                tl.to(texts[2], { 
                    x: this.getSlotX(-1, widths[2]), 
                    duration: MOVE_DURATION, 
                    ease: EASE 
                }, 'shift3');
                tl.to(texts[0], { 
                    x: this.getSlotX(0, widths[0]), 
                    duration: MOVE_DURATION, 
                    ease: EASE 
                }, 'shift3');
                tl.to(texts[1], { 
                    x: this.getSlotX(1, widths[1]), 
                    duration: MOVE_DURATION, 
                    ease: EASE 
                }, 'shift3');

                tl.set(texts[2], { x: this.getSlotX(3, widths[2]) }, `shift3+=${ENTER_DELAY}`);
                tl.to(texts[2], { 
                    x: this.getSlotX(2, widths[2]), 
                    duration: MOVE_DURATION - ENTER_DELAY, 
                    ease: EASE 
                }, `shift3+=${ENTER_DELAY}`);

                this.state.timeline = tl;
            },

            init() {
                const wrapper = document.querySelector('.scrolling-wrapper');
                const container = document.querySelector('.scrolling-container');

                if (!wrapper || !container || !window.gsap) return;

                const initAnimation = () => {
                    if (!this.calculatePositions()) return;
                    this.buildTimeline();
                };

                const safeInit = () => {
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            initAnimation();

                            setTimeout(initAnimation, 200);
                        });
                    });
                };

                if (document.fonts && document.fonts.ready) {
                    document.fonts.ready.then(safeInit);
                } else {
                    window.addEventListener('load', safeInit, { once: true });
                }

                this.state.resizeHandler = ProjectApp.pageSpecificModule.helpers.throttle(() => {
                    if (this.calculatePositions()) {
                        this.buildTimeline();
                    }
                }, 250);

                window.addEventListener('resize', this.state.resizeHandler);
            },

            cleanup() {
                if (this.state.timeline) {
                    this.state.timeline.kill();
                    this.state.timeline = null;
                }

                if (this.state.resizeHandler) {
                    window.removeEventListener('resize', this.state.resizeHandler);
                    this.state.resizeHandler = null;
                }

                const texts = document.querySelectorAll('.scrolling-wrapper .text-medium');
                texts.forEach(text => {
                    text.style.position = '';
                    text.style.top = '';
                    text.style.left = '';
                    text.style.willChange = '';
                    gsap.set(text, { clearProps: 'x' });
                });

                this.state.texts = null;
                this.state.widths = null;
            }
        },

// IMAGE ANIMATION
        visuals: {
            init() {
                const state = ProjectApp.pageSpecificModule.state;
                const imageEls = Array.from(document.querySelectorAll('.large-image'));

                imageEls.forEach(el => {
                    gsap.set(el, {
                        clipPath: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)',
                        scale: 1.25,
                        y: "3%",
                        willChange: 'clip-path, transform'
                    });

                    const stReveal = ScrollTrigger.create({
                        trigger: el,
                        start: "top 90%",
                        once: true,
                        onEnter: () => {
                            gsap.to(el, {
                                clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                                scale: 1.1,
                                duration: 0.8,
                                ease: 'power2.out'
                            });
                        }
                    });

                    state.scrollTriggers.push(stReveal);

                    const stScale = gsap.to(el, {
                        y: "-8%",
                        ease: "none",
                        scrollTrigger: {
                            trigger: ".bio-section",
                            start: "top 75%",
                            end: "bottom top",
                            scrub: true
                        }
                    }).scrollTrigger;

                    state.scrollTriggers.push(stScale);
                });
            },

            cleanup() {}
        },


// TEXT APPEARANCE
        textScrollAnimation: {
            init() {
                if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

                const h2Elements = document.querySelectorAll('.h2');
                if (h2Elements.length > 0) {
                    h2Elements.forEach(el => {
                        gsap.set(el, { y: '110%' });
                        ScrollTrigger.create({
                            trigger: el,
                            start: 'top 85%',
                            once: true,
                            onEnter: () => {
                                gsap.to(el, {
                                    y: '0%',
                                    duration: 0.6,
                                    ease: 'power2.out'
                                });
                            }
                        });
                    });
                }

                const bioTextBlocks = document.querySelectorAll('.bio-text-block');
                if (bioTextBlocks.length > 0) {
                    bioTextBlocks.forEach(block => {
                        const textDot = block.querySelector('.text-dot');
                        const textMedium = block.querySelector('.text-medium');

                        if (textDot) {
                            gsap.set(textDot, { scale: 0 });
                        }
                        if (textMedium) {
                            gsap.set(textMedium, { y: '110%' });
                        }

                        if (textDot || textMedium) {
                            ScrollTrigger.create({
                                trigger: block,
                                start: 'top 95%',
                                once: true,
                                onEnter: () => {
                                    const tl = gsap.timeline();
                                    if (textDot) {
                                        tl.to(textDot, {
                                            scale: 1,
                                            duration: 0.6,
                                            ease: 'back.out(1.7)'
                                        }, 0);
                                    }
                                    if (textMedium) {
                                        tl.to(textMedium, {
                                            y: '0%',
                                            duration: 0.6,
                                            ease: 'power2.out'
                                        }, 0.15);
                                    }
                                }
                            });
                        }
                    });
                }

                const splitAllBlocks = document.querySelectorAll('[split-all]');
                if (splitAllBlocks.length > 0 && typeof SplitType !== 'undefined') {
                    splitAllBlocks.forEach(block => {
                        const textElements = block.querySelectorAll('.text-abs, .text-mono, .text-regular, .text-medium');

                        textElements.forEach(el => {
                            if (el.querySelector('.line')) return;

                            new SplitType(el, {
                                types: 'lines',
                                tagName: 'span',
                                lineClass: 'line'
                            });

                            const lines = el.querySelectorAll('.line');
                            if (lines.length === 0) return;

                            lines.forEach(line => {
                                if (!line.parentElement.classList.contains('overflow-hidden')) {
                                    const wrapper = document.createElement('div');
                                    wrapper.className = 'overflow-hidden';
                                    wrapper.style.overflow = 'hidden';
                                    line.parentNode.insertBefore(wrapper, line);
                                    wrapper.appendChild(line);
                                }
                            });

                            gsap.set(lines, { y: '110%' });
                            ScrollTrigger.create({
                                trigger: el,
                                start: 'top 90%',
                                once: true,
                                onEnter: () => {
                                    gsap.to(lines, {
                                        y: '0%',
                                        duration: 0.6,
                                        ease: 'power2.out',
                                        stagger: 0.04
                                    });
                                }
                            });
                        });
                    });
                }
            },
            cleanup() {
                ScrollTrigger.getAll().forEach(st => {
                    if (st.vars && (st.vars.trigger?.classList?.contains('h2') ||
                        st.vars.trigger?.classList?.contains('bio-text-block') ||
                        st.vars.trigger?.classList?.contains('text-medium') ||
                        st.vars.trigger?.closest('[split-all]'))) {
                        st.kill();
                    }
                });
            }
        },


// AUDIO PLAYER
        audioPlayer: {
            addTrackedListener(element, event, handler, options) {
                const state = ProjectApp.pageSpecificModule.state;
                element.addEventListener(event, handler, options);
                state.audioEventListeners.push({ element, event, handler, options });
            },

            cacheElements() {
                const state = ProjectApp.pageSpecificModule.state;
                const wrapper = document.querySelector('.audio-player-container');
                const timeWrapper = wrapper?.querySelector('.time-block');
                const center = wrapper?.querySelector('.audio-player-inner');
                const lineWrap = center?.querySelector('.audio-line-wrapper');

                state.audioCachedElements = {
                    wrapper: wrapper,
                    timeNow: timeWrapper?.querySelectorAll('.text-small')?.[0] || null,
                    timeDur: timeWrapper?.querySelectorAll('.text-small')?.[1] || null,
                    activeLine: center?.querySelector('.active-audio_line-block'),
                    lineWrap: lineWrap,
                    closeBtn: this.getElementByText(center, 'close'),
                    playPauseBtn: this.getElementByText(wrapper, 'pause') || this.getElementByText(wrapper, 'play'),
                    bioTrigger: document.querySelector('.bio-text-block')
                };

                return Object.values(state.audioCachedElements).every(el => el !== null);
            },

            getElementByText(root, text) {
                if (!root) return null;
                const all = root.querySelectorAll('.text-small');
                for (const el of all) {
                    const t = (el.textContent || '').trim().toLowerCase();
                    if (t.startsWith(text)) return el;
                }
                return null;
            },

            initializeAudio() {
                const state = ProjectApp.pageSpecificModule.state;
                const config = ProjectApp.pageSpecificModule.config;

                const audio = new Audio(config.AUDIO.SRC);
                audio.preload = 'metadata';
                state.audioInstance = audio;

                this.addTrackedListener(audio, 'loadedmetadata', () => this.setDuration());
                this.addTrackedListener(audio, 'durationchange', () => this.setDuration());
                this.addTrackedListener(audio, 'play', () => this.handlePlay());
                this.addTrackedListener(audio, 'pause', () => this.handlePause());
                this.addTrackedListener(audio, 'ended', () => this.handleEnded());

                return audio;
            },

            setDuration() {
                const state = ProjectApp.pageSpecificModule.state;
                const audio = state.audioInstance;
                const elements = state.audioCachedElements;

                if (isFinite(audio.duration) && audio.duration > 0) {
                    elements.timeDur.textContent = ProjectApp.pageSpecificModule.helpers.formatTime(audio.duration);
                }
            },

            prepareSplitText() {
    const state = ProjectApp.pageSpecificModule.state;
    const bioTextRoot = document.querySelector('.bio-text-wrapper');
    if (!bioTextRoot) return;

    const splitTargetsSelectors = [
        '.name-xsmall',
        '.text-regular',
        '.has--color-grey',
        '.has--color-light'
    ];

    const allElements = [];
    splitTargetsSelectors.forEach(sel => {
        bioTextRoot.querySelectorAll(sel).forEach(el => {
            if (!allElements.includes(el)) {
                allElements.push(el);
            }
        });
    });

    allElements.sort((a, b) => {
        const position = a.compareDocumentPosition(b);
        if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
        if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
        return 0;
    });

    const allLines = [];

    allElements.forEach(el => {
        const lines = ProjectApp.pageSpecificModule.helpers.splitAndWrapLines(el, {
            initialY: '110%'
        });

        if (lines.length > 0) {
            allLines.push(...Array.from(lines));
        }
    });

    state.audioAllLines = allLines;
    state.audioAllLines.forEach(el => el.style.setProperty('--fill', '100%'));

    if (typeof ScrollTrigger !== 'undefined' && allLines.length > 0) {
        const st = ScrollTrigger.create({
            trigger: bioTextRoot,
            start: 'top 90%',
            once: true,
            onEnter: () => {
                gsap.to(allLines, {
                    y: '0%',
                    duration: 0.8,
                    ease: 'power2.out',
                    stagger: 0.025
                });
            }
        });

        state.scrollTriggers.push(st);
    }
},

            updateLines() {
    const state = ProjectApp.pageSpecificModule.state;
    const audio = state.audioInstance;
    const allLines = state.audioAllLines;

    if (!allLines.length || !isFinite(audio.duration) || audio.duration <= 0) return;

    const progress = Math.max(0, Math.min(1, audio.currentTime / audio.duration));
    const totalLines = allLines.length;
    
    const boundary = progress * totalLines;
    const currentLine = Math.min(Math.floor(boundary), totalLines - 1);
    const lineFillPercent = currentLine === totalLines - 1 
        ? (boundary - currentLine) 
        : boundary - currentLine;

    for (let i = 0; i < totalLines; i++) {
        if (i < currentLine) {
            allLines[i].style.setProperty('--fill', '100%');
        } else if (i > currentLine) {
            allLines[i].style.setProperty('--fill', '0%');
        } else {
            allLines[i].style.setProperty('--fill', `${Math.min(100, lineFillPercent * 100).toFixed(2)}%`);
        }
    }
},

            updateUI(timestamp = 0) {
                const state = ProjectApp.pageSpecificModule.state;
                const config = ProjectApp.pageSpecificModule.config;
                const audio = state.audioInstance;
                const elements = state.audioCachedElements;

                if (timestamp - state.audioLastUpdateTime < config.AUDIO.RAF_UPDATE_THROTTLE) {
                    if (!audio.paused && !audio.ended) {
                        state.audioRafId = requestAnimationFrame((ts) => this.updateUI(ts));
                    }
                    return;
                }

                state.audioLastUpdateTime = timestamp;

                elements.timeNow.textContent = ProjectApp.pageSpecificModule.helpers.formatTime(audio.currentTime);

                const duration = (audio.duration && isFinite(audio.duration)) ? audio.duration : 0;
                const progress = duration > 0 ? (audio.currentTime / duration) : 0;
                elements.activeLine.style.width = `${Math.max(0, Math.min(1, progress)) * 100}%`;

                this.updateLines();

                if (!audio.paused && !audio.ended) {
                    state.audioRafId = requestAnimationFrame((ts) => this.updateUI(ts));
                } else {
                    state.audioRafId = null;
                }
            },

            cancelRaf() {
                const state = ProjectApp.pageSpecificModule.state;

                if (state.audioRafId) {
                    cancelAnimationFrame(state.audioRafId);
                    state.audioRafId = null;
                }
            },

            setPlayPauseLabel(mode) {
                const state = ProjectApp.pageSpecificModule.state;
                state.audioCachedElements.playPauseBtn.textContent = mode === 'play' ? 'play' : 'pause';
            },

            hidePlayer() {
    const state = ProjectApp.pageSpecificModule.state;
    const wrapper = state.audioCachedElements.wrapper;

    wrapper.style.opacity = '0';
    wrapper.style.transform = 'translateY(-110%)';

    const onTransitionEnd = () => {
        wrapper.style.display = 'none';
        wrapper.removeEventListener('transitionend', onTransitionEnd);
        
        gsap.to(state.audioAllLines, {
            '--fill': '100%',
            duration: 0.5,
            ease: 'power2.out',
            stagger: 0.03
        });
    };

    this.addTrackedListener(wrapper, 'transitionend', onTransitionEnd);
},

            showAndPlay() {
                const state = ProjectApp.pageSpecificModule.state;
                const wrapper = state.audioCachedElements.wrapper;
                const audio = state.audioInstance;

                wrapper.style.display = '';
                void wrapper.offsetWidth;
                wrapper.style.opacity = '1';
                wrapper.style.transform = 'translateY(0)';

                state.audioAllLines.forEach(el => el.style.setProperty('--fill', '0%'));

                audio.play()
                    .then(() => {
                        this.setPlayPauseLabel('pause');
                        this.cancelRaf();
                        this.updateUI();
                    })
                    .catch(() => {
                        this.setPlayPauseLabel('play');
                    });
            },

            handlePlay() {
                this.setPlayPauseLabel('pause');
                this.cancelRaf();
                this.updateUI();
            },

            handlePause() {
                const state = ProjectApp.pageSpecificModule.state;
                const audio = state.audioInstance;
                const elements = state.audioCachedElements;

                this.cancelRaf();

                elements.timeNow.textContent = ProjectApp.pageSpecificModule.helpers.formatTime(audio.currentTime);

                const duration = (audio.duration && isFinite(audio.duration)) ? audio.duration : 0;
                const progress = duration > 0 ? (audio.currentTime / duration) : 0;
                elements.activeLine.style.width = `${Math.max(0, Math.min(1, progress)) * 100}%`;

                this.updateLines();
            },

            handleEnded() {
                const state = ProjectApp.pageSpecificModule.state;
                const audio = state.audioInstance;
                const elements = state.audioCachedElements;

                this.cancelRaf();

                elements.activeLine.style.width = '100%';
                elements.timeNow.textContent = ProjectApp.pageSpecificModule.helpers.formatTime(
                    audio.duration || audio.currentTime
                );
                this.setPlayPauseLabel('play');
                this.hidePlayer();
            },

            bindEventHandlers() {
                const state = ProjectApp.pageSpecificModule.state;
                const elements = state.audioCachedElements;
                const audio = state.audioInstance;

                const handleLineClick = (e) => {
                    const rect = elements.lineWrap.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const ratio = Math.max(0, Math.min(1, x / rect.width));

                    if (isFinite(audio.duration) && audio.duration > 0) {
                        audio.currentTime = audio.duration * ratio;
                        elements.timeNow.textContent = ProjectApp.pageSpecificModule.helpers.formatTime(audio.currentTime);
                        elements.activeLine.style.width = `${ratio * 100}%`;
                        this.updateLines();
                    }
                };

                const handlePlayPauseClick = () => {
                    const label = (elements.playPauseBtn.textContent || '').trim().toLowerCase();

                    if (label === 'pause') {
                        audio.pause();
                        this.setPlayPauseLabel('play');
                    } else {
                        audio.play()
                            .then(() => {
                                this.setPlayPauseLabel('pause');
                                this.cancelRaf();
                                this.updateUI();
                            })
                            .catch(() => {});
                    }
                };

                const handleCloseClick = () => {
                    audio.pause();
                    this.setPlayPauseLabel('play');
                    this.hidePlayer();
                };

                const handleBioTriggerClick = () => {
                    this.showAndPlay();
                };

                elements.lineWrap.style.cursor = 'pointer';
                elements.playPauseBtn.style.cursor = 'pointer';
                elements.closeBtn.style.cursor = 'pointer';
                elements.bioTrigger.style.cursor = 'pointer';

                this.addTrackedListener(elements.lineWrap, 'click', handleLineClick);
                this.addTrackedListener(elements.playPauseBtn, 'click', handlePlayPauseClick);
                this.addTrackedListener(elements.closeBtn, 'click', handleCloseClick);
                this.addTrackedListener(elements.bioTrigger, 'click', handleBioTriggerClick, { passive: true });
            },

            initializePlayerUI() {
                const state = ProjectApp.pageSpecificModule.state;
                const wrapper = state.audioCachedElements.wrapper;

                wrapper.style.display = 'none';
                wrapper.style.opacity = '0';
                wrapper.style.transform = 'translateY(-110%)';
            },

            init() {
                if (!this.cacheElements()) return;

                this.initializeAudio();
                this.initializePlayerUI();
                this.bindEventHandlers();

                const readyFonts = () => {
                    this.prepareSplitText();
                };

                if (document.fonts && document.fonts.ready) {
                    document.fonts.ready.then(readyFonts);
                } else {
                    window.addEventListener('load', readyFonts, { once: true });
                }
            },

            cleanup() {
                const state = ProjectApp.pageSpecificModule.state;

                this.cancelRaf();

                if (state.audioInstance) {
                    state.audioInstance.pause();
                    state.audioInstance.src = '';
                    state.audioInstance = null;
                }

                state.audioEventListeners.forEach(({ element, event, handler, options }) => {
                    try {
                        element.removeEventListener(event, handler, options);
                    } catch (e) {}
                });

                state.audioEventListeners = [];
                state.audioAllLines = [];
                state.audioLastUpdateTime = 0;
                state.audioCachedElements = {
                    wrapper: null,
                    timeNow: null,
                    timeDur: null,
                    activeLine: null,
                    playPauseBtn: null,
                    closeBtn: null,
                    bioTrigger: null,
                    lineWrap: null
                };
            }
        }
};
