/* Archive Page - JavaScript block 10
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp = window.ProjectApp || {};
    ProjectApp.archivePageModule = {
        config: {
            VIDEO_LOAD_DELAY: 800,
            VIDEO_FADE_OUT_DELAY: 600,
            BACKGROUND_RESTORE_DELAY: 1200,
            NAME_BLOCK_MAX_CHARS: 30,
            INFINITE_SCROLL_BUFFER: 10,
            MAX_ACTIVE_VIDEOS: 12,
            MARQUEE_DURATION: 22,
            MARQUEE_REPEAT_TIMES: 2,
            SIDE_VIDEO_STAGGER_DELAY: 100,
            TEXT_ANIMATION_DURATION: 0.4,
            TEXT_ANIMATION_STAGGER: 0.01,
            TEXT_ANIMATION_OUT_DURATION: 0.4,
            TEXT_ANIMATION_OUT_STAGGER: 0.01,
            SWIPER_REVEAL_DELAY: 400,
            VIDEO_UPDATE_FREQUENCY: 10,
            DEFAULT_VIDEO_SRC: 'https://18dccfa619686586.cdn.express/jason-bergh/Jason.mp4',
            SIDE_VIDEO_CLIP_DURATION: 0.4,
            MAIN_VIDEO_CLIP_DURATION: 1.35,
            SIDE_VIDEO_CLIP_STAGGER: 0.05,
            MOBILE_BREAKPOINT: 991,
        },

        state: {
            marqueeAnimations: [],
            draggables: [],
            archiveMarqueeInitialized: false,
            textAnimations: [],
            splitInstances: [],
            archiveScrollInitialized: false,
            archiveScrollListener: null,
            currentView: 'swiper',
            isAnimatingSwitchTransition: false,
            switchAnim: { listeners: [], optionBlocks: [] },
            archiveItemIndices: [],
            videoHoverListeners: [],
            archiveVideoHoverListeners: [],
            marqueeScrollListeners: [],
            videoTimeouts: [],
            mobileTapListeners: [],
            originalArchiveItems: [],
            cachedElements: {
                archiveVideo: null,
                sideVideoWrapper: null,
                sideVideos: [],
                archiveCollection: null,
                archiveList: null,
                scrollContainer: null,
                archiveContainer: null
            }
        },

        helpers: {
            isMobile() {
                return window.innerWidth <= ProjectApp.archivePageModule.config.MOBILE_BREAKPOINT;
            },

            cacheElements() {
                const cache = ProjectApp.archivePageModule.state.cachedElements;
                cache.archiveVideo = document.querySelector('.archive-video');
                cache.sideVideoWrapper = document.querySelector('.side-video-wrapper');
                cache.sideVideos = cache.sideVideoWrapper
                    ? Array.from(cache.sideVideoWrapper.querySelectorAll('.side-video'))
                    : [];
                cache.archiveCollection = document.querySelector('.archive-collection');
                cache.archiveList = document.querySelector('.archive-list');
                cache.scrollContainer = document.querySelector('.archive-scroll-container');
                cache.archiveContainer = document.querySelector('.archive-container');
            },

            clearElementCache() {
                const cache = ProjectApp.archivePageModule.state.cachedElements;
                Object.keys(cache).forEach(key => {
                    cache[key] = Array.isArray(cache[key]) ? [] : null;
                });
            },

            getTextSelectors() {
                if (this.isMobile()) {
                    return '.text-abs, .name-medium, [archive-index]';
                }
                return '.text-mono, .name-medium, [archive-index]';
            },

            videoHelpers: {
                setVideoSource(videoSrc, options = {}) {
                    const {
                        delay = 0,
                        staggerSideVideos = false,
                        clearFirst = false
                    } = options;

                    const cfg = ProjectApp.archivePageModule.config;
                    const state = ProjectApp.archivePageModule.state;

                    if (!videoSrc && cfg?.DEFAULT_VIDEO_SRC) {
                        videoSrc = cfg.DEFAULT_VIDEO_SRC;
                    }

                    const cache = state.cachedElements;

                    const updateVideos = () => {
                        if (cache.archiveVideo && videoSrc && !ProjectApp.archivePageModule.helpers.isMobile()) {
                            this.swapVideoSource(cache.archiveVideo, videoSrc);
                        }

                        if (ProjectApp.archivePageModule.helpers.isMobile()) return;

                        if (staggerSideVideos) {
                            cache.sideVideos.forEach((video, idx) => {
                                const timeoutId = setTimeout(() => {
                                    this.swapVideoSource(video, videoSrc);
                                }, idx * cfg.SIDE_VIDEO_STAGGER_DELAY);
                                state.videoTimeouts.push(timeoutId);
                            });
                        } else {
                            cache.sideVideos.forEach(video => {
                                this.swapVideoSource(video, videoSrc);
                            });
                        }
                    };

                    if (clearFirst) {
                        this.clearAllVideos();
                        setTimeout(updateVideos, 50);
                    } else if (delay > 0) {
                        setTimeout(updateVideos, delay);
                    } else {
                        updateVideos();
                    }
                },

                swapVideoSource(video, src) {
                    if (!video || !src) return;

                    const source = video.querySelector('source');
                    const currentSrc = source ? source.getAttribute('src') : video.src;

                    if (currentSrc === src) {
                        if (video.paused) video.play().catch(() => {});
                        return;
                    }

                    const tempVideo = document.createElement('video');
                    tempVideo.muted = true;
                    tempVideo.playsInline = true;
                    tempVideo.preload = 'auto';
                    tempVideo.src = src;

                    const onLoaded = () => {
                        video.pause();

                        if (source) {
                            source.setAttribute('src', src);
                        } else {
                            video.src = src;
                        }

                        video.muted = true;
                        video.setAttribute('muted', '');
                        video.setAttribute('playsinline', '');
                        video.load();

                        video.addEventListener('canplay', function playHandler() {
                            video.play().catch(() => {});
                            video.removeEventListener('canplay', playHandler);
                        }, { once: true });

                        tempVideo.src = '';
                        tempVideo.remove();
                    };

                    if (tempVideo.readyState >= 3) {
                        onLoaded();
                    } else {
                        tempVideo.addEventListener('canplaythrough', onLoaded, { once: true });

                        setTimeout(() => {
                            if (tempVideo.src) {
                                onLoaded();
                            }
                        }, 1500);
                    }

                    tempVideo.load();
                },

                clearAllVideos() {
    const cache = ProjectApp.archivePageModule.state.cachedElements;

    if (cache.archiveVideo && !ProjectApp.archivePageModule.helpers.isMobile()) {
        cache.archiveVideo.pause();
        const source = cache.archiveVideo.querySelector('source');
        if (source) source.setAttribute('src', '');
    }

    if (ProjectApp.archivePageModule.helpers.isMobile()) return;

                    cache.sideVideos.forEach(video => {
                        video.pause();
                        const source = video.querySelector('source');
                        if (source) source.setAttribute('src', '');
                    });
                },

                initializeAllVideos() {
    const allVideos = document.querySelectorAll('video');
    
    allVideos.forEach(video => {
        video.muted = true;
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.removeAttribute('autoplay');
        video.setAttribute('preload', 'none');
    });
    
    if (typeof requestIdleCallback !== 'undefined') {
        requestIdleCallback(() => {
            allVideos.forEach(video => {
                if (!video.paused) video.pause();
            });
        });
    } else {
        setTimeout(() => {
            allVideos.forEach(video => {
                if (!video.paused) video.pause();
            });
        }, 50);
    }
},

                ensureVideoHasSource(videoEl) {
                    if (!videoEl) return;

                    const source = videoEl.querySelector('source');
                    const dataSrc = videoEl.getAttribute('data-src') || 
                                    (source && source.getAttribute('data-src'));

                    if (!dataSrc) return;

                    const currentSrc = source ? source.getAttribute('src') : videoEl.src;
                    if (currentSrc === dataSrc) return;

                    if (source) {
                        source.setAttribute('src', dataSrc);
                    } else {
                        videoEl.src = dataSrc;
                    }

                    try { videoEl.load(); } catch (e) {}
                }
            },

            wrapTextElement(textEl) {
                if (!textEl.parentElement.classList.contains('text-wrapper')) {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'text-wrapper';
                    wrapper.style.overflow = 'hidden';
                    textEl.parentNode.insertBefore(wrapper, textEl);
                    wrapper.appendChild(textEl);
                }
            },

            clearTimeouts() {
                if (ProjectApp.archivePageModule.state.videoTimeouts.length) {
                    ProjectApp.archivePageModule.state.videoTimeouts.forEach(timeout => clearTimeout(timeout));
                    ProjectApp.archivePageModule.state.videoTimeouts = [];
                }
            }
        },

        nameBlockTrimming: {
            init() {
                const cache = ProjectApp.archivePageModule.state.cachedElements;
                if (!cache.archiveCollection) return;

                const nameBlocks = cache.archiveCollection.querySelectorAll('.name-block.has--no-padding');
                const maxChars = ProjectApp.archivePageModule.config.NAME_BLOCK_MAX_CHARS;

                nameBlocks.forEach(block => {
                    const nameElements = block.querySelectorAll('.name-medium');

                    if (nameElements.length < 2) return;

                    let totalChars = 0;
                    nameElements.forEach(el => {
                        totalChars += el.textContent.trim().length;
                    });

                    if (totalChars > maxChars && nameElements.length >= 2) {
                        if (nameElements[1]) nameElements[1].remove();
                        if (nameElements[2]) nameElements[2].remove();
                    }
                });
            },

            cleanup() {}
        },

        archiveList: {
            initInfiniteScroll: function() {
    if (ProjectApp.archivePageModule.state.archiveScrollInitialized) return;

    const cache = ProjectApp.archivePageModule.state.cachedElements;
    const state = ProjectApp.archivePageModule.state;
    const { archiveCollection, archiveList } = cache;

    if (!archiveCollection || !archiveList) return;

    let archiveItems;
    if (state.originalArchiveItems && state.originalArchiveItems.length > 0) {
        archiveItems = state.originalArchiveItems;
    } else {
        const sourceItems = Array.from(archiveCollection.querySelectorAll('.archive-item'));
        if (sourceItems.length === 0) return;
        
        state.originalArchiveItems = sourceItems.map(item => item.cloneNode(true));
        archiveItems = state.originalArchiveItems;
    }

    const total = archiveItems.length;
    if (total === 0) {
        state.archiveScrollInitialized = true;
        return;
    }

    const tempItem = archiveItems[0].cloneNode(true);
    tempItem.style.visibility = 'hidden';
    tempItem.style.position = 'absolute';
    archiveList.appendChild(tempItem);
    
    tempItem.offsetHeight;
    const itemHeight = tempItem.getBoundingClientRect().height;
    
    tempItem.remove();

    if (itemHeight <= 10) {
        return requestAnimationFrame(() => {
            ProjectApp.archivePageModule.archiveList.initInfiniteScroll();
        });
    }

    archiveList.style.height = 'calc(100vh - 7.8vw)';
    archiveList.style.overflowY = 'auto';
    archiveList.style.position = 'relative';
    archiveList.style.webkitOverflowScrolling = 'touch';

    ProjectApp.archivePageModule.archiveList.buildVirtual(itemHeight, archiveItems, archiveList);
},

            initArchiveVideoHover: function() {
                if (ProjectApp.archivePageModule.helpers.isMobile()) return;

                const state = ProjectApp.archivePageModule.state;

                if (state.archiveVideoHoverListeners.length) {
                    state.archiveVideoHoverListeners.forEach(({element, handler}) => {
                        try {
                            element.removeEventListener('mouseenter', handler);
                            element.removeEventListener('mouseleave', handler);
                        } catch(e) {}
                    });
                    state.archiveVideoHoverListeners = [];
                }

                const archiveScrollVideos = document.querySelectorAll('.archive-scroll-video');
                const cache = ProjectApp.archivePageModule.state.cachedElements;

                if (!cache.archiveVideo) return;

                archiveScrollVideos.forEach(scrollVideo => {
                    const handleMouseEnter = function() {
                        const cfg = ProjectApp.archivePageModule.config;
                        const sourceEl = this.querySelector('source');

                        const dataSrc =
                            this.getAttribute('data-src') ||
                            (sourceEl && sourceEl.getAttribute('data-src'));

                        const videoSrc = dataSrc || cfg.DEFAULT_VIDEO_SRC;

                        if (videoSrc) {
                            ProjectApp.archivePageModule.helpers.videoHelpers.setVideoSource(videoSrc);
                        }
                    };

                    const handleMouseLeave = function() {
                        ProjectApp.archivePageModule.helpers.videoHelpers.clearAllVideos();
                    };

                    scrollVideo.addEventListener('mouseenter', handleMouseEnter);
                    scrollVideo.addEventListener('mouseleave', handleMouseLeave);

                    state.archiveVideoHoverListeners.push({
                        element: scrollVideo,
                        handler: handleMouseEnter
                    });
                    state.archiveVideoHoverListeners.push({
                        element: scrollVideo,
                        handler: handleMouseLeave
                    });
                });
            },

            cleanupInfiniteScroll: function() {
    const cache = ProjectApp.archivePageModule.state.cachedElements;
    const state = ProjectApp.archivePageModule.state;

    if (cache.archiveList && state.archiveScrollListener) {
        cache.archiveList.removeEventListener('scroll', state.archiveScrollListener);
        cache.archiveList.innerHTML = '';
        cache.archiveList.style.height = '';
        cache.archiveList.style.overflowY = '';
        cache.archiveList.style.position = '';
    }

    if (state.videoHoverListeners.length) {
        state.videoHoverListeners.forEach(({element, handler}) => {
            try {
                element.removeEventListener('mouseenter', handler);
                element.removeEventListener('mouseleave', handler);
            } catch(e) {}
        });
        state.videoHoverListeners = [];
    }

    state.archiveScrollInitialized = false;
    state.archiveScrollListener = null;
},
          buildVirtual: function(itemHeight, archiveItems, archiveList) {
    try {
        const config = ProjectApp.archivePageModule.config;
        const state = ProjectApp.archivePageModule.state;
        const cache = state.cachedElements;
        const helpers = ProjectApp.archivePageModule.helpers;
        const isMobile = helpers.isMobile();
        const textSelectors = helpers.getTextSelectors();
        const bufferSize = config.INFINITE_SCROLL_BUFFER;
        
        const totalItems = archiveItems.length;
        const virtualMultiplier = 1000;
        const totalVirtualHeight = totalItems * itemHeight * virtualMultiplier;
        const middleOffset = Math.floor(virtualMultiplier / 2) * totalItems;

        const currentHeight = archiveList.offsetHeight;
        archiveList.style.minHeight = currentHeight + 'px';
        
        archiveList.innerHTML = '';

        archiveList.style.height = 'calc(100vh - 7.8vw)';
        archiveList.style.overflowY = 'scroll';
        archiveList.style.position = 'relative';

        const sentinelTop = document.createElement('div');
        sentinelTop.className = 'virtual-sentinel';
        sentinelTop.style.cssText = `
            height: ${totalVirtualHeight}px;
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            pointer-events: none;
        `;
        archiveList.appendChild(sentinelTop);

        const itemPool = new Map();
        const isTransitioning = state.isAnimatingSwitchTransition;

       function getItem(index) {
    const N = archiveItems.length;
    const sourceIndex = ((index % N) + N) % N;
    if (itemPool.has(index)) return itemPool.get(index);

    const clone = archiveItems[sourceIndex].cloneNode(true);
    clone.style.cssText = `position: absolute; width: 100%; left: 0;`;
    clone.dataset.index = String(index);

    const textElements = clone.querySelectorAll(textSelectors);
    textElements.forEach(textEl => {
        helpers.wrapTextElement(textEl);
        textEl.style.transform = 'translateY(0%)';
    });

    if (isMobile) {
        const mobileImage = clone.querySelector('.archive-image_mobile');
        if (mobileImage) {
            mobileImage.style.clipPath = 'inset(0% 0% 0% 0%)';
            mobileImage.style.opacity = '1';
        }

        const mobileDivider = clone.querySelector('.archive-mobile-divider');
        if (mobileDivider) {
            mobileDivider.style.transform = 'scaleX(1)';
            mobileDivider.style.transformOrigin = 'left center';
            mobileDivider.style.opacity = '1';
        }
    }

    if (isMobile) {
        const handleTap = function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            if (ProjectApp.archivePlayerModule && ProjectApp.archivePlayerModule.expandFromArchive) {
                ProjectApp.archivePlayerModule.expandFromArchive(clone);
            }
        };
        
        clone.addEventListener('click', handleTap);
        state.mobileTapListeners.push({ element: clone, handler: handleTap });
    }

    const indexElement = clone.querySelector('[archive-index]');
    if (indexElement) {
        const displayIndex = sourceIndex + 1;
        indexElement.textContent = displayIndex < 10 ? `0${displayIndex}.` : `${displayIndex}.`;
    }

    if (!isMobile) {
        const setupVideoHover = () => {
            const videoLink = clone.querySelector('.video-link');
            if (!videoLink) return;
            
            const videoSrc = videoLink.getAttribute('href');
            if (!videoSrc) return;

            const handleMouseEnter = function() {
                if (cache.archiveVideo) {
                    const archiveSource = cache.archiveVideo.querySelector('source');
                    if (archiveSource) {
                        cache.archiveVideo.pause();
                        archiveSource.setAttribute('src', videoSrc);
                        cache.archiveVideo.load();
                        cache.archiveVideo.addEventListener('canplay', function playHandler() {
                            cache.archiveVideo.play().catch(() => {});
                            cache.archiveVideo.removeEventListener('canplay', playHandler);
                        }, { once: true });
                    }
                }

                cache.sideVideos.forEach((sideVideo, vidIdx) => {
                    const timeoutId = setTimeout(() => {
                        const sourceEl = sideVideo.querySelector('source');
                        if (sourceEl) {
                            sideVideo.pause();
                            sourceEl.setAttribute('src', videoSrc);
                            sideVideo.load();
                            sideVideo.addEventListener('canplay', function playHandler() {
                                sideVideo.play().catch(() => {});
                                sideVideo.removeEventListener('canplay', playHandler);
                            }, { once: true });
                        }
                    }, vidIdx * config.SIDE_VIDEO_STAGGER_DELAY);
                    state.videoTimeouts.push(timeoutId);
                });
            };

            const handleMouseLeave = function() {
                if (cache.archiveVideo) {
                    const archiveSource = cache.archiveVideo.querySelector('source');
                    if (archiveSource) {
                        cache.archiveVideo.pause();
                        archiveSource.setAttribute('src', config.DEFAULT_VIDEO_SRC);
                        cache.archiveVideo.load();
                        cache.archiveVideo.addEventListener('canplay', function playHandler() {
                            cache.archiveVideo.play().catch(() => {});
                            cache.archiveVideo.removeEventListener('canplay', playHandler);
                        }, { once: true });
                    }
                }

                cache.sideVideos.forEach((sideVideo, vidIdx) => {
                    const timeoutId = setTimeout(() => {
                        const sourceEl = sideVideo.querySelector('source');
                        if (sourceEl) {
                            sideVideo.pause();
                            sourceEl.setAttribute('src', config.DEFAULT_VIDEO_SRC);
                            sideVideo.load();
                            sideVideo.addEventListener('canplay', function playHandler() {
                                sideVideo.play().catch(() => {});
                                sideVideo.removeEventListener('canplay', playHandler);
                            }, { once: true });
                        }
                    }, vidIdx * config.SIDE_VIDEO_STAGGER_DELAY);
                    state.videoTimeouts.push(timeoutId);
                });
            };

            clone.addEventListener('mouseenter', handleMouseEnter);
            clone.addEventListener('mouseleave', handleMouseLeave);
            state.videoHoverListeners.push(
                { element: clone, handler: handleMouseEnter },
                { element: clone, handler: handleMouseLeave }
            );
        };

        if (typeof requestIdleCallback !== 'undefined') {
            requestIdleCallback(setupVideoHover);
        } else {
            setTimeout(setupVideoHover, 100);
        }
    }

    itemPool.set(index, clone);
    return clone;
}

        let ticking = false;
        let lastScrollTop = 0;
        
        function updateVisible() {
            const containerH = archiveList.clientHeight || window.innerHeight;
            const scrollTop = archiveList.scrollTop;
            const startIndex = Math.floor(scrollTop / itemHeight) - bufferSize;
            const endIndex = Math.ceil((scrollTop + containerH) / itemHeight) + bufferSize;
            const active = new Set();

            const fragment = document.createDocumentFragment();
            const toAppend = [];

            for (let i = startIndex; i <= endIndex; i++) {
                active.add(i);
                const node = getItem(i);
                if (!node.parentElement) {
                    node.style.top = (i * itemHeight) + 'px';
                    toAppend.push(node);
                } else {
                    node.style.top = (i * itemHeight) + 'px';
                }
            }

            if (toAppend.length) {
                toAppend.forEach(n => fragment.appendChild(n));
                archiveList.appendChild(fragment);
            }

            const toRemove = [];
            Array.from(archiveList.children).forEach(child => {
                if (child.classList.contains('virtual-sentinel')) return;
                const idx = parseInt(child.dataset?.index, 10);
                if (!isNaN(idx) && !active.has(idx)) {
                    toRemove.push(child);
                }
            });
            toRemove.forEach(child => child.remove());
        }

        function onScroll() {
            lastScrollTop = archiveList.scrollTop;
            if (!ticking) {
                requestAnimationFrame(() => {
                    updateVisible();
                    ticking = false;
                });
                ticking = true;
            }
        }

        archiveList.scrollTop = middleOffset * itemHeight;
        state.archiveScrollListener = onScroll;
        archiveList.addEventListener('scroll', state.archiveScrollListener, { passive: true });
        updateVisible();
        
        archiveList.style.minHeight = '';
        state.archiveScrollInitialized = true;
    } catch (error) {
        console.error('buildVirtual error:', error);
    }
},

initMobileTapToPlayer: function() {
    if (!ProjectApp.archivePageModule.helpers.isMobile()) return;
    
    const state = ProjectApp.archivePageModule.state;
    
    if (state.mobileTapListeners && state.mobileTapListeners.length) {
        state.mobileTapListeners.forEach(({ element, handler }) => {
            try {
                element.removeEventListener('click', handler);
            } catch(e) {}
        });
    }
    state.mobileTapListeners = [];
    
    const archiveItems = document.querySelectorAll('.archive-item');
    
    archiveItems.forEach(item => {
        const handleTap = function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            if (ProjectApp.archivePlayerModule && ProjectApp.archivePlayerModule.expandFromArchive) {
    ProjectApp.archivePlayerModule.expandFromArchive(item);
}
        };
        
        item.addEventListener('click', handleTap);
        state.mobileTapListeners.push({ element: item, handler: handleTap });
    });
},

cleanupMobileTapToPlayer: function() {
    const state = ProjectApp.archivePageModule.state;
    
    if (state.mobileTapListeners && state.mobileTapListeners.length) {
        state.mobileTapListeners.forEach(({ element, handler }) => {
            try {
                element.removeEventListener('click', handler);
            } catch(e) {}
        });
        state.mobileTapListeners = [];
    }
}
        },
        
        textAnimation: {
            init() {
                if (ProjectApp.archivePageModule.helpers.isMobile()) return;
                if (typeof SplitType === 'undefined' || typeof gsap === 'undefined') return;

                const config = ProjectApp.archivePageModule.config;
                const state = ProjectApp.archivePageModule.state;

                const marqueeParts = document.querySelectorAll('.archive-marquee-part');

                marqueeParts.forEach(marqueePart => {
                    const scrollWrapper = marqueePart.querySelector('.archive-scroll-wrapper');
                    const textWrapper = marqueePart.querySelector('.archive-text-wrapper');

                    if (!scrollWrapper || !textWrapper) return;

                    const isScroll2 = scrollWrapper.classList.contains('scroll-2');
                    const initialY = isScroll2 ? '115%' : '-115%';

                    const textItemsMap = new Map();

                    textWrapper.querySelectorAll('.archive-text-item').forEach(textItem => {
                        const matchEl = textItem.querySelector('.hidden-match');
                        if (!matchEl) return;

                        const matchText = matchEl.textContent.trim();
                        if (!matchText) return;

                        const animatableElements = [];

                        const textSmallWrappers = textItem.querySelectorAll('.archive-text-top .overflow-hidden.is--flex');
                        textSmallWrappers.forEach(wrapper => animatableElements.push(wrapper));

                        const nameLargeElements = textItem.querySelectorAll('.name-block .name-large');
                        nameLargeElements.forEach(el => {
                            const lines = el.querySelectorAll('.line');
                            lines.forEach(line => animatableElements.push(line));
                        });

                        const textAbsElements = textItem.querySelectorAll('.overflow-hidden .text-abs, .doubledot');
                        textAbsElements.forEach(el => animatableElements.push(el));

                        if (animatableElements.length > 0) {
                            animatableElements.forEach(el => {
                                gsap.set(el, { y: initialY });
                            });

                            textItemsMap.set(matchText, {
                                element: textItem,
                                animatableElements,
                                timeline: null
                            });
                        }
                    });

                    let hoveredBlock = null;

                    const handleMouseOver = (e) => {
                        const scrollBlock = e.target.closest('.archive-scroll-block');
                        if (!scrollBlock) return;

                        if (hoveredBlock === scrollBlock) return;

                        const fromBlock = e.relatedTarget?.closest('.archive-scroll-block');
                        if (fromBlock === scrollBlock) return;

                        hoveredBlock = scrollBlock;

                        const matchEl = scrollBlock.querySelector('.hidden-match');
                        if (!matchEl) return;

                        const matchText = matchEl.textContent.trim();
                        const textItemData = textItemsMap.get(matchText);
                        if (!textItemData) return;

                        if (textItemData.timeline) textItemData.timeline.kill();

                        const cache = state.cachedElements;
                        const videoElement = scrollBlock.querySelector('.archive-scroll-video');

                        if (videoElement) {
                            ProjectApp.archivePageModule.helpers.videoHelpers.ensureVideoHasSource(videoElement);
                            videoElement.muted = true;
                            videoElement.loop = true;
                            videoElement.play().catch(() => {});

                            const sourceEl = videoElement.querySelector('source');
                            const dataSrc = videoElement.getAttribute('data-src') ||
                                (sourceEl && sourceEl.getAttribute('data-src')) ||
                                (sourceEl && sourceEl.getAttribute('src'));

if (!ProjectApp.archivePageModule.helpers.isMobile()) {
    if (dataSrc && cache.archiveVideo) {
        const archiveSource = cache.archiveVideo.querySelector('source');
        if (archiveSource) {
            archiveSource.setAttribute('src', dataSrc);
        } else {
            cache.archiveVideo.setAttribute('src', dataSrc);
        }
        cache.archiveVideo.muted = true;
        cache.archiveVideo.loop = true;
        cache.archiveVideo.load();
        cache.archiveVideo.play().catch(() => {});
    }
}
                        }

                        textItemData.animatableElements.forEach(el => {
                            gsap.set(el, { y: initialY });
                        });

                        textItemData.timeline = gsap.timeline();
                        textItemData.animatableElements.forEach((el, i) => {
                            textItemData.timeline.to(el, {
                                y: '0%',
                                duration: config.TEXT_ANIMATION_DURATION,
                                ease: 'power3.out'
                            }, i * config.TEXT_ANIMATION_STAGGER);
                        });
                    };

                    const handleMouseOut = (e) => {
                        const scrollBlock = e.target.closest('.archive-scroll-block');
                        if (!scrollBlock) return;

                        const toElement = e.relatedTarget;
                        if (toElement && scrollBlock.contains(toElement)) return;

                        if (hoveredBlock !== scrollBlock) return;
                        hoveredBlock = null;

                        const matchEl = scrollBlock.querySelector('.hidden-match');
                        if (!matchEl) return;

                        const matchText = matchEl.textContent.trim();
                        const textItemData = textItemsMap.get(matchText);
                        if (!textItemData) return;

                        if (textItemData.timeline) textItemData.timeline.kill();

                        const videoElement = scrollBlock.querySelector('.archive-scroll-video');
                        if (videoElement) {
                            videoElement.pause();
                        }

                        const cache = state.cachedElements;

                        setTimeout(() => {
                            const stillHoveredBlock = document.querySelector('.archive-scroll-block:hover');

                            if (!stillHoveredBlock && cache.archiveVideo) {
                                if (cache.archiveVideo._pendingLoad) {
                                    cache.archiveVideo._pendingLoad.cancelled = true;
                                }
                                cache.archiveVideo.pause();
                                cache.archiveVideo.currentTime = 0;

                                const source = cache.archiveVideo.querySelector('source');
                                if (source) {
                                    source.removeAttribute('src');
                                }
                                cache.archiveVideo.removeAttribute('src');
                                cache.archiveVideo.load();
                            }
                        }, 10);

                        textItemData.timeline = gsap.timeline();
                        textItemData.animatableElements.forEach((el, i) => {
                            textItemData.timeline.to(el, {
                                y: initialY,
                                duration: config.TEXT_ANIMATION_DURATION,
                                ease: 'power3.out'
                            }, i * config.TEXT_ANIMATION_STAGGER);
                        });
                    };

                    scrollWrapper.addEventListener('mouseover', handleMouseOver);
                    scrollWrapper.addEventListener('mouseout', handleMouseOut);

                    state.textAnimations.push({
                        wrapper: scrollWrapper,
                        handleMouseOver,
                        handleMouseOut,
                        textItemsMap
                    });
                });
            },

            cleanup() {
                const state = ProjectApp.archivePageModule.state;

                state.textAnimations.forEach(({ wrapper, handleMouseOver, handleMouseOut, textItemsMap, scrollBlock, handleEnter, handleLeave, timeline }) => {
                    if (wrapper) {
                        wrapper.removeEventListener('mouseover', handleMouseOver);
                        wrapper.removeEventListener('mouseout', handleMouseOut);
                    }
                    if (scrollBlock) {
                        scrollBlock.removeEventListener('mouseenter', handleEnter);
                        scrollBlock.removeEventListener('mouseleave', handleLeave);
                    }
                    if (timeline) timeline.kill();
                    if (textItemsMap) {
                        textItemsMap.forEach(data => {
                            if (data.timeline) data.timeline.kill();
                        });
                    }
                });
                state.textAnimations = [];

                state.splitInstances.forEach(split => {
                    try { split.revert?.(); } catch (e) {}
                });
                state.splitInstances = [];
            }
        },

        indexing: {
            init() {
                const scrollParts = document.querySelectorAll('.archive-text-part');
                scrollParts.forEach(part => {
                    let indexCounter = 1;
                    const archiveBlocks = part.querySelectorAll('.archive-text-item');

                    archiveBlocks.forEach(block => {
                        const indexElement = block.querySelector('[archive-index]');
                        if (indexElement) {
                            const formattedIndex = indexCounter < 10 ? '0' + indexCounter : '' + indexCounter;
                            indexElement.textContent = formattedIndex + '.';
                            indexCounter++;
                        }
                    });
                });
            },

            cleanup() {
                const indexElements = document.querySelectorAll('[archive-index]');
                indexElements.forEach(el => {
                    el.textContent = '00.';
                });
            }
        }
    };
