/* Archive Page - JavaScript block 11
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

Object.assign(ProjectApp.archivePageModule, {

    viewSwitcher: {
        async switchView(mode) {
            const state = ProjectApp.archivePageModule.state;
            const cache = state.cachedElements;
            const config = ProjectApp.archivePageModule.config;

            if (mode === state.currentView) return;

            const backgroundBlock = document.querySelector('.background-block.is--under');
            const hadIsOn = backgroundBlock?.classList.contains('is--on');

            if (hadIsOn && backgroundBlock) {
                backgroundBlock.classList.remove('is--on');
            }

            if (mode === 'list') {
                await this.switchToList(cache, config, backgroundBlock, hadIsOn);
            } else {
                await this.switchToSwiper(cache, config, backgroundBlock, hadIsOn);
            }
        },

        async switchToList(cache, config, backgroundBlock, hadIsOn) {
            const marqueePart1 = document.querySelector('.archive-scroll-container .archive-marquee-part:first-child');
            const marqueePart2 = document.querySelector('.archive-scroll-container .archive-marquee-part:last-child');
            const archiveItems = document.querySelectorAll('.archive-item');
            const isMobile = ProjectApp.archivePageModule.helpers.isMobile();
            const textSelectors = ProjectApp.archivePageModule.helpers.getTextSelectors();

            archiveItems.forEach(item => {

                if (isMobile) {
                    const mobileImage = item.querySelector('.archive-image_mobile');
                    if (mobileImage) {
                        gsap.set(mobileImage, { clipPath: 'inset(0% 0% 100% 0%)', opacity: 1 });
                    }

                    const mobileDivider = item.querySelector('.archive-mobile-divider');
                    if (mobileDivider) {
                        gsap.set(mobileDivider, { scaleX: 0, transformOrigin: 'left center' });
                    }
                }
            });

            if (marqueePart1 || marqueePart2) {
                const tl = gsap.timeline({
                    onStart: () => {
                        ProjectApp.archivePageModule.helpers.videoHelpers.clearAllVideos();
                    },
                    onComplete: () => {
                        this.completeListSwitch(cache, config, backgroundBlock, hadIsOn, archiveItems);
                    }
                });

                const scroll2Videos = document.querySelectorAll('.archive-scroll-wrapper.scroll-2 .archive-wrap');
                scroll2Videos.forEach(video => {
                    tl.to(video, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'power2.inOut' }, 0);
                });

                const scroll1Videos = document.querySelectorAll('.archive-scroll-wrapper.scroll-1 .archive-wrap');
                scroll1Videos.forEach(video => {
                    tl.to(video, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.2, ease: 'power2.inOut' }, 0);
                });

                if (!isMobile) {
                    cache.sideVideos.forEach((sideVideo, idx) => {
                        tl.to(sideVideo, {
                            clipPath: 'inset(0% 0% 100% 0%)',
                            duration: config.SIDE_VIDEO_CLIP_DURATION,
                            ease: 'power2.out'
                        }, idx * config.SIDE_VIDEO_CLIP_STAGGER);
                    });
                }

                if (cache.archiveVideo && !isMobile) {
                    tl.to(cache.archiveVideo, {
                        clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)',
                        duration: config.MAIN_VIDEO_CLIP_DURATION,
                        ease: 'transitionEase'
                    }, 0);
                }
            } else {
                this.completeListSwitch(cache, config, backgroundBlock, hadIsOn, archiveItems);
            }
        },

        completeListSwitch(cache, config, backgroundBlock, hadIsOn, archiveItems) {
    const isMobile = ProjectApp.archivePageModule.helpers.isMobile();
    const textSelectors = ProjectApp.archivePageModule.helpers.getTextSelectors();

    if (cache.scrollContainer) cache.scrollContainer.classList.add('is--hidden');
    if (cache.archiveContainer) cache.archiveContainer.classList.remove('is--hidden');

    ProjectApp.archivePageModule.archiveList.cleanupInfiniteScroll();
    
    setTimeout(() => {
        ProjectApp.archivePageModule.archiveList.initInfiniteScroll();
        
        requestAnimationFrame(() => {
            const visibleItems = cache.archiveList.querySelectorAll('.archive-item');
            
            if (!visibleItems.length) return;
            
            const listTl = gsap.timeline();
            
            visibleItems.forEach((item, itemIdx) => {
                const textElements = item.querySelectorAll(textSelectors);
                
                textElements.forEach((textEl) => {
                    listTl.fromTo(textEl, 
                        { y: '110%' },
                        {
                            y: '0%',
                            duration: config.TEXT_ANIMATION_DURATION,
                            ease: 'power3.out'
                        }, 
                        itemIdx * config.TEXT_ANIMATION_STAGGER
                    );
                });

                if (isMobile) {
                    const mobileImage = item.querySelector('.archive-image_mobile');
                    if (mobileImage) {
                        listTl.fromTo(mobileImage,
                            { clipPath: 'inset(0% 0% 100% 0%)' },
                            {
                                clipPath: 'inset(0% 0% 0% 0%)',
                                duration: config.SIDE_VIDEO_CLIP_DURATION,
                                ease: 'power2.out'
                            }, 
                            itemIdx * config.TEXT_ANIMATION_STAGGER + (textElements.length * 0.02)
                        );
                    }

                    const mobileDivider = item.querySelector('.archive-mobile-divider');
                    if (mobileDivider) {
                        listTl.fromTo(mobileDivider,
                            { scaleX: 0 },
                            {
                                scaleX: 1,
                                duration: config.TEXT_ANIMATION_DURATION,
                                ease: 'power3.out'
                            }, 
                            itemIdx * config.TEXT_ANIMATION_STAGGER + ((textElements.length + 1) * 0.02)
                        );
                    }
                }
            });
        });
    }, 50);

    ProjectApp.archivePageModule.state.currentView = 'list';

    if (!isMobile) {
                let videosReady = 0;
                let totalVideos = cache.sideVideos.length + (cache.archiveVideo ? 1 : 0);
                let animationStarted = false;

                const startClipAnimation = () => {
                    if (animationStarted) return;
                    animationStarted = true;

                    if (cache.archiveVideo) {
                        cache.archiveVideo.play().catch(() => {});
                        gsap.to(cache.archiveVideo, {
                            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                            duration: config.MAIN_VIDEO_CLIP_DURATION,
                            ease: 'transitionEase'
                        });
                    }

                    cache.sideVideos.forEach((sideVideo, idx) => {
                        const timeoutId = setTimeout(() => {
                            sideVideo.play().catch(() => {});
                            gsap.to(sideVideo, {
                                clipPath: 'inset(0% 0% 0% 0%)',
                                duration: config.SIDE_VIDEO_CLIP_DURATION,
                                ease: 'power2.out'
                            });
                        }, idx * config.SIDE_VIDEO_CLIP_STAGGER);

                        ProjectApp.archivePageModule.state.videoTimeouts.push(timeoutId);
                    });
                };

                const onVideoReady = () => {
                    videosReady++;
                    if (videosReady >= totalVideos) {
                        startClipAnimation();
                    }
                };

                cache.sideVideos.forEach((sideVideo) => {
                    gsap.set(sideVideo, { clipPath: 'inset(0% 0% 100% 0%)' });
                });

                if (cache.archiveVideo) {
                    gsap.set(cache.archiveVideo, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' });
                }

                if (cache.archiveVideo) {
                    const archiveSource = cache.archiveVideo.querySelector('source');
                    cache.archiveVideo.pause();

                    if (archiveSource) {
                        archiveSource.setAttribute('src', config.DEFAULT_VIDEO_SRC);
                    } else {
                        cache.archiveVideo.src = config.DEFAULT_VIDEO_SRC;
                    }

                    cache.archiveVideo.muted = true;
                    cache.archiveVideo.setAttribute('muted', '');
                    cache.archiveVideo.load();

                    if (cache.archiveVideo.readyState >= 3) {
                        cache.archiveVideo.play().catch(() => {});
                        onVideoReady();
                    } else {
                        cache.archiveVideo.addEventListener('canplaythrough', function playHandler() {
                            cache.archiveVideo.play().catch(() => {});
                            cache.archiveVideo.removeEventListener('canplaythrough', playHandler);
                            onVideoReady();
                        }, { once: true });
                    }
                }

                cache.sideVideos.forEach((sideVideo) => {
                    const sourceEl = sideVideo.querySelector('source');
                    sideVideo.pause();

                    if (sourceEl) {
                        sourceEl.setAttribute('src', config.DEFAULT_VIDEO_SRC);
                    } else {
                        sideVideo.src = config.DEFAULT_VIDEO_SRC;
                    }

                    sideVideo.muted = true;
                    sideVideo.setAttribute('muted', '');
                    sideVideo.load();

                    if (sideVideo.readyState >= 3) {
                        onVideoReady();
                    } else {
                        sideVideo.addEventListener('canplaythrough', function handler() {
                            sideVideo.removeEventListener('canplaythrough', handler);
                            onVideoReady();
                        }, { once: true });
                    }
                });

                setTimeout(() => {
                    if (!animationStarted) {
                        startClipAnimation();
                    }
                }, 2000);
            }

            if (hadIsOn && backgroundBlock) {
                backgroundBlock.classList.add('is--on');
            }
        },

        async switchToSwiper(cache, config, backgroundBlock, hadIsOn) {
            const archiveItems = document.querySelectorAll('.archive-item');
            const isMobile = ProjectApp.archivePageModule.helpers.isMobile();
            const textSelectors = ProjectApp.archivePageModule.helpers.getTextSelectors();

            if (archiveItems.length > 0) {
                const tl = gsap.timeline({
                    onComplete: () => {
                        this.completeSwiperSwitch(cache, config, backgroundBlock, hadIsOn);
                    }
                });

                archiveItems.forEach((item, itemIdx) => {
                    const textElements = item.querySelectorAll(textSelectors);
                    textElements.forEach((textEl) => {
                        tl.to(textEl, {
                            y: '115%',
                            duration: config.TEXT_ANIMATION_OUT_DURATION,
                            ease: 'power3.in'
                        }, itemIdx * config.TEXT_ANIMATION_OUT_STAGGER);
                    });

                    if (isMobile) {
                        const mobileImage = item.querySelector('.archive-image_mobile');
                        if (mobileImage) {
                            tl.to(mobileImage, {
                                clipPath: 'inset(0% 0% 100% 0%)',
                                duration: config.SIDE_VIDEO_CLIP_DURATION,
                                ease: 'power2.out'
                            }, itemIdx * config.TEXT_ANIMATION_OUT_STAGGER);
                        }

                        const mobileDivider = item.querySelector('.archive-mobile-divider');
                        if (mobileDivider) {
                            tl.to(mobileDivider, {
                                scaleX: 0,
                                duration: config.TEXT_ANIMATION_OUT_DURATION,
                                ease: 'power3.in'
                            }, itemIdx * config.TEXT_ANIMATION_OUT_STAGGER);
                        }
                    }
                });

                if (!isMobile) {
                    cache.sideVideos.forEach((sideVideo, idx) => {
                        tl.to(sideVideo, {
                            clipPath: 'inset(0% 0% 100% 0%)',
                            duration: config.SIDE_VIDEO_CLIP_DURATION,
                            ease: 'power2.out'
                        }, idx * config.SIDE_VIDEO_CLIP_STAGGER);
                    });
                }

                if (cache.archiveVideo && !isMobile) {
                    tl.to(cache.archiveVideo, {
                        clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)',
                        duration: config.MAIN_VIDEO_CLIP_DURATION,
                        ease: 'transitionEase'
                    }, 0);
                }
            } else {
                this.completeSwiperSwitch(cache, config, backgroundBlock, hadIsOn);
            }
        },

        completeSwiperSwitch(cache, config, backgroundBlock, hadIsOn) {
            const isMobile = ProjectApp.archivePageModule.helpers.isMobile();

            if (cache.archiveContainer) cache.archiveContainer.classList.add('is--hidden');
            if (cache.scrollContainer) cache.scrollContainer.classList.remove('is--hidden');

            ProjectApp.archivePageModule.state.currentView = 'swiper';

            if (hadIsOn && backgroundBlock) {
                setTimeout(() => {
                    backgroundBlock.classList.add('is--on');
                }, config.BACKGROUND_RESTORE_DELAY);
            }

            const swiperTl = gsap.timeline();

            const scroll1Videos = document.querySelectorAll('.archive-scroll-wrapper.scroll-1 .archive-wrap');
            scroll1Videos.forEach(video => {
                swiperTl.to(video, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power2.inOut' }, 0);
            });

            const scroll2Videos = document.querySelectorAll('.archive-scroll-wrapper.scroll-2 .archive-wrap');
            scroll2Videos.forEach(video => {
                swiperTl.to(video, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power2.inOut' }, 0);
            });

            if (!isMobile) {
                if (cache.archiveVideo) {
                    swiperTl.to(cache.archiveVideo, {
                        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                        duration: config.MAIN_VIDEO_CLIP_DURATION,
                        ease: 'transitionEase'
                    }, 0);
                }

                cache.sideVideos.forEach((sideVideo, idx) => {
                    swiperTl.to(sideVideo, {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        duration: config.SIDE_VIDEO_CLIP_DURATION,
                        ease: 'power2.out'
                    }, idx * config.SIDE_VIDEO_CLIP_STAGGER);
                });

                swiperTl.call(() => {
                    if (cache.archiveVideo) {
                        cache.archiveVideo.pause();
                        const source = cache.archiveVideo.querySelector('source');
                        if (source) source.removeAttribute('src');
                        cache.archiveVideo.removeAttribute('src');
                        cache.archiveVideo.load();
                    }

                    cache.sideVideos.forEach(video => {
                        video.pause();
                        const source = video.querySelector('source');
                        if (source) source.removeAttribute('src');
                        video.removeAttribute('src');
                        video.load();
                    });
                });
            }
        },

        initSwitchAnimation() {
    ProjectApp.archivePageModule.viewSwitcher.cleanupSwitchAnimation();

    const archiveItems = document.querySelectorAll('.archive-collection .archive-item');
    const isMobile = ProjectApp.archivePageModule.helpers.isMobile();
    const textSelectors = ProjectApp.archivePageModule.helpers.getTextSelectors();
    
    archiveItems.forEach((item) => {
        const textElements = item.querySelectorAll(textSelectors);
        textElements.forEach((textEl) => {
            ProjectApp.archivePageModule.helpers.wrapTextElement(textEl);
            gsap.set(textEl, { y: '115%' });
        });

        if (isMobile) {
            const mobileImage = item.querySelector('.archive-image_mobile');
            if (mobileImage) {
                gsap.set(mobileImage, { clipPath: 'inset(0% 0% 100% 0%)', opacity: 1 });
            }

            const mobileDivider = item.querySelector('.archive-mobile-divider');
            if (mobileDivider) {
                gsap.set(mobileDivider, { scaleX: 0, transformOrigin: 'left center' });
            }
        }
    });

    const allVideos = document.querySelectorAll('.archive-wrap');
    allVideos.forEach(video => {
        gsap.set(video, { clipPath: 'inset(0% 0% 0% 0%)' });
    });

    const state = ProjectApp.archivePageModule.state;
    state.switchAnim = {
        listeners: [],
        optionBlocks: Array.from(document.querySelectorAll('.option-item-archive'))
    };

    state.switchAnim.optionBlocks.forEach((opt) => {
        const onOptionClick = () => {
            if (!opt.classList.contains('is--active')) {
                state.switchAnim.optionBlocks.forEach(b => b.classList.remove('is--active'));
                opt.classList.add('is--active');

                if (opt.hasAttribute('data-list')) {
                    ProjectApp.archivePageModule.viewSwitcher.switchView('list');
                } else if (opt.hasAttribute('data-swiper')) {
                    ProjectApp.archivePageModule.viewSwitcher.switchView('swiper');
                }
            }
        };
        this.addTrackedListener(opt, 'click', onOptionClick);
    });
},

        cleanupSwitchAnimation() {
            const state = ProjectApp.archivePageModule.state;
            if (state.switchAnim?.listeners) {
                state.switchAnim.listeners.forEach(({ target, type, handler, options }) => {
                    try {
                        target.removeEventListener(type, handler, options);
                    } catch (e) {}
                });
                state.switchAnim.listeners = [];
            }
        },

        addTrackedListener(target, type, handler, options) {
            const state = ProjectApp.archivePageModule.state;
            if (!state.switchAnim) {
                state.switchAnim = { listeners: [] };
            }
            target.addEventListener(type, handler, options || false);
            state.switchAnim.listeners.push({ target, type, handler, options: options || false });
        }
    },

    marquee: {
        videoManager: {
            activeVideos: new Set(),
            maxActiveVideos: 12,
            videoStates: new WeakMap(),
        },

        initInfinite(wrapper, direction = 1) {
            const originalBlock = wrapper.querySelector('.archive-scroll-part');
            if (!originalBlock) return;

            const config = ProjectApp.archivePageModule.config;
            const isMobile = ProjectApp.archivePageModule.helpers.isMobile();

            let totalHeight;
            let marqueeTween;
            let isHovered = false;
            let scrollTimeout = null;

            const marqueeObj = this;

            const blockHeight = originalBlock.getBoundingClientRect().height;
            const viewportHeight = window.innerHeight;
    const minTotalHeight = viewportHeight * 3;
    const clonesNeeded = Math.max(
        config.MARQUEE_REPEAT_TIMES,
        Math.ceil(minTotalHeight / blockHeight)
    );

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < clonesNeeded; i++) {
        fragment.appendChild(originalBlock.cloneNode(true));
    }
    wrapper.appendChild(fragment);

            const allMarqueeVideos = wrapper.querySelectorAll('video');
            allMarqueeVideos.forEach(video => {
                video.muted = true;
                video.setAttribute('muted', '');
                video.setAttribute('playsinline', '');
                video.removeAttribute('autoplay');
                video.pause();
                video.currentTime = 0;
            });

            const updateVideoPlayback = () => {
                const viewportHeight = window.innerHeight;
                const allVideos = wrapper.querySelectorAll('.archive-scroll-video');

                const topBoundary = -200;
                const bottomBoundary = viewportHeight + 200;

                allVideos.forEach(video => {
                    const videoRect = video.getBoundingClientRect();

                    const isInView = (
                        videoRect.bottom > topBoundary &&
                        videoRect.top < bottomBoundary &&
                        videoRect.left > -100 &&
                        videoRect.right < window.innerWidth + 100
                    );

                    const videoState = marqueeObj.videoManager.videoStates.get(video) || { playing: false };

                    if (!isInView && videoState.playing) {
                        video.pause();
                        videoState.playing = false;
                        marqueeObj.videoManager.activeVideos.delete(video);
                    }

                    marqueeObj.videoManager.videoStates.set(video, videoState);
                });

                if (marqueeObj.videoManager.activeVideos.size > config.MAX_ACTIVE_VIDEOS) {
                    const videosArray = Array.from(marqueeObj.videoManager.activeVideos);

                    videosArray.sort((a, b) => {
                        const aRect = a.getBoundingClientRect();
                        const bRect = b.getBoundingClientRect();
                        const viewportCenter = viewportHeight / 2;

                        const aCenter = aRect.top + (aRect.height / 2);
                        const bCenter = bRect.top + (bRect.height / 2);

                        const aDistance = Math.abs(aCenter - viewportCenter);
                        const bDistance = Math.abs(bCenter - viewportCenter);

                        return bDistance - aDistance;
                    });

                    while (marqueeObj.videoManager.activeVideos.size > config.MAX_ACTIVE_VIDEOS) {
                        const video = videosArray.pop();
                        if (video) {
                            video.pause();
                            const videoState = marqueeObj.videoManager.videoStates.get(video);
                            if (videoState) {
                                videoState.playing = false;
                                marqueeObj.videoManager.videoStates.set(video, videoState);
                            }
                            marqueeObj.videoManager.activeVideos.delete(video);
                        }
                    }
                }
            };

            const createAnimation = (startY) => {
    let frameCount = 0;
    
    if (direction === 1) {
        return gsap.to(wrapper, {
            y: startY - totalHeight,
            duration: config.MARQUEE_DURATION,
            ease: 'none',
            repeat: -1,
            onUpdate: function() {
                frameCount++;
                if (frameCount % config.VIDEO_UPDATE_FREQUENCY === 0) {
                    updateVideoPlayback();
                }
            },
            modifiers: {
                y: gsap.utils.unitize(y => gsap.utils.wrap(-totalHeight, 0, parseFloat(y)))
            }
        });
    } else {
        return gsap.to(wrapper, {
            y: startY + totalHeight,
            duration: config.MARQUEE_DURATION,
            ease: 'none',
            repeat: -1,
            onUpdate: function() {
                frameCount++;
                if (frameCount % config.VIDEO_UPDATE_FREQUENCY === 0) {
                    updateVideoPlayback();
                }
            },
            modifiers: {
                y: gsap.utils.unitize(y => gsap.utils.wrap(-totalHeight, 0, parseFloat(y)))
            }
        });
    }
};

            const setup = () => {
                totalHeight = originalBlock.offsetHeight;

                if (direction === 1) {
                    gsap.set(wrapper, { y: 0 });
                    marqueeTween = createAnimation(0);
                } else {
                    gsap.set(wrapper, { y: -totalHeight });
                    marqueeTween = createAnimation(-totalHeight);
                }

                updateVideoPlayback();

                const draggable = Draggable.create(wrapper, {
                    type: 'y',
                    inertia: true,
                    trigger: wrapper,
                    throwProps: true,
                    maxDuration: 1,
                    minDuration: 0.5,
                    overshootTolerance: 0,
                    onPress: function() {
                        if (marqueeTween) marqueeTween.kill();
                    },
                    onDrag: function() {
                        this.y = gsap.utils.wrap(-totalHeight, 0, this.y);
                        gsap.set(wrapper, { y: this.y });
                        updateVideoPlayback();
                    },
                    onThrowUpdate: function() {
                        this.y = gsap.utils.wrap(-totalHeight, 0, this.y);
                        gsap.set(wrapper, { y: this.y });
                        updateVideoPlayback();
                    },
                    onThrowComplete: function() {
                        if (!isHovered) {
                            const currentY = gsap.getProperty(wrapper, 'y');
                            marqueeTween = createAnimation(currentY);
                        }
                        updateVideoPlayback();
                    }
                });

                const handleMouseEnter = () => {
                    isHovered = true;
                    if (marqueeTween) marqueeTween.pause();
                };

                const handleMouseLeave = () => {
                    isHovered = false;
                    if (marqueeTween && marqueeTween.isActive()) {
                        marqueeTween.play();
                    } else {
                        const currentY = gsap.getProperty(wrapper, 'y');
                        marqueeTween = createAnimation(currentY);
                    }
                };

                if (!isMobile) {
                    wrapper.addEventListener('mouseenter', handleMouseEnter);
                    wrapper.addEventListener('mouseleave', handleMouseLeave);
                }

                const handleScroll = (e) => {
    e.preventDefault();

    if (scrollTimeout) clearTimeout(scrollTimeout);
    if (marqueeTween) marqueeTween.kill();

    const scrollDelta = e.deltaY || e.detail || (e.wheelDelta * -1);
    const scrollMultiplier = 0.35;
    
    const delta = direction === 1
        ? -(scrollDelta * scrollMultiplier)
        : (scrollDelta * scrollMultiplier);

    // Get current position, apply delta, wrap, and set immediately
    let currentY = gsap.getProperty(wrapper, 'y');
    let newY = gsap.utils.wrap(-totalHeight, 0, currentY + delta);
    
    gsap.set(wrapper, { y: newY });
    updateVideoPlayback();

    scrollTimeout = setTimeout(() => {
        if (!isHovered) {
            const currentY = gsap.getProperty(wrapper, 'y');
            marqueeTween = createAnimation(currentY);
        }
    }, 150);
};

                const cache = ProjectApp.archivePageModule.state.cachedElements;

                if (cache.scrollContainer) {
                    cache.scrollContainer.addEventListener('wheel', handleScroll, { passive: false });
                }

                let resizeTimeout;
                window.addEventListener('resize', () => {
                    clearTimeout(resizeTimeout);
                    resizeTimeout = setTimeout(updateVideoPlayback, 100);
                });

                const state = ProjectApp.archivePageModule.state;
                state.draggables.push(...draggable);
                state.marqueeAnimations.push(marqueeTween);

                state.marqueeScrollListeners.push({
                    handleScroll,
                    handleMouseEnter,
                    handleMouseLeave,
                    wrapper,
                    scrollContainer: cache.scrollContainer,
                    updateVideoPlayback,
                    isMobile
                });
            };

            setTimeout(setup, 100);
        },

        init() {
            if (typeof gsap === 'undefined' || typeof Draggable === 'undefined') return;

            const wrapper1 = document.querySelector('.archive-scroll-wrapper.scroll-1');
            const wrapper2 = document.querySelector('.archive-scroll-wrapper.scroll-2');

            if (wrapper1) this.initInfinite(wrapper1, 1);
            if (wrapper2) this.initInfinite(wrapper2, -1);
        },

        cleanup() {
            this.videoManager.activeVideos.forEach(video => {
                video.pause();
                video.currentTime = 0;
            });
            this.videoManager.activeVideos.clear();
            this.videoManager.videoStates = new WeakMap();

            const state = ProjectApp.archivePageModule.state;

            state.marqueeAnimations.forEach(tween => {
                if (tween?.kill) tween.kill();
            });
            state.marqueeAnimations = [];

            state.draggables.forEach(draggable => {
                if (draggable?.[0]?.kill) draggable[0].kill();
            });
            state.draggables = [];

            if (state.marqueeScrollListeners.length) {
                state.marqueeScrollListeners.forEach(({handleScroll, handleMouseEnter, handleMouseLeave, wrapper, scrollContainer, isMobile}) => {
                    try {
                        if (scrollContainer) {
                            scrollContainer.removeEventListener('wheel', handleScroll);
                        }
                        if (!isMobile) {
                            wrapper.removeEventListener('mouseenter', handleMouseEnter);
                            wrapper.removeEventListener('mouseleave', handleMouseLeave);
                        }
                    } catch(e) {}
                });
                state.marqueeScrollListeners = [];
            }

            const wrappers = document.querySelectorAll('.archive-scroll-wrapper.scroll-1, .archive-scroll-wrapper.scroll-2');
            wrappers.forEach(wrapper => {
                const blocks = wrapper.querySelectorAll('.archive-scroll-part');
                for (let i = blocks.length - 1; i > 0; i--) {
                    blocks[i].remove();
                }
                gsap.set(wrapper, { y: 0, clearProps: 'all' });
            });
        }
    },

    textStyling: {
        processElement(rootEl, opts) {
            const options = Object.assign({ lettersOnly: true }, opts || {});
            const letterRegex = /[A-Za-zÀ-ÖØ-öø-ÿĀ-žА-Яа-яЇїІіЄєҐґ]/;

            const currentText = rootEl.textContent.trim();
            if (!currentText) return;

            if (rootEl._splitType) {
                rootEl._splitType.revert();
            }

            rootEl.textContent = currentText;

            const split = new SplitType(rootEl, { types: 'lines, words', tagName: 'span' });
            rootEl._splitType = split;

            const wordEls = rootEl.querySelectorAll('.word');
            wordEls.forEach(word => {
                const text = word.textContent || '';
                if (!text) return;

                let firstLetterIndex = -1;
                if (options.lettersOnly) {
                    for (let i = 0; i < text.length; i++) {
                        if (letterRegex.test(text[i])) {
                            firstLetterIndex = i;
                            break;
                        }
                    }
                    if (firstLetterIndex === -1) return;
                } else {
                    firstLetterIndex = 0;
                }

                const before = text.slice(0, firstLetterIndex);
                const firstChar = text[firstLetterIndex] || '';
                const after = text.slice(firstLetterIndex + 1);

                word.textContent = '';
                if (before) word.appendChild(document.createTextNode(before));
                if (firstChar) {
                    const charSpan = document.createElement('span');
                    charSpan.className = 'char has--style-italic';
                    charSpan.textContent = firstChar;
                    word.appendChild(charSpan);
                }
                if (after) word.appendChild(document.createTextNode(after));
            });

            rootEl.querySelectorAll('.line').forEach(line => {
                ProjectApp.archivePageModule.helpers.wrapTextElement(line);
            });
        },

        italicizeFirstLetters(selectors, opts) {
            const targets = Array.isArray(selectors) ? selectors : [selectors];

            targets.forEach(selector => {
                document.querySelectorAll(selector).forEach(rootEl => {
                    this.processElement(rootEl, opts);
                });
            });
        },

        init() {
            if (typeof SplitType === 'undefined') return;

            const isMobile = ProjectApp.archivePageModule.helpers.isMobile();

            if (!isMobile) {
                this.italicizeFirstLetters('.name-large');
            }

            if (typeof requestIdleCallback !== 'undefined') {
                requestIdleCallback(() => {
                    const archiveItems = document.querySelectorAll('.archive-collection .archive-item');
                    archiveItems.forEach(item => {
                        const nameMediums = item.querySelectorAll('.name-medium');
                        [0, 2].forEach(index => {
                            const el = nameMediums[index];
                            if (el && document.contains(el)) {
                                this.processElement(el);
                            }
                        });
                    });
                }, { timeout: 2000 });
            } else {
                setTimeout(() => {
                    const archiveItems = document.querySelectorAll('.archive-collection .archive-item');
                    archiveItems.forEach(item => {
                        const nameMediums = item.querySelectorAll('.name-medium');
                        [0, 2].forEach(index => {
                            const el = nameMediums[index];
                            if (el && document.contains(el)) {
                                this.processElement(el);
                            }
                        });
                    });
                }, 1500);
            }
        },

        cleanup() {
        }
    },

    init() {
        const wrapper1 = document.querySelector('.archive-scroll-wrapper.scroll-1');
        const wrapper2 = document.querySelector('.archive-scroll-wrapper.scroll-2');
        const textBlocks = document.querySelectorAll('.archive-text-block');
        const archiveCollection = document.querySelector('.archive-collection');

        if (!wrapper1 && !wrapper2 && !textBlocks.length && !archiveCollection) {
            return;
        }

        this.cleanup();
        this.helpers.cacheElements();
        this.helpers.videoHelpers.initializeAllVideos();
        this.nameBlockTrimming.init();
        this.archiveList.initMobileTapToPlayer();

        const initTextOperations = () => {
            this.textStyling.init();
            this.indexing.init();
            this.viewSwitcher.initSwitchAnimation();

            requestAnimationFrame(() => {
                this.textAnimation.init();
            });

            if (typeof requestIdleCallback !== 'undefined') {
                requestIdleCallback(() => this.marquee.init(), { timeout: 3000 });
            } else {
                setTimeout(() => this.marquee.init(), 500);
            }
        };

        if (document.fonts?.ready) {
            const fontTimeout = new Promise(resolve => setTimeout(resolve, 150));
            Promise.race([document.fonts.ready, fontTimeout]).then(initTextOperations);
        } else {
            requestAnimationFrame(initTextOperations);
        }

        this.archiveList.initArchiveVideoHover();
        this.state.archiveMarqueeInitialized = true;
    },

    cleanup() {
        if (this.state.marqueeAnimations.length || this.state.draggables.length) {
            this.marquee.cleanup();
        }

        this.textStyling.cleanup();
        this.textAnimation.cleanup();
        this.archiveList.cleanupInfiniteScroll();
        this.indexing.cleanup();
        this.viewSwitcher.cleanupSwitchAnimation();

        if (this.state.archiveVideoHoverListeners.length) {
            this.state.archiveVideoHoverListeners.forEach(({element, handler}) => {
                try {
                    element.removeEventListener('mouseenter', handler);
                    element.removeEventListener('mouseleave', handler);
                } catch(e) {}
            });
            this.state.archiveVideoHoverListeners = [];
        }

        this.helpers.clearTimeouts();
        this.helpers.clearElementCache();

        this.state.archiveMarqueeInitialized = false;
    }
});
