/* About Page - JavaScript block 10
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

Object.assign(ProjectApp.pageSpecificModule, {
    partners: {
        addTrackedListener(element, event, handler, options) {
            const state = ProjectApp.pageSpecificModule.state;
            element.addEventListener(event, handler, options);
            state.partnersEventListeners.push({ element, event, handler, options });
        },

        parsePartnersText(textContainer) {
            const config = ProjectApp.pageSpecificModule.config;
            let originalText = textContainer.textContent;

            config.PARTNERS.SKIP_PHRASES.forEach(phrase => {
                originalText = originalText.replace(
                    new RegExp(phrase, 'g'),
                    '|SKIP|' + phrase + '|SKIP|'
                );
            });

            return originalText
                .split(/,|\|SKIP\|/)
                .map(part => part.trim())
                .filter(part => part.length > 0);
        },

        buildTextWithSpans(textContainer, parts) {
            const config = ProjectApp.pageSpecificModule.config;
            const state = ProjectApp.pageSpecificModule.state;

            textContainer.innerHTML = '';
            let imageIndex = 0;
            const wordItems = [];

            parts.forEach((part, index) => {
                const isSkipPhrase = config.PARTNERS.SKIP_PHRASES.includes(part);

                if (isSkipPhrase) {
                    textContainer.appendChild(document.createTextNode(part));
                } else {
                    const span = document.createElement('span');
                    span.className = 'word-item';
                    span.style.cursor = 'pointer';
                    span.setAttribute('data-image-index', imageIndex);
                    span.textContent = part;
                    wordItems.push(span);
                    textContainer.appendChild(span);
                    imageIndex++;
                }

                if (index < parts.length - 1) {
                    const nextPart = parts[index + 1];
                    const currentIsSkip = config.PARTNERS.SKIP_PHRASES.includes(part);
                    const nextIsSkip = config.PARTNERS.SKIP_PHRASES.includes(nextPart);

                    if (!currentIsSkip && !nextIsSkip) {
                        textContainer.appendChild(document.createTextNode(', '));
                    } else if (!currentIsSkip && nextPart === 'and') {
                        textContainer.appendChild(document.createTextNode(', '));
                    } else if (currentIsSkip) {
                        textContainer.appendChild(document.createTextNode(' '));
                    }
                }
            });

            return wordItems;
        },

        initializeImages(logoWrapper) {
            const images = logoWrapper.querySelectorAll('.partners-logo-image');

            gsap.set(logoWrapper, { 
                visibility: 'visible' 
            });

            images.forEach((img) => {
                gsap.set(img, {
                    display: 'block',
                    opacity: 0,
                    zIndex: 0
                });
            });

            return Array.from(images);
        },

        showImage(imgIndex, skipAutoplayRestart = false) {
            const state = ProjectApp.pageSpecificModule.state;
            const config = ProjectApp.pageSpecificModule.config;

            if (
                imgIndex === state.partnersCurrentImageIndex ||
                imgIndex < 0 ||
                imgIndex >= state.partnersImages.length
            ) {
                return;
            }

            const oldIndex = state.partnersCurrentImageIndex;
            state.partnersCurrentImageIndex = imgIndex;

            state.partnersImages.forEach((img, i) => {
                gsap.killTweensOf(img);

                if (i === imgIndex) {
                    gsap.set(img, {
                        zIndex: 10,
                    });
                    gsap.to(img, {
                        opacity: 1,
                        duration: config.ANIMATION.FADE_DURATION,
                        ease: config.ANIMATION.EASE_TEXT,
                        overwrite: true
                    });
                } else {
                    gsap.to(img, {
                        opacity: 0,
                        duration: config.ANIMATION.FADE_DURATION,
                        ease: config.ANIMATION.EASE_TEXT,
                        overwrite: true,
                        onComplete: () => {
                            gsap.set(img, {
                                zIndex: 0,
                            });
                        }
                    });
                }
            });

            if (!skipAutoplayRestart && !state.partnersIsHovering) {
                this.stopAutoplay();
                this.startAutoplay();
            }
        },

        startAutoplay() {
            const state = ProjectApp.pageSpecificModule.state;
            const config = ProjectApp.pageSpecificModule.config;

            this.stopAutoplay();

            const playNext = () => {
                if (!state.partnersIsHovering) {
                    let next = (state.partnersCurrentImageIndex + 1) % state.partnersImages.length;

                    if (next === 0 && state.partnersCurrentImageIndex === state.partnersImages.length - 1) {
                        state.partnersImages.forEach((img) => {
                            gsap.set(img, {
                                opacity: 0,
                                zIndex: 0
                            });
                        });
                        state.partnersCurrentImageIndex = -1;
                        next = 0;
                    }

                    this.showImage(next, true);
                }

                state.partnersAutoplayInterval = setTimeout(playNext, config.PARTNERS.AUTOPLAY_DELAY);
            };

            state.partnersAutoplayInterval = setTimeout(playNext, config.PARTNERS.AUTOPLAY_DELAY);
        },

        scheduleAutoplayResume() {
            const state = ProjectApp.pageSpecificModule.state;
            const config = ProjectApp.pageSpecificModule.config;

            if (state.partnersAutoplayResumeTimeout) {
                clearTimeout(state.partnersAutoplayResumeTimeout);
                state.partnersAutoplayResumeTimeout = null;
            }

            if (state.partnersIsHovering) return;

            const delay = typeof config.PARTNERS.AUTOPLAY_RESUME_DELAY === 'number'
                ? config.PARTNERS.AUTOPLAY_RESUME_DELAY
                : 250;

            state.partnersAutoplayResumeTimeout = setTimeout(() => {
                state.partnersAutoplayResumeTimeout = null;
                if (!state.partnersIsHovering) {
                    this.startAutoplay();
                }
            }, delay);
        },

        stopAutoplay() {
            const state = ProjectApp.pageSpecificModule.state;

            if (state.partnersAutoplayInterval) {
                clearTimeout(state.partnersAutoplayInterval);
                state.partnersAutoplayInterval = null;
            }

            if (state.partnersAutoplayResumeTimeout) {
                clearTimeout(state.partnersAutoplayResumeTimeout);
                state.partnersAutoplayResumeTimeout = null;
            }
        },

        createScrollHandler(bioSection, logoWrapper) {
            const config = ProjectApp.pageSpecificModule.config;
            const state = ProjectApp.pageSpecificModule.state;

            return () => {
                const visibility = ProjectApp.pageSpecificModule.helpers.getViewportVisibility(bioSection);
                const fadeInThreshold = visibility.viewportHeight * config.SCROLL.VIEWPORT_FADE_IN_THRESHOLD;
                const fadeOutBottomThreshold = visibility.viewportHeight * config.SCROLL.VIEWPORT_FADE_OUT_THRESHOLD;

                const shouldShow = visibility.rect.top <= fadeInThreshold &&
                    visibility.rect.bottom > fadeOutBottomThreshold &&
                    visibility.percentInView >= config.SCROLL.MIN_VISIBLE_PERCENTAGE;

                if (shouldShow === state.partnersLogoVisible) return;
                state.partnersLogoVisible = shouldShow;

                if (shouldShow) {
                    gsap.to(logoWrapper, {
                        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                        duration: 0.6,
                        ease: 'mainEase',
                        overwrite: true,
                        onComplete: () => {
                            if (!state.partnersAutoplayInterval && state.partnersCurrentImageIndex < 0) {
                                this.showImage(0, true);
                                this.startAutoplay();
                            }
                        }
                    });
                } else {
                    gsap.to(logoWrapper, {
                        clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)',
                        duration: 0.6,
                        ease: 'mainEase',
                        overwrite: true
                    });
                    this.stopAutoplay();
                }
            };
        },

        bindScrollListener(handleScroll) {
            const state = ProjectApp.pageSpecificModule.state;
            const throttledHandler = ProjectApp.pageSpecificModule.helpers.throttle(handleScroll, 16);

            if (state.lenisInstance) {
                state.partnersScrollHandler = throttledHandler;
                state.partnersBoundToLenis = true;
                state.lenisInstance.on('scroll', throttledHandler);
            } else {
                window.addEventListener('scroll', throttledHandler, { passive: true });
                state.partnersScrollHandler = throttledHandler;
                state.partnersBoundToLenis = false;
            }
        },

        applySplitAndAnimation(textContainer) {
            const state = ProjectApp.pageSpecificModule.state;
            const config = ProjectApp.pageSpecificModule.config;

            const isBioLyrics = !!textContainer.closest('.bio-text-wrapper');

            if (isBioLyrics) {
                this.bindWordHoverEvents();
                return;
            }

            if (typeof SplitType === 'undefined') return;

            const lines = ProjectApp.pageSpecificModule.helpers.splitAndWrapLines(textContainer, {
                initialY: '110%'
            });

            if (lines.length > 0 && typeof ScrollTrigger !== 'undefined') {
                const st = ProjectApp.pageSpecificModule.helpers.createScrollReveal(textContainer, {
                    stagger: config.ANIMATION.TEXT_REVEAL_STAGGER,
                    onEnter: () => {
                        gsap.to(lines, {
                            y: '0%',
                            duration: config.ANIMATION.TEXT_REVEAL_DURATION,
                            ease: config.ANIMATION.EASE_TEXT,
                            stagger: config.ANIMATION.TEXT_REVEAL_STAGGER
                        });
                    }
                });

                if (st) {
                    state.scrollTriggers.push(st);
                }
            }
            this.bindWordHoverEvents();
        },

        bindWordHoverEvents() {
            const state = ProjectApp.pageSpecificModule.state;

            state.partnersWordItems.forEach(span => {
                const handleMouseEnter = () => {
                    const imgIndex = parseInt(span.getAttribute('data-image-index'), 10);
                    state.partnersIsHovering = true;

                    this.stopAutoplay();

                    this.showImage(imgIndex, true);
                };

                const handleMouseLeave = () => {
                    state.partnersIsHovering = false;
                    this.scheduleAutoplayResume();
                };

                this.addTrackedListener(span, 'mouseenter', handleMouseEnter);
                this.addTrackedListener(span, 'mouseleave', handleMouseLeave);
            });
        },

        init() {
            const state = ProjectApp.pageSpecificModule.state;

            if (state.partnersInitialized) return;

            const textContainer = document.querySelector('[word-split]');
            const logoWrapper = document.querySelector('.partners-logo-wrapper');
            const bioSection = document.querySelector('.bio-section');

            if (!textContainer || !logoWrapper || !bioSection) return;

            state.partnersImages = this.initializeImages(logoWrapper);
            const parts = this.parsePartnersText(textContainer);
            state.partnersWordItems = this.buildTextWithSpans(textContainer, parts);

            const handleScroll = this.createScrollHandler(bioSection, logoWrapper);
            this.bindScrollListener(handleScroll);
            handleScroll();

            const applyWhenReady = () => {
                this.applySplitAndAnimation(textContainer);
            };

            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(applyWhenReady);
            } else {
                window.addEventListener('load', applyWhenReady, { once: true });
            }

            state.partnersInitialized = true;
        },

        cleanup() {
            const state = ProjectApp.pageSpecificModule.state;

            this.stopAutoplay();

            state.partnersEventListeners.forEach(({ element, event, handler, options }) => {
                try {
                    element.removeEventListener(event, handler, options);
                } catch (e) {}
            });

            if (state.partnersScrollHandler) {
                if (state.partnersBoundToLenis && state.lenisInstance && typeof state.lenisInstance.off === 'function') {
                    state.lenisInstance.off('scroll', state.partnersScrollHandler);
                } else {
                    window.removeEventListener('scroll', state.partnersScrollHandler);
                }
            }

            state.partnersScrollHandler = null;
            state.partnersBoundToLenis = false;
            state.partnersInitialized = false;
            state.partnersAutoplayInterval = null;

            if (state.partnersAutoplayResumeTimeout) {
                clearTimeout(state.partnersAutoplayResumeTimeout);
            }
            state.partnersAutoplayResumeTimeout = null;
						state.partnersLogoVisible = false;
            state.partnersIsHovering = false;
            state.partnersCurrentImageIndex = -1;
            state.partnersImages = [];
            state.partnersWordItems = [];
            state.partnersEventListeners = [];
        }
    },
				
// DESTINATIONS SCROLL IN VIEW
        destinations: {
            init() {
                if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

                gsap.registerPlugin(ScrollTrigger);

                const state = ProjectApp.pageSpecificModule.state;
                const config = ProjectApp.pageSpecificModule.config;
                const DURATION_TEXT = 0.6;
                const EASE_TEXT = 'power3.out';
                const ITEM_DELAY = 0.1;

                document.querySelectorAll('.destinations-section .destination-text-block').forEach(block => {
                    const items = [...block.querySelectorAll('.destination-text-item')];
                    const texts = items.flatMap(it => [...it.querySelectorAll('.text-mono, .text-regular')]);

                    gsap.set(texts, { y: '110%' });

                    const tl = gsap.timeline({
                        scrollTrigger: {
                            trigger: block,
                            start: 'top 75%',
                            toggleActions: 'play none none none'
                        }
                    });

                    items.forEach((it, i) => {
                        const inItem = [...it.querySelectorAll('.text-mono, .text-regular')];
                        tl.to(inItem, { y: '0%', duration: DURATION_TEXT, ease: EASE_TEXT }, i * ITEM_DELAY);
                    });

                    state.destinationsScrollTriggers.push(tl.scrollTrigger);
                });

                document.querySelectorAll('.destinations-section .destinations-images-container').forEach(el => {
                    const startPoly = 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)';
                    const endPoly = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
                    const center = el.querySelector('.central-image-block');
                    const left = el.querySelector('.left-image-block');
                    const right = el.querySelector('.right-image-block');

                    gsap.set(el, { clipPath: startPoly, WebkitClipPath: startPoly, willChange: 'clip-path' });
                    if (center) gsap.set(center, { scale: 1.15, willChange: 'transform' });
                    if (left) gsap.set(left, { xPercent: 50, willChange: 'transform' });
                    if (right) gsap.set(right, { xPercent: -50, willChange: 'transform' });

                    const tl = gsap.timeline({
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 75%',
                            toggleActions: 'play none none none'
                        }
                    });

                    tl.to(el, {
                        clipPath: endPoly,
                        WebkitClipPath: endPoly,
                        duration: 1.5,
                        ease: 'power3.out',
                        onComplete() {
                            el.style.willChange = '';
                        }
                    }, 0);

                    if (center) {
                        tl.to(center, {
                            scale: 1,
                            duration: 1.5,
                            ease: 'power3.out',
                            onComplete() {
                                center.style.willChange = '';
                            }
                        }, 0);
                    }

                    if (left || right) {
                        tl.addLabel('sides', '+=0');
                        tl.add('afterReveal', '+=0');
                        tl.to([left, right].filter(Boolean), {
                            xPercent: 0,
                            duration: 0.9,
                            ease: 'power3.out',
                            onComplete() {
                                if (left) left.style.willChange = '';
                                if (right) right.style.willChange = '';
                            }
                        }, '>-0.01');
                    }

                    state.destinationsScrollTriggers.push(tl.scrollTrigger);
                });
            },

            cleanup() {
                const state = ProjectApp.pageSpecificModule.state;

                (state.destinationsScrollTriggers || []).forEach(st => {
                    try {
                        if (st && st.kill) st.kill();
                    } catch (e) {}
                });

                state.destinationsScrollTriggers = [];
            }
        },


// DESTINATIONS HOVER
        destinationsHover: {
    state: {
        eventListeners: [],
        autoplayInterval: null,
        currentAutoplayIndex: 0,
        autoplayDelay: 3000
    },

    addTrackedListener(element, event, handler, options) {
        element.addEventListener(event, handler, options);
        this.state.eventListeners.push({ element, event, handler, options });
    },

    init() {
        if (typeof gsap === 'undefined') return;

        const isMobile = window.innerWidth <= 991;

        document.querySelectorAll('.destinations-container').forEach(container => {
            const wrappers = [...container.querySelectorAll('.destinations-images-wrapper')];
            const items = [...container.querySelectorAll('.destination-text-item')];

            if (!wrappers.length || !items.length) return;

            wrappers.forEach(wrapper => {
                const left = wrapper.querySelector('.left-image-block');
                const center = wrapper.querySelector('.central-image-block');
                const right = wrapper.querySelector('.right-image-block');

                gsap.set(wrapper, { zIndex: 0 });

                if (left) {
                    gsap.set(left, {
                        clipPath: 'inset(0% 0% 100% 0%)',
                        WebkitClipPath: 'inset(0% 0% 100% 0%)'
                    });
                }

                if (center) {
                    gsap.set(center, {
                        clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)',
                        WebkitClipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)'
                    });
                }

                if (right) {
                    gsap.set(right, {
                        clipPath: 'inset(100% 0% 0% 0%)',
                        WebkitClipPath: 'inset(100% 0% 0% 0%)'
                    });
                }
            });

            const lastIndex = wrappers.length - 1;

            if (wrappers[lastIndex]) {
                const left = wrappers[lastIndex].querySelector('.left-image-block');
                const center = wrappers[lastIndex].querySelector('.central-image-block');
                const right = wrappers[lastIndex].querySelector('.right-image-block');

                gsap.set(wrappers[lastIndex], { zIndex: 1 });

                if (left) {
                    gsap.set(left, {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        WebkitClipPath: 'inset(0% 0% 0% 0%)'
                    });
                }

                if (center) {
                    gsap.set(center, {
                        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                        WebkitClipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
                    });
                }

                if (right) {
                    gsap.set(right, {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        WebkitClipPath: 'inset(0% 0% 0% 0%)'
                    });
                }
            }

            let zCursor = 1;
            let activeIndex = lastIndex;

            const revealWrapper = (wrapper, idx) => {
                if (idx === activeIndex) return;

                activeIndex = idx;
                zCursor += 1;

                const left = wrapper.querySelector('.left-image-block');
                const center = wrapper.querySelector('.central-image-block');
                const right = wrapper.querySelector('.right-image-block');

                gsap.set(wrapper, { zIndex: zCursor });

                const tl = gsap.timeline();

                if (left) {
                    gsap.set(left, {
                        clipPath: 'inset(0% 0% 100% 0%)',
                        WebkitClipPath: 'inset(0% 0% 100% 0%)',
                        willChange: 'clip-path'
                    });
                    tl.to(left, {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        WebkitClipPath: 'inset(0% 0% 0% 0%)',
                        duration: 1.25,
                        ease: 'power4.out',
                        onComplete() {
                            left.style.willChange = '';
                        }
                    }, 0);
                }

                if (center) {
                    gsap.set(center, {
                        clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)',
                        WebkitClipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)',
                        willChange: 'clip-path'
                    });
                    tl.to(center, {
                        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                        WebkitClipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                        duration: 1.25,
                        ease: 'power4.out',
                        onComplete() {
                            center.style.willChange = '';
                        }
                    }, 0);
                }

                if (right) {
                    gsap.set(right, {
                        clipPath: 'inset(100% 0% 0% 0%)',
                        WebkitClipPath: 'inset(100% 0% 0% 0%)',
                        willChange: 'clip-path'
                    });
                    tl.to(right, {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        WebkitClipPath: 'inset(0% 0% 0% 0%)',
                        duration: 1.25,
                        ease: 'power4.out',
                        onComplete() {
                            right.style.willChange = '';
                        }
                    }, 0);
                }
            };

            if (isMobile) {
                const startAutoplay = () => {
                    this.stopAutoplay();
                    
                    this.state.autoplayInterval = setInterval(() => {
                        this.state.currentAutoplayIndex = (this.state.currentAutoplayIndex + 1) % wrappers.length;
                        
                        const target = wrappers[this.state.currentAutoplayIndex];
                        if (target) revealWrapper(target, this.state.currentAutoplayIndex);
                    }, this.state.autoplayDelay);
                };

                const handleTap = (idx) => {
                    const target = wrappers[idx];
                    if (target) {
                        revealWrapper(target, idx);
                        this.state.currentAutoplayIndex = idx;
                        
                        this.stopAutoplay();
                        setTimeout(() => {
                            startAutoplay();
                        }, this.state.autoplayDelay);
                    }
                };

                items.forEach((it, i) => {
                    this.addTrackedListener(it, 'click', () => handleTap(i), { passive: true });
                });

                this.state.currentAutoplayIndex = lastIndex;
                startAutoplay();
                
            } else {
                items.forEach((it, i) => {
                    const handleInteraction = () => {
                        const target = wrappers[i];
                        if (target) revealWrapper(target, i);
                    };

                    this.addTrackedListener(it, 'mouseenter', handleInteraction, { passive: true });
                    this.addTrackedListener(it, 'focus', handleInteraction);
                });
            }
        });
    },

    stopAutoplay() {
        if (this.state.autoplayInterval) {
            clearInterval(this.state.autoplayInterval);
            this.state.autoplayInterval = null;
        }
    },

    cleanup() {
        this.stopAutoplay();
        
        this.state.eventListeners.forEach(({ element, event, handler, options }) => {
            try {
                element.removeEventListener(event, handler, options);
            } catch (e) {}
        });
        this.state.eventListeners = [];
        this.state.currentAutoplayIndex = 0;
    }
},


// AWARDS ANIMATION
        awards: {
            init() {
                const awardsSection = document.querySelector('.awards-section');
                if (!awardsSection) return;

                const imageBlocks = awardsSection.querySelectorAll('.award-image-block');
                if (!imageBlocks.length) return;

                const blockImages = Array.from(imageBlocks).map(block =>
                    Array.from(block.querySelectorAll('.award-image'))
                );

                let currentIndex = 0;
                const imagesPerBlock = blockImages[0] ? blockImages[0].length : 0;
                if (!imagesPerBlock) return;

                const opacityElements = {
                    one: awardsSection.querySelectorAll('[data-opacity-one]'),
                    two: awardsSection.querySelectorAll('[data-opacity-two]'),
                    three: awardsSection.querySelectorAll('[data-opacity-three]'),
                    four: awardsSection.querySelectorAll('[data-opacity-four]')
                };

                blockImages.forEach(images => {
                    images.forEach((img) => {
                        gsap.set(img, { opacity: 0, display: 'block' });
                    });
                });

                gsap.set(opacityElements.one, { opacity: 0.5 });
                gsap.set(opacityElements.two, { opacity: 0.5 });
                gsap.set(opacityElements.three, { opacity: 0.5 });
                gsap.set(opacityElements.four, { opacity: 0.5 });

                const showImagesAtIndex = (index) => {
                    blockImages.forEach(images => {
                        images.forEach((img, i) => {
                            if (i <= index) {
                                gsap.to(img, { opacity: 1, duration: 0.2, ease: 'power3.out' });
                            } else {
                                gsap.to(img, { opacity: 0, duration: 0.2, ease: 'power3.out' });
                            }
                        });
                    });

                    const opacityKeys = ['one', 'two', 'three', 'four'];
                    opacityKeys.forEach((key, i) => {
                        if (opacityElements[key].length) {
                            if (i === index) {
                                gsap.to(opacityElements[key], { opacity: 1, duration: 0.4, ease: 'power3.out' });
                            } else {
                                gsap.to(opacityElements[key], { opacity: 0.5, duration: 0.4, ease: 'power3.out' });
                            }
                        }
                    });
                };

                showImagesAtIndex(0);

                const handleScroll = () => {
                    const sectionRect = awardsSection.getBoundingClientRect();
                    const viewportHeight = window.innerHeight;
                    const scrollStart = sectionRect.top - (viewportHeight * 0.5);
                    const scrollEnd = sectionRect.bottom - (viewportHeight * 0.5);
                    const scrollRange = scrollEnd - scrollStart;
                    const progressRaw = scrollRange ? (-scrollStart / scrollRange) : 0;
                    const scrollProgress = Math.max(0, Math.min(1, progressRaw));
                    const newIndex = Math.floor(scrollProgress * imagesPerBlock);
                    const clampedIndex = Math.max(0, Math.min(imagesPerBlock - 1, newIndex));

                    if (clampedIndex !== currentIndex) {
                        currentIndex = clampedIndex;
                        showImagesAtIndex(currentIndex);
                    }
                };

                const state = ProjectApp.pageSpecificModule.state;
                const lenis = state.lenisInstance;

                if (lenis) {
                    const throttledHandler = ProjectApp.pageSpecificModule.helpers.throttle(handleScroll, 16);
                    state.awardsScrollHandler = throttledHandler;
                    state.awardsBoundToLenis = true;
                    lenis.on('scroll', throttledHandler);
                } else {
                    const throttledHandler = ProjectApp.pageSpecificModule.helpers.throttle(handleScroll, 16);
                    window.addEventListener('scroll', throttledHandler, { passive: true });
                    state.awardsScrollHandler = throttledHandler;
                    state.awardsBoundToLenis = false;
                }

                handleScroll();
            },

            cleanup() {
                const state = ProjectApp.pageSpecificModule.state;

                if (state.awardsScrollHandler) {
                    if (state.awardsBoundToLenis && state.lenisInstance && typeof state.lenisInstance.off === 'function') {
                        state.lenisInstance.off('scroll', state.awardsScrollHandler);
                    } else {
                        window.removeEventListener('scroll', state.awardsScrollHandler);
                    }
                }

                state.awardsScrollHandler = null;
                state.awardsBoundToLenis = false;
            }
        },


// PRESS ANIMATION
        press: {
            state: {
                marqueeAnimations: [],
                draggables: [],
                truncateResizeHandler: null
            },

            debounce(func, wait) {
                let timeout;
                return function(...args) {
                    clearTimeout(timeout);
                    timeout = setTimeout(() => func.apply(this, args), wait);
                };
            },

            truncateText() {
    const els = document.querySelectorAll('.press-bottom .text-abs');
    if (!els.length) return;
    
    els.forEach(el => {
        if (!el.dataset.originalText) {
            el.dataset.originalText = (el.textContent || '').trim();
        }
        const original = el.dataset.originalText;
        
        const prevWS = el.style.whiteSpace;
        el.style.whiteSpace = 'nowrap';
        el.textContent = original;
        const available = el.clientWidth || el.getBoundingClientRect().width || 0;
        
        if (el.scrollWidth <= available) {
            el.style.whiteSpace = prevWS;
            return;
        }
        
        const words = original.split(/\s+/).filter(Boolean);
        if (words.length === 0) {
            el.textContent = '...';
            el.style.whiteSpace = prevWS;
            return;
        }
        
        const setCandidate = (count) => {
            if (count <= 0) return '...';
            return words.slice(0, count).join(' ') + '...';
        };
        
        let left = words.length - 1;
        el.textContent = setCandidate(left);
        
        while (el.scrollWidth > available && left > 0) {
            left--;
            el.textContent = setCandidate(left);
        }
        
        if (el.scrollWidth > available) {
            el.textContent = '...';
        }
        
        el.style.whiteSpace = prevWS;
    });
},

            indexBlocks() {
                const allMarqueeLists = document.querySelectorAll('.marquee-list');
                if (!allMarqueeLists.length) return;

                const firstList = allMarqueeLists[0];
                const firstListBlocks = firstList.querySelectorAll('.press-block');
                const totalCount = firstListBlocks.length;

                const formatNumber = (num) => (num < 10 ? '0' + num : '' + num);
                const formattedTotal = formatNumber(totalCount);

                const pressCountElement = document.querySelector('[press-count]');
                if (pressCountElement) {
                    pressCountElement.textContent = formattedTotal;
                }

                allMarqueeLists.forEach((list) => {
                    const blocks = list.querySelectorAll('.press-block');
                    blocks.forEach((block, index) => {
                        const indexElement = block.querySelector('[article-index]');
                        if (indexElement) {
                            indexElement.textContent = formatNumber(index + 1);
                        }
                    });
                });
            },

            initHover() {
    const pressHovers = document.querySelectorAll('.press-hover');
    pressHovers.forEach(pressHover => {
        if (pressHover.dataset.hoverInitialized === 'true') return;
        const inner = pressHover.querySelector('.article-hover-inner');
        if (!inner) return;
        
        if (getComputedStyle(pressHover).position === 'static') {
            pressHover.style.position = 'relative';
        }
        pressHover.style.pointerEvents = 'auto';
        inner.style.position = 'absolute';
        inner.style.left = '50%';
        inner.style.top = '50%';
        inner.style.transform = 'translate(-50%, -50%)';
        inner.style.pointerEvents = 'none';
        inner.style.opacity = '0';
        inner.style.transition = 'opacity .2s ease-out';
        
        let isHovering = false;
        let animationFrame = null;
        let current = { x: 0, y: 0 };
        let target = { x: 0, y: 0 };
        const speed = 1 - Math.pow(0.5, 16.67 / 200);
        
        const lerp = (start, end, factor) => start + (end - start) * factor;
        
        const animate = () => {
            current.x = lerp(current.x, target.x, speed);
            current.y = lerp(current.y, target.y, speed);
            
            inner.style.transform = `translate(calc(-50% + ${current.x}px), calc(-50% + ${current.y}px))`;
            
            if (isHovering || Math.abs(current.x - target.x) > 0.5 || Math.abs(current.y - target.y) > 0.5) {
                animationFrame = requestAnimationFrame(animate);
            } else {
                animationFrame = null;
            }
        };
        
        const handleMouseEnter = (e) => {
            isHovering = true;
            const r = pressHover.getBoundingClientRect();
            const x = e.clientX - r.left - r.width / 2;
            const y = e.clientY - r.top - r.height / 2;
            
            current.x = x;
            current.y = y;
            target.x = x;
            target.y = y;
            
            inner.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
            inner.style.opacity = '1';
            
            if (!animationFrame) {
                animationFrame = requestAnimationFrame(animate);
            }
        };
        
        const handleMouseMove = (e) => {
            if (!isHovering) return;
            const r = pressHover.getBoundingClientRect();
            target.x = e.clientX - r.left - r.width / 2;
            target.y = e.clientY - r.top - r.height / 2;
        };
        
        const handleMouseLeave = () => {
            isHovering = false;
            inner.style.opacity = '0';
            
            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }
            
            setTimeout(() => {
                if (!isHovering) {
                    current.x = 0;
                    current.y = 0;
                    target.x = 0;
                    target.y = 0;
                    inner.style.transform = 'translate(-50%, -50%)';
                }
            }, 300);
        };
        
        pressHover.addEventListener('mouseenter', handleMouseEnter);
        pressHover.addEventListener('mousemove', handleMouseMove);
        pressHover.addEventListener('mouseleave', handleMouseLeave);
        
        const shuffleElements = pressHover.querySelectorAll('[data-shuffle]');
        shuffleElements.forEach(shuffleEl => {
            ProjectApp.animations.initAlternatingShuffleForElement(shuffleEl);
        });
        
        pressHover.dataset.hoverInitialized = 'true';
    });
},

            initMarqueeInfinite(wrapper, direction = 1) {
                const originalBlock = wrapper.querySelector('.marquee-block');
                if (!originalBlock) return;

                let totalWidth;
                let marqueeTween;
                const repeatTimes = 3;

                for (let i = 0; i < repeatTimes; i++) {
                    const clone = originalBlock.cloneNode(true);
                    wrapper.appendChild(clone);
                }

                const DURATION = 80;

                const createAnimation = (startX) => {
                    if (direction === 1) {
                        return gsap.to(wrapper, {
                            x: startX - totalWidth,
                            duration: DURATION,
                            ease: 'none',
                            repeat: -1,
                            modifiers: {
                                x: gsap.utils.unitize(x => gsap.utils.wrap(-totalWidth, 0, parseFloat(x)))
                            }
                        });
                    } else {
                        return gsap.to(wrapper, {
                            x: startX + totalWidth,
                            duration: DURATION,
                            ease: 'none',
                            repeat: -1,
                            modifiers: {
                                x: gsap.utils.unitize(x => gsap.utils.wrap(-totalWidth, 0, parseFloat(x)))
                            }
                        });
                    }
                };

                const setup = () => {
                    wrapper.offsetHeight;
                    totalWidth = originalBlock.offsetWidth;

                    if (direction === 1) {
                        gsap.set(wrapper, { x: 0 });
                        marqueeTween = createAnimation(0);
                    } else {
                        gsap.set(wrapper, { x: -totalWidth });
                        marqueeTween = createAnimation(-totalWidth);
                    }

                    const draggable = Draggable.create(wrapper, {
                        type: 'x',
                        inertia: true,
                        trigger: wrapper,
                        throwProps: true,
                        maxDuration: 1,
                        minDuration: 0.5,
                        overshootTolerance: 0,
                        onPress: function() {
                            marqueeTween.kill();
                        },
                        onDrag: function() {
                            this.x = gsap.utils.wrap(-totalWidth, 0, this.x);
                            gsap.set(wrapper, { x: this.x });
                        },
                        onThrowUpdate: function() {
                            this.x = gsap.utils.wrap(-totalWidth, 0, this.x);
                            gsap.set(wrapper, { x: this.x });
                        },
                        onThrowComplete: function() {
                            const currentX = gsap.getProperty(wrapper, 'x');
                            marqueeTween = createAnimation(currentX);
                        }
                    });

                    this.state.draggables.push(...draggable);
                    this.state.marqueeAnimations.push(marqueeTween);
                };

                setTimeout(setup, 100);
            },

            initMarquee() {
                if (typeof gsap === 'undefined' || typeof Draggable === 'undefined') return;

                const wrapper1 = document.querySelector('.marquee-wrapper-1');
                const wrapper2 = document.querySelector('.marquee-wrapper-2');

                if (wrapper1) this.initMarqueeInfinite(wrapper1, 1);
                if (wrapper2) this.initMarqueeInfinite(wrapper2, -1);
            },

            init() {
                this.truncateText();

                const debouncedTruncate = this.debounce(() => this.truncateText(), 150);
                this.state.truncateResizeHandler = debouncedTruncate;
                window.addEventListener('resize', debouncedTruncate, { passive: true });

                this.initMarquee();

                setTimeout(() => {
                    this.indexBlocks();

                    setTimeout(() => {
                        this.initHover();
                    }, 50);
                }, 150);
            },

            cleanup() {
                if (this.state.truncateResizeHandler) {
                    window.removeEventListener('resize', this.state.truncateResizeHandler);
                    this.state.truncateResizeHandler = null;
                }

                this.state.marqueeAnimations.forEach(tween => {
                    if (tween && tween.kill) tween.kill();
                });
                this.state.marqueeAnimations = [];

                this.state.draggables.forEach(draggable => {
                    if (draggable && draggable[0] && draggable[0].kill) {
                        draggable[0].kill();
                    }
                });
                this.state.draggables = [];

                const wrappers = document.querySelectorAll('.marquee-wrapper-1, .marquee-wrapper-2');
                wrappers.forEach(wrapper => {
                    const blocks = wrapper.querySelectorAll('.marquee-block');
                    for (let i = blocks.length - 1; i > 0; i--) {
                        blocks[i].remove();
                    }
                });

                document.querySelectorAll('.press-hover').forEach(el => {
                    delete el.dataset.hoverInitialized;
                });

                document.querySelectorAll('[data-shuffle]').forEach(el => {
                    delete el.dataset.shuffleInitialized;
                });
            }
        },


        // SCROLL BACK TO TOP
        topButton: {
    state: {
        boundClickHandler: null,
        isAnimating: false
    },
    
    lockInteractions() {
        this.state.isAnimating = true;
        
        document.body.style.pointerEvents = 'none';
        document.body.style.userSelect = 'none';
        
        const lenis = ProjectApp.pageSpecificModule.state.lenisInstance;
        if (lenis) {
            lenis.stop();
        } else {
            document.body.style.overflow = 'hidden';
        }
    },
    
    unlockInteractions() {
        this.state.isAnimating = false;
        
        document.body.style.pointerEvents = '';
        document.body.style.userSelect = '';
        
        const lenis = ProjectApp.pageSpecificModule.state.lenisInstance;
        if (lenis) {
            lenis.start();
        } else {
            document.body.style.overflow = '';
        }
    },
    
    async clickHandler(e) {
        const topButton = e.target.closest('[data-top]');
        if (!topButton) return;
        if (this.state.isAnimating) return;
        
        e.preventDefault();
        
        const fakeHero = document.querySelector('#fake-hero');
        const lenis = ProjectApp.pageSpecificModule.state.lenisInstance;
        if (!fakeHero) return;
        
        this.lockInteractions();

        fakeHero.style.transition = 'height 0.1s ease-out';
        fakeHero.style.height = '100vh';
        
        await new Promise((resolve) => {
            const onTransitionEnd = () => {
                fakeHero.removeEventListener('transitionend', onTransitionEnd);
                if (lenis) {
                    lenis.start();
                    lenis.resize();
                }
                resolve();
            };
            fakeHero.addEventListener('transitionend', onTransitionEnd);
        });
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
        if (lenis) {
            lenis.scrollTo('#fake-hero', {
                offset: 0,
                duration: 1.35,
                immediate: false,
                lock: true,
                force: true
            });
        } else {
            const fakeHeroPosition = fakeHero.offsetTop;
            window.scrollTo({ top: fakeHeroPosition, behavior: 'smooth' });
        }
        
        await new Promise(resolve => setTimeout(resolve, 1050));
        
        if (lenis) {
            lenis.stop();
            lenis.scrollTo(0, { immediate: true, force: true });
        } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
        
        fakeHero.style.transition = 'none';
        fakeHero.style.height = '0vh';
        await new Promise(resolve => setTimeout(resolve, 50));
        
        if (lenis) {
            lenis.resize();
        }
        this.unlockInteractions();
    },
    
    init() {
        this.state.boundClickHandler = this.clickHandler.bind(this);
        document.addEventListener('click', this.state.boundClickHandler);
    },
    
    cleanup() {
        if (this.state.boundClickHandler) {
            document.removeEventListener('click', this.state.boundClickHandler);
            this.state.boundClickHandler = null;
        }
        this.unlockInteractions();
    }
}
});
