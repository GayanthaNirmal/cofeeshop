/* Work Page - JavaScript block 17
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

Object.assign(ProjectApp.swiperModule, {
		navigateNext() {

        if (!this.swiper) return;

        const isMobile = window.innerWidth <= 767;
        if (!isMobile && this.swiper.isAnimating) return;

        const visibleIndices = this._getVisibleIndices();
        if (!visibleIndices.length) return;
        const currentIdx = this._getActiveDataIndex(this.swiper);
        const currentPos = visibleIndices.indexOf(currentIdx);
        const nextPos = (currentPos + 1) % visibleIndices.length;
        const nextIdx = visibleIndices[nextPos];

        this.swiper._lastDirection = 'next';
        this.swiper.slideTo(nextIdx, 0);
    },
    navigatePrev() {

        if (!this.swiper) return;

        const isMobile = window.innerWidth <= 767;
        if (!isMobile && this.swiper.isAnimating) return;

        const visibleIndices = this._getVisibleIndices();
        if (!visibleIndices.length) return;
        const currentIdx = this._getActiveDataIndex(this.swiper);
        const currentPos = visibleIndices.indexOf(currentIdx);
        const prevPos = (currentPos - 1 + visibleIndices.length) % visibleIndices.length;
        const prevIdx = visibleIndices[prevPos];
        this.swiper._lastDirection = 'prev';
        this.swiper.slideTo(prevIdx, 0);
    },
    _updateVisibleSlideNumbers() {
        if (!this.swiper) return;

        const visibleIndices = this._getVisibleIndices();
        const slides = this._getOriginalSlides(this.swiper);

        slides.forEach(slide => {
            const target = slide.querySelector('[data-slide-index]');
            if (target) {
            }
        });

        visibleIndices.forEach((dataIdx, position) => {
            const slide = slides.find(s => this._getDataIndex(s) === dataIdx);
            if (slide) {
                const target = slide.querySelector('[data-slide-index]');
                if (target) {
                    target.textContent = this._two(position + 1);
                }
            }
        });
    },
    _createSwiperObject(el, wrapper, slides) {
        const swiperObj = {
            el: el,
            wrapperEl: wrapper,
            slides: slides,
            activeIndex: 0,
            realIndex: 0,
            previousIndex: -1,
            isAnimating: false,

            _events: {},
            on(event, handler) {
                if (!this._events[event]) this._events[event] = [];
                this._events[event].push(handler);
            },
            emit(event, ...args) {
                if (this._events[event]) {
                    this._events[event].forEach(handler => handler.call(this, ...args));
                }
            },

            slideTo: async (index, speed = 0, runCallbacks = true) => {

                if (index < 0 || index >= slides.length) return;
                if (index === swiperObj.activeIndex) return;

                if (swiperObj.isAnimating && window.gsap) {
                    slides.forEach(slide => {
                        gsap.killTweensOf(slide.querySelectorAll('.line'));
                        gsap.killTweensOf(slide.querySelectorAll('.text-mono'));
                        gsap.killTweensOf(slide.querySelectorAll('.project-block'));
                        gsap.killTweensOf(slide.querySelectorAll('.preview-block'));
                    });

                    const bgVideos = document.querySelectorAll('.background-project-video');
                    const playerBlocks = document.querySelectorAll('.player-video-block');
                    bgVideos.forEach(v => gsap.killTweensOf(v));
                    playerBlocks.forEach(b => gsap.killTweensOf(b));
                }

                swiperObj.isAnimating = true;
                const oldDomIndex = swiperObj.activeIndex;
                swiperObj.previousIndex = oldDomIndex;

                let direction;
                if (swiperObj._lastDirection) {
                    direction = swiperObj._lastDirection;
                } else {
                    direction = index > oldDomIndex ? 'next' : 'prev';
                }

                const oldActiveSlide = slides[oldDomIndex];
                const newActiveSlide = slides[index];

                swiperObj.activeIndex = index;
                swiperObj.realIndex = index;

                swiperObj.updateSlidesClasses();

                const playerMask = document.querySelector('.player-mask');
                const isPlayerOpen = playerMask?.classList.contains('is--full');

                if (!isPlayerOpen) {
                    const activeVideoLink = newActiveSlide ? newActiveSlide.querySelector('.video-link') : null;
                    if (activeVideoLink && ProjectApp.swiperModule.updateBackgroundProjectVideos) {
                        const prevSlideData = ProjectApp.swiperModule.getLogicalNeighbors(swiperObj);
                        const originals = ProjectApp.swiperModule._getOriginalSlides(swiperObj);
                        const prevSlide = originals.find(s => ProjectApp.swiperModule._getDataIndex(s) === prevSlideData.prev);
                        const nextSlide = originals.find(s => ProjectApp.swiperModule._getDataIndex(s) === prevSlideData.next);
                        const prevVideoLink = prevSlide ? prevSlide.querySelector('.video-link') : null;
                        const nextVideoLink = nextSlide ? nextSlide.querySelector('.video-link') : null;

                        ProjectApp.swiperModule.updateBackgroundProjectVideos(activeVideoLink, prevVideoLink, nextVideoLink, direction);
                    }
                }

                if (window.gsap && newActiveSlide) {
                    const rightLines = newActiveSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
                    const leftLines = newActiveSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');

                    const textMoving = newActiveSlide.querySelectorAll('.project-top .text-mono.is--moving');
                    const textAbs = newActiveSlide.querySelectorAll('.project-bottom .text-abs');
                    const textMonoFirst = newActiveSlide.querySelectorAll('.project-bottom .text-mono:first-of-type');

                    const textMonoSecond = newActiveSlide.querySelectorAll('.project-bottom .text-mono:nth-of-type(2)');
                    const iconsWrapper = newActiveSlide.querySelectorAll('.project-top .icons-wrapper');
                    const textMobileHide = newActiveSlide.querySelectorAll('.project-bottom .text-mono.is--mobile-hide');
                    const textStatic = newActiveSlide.querySelectorAll('.project-top .text-mono.is--static');

                    if (direction === 'next') {
                        gsap.set(rightLines, { y: '-110%' });
                        gsap.set(leftLines, { y: '110%' });

                        if (textMoving.length) gsap.set(textMoving, { y: '100%' });
                        if (textAbs.length) gsap.set(textAbs, { y: '100%' });
                        if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '100%' });
                    } else {
                        gsap.set(rightLines, { y: '110%' });
                        gsap.set(leftLines, { y: '-110%' });

                        if (textMoving.length) gsap.set(textMoving, { y: '-100%' });
                        if (textAbs.length) gsap.set(textAbs, { y: '-100%' });
                        if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '-100%' });
                    }

                    if (textMonoSecond.length) gsap.set(textMonoSecond, { opacity: 0 });
                    if (iconsWrapper.length) gsap.set(iconsWrapper, { opacity: 0 });
                    if (textMobileHide.length) gsap.set(textMobileHide, { opacity: 0 });
                    if (textStatic.length) gsap.set(textStatic, { opacity: 0 });
                }

                if (runCallbacks) {
                    swiperObj.emit('slideChangeTransitionStart');
                }
                const isMobile = window.innerWidth <= 767;
                if (isMobile) {
                    setTimeout(() => {
                        swiperObj.isAnimating = false;
                    }, 300);
                }

                await Promise.all([
                    oldActiveSlide ? ProjectApp.swiperModule.animateSwiperOut(oldActiveSlide, direction, false) : Promise.resolve(),
                    newActiveSlide ? ProjectApp.swiperModule.animateActiveSlideIn(el, direction, false) : Promise.resolve()
                ]);

                swiperObj.isAnimating = false;

                if (runCallbacks) {
                    swiperObj.emit('slideChange');
                }

                if (window.gsap && el) {
                    ProjectApp.swiperModule._resetHeadingPositions(el);
                }

                swiperObj._lastDirection = null;
            },
            slideNext: () => swiperObj.slideTo(swiperObj.activeIndex + 1, 0),
            slidePrev: () => swiperObj.slideTo(swiperObj.activeIndex - 1, 0),

            updateSlides: () => {},
            updateProgress: () => {},
            updateSlidesClasses: () => {
                const activeIndex = swiperObj.activeIndex;
                slides.forEach((slide, i) => {
                    slide.classList.remove('swiper-slide-active', 'swiper-slide-prev', 'swiper-slide-next');
                    if (i === activeIndex) slide.classList.add('swiper-slide-active');
                });
                ProjectApp.swiperModule.applyLogicalPrevNextClasses(swiperObj);
                slides.forEach(slide => {
                    if (slide.classList.contains('is--prev-logical') && !slide.classList.contains('is--filtered-out')) {
                        slide.classList.add('swiper-slide-prev');
                    }
                    if (slide.classList.contains('is--next-logical') && !slide.classList.contains('is--filtered-out')) {
                        slide.classList.add('swiper-slide-next');
                    }
                });
            },
            mousewheel: {
                enabled: false,
                handle: null
            }
        };
        return swiperObj;
    },
    initSwiper() {
        const swiperEl = document.querySelector('.project-swiper.is--all');
        if (!swiperEl) return null;

        if (this.swiper) return this.swiper;
				
        const allHeadingLines = swiperEl.querySelectorAll('.name-xlarge .line');
    allHeadingLines.forEach(line => {
        line.style.transform = '';
        line.style.webkitTransform = '';
    });

        const wrapper = swiperEl.querySelector('.swiper-wrapper');
        if (!wrapper) return null;

        this._assignSourceIndices(wrapper);
        const slides = Array.from(wrapper.querySelectorAll('.swiper-slide'));

        if (slides.length === 0) return null;

        const swiperInstance = this._createSwiperObject(swiperEl, wrapper, slides);

        let lastNavigateTime = 0;
        const getThreshold = () => window.innerWidth <= 991 ? 900 : 1400;

        const tryNavigate = (direction) => {
            const now = Date.now();
            const threshold = getThreshold();

            if (now - lastNavigateTime < threshold) return false;

            lastNavigateTime = now;

            if (direction === 'next') {
                this.navigateNext();
            } else {
                this.navigatePrev();
            }

            return true;
        };

        const handleWheel = (e) => {
            if (ProjectApp.state?.currentView === 'list') return;

            const playerMask = document.querySelector('.player-mask');
            if (playerMask?.classList.contains('is--full')) return;

            const isMobile = window.innerWidth <= 991;
            if (!isMobile && swiperInstance.isAnimating) return;

            const delta = e.deltaY || e.detail || e.wheelDelta;

            if (Math.abs(delta) > 1) {
                e.preventDefault();
                e.stopPropagation();

                if (delta > 0) {
                    tryNavigate('next');
                } else {
                    tryNavigate('prev');
                }
            }
        };

        document.addEventListener('wheel', handleWheel, {
            passive: false,
            capture: true
        });

        swiperInstance.mousewheel.enabled = true;
        swiperInstance.mousewheel.handle = handleWheel;

        let touchStartX = 0;
        let touchStartY = 0;
        let touchStartTime = 0;
        let touchTriggered = false;
        const swipeThreshold = 50;

        const handleTouchStart = (e) => {
            if (ProjectApp.state?.currentView === 'list') return;

            const playerMask = document.querySelector('.player-mask');
            if (playerMask?.classList.contains('is--full')) return;

            const touch = e.touches[0];
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            touchStartTime = Date.now();
            touchTriggered = false;
        };

        const handleTouchMove = (e) => {
            if (ProjectApp.state?.currentView === 'list') return;
            if (touchTriggered) return;
            if (!touchStartTime) return;

            const playerMask = document.querySelector('.player-mask');
            if (playerMask?.classList.contains('is--full')) return;

            const touch = e.touches[0];
            const deltaX = touch.clientX - touchStartX;
            const deltaY = touch.clientY - touchStartY;

            const isVerticalSwipe = Math.abs(deltaY) > Math.abs(deltaX) * 1.5;
            const hasEnoughDistance = Math.abs(deltaY) > swipeThreshold;

            if (isVerticalSwipe && hasEnoughDistance) {
                touchTriggered = true;

                touchStartX = touch.clientX;
                touchStartY = touch.clientY;

                if (deltaY < 0) {
                    tryNavigate('next');
                } else {
                    tryNavigate('prev');
                }

                setTimeout(() => {
                    touchTriggered = false;
                }, 50);
            }
        };

        const handleTouchEnd = (e) => {
            touchStartTime = 0;
            touchTriggered = false;
        };

        document.addEventListener('touchstart', handleTouchStart, { passive: true });
        document.addEventListener('touchmove', handleTouchMove, { passive: true });
        document.addEventListener('touchend', handleTouchEnd, { passive: true });

        swiperInstance.touch = {
            enabled: true,
            handleStart: handleTouchStart,
            handleMove: handleTouchMove,
            handleEnd: handleTouchEnd,
            target: document
        };

        const module = this;
        requestAnimationFrame(() => {
            swiperInstance.updateSlidesClasses();
            module.applyLogicalPrevNextClasses(swiperInstance);
            module._armAllSlides(swiperInstance);
            module._armCurrentNext(swiperInstance);

            if (this._hasGSAP()) {
                const activeSlide = slides[0];

                if (activeSlide) {
                    const rightLines = activeSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
                    const leftLines = activeSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
                    gsap.set(rightLines, { y: '0%' });
                    gsap.set(leftLines, { y: '0%' });

                    const textMoving = activeSlide.querySelectorAll('.project-top .text-mono.is--moving');
                    const textAbs = activeSlide.querySelectorAll('.project-bottom .text-abs');
                    const textMonoFirst = activeSlide.querySelectorAll('.project-bottom .text-mono:first-of-type');
                    if (textMoving.length) gsap.set(textMoving, { y: '0%' });
                    if (textAbs.length) gsap.set(textAbs, { y: '0%' });
                    if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '0%' });

                    const activeTotalNumber = activeSlide.querySelectorAll('.project-bottom .text-mono.is--total-number');
                    if (activeTotalNumber.length) gsap.set(activeTotalNumber, { y: '0%', opacity: 1 });

                    const textMonoSecond = activeSlide.querySelectorAll('.project-bottom .text-mono:nth-of-type(2)');
                    const iconsWrapper = activeSlide.querySelectorAll('.project-top .icons-wrapper');
                    const textMobileHide = activeSlide.querySelectorAll('.project-bottom .text-mono.is--mobile-hide');
                    const textStatic = activeSlide.querySelectorAll('.project-top .text-mono.is--static');
                    if (textMonoSecond.length) gsap.set(textMonoSecond, { opacity: 1 });
                    if (iconsWrapper.length) gsap.set(iconsWrapper, { opacity: 1 });
                    if (textMobileHide.length) gsap.set(textMobileHide, { opacity: 1 });
                    if (textStatic.length) gsap.set(textStatic, { opacity: 1 });
                }

                const nextSlides = swiperEl.querySelectorAll('.is--next-logical');
                nextSlides.forEach(slide => {
                    const previewTop = slide.querySelectorAll('.preview-block.is--top');
                    const previewBottom = slide.querySelectorAll('.preview-block.is--bottom');
                    if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)' });
                    if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' });

                    const textMoving = slide.querySelectorAll('.project-top .text-mono.is--moving');
                    const textAbs = slide.querySelectorAll('.project-bottom .text-abs');
                    const textMonoFirst = slide.querySelectorAll('.project-bottom .text-mono:first-of-type');
                    if (textMoving.length) gsap.set(textMoving, { y: '100%' });
                    if (textAbs.length) gsap.set(textAbs, { y: '100%' });
                    if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '100%' });

                    const totalNumber = slide.querySelectorAll('.project-bottom .text-mono.is--total-number');
                    if (totalNumber.length) gsap.set(totalNumber, { y: '100%', opacity: 0 });

                    const textMonoSecond = slide.querySelectorAll('.project-bottom .text-mono:nth-of-type(2)');
                    const iconsWrapper = slide.querySelectorAll('.project-top .icons-wrapper');
                    const textMobileHide = slide.querySelectorAll('.project-bottom .text-mono.is--mobile-hide');
                    const textStatic = slide.querySelectorAll('.project-top .text-mono.is--static');
                    if (textMonoSecond.length) gsap.set(textMonoSecond, { opacity: 0 });
                    if (iconsWrapper.length) gsap.set(iconsWrapper, { opacity: 0 });
                    if (textMobileHide.length) gsap.set(textMobileHide, { opacity: 0 });
                    if (textStatic.length) gsap.set(textStatic, { opacity: 0 });
                });

                const prevSlides = swiperEl.querySelectorAll('.is--prev-logical');
                prevSlides.forEach(slide => {
                    const textMoving = slide.querySelectorAll('.project-top .text-mono.is--moving');
                    const textAbs = slide.querySelectorAll('.project-bottom .text-abs');
                    const textMonoFirst = slide.querySelectorAll('.project-bottom .text-mono:first-of-type');
                    if (textMoving.length) gsap.set(textMoving, { y: '-100%' });
                    if (textAbs.length) gsap.set(textAbs, { y: '-100%' });
                    if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '-100%' });

                    const totalNumber = slide.querySelectorAll('.project-bottom .text-mono.is--total-number');
                    if (totalNumber.length) gsap.set(totalNumber, { y: '-100%', opacity: 0 });

                    const textMonoSecond = slide.querySelectorAll('.project-bottom .text-mono:nth-of-type(2)');
                    const iconsWrapper = slide.querySelectorAll('.project-top .icons-wrapper');
                    const textMobileHide = slide.querySelectorAll('.project-bottom .text-mono.is--mobile-hide');
                    const textStatic = slide.querySelectorAll('.project-top .text-mono.is--static');
                    if (textMonoSecond.length) gsap.set(textMonoSecond, { opacity: 0 });
                    if (iconsWrapper.length) gsap.set(iconsWrapper, { opacity: 0 });
                    if (textMobileHide.length) gsap.set(textMobileHide, { opacity: 0 });
                    if (textStatic.length) gsap.set(textStatic, { opacity: 0 });
                });
            }

            module.updatePreviews(swiperInstance);
            module._updateVisibleSlideNumbers();
            module._assignPermanentNumbers(swiperInstance);
            module._checkAllSlidesHeadingSize(swiperInstance);
            module._setupPreviewClickHandlers(swiperInstance);

            if (ProjectApp.animations && ProjectApp.animations.addHoverAnimationToSwiperSlides) {
                ProjectApp.animations.addHoverAnimationToSwiperSlides(swiperInstance);
            }

            module._updateCountsInSwiper();

            swiperInstance.emit('init');
        });

        this._attachGuards(swiperInstance);
        this.swiper = swiperInstance;

        return swiperInstance;
    },
    _disableAllVideoPreloading() {
        const allVideos = document.querySelectorAll('video');
        allVideos.forEach(video => {
            video.setAttribute('preload', 'none');
            video.pause();
            video.removeAttribute('autoplay');

            const source = video.querySelector('source');
            if (source && source.src) {
                source.setAttribute('data-src', source.src);
                source.removeAttribute('src');
            }
        });
    },
    async switchToCategory(category, previousCategory) {
        const normalizedCategory = this._normalizeCategory(category);

        let currentCategory;
        if (previousCategory !== undefined) {
            currentCategory = this._normalizeCategory(previousCategory);
        } else {
            const currentFromState = ProjectApp.state.currentCategory;
            currentCategory = currentFromState ? this._normalizeCategory(currentFromState) : 'all';
        }

        if (currentCategory === normalizedCategory) {
            this._updateCountsInSwiper();
            return;
        }

        const swiperEl = document.querySelector('.project-swiper.is--all');
        if (!swiperEl || !this.swiper) return;

        const slides = this._getOriginalSlides(this.swiper);
        const oldActiveIdx = this._getActiveDataIndex(this.swiper);
        const oldActiveSlide = slides.find(s => this._getDataIndex(s) === oldActiveIdx) ||
            swiperEl.querySelector('.swiper-slide-active');

        this._applyFilter(normalizedCategory);

        const visibleIndices = this._getVisibleIndices();
        if (!visibleIndices.length) return;

        const currentSlide = slides.find(s => this._getDataIndex(s) === oldActiveIdx) || null;

        let targetIdx;
        const currentSlideStillVisible = currentSlide &&
            !currentSlide.classList.contains('is--filtered-out');

        if (currentSlideStillVisible) {
            const currentPos = visibleIndices.indexOf(oldActiveIdx);
            const nextPos = (currentPos + 1) % visibleIndices.length;
            targetIdx = visibleIndices[nextPos];
        } else {
            const currentPos = slides.indexOf(currentSlide);
            let closestIdx = visibleIndices[0];
            let minDistance = Infinity;

            visibleIndices.forEach(idx => {
                const slide = slides.find(s => this._getDataIndex(s) === idx);
                const slidePos = slides.indexOf(slide);
                const distance = Math.abs(slidePos - currentPos);

                if (distance < minDistance) {
                    minDistance = distance;
                    closestIdx = idx;
                }
            });

            targetIdx = closestIdx;
        }

        const sameSlide = targetIdx === oldActiveIdx;
        const direction = 'next';

        this.swiper._lastDirection = direction;

        const newActiveSlide = slides.find(s => this._getDataIndex(s) === targetIdx);
        const totalCount = this._two(visibleIndices.length);

        const targetPosition = visibleIndices.indexOf(targetIdx);
        visibleIndices.forEach((dataIdx, position) => {
            const slide = slides.find(s => this._getDataIndex(s) === dataIdx);
            if (slide) {
                if (dataIdx === oldActiveIdx) return;

                const dataSlideIndex = slide.querySelector('[data-slide-index]');
                if (dataSlideIndex) {
                    const relativePosition = (position - targetPosition + visibleIndices.length) % visibleIndices.length;
                    dataSlideIndex.textContent = this._two(relativePosition + 1);
                }
            }
        });

        if (newActiveSlide) {
            const totalNumberEl = newActiveSlide.querySelector('.project-bottom .text-mono.is--total-number');
            if (totalNumberEl) {
                totalNumberEl.textContent = totalCount;
            }
        }

        const oldActiveSlideEl = slides.find(s => s.classList.contains('is--active-logical') || s.classList.contains('swiper-slide-active'));

        if (oldActiveSlideEl) {
            oldActiveSlideEl.classList.add('is--animating-out');
        }

        slides.forEach(slide => {
            slide.classList.remove(
                'swiper-slide-active',
                'swiper-slide-prev',
                'swiper-slide-next',
                'is--active-logical',
                'is--prev-logical',
                'is--next-logical'
            );
            const slideIdx = this._getDataIndex(slide);
            if (slideIdx === targetIdx) {
                slide.classList.add('swiper-slide-active');
            }
        });

        const newActiveDomIndex = slides.findIndex(s => this._getDataIndex(s) === targetIdx);

        this.swiper.activeIndex = newActiveDomIndex >= 0 ? newActiveDomIndex : targetIdx;
        this.swiper.realIndex = this.swiper.activeIndex;
        this.swiper.previousIndex = oldActiveIdx;

        if (oldActiveSlideEl) {
            const previewBlocks = oldActiveSlideEl.querySelectorAll('.preview-block');
            const zIndexes = Array.from(previewBlocks).map(p => getComputedStyle(p).zIndex);
            const classes = Array.from(oldActiveSlideEl.classList).filter(c => c.includes('active') || c.includes('prev') || c.includes('next') || c.includes('filtered'));
        }

        this.applyLogicalPrevNextClasses(this.swiper);

        slides.forEach((slide, i) => {
            const classes = [];
            if (slide.classList.contains('is--active-logical')) classes.push('ACTIVE');
            if (slide.classList.contains('is--prev-logical')) classes.push('PREV');
            if (slide.classList.contains('is--next-logical')) classes.push('NEXT');
            if (slide.classList.contains('is--filtered-out')) classes.push('FILTERED-OUT');

            if (classes.length > 0) {
                const previewBlocks = slide.querySelectorAll('.preview-block');
                const zIndexes = Array.from(previewBlocks).map(p => getComputedStyle(p).zIndex);
            }
        });
        slides.forEach(slide => {
            slide.classList.remove('swiper-slide-prev', 'swiper-slide-next');
            if (slide.classList.contains('is--prev-logical') && !slide.classList.contains('is--filtered-out')) {
                slide.classList.add('swiper-slide-prev');
            }
            if (slide.classList.contains('is--next-logical') && !slide.classList.contains('is--filtered-out')) {
                slide.classList.add('swiper-slide-next');
            }
        });
        this._armCurrentNext(this.swiper);

        const { prev: prevIdx, next: nextIdx } = this.getLogicalNeighbors(this.swiper);
        const newPrevSlide = slides.find(s => this._getDataIndex(s) === prevIdx);
        const newNextSlide = slides.find(s => this._getDataIndex(s) === nextIdx);

        const activeVideoLink = newActiveSlide ? newActiveSlide.querySelector('.video-link') : null;
        const prevVideoLink = newPrevSlide ? newPrevSlide.querySelector('.video-link') : null;
        const nextVideoLink = newNextSlide ? newNextSlide.querySelector('.video-link') : null;

        if (sameSlide) {
            this.updateBackgroundProjectVideos(activeVideoLink, prevVideoLink, nextVideoLink, direction);
            this.updatePreviews(this.swiper, direction);
            this._setupPreviewClickHandlers(this.swiper);
            this._checkAllSlidesHeadingSize(this.swiper);
            this._updateVisibleSlideNumbers();
            this._updateCountsInSwiper();

            ProjectApp.state.currentCategory = normalizedCategory;
            return;
        }

        if (newActiveSlide) {
            if (window.gsap) {
                gsap.killTweensOf(newActiveSlide);
                gsap.set(newActiveSlide, { opacity: 1, clearProps: 'transition' });
            }
            newActiveSlide.style.setProperty('opacity', '1', 'important');
            newActiveSlide.style.transition = 'none';
        }

        this.updatePreviews(this.swiper, direction);
        this._setupPreviewClickHandlers(this.swiper);

        const prevLogicalSlides = swiperEl.querySelectorAll('.is--prev-logical');
        prevLogicalSlides.forEach(slide => {
            if (slide !== oldActiveSlide) {
                slide.style.visibility = 'hidden';
            }
        });

        await Promise.all([
            oldActiveSlide ? this.animateSwiperOut(oldActiveSlide, direction, true) : Promise.resolve(),
            this.animateActiveSlideIn(swiperEl, direction, true)
        ]);

        if (oldActiveSlideEl) {
            oldActiveSlideEl.classList.remove('is--animating-out');
        }

        setTimeout(() => {
            prevLogicalSlides.forEach(slide => {
                slide.style.visibility = 'visible';
            });
        }, 1000);

        if (window.gsap) {
            this._resetHeadingPositions(swiperEl);
        }

        this._checkAllSlidesHeadingSize(this.swiper);
        this._updateCountsInSwiper();

        ProjectApp.state.currentCategory = normalizedCategory;

        if (newActiveSlide) {
            newActiveSlide.style.removeProperty('transition');
            newActiveSlide.style.removeProperty('opacity');
        }
    },
    initAll() {
        ProjectApp.state.currentCategory = 'all';
        const allSwiper = document.querySelector('.project-swiper.is--all');

        if (allSwiper) {
            allSwiper.querySelectorAll('video').forEach(video => {
                video.setAttribute('preload', 'none');
                video.removeAttribute('autoplay');
                video.pause();
            });

            allSwiper.classList.add('is--visible');

            if (!this.swiper) {
                this.initSwiper();
            }

            this._applyFilter('all');
            this._updateVisibleSlideNumbers();
            this._updateCountsInSwiper();
            this._initializeBackgroundVideos();

            if (this.swiper) {
                this._checkAllSlidesHeadingSize(this.swiper);
            }

            this.initBackgroundVideoHover();
        }
    },
    _initializeBackgroundVideos() {
        this._disableAllVideoPreloading();

        const backgroundVideos = document.querySelectorAll('.background-project-video');
        const playerVideoBlocks = document.querySelectorAll('.player-video-block');

        if (backgroundVideos.length >= 2) {
            const video1 = backgroundVideos[0];
            const video2 = backgroundVideos[1];

            video1.style.zIndex = '2';
            video2.style.zIndex = '1';
            video1.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
            video2.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

            if (this.swiper && this.swiper.slides && this.swiper.slides.length > 0) {
                const firstSlide = this.swiper.slides[0];
                const firstVideoLink = firstSlide.querySelector('.video-link');

                if (firstVideoLink) {
                    const firstUrl = firstVideoLink.href || firstVideoLink.getAttribute('href') || '';
                    const source1 = video1.querySelector('source');

                    if (source1 && firstUrl) {
                        video1.setAttribute('loop', '');
                        video1.setAttribute('playsinline', '');
                        video1.setAttribute('preload', 'auto');
                        video1.setAttribute('muted', '');
                        video1.muted = true;
                        source1.src = firstUrl;
                        video1.load();
                        video1.play().catch(() => {});
                    }
                }
            }
        }

        if (playerVideoBlocks.length >= 2) {
            const block1 = playerVideoBlocks[0];
            const block2 = playerVideoBlocks[1];
            const video1 = block1.querySelector('.player-video');
            const video2 = block2.querySelector('.player-video');

            if (video1 && video2) {
                block1.style.zIndex = '2';
                block2.style.zIndex = '1';
                block1.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
                block2.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

                if (this.swiper && this.swiper.slides && this.swiper.slides.length > 0) {
                    const firstSlide = this.swiper.slides[0];
                    const firstVideoLink = firstSlide.querySelector('.video-link');

                    if (firstVideoLink) {
                        const firstUrl = firstVideoLink.href || firstVideoLink.getAttribute('href') || '';
                        const source1 = video1.querySelector('source');

                        if (source1 && firstUrl) {
                            video1.setAttribute('loop', '');
                            video1.setAttribute('playsinline', '');
                            video1.setAttribute('preload', 'auto');
                            video1.setAttribute('muted', '');
                            video1.muted = true;
                            source1.src = firstUrl;
                            video1.load();
                            video1.play().catch(() => {});
                        }
                    }
                }

            }
        }
    },
    initBackgroundVideoHover() {
        if (window.innerWidth < 991) return;

        const backgroundVideos = Array.from(document.querySelectorAll('.background-project-video'));
        const playerVideoBlocks = document.querySelectorAll('.player-video-block');
        const playerVideos = Array.from(playerVideoBlocks)
            .map(block => block.querySelector('.player-video'))
            .filter(v => v);

        if (backgroundVideos.length < 1 && playerVideos.length < 1) return;

        if (this._hoverHandlers) {
            this._hoverHandlers.forEach(({ target, enter, leave }) => {
                target.removeEventListener('mouseenter', enter, true);
                target.removeEventListener('mouseleave', leave, true);
            });
        }
        this._hoverHandlers = [];

        const getActiveVideo = (videos, usesBlocks) => {
            if (!videos || videos.length < 2) return videos?.[0] || null;

            let z1, z2;
            if (usesBlocks) {
                const block1 = videos[0].closest('.player-video-block');
                const block2 = videos[1].closest('.player-video-block');
                z1 = parseInt(block1?.style.zIndex) || 2;
                z2 = parseInt(block2?.style.zIndex) || 1;
            } else {
                z1 = parseInt(videos[0].style.zIndex) || 2;
                z2 = parseInt(videos[1].style.zIndex) || 1;
            }

            return z1 > z2 ? videos[0] : videos[1];
        };

        const handleProjectHover = (projectItem) => {
            const listVideo = projectItem.querySelector('.list-video');
            if (!listVideo) return;

            let newSrc = '';
            const sourceElement = listVideo.querySelector('source');

            if (sourceElement) {
                newSrc = sourceElement.src || sourceElement.getAttribute('src') || sourceElement.getAttribute('data-src');
            } else {
                newSrc = listVideo.src || listVideo.getAttribute('src') || listVideo.getAttribute('data-src');
            }

            if (!newSrc) return;

            const activeBackgroundVideo = getActiveVideo(backgroundVideos, false);
            const activePlayerVideo = getActiveVideo(playerVideos, true);

            const updateVideo = (video) => {
                if (!video) return;

                const source = video.querySelector('source');

                if (window.gsap) {
                    gsap.killTweensOf(video);
                }

                video.setAttribute('loop', '');
                video.setAttribute('playsinline', '');
                video.setAttribute('preload', 'auto');
                video.setAttribute('muted', '');
                video.muted = true;

                if (source) {
                    source.src = newSrc;
                } else {
                    video.src = newSrc;
                }
                video.load();

                if (window.gsap) {
                    gsap.set(video, { scale: 1.15 });
                } else {
                    video.style.transition = 'none';
                    video.style.transform = 'scale(1.15)';
                }

                const animateIn = () => {
                    video.play().catch(() => {});

                    if (window.gsap) {
                        gsap.to(video, {
                            scale: 1,
                            duration: 0.2,
                            ease: 'power2.out'
                        });
                    } else {
                        requestAnimationFrame(() => {
                            video.style.transition = 'transform 0.2s ease-out';
                            video.style.transform = 'scale(1)';
                        });
                    }
                };

                if (video.readyState >= 3) {
                    animateIn();
                } else {
                    video.addEventListener('canplay', animateIn, { once: true });
                    setTimeout(animateIn, 100);
                }
            };

            updateVideo(activeBackgroundVideo);
        };

        const projectList = document.querySelector('.project-list');
        const delegationTarget = projectList || document;

        const enterHandler = (e) => {
            const projectItem = e.target.closest('.project-item');
            if (!projectItem) return;

            handleProjectHover(projectItem);

            const listVideo = projectItem.querySelector('.list-video');
            if (listVideo && listVideo.tagName === 'VIDEO') {
                listVideo.setAttribute('loop', '');
                listVideo.setAttribute('muted', '');
                listVideo.muted = true;

                const source = listVideo.querySelector('source');
                if (source) {
                    const dataSrc = source.getAttribute('data-src');
                    if (dataSrc && !source.src) {
                        source.src = dataSrc;
                        listVideo.load();
                    }
                }

                listVideo.play().catch(() => {});
            }
        };

        const leaveHandler = (e) => {
            const projectItem = e.target.closest('.project-item');
            if (!projectItem) return;

            if (e.relatedTarget && projectItem.contains(e.relatedTarget)) return;

            const listVideo = projectItem.querySelector('.list-video');
            if (listVideo && listVideo.tagName === 'VIDEO') {
                listVideo.pause();
                listVideo.currentTime = 0;
            }
        };

        delegationTarget.addEventListener('mouseenter', enterHandler, true);
        delegationTarget.addEventListener('mouseleave', leaveHandler, true);

        this._hoverHandlers.push({
            target: delegationTarget,
            enter: enterHandler,
            leave: leaveHandler
        });
    },
    forceVideoSync() {
        if (!this.swiper) return;

        this._pendingBackgroundUrl = null;
        this._pendingPlayerUrl = null;
        this._backgroundAnimating = false;
        this._playerAnimating = false;

        const { prev, active, next } = this.getLogicalNeighbors(this.swiper);
        const slides = this._getOriginalSlides(this.swiper);

        const findByIdx = (idx) => {
            return slides.find(sl => sl.getAttribute('data-swiper-slide-index') === String(idx)) || null;
        };

        const activeSlide = findByIdx(active);
        const prevSlide = findByIdx(prev);
        const nextSlide = findByIdx(next);

        const activeVideoLink = activeSlide ? activeSlide.querySelector('.video-link') : null;
        const prevVideoLink = prevSlide ? prevSlide.querySelector('.video-link') : null;
        const nextVideoLink = nextSlide ? nextSlide.querySelector('.video-link') : null;

        const activeUrl = activeVideoLink ? (activeVideoLink.href || activeVideoLink.getAttribute('href') || '') : '';

        if (!activeUrl) return;

        const backgroundVideos = document.querySelectorAll('.background-project-video');
        const playerVideoBlocks = document.querySelectorAll('.player-video-block');

        if (backgroundVideos.length >= 2) {
            const video1 = backgroundVideos[0];
            const video2 = backgroundVideos[1];
            const source1 = video1.querySelector('source');
            const source2 = video2.querySelector('source');

            if (this._hasGSAP()) {
                gsap.killTweensOf(video1);
                gsap.killTweensOf(video2);
            }

            video1.style.zIndex = '2';
            video2.style.zIndex = '1';
            video1.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
            video2.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

            if (source1) {
                video1.setAttribute('loop', '');
                video1.setAttribute('playsinline', '');
                video1.setAttribute('preload', 'auto');
                video1.setAttribute('muted', '');
                video1.muted = true;
                source1.src = activeUrl;
                video1.load();
                video1.play().catch(() => {});
            }
        }

        if (playerVideoBlocks.length >= 2) {
            const block1 = playerVideoBlocks[0];
            const block2 = playerVideoBlocks[1];
            const video1 = block1.querySelector('.player-video');
            const video2 = block2.querySelector('.player-video');

            if (video1 && video2) {
                const source1 = video1.querySelector('source');

                if (this._hasGSAP()) {
                    gsap.killTweensOf(block1);
                    gsap.killTweensOf(block2);
                }

                block1.style.zIndex = '2';
                block2.style.zIndex = '1';
                block1.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
                block2.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

                if (source1) {
                    video1.setAttribute('loop', '');
                    video1.setAttribute('playsinline', '');
                    video1.setAttribute('preload', 'auto');
                    video1.setAttribute('muted', '');
                    video1.muted = true;
                    source1.src = activeUrl;
                    video1.load();
                    video1.play().catch(() => {});
                }
            }
        }
    }
});
