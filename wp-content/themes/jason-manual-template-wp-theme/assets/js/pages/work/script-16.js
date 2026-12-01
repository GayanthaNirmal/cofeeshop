/* Work Page - JavaScript block 16
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.swiperModule = {
    swiper: null,
    _pendingBackgroundUrl: null,
    _pendingPlayerUrl: null,
    _two(n) {
        n = Number(n) || 0;
        return n < 10 ? ('0' + n) : String(n);
    },
    _hasGSAP() {
        return typeof window.gsap !== 'undefined';
    },
    _normalizeCategory(cat) {
        const v = String(cat || 'all').trim().toLowerCase();
        if (v === 'tv & film' || v === 'tv film' || v === 'tvfilm' || v === 'tv_and_film') return 'tv-film';
        if (v === 'editorials') return 'editorial';
        if (v === 'ads' || v === 'ad') return 'commercial';
        if (!v) return 'all';
        return v;
    },
    _getOriginalSlides(swiper) {
        if (!swiper || !swiper.slides) return [];
        return Array.from(swiper.slides);
    },
    _getDataIndex(el) {
        if (!el) return null;
        const v = el.getAttribute('data-swiper-slide-index');
        if (v == null) return null;
        const n = Number(v);
        return Number.isFinite(n) ? n : null;
    },
    _getUniqueDataIndices(swiper) {
        const originals = this._getOriginalSlides(swiper);
        const seen = new Set();
        const list = [];
        originals.forEach(slide => {
            const idx = this._getDataIndex(slide);
            if (idx != null && !seen.has(idx)) {
                seen.add(idx);
                list.push(idx);
            }
        });
        return list;
    },
    _forEachByDataIndex(swiper, dataIdx, fn) {
        if (!swiper || !swiper.slides) return;
        const want = String(dataIdx);
        Array.from(swiper.slides).forEach(slide => {
            if (slide.getAttribute('data-swiper-slide-index') === want) fn(slide);
        });
    },
    _assignSourceIndices(wrapper) {
        const slides = Array.from(wrapper.querySelectorAll('.swiper-slide'));
        slides.forEach((slide, i) => {
            slide.setAttribute('data-swiper-slide-index', String(i));
            slide.setAttribute('data-source-index', String(i));
        });
    },
    _assignPermanentNumbers(swiper) {
        if (!swiper || !swiper.slides) return;
        const slides = this._getOriginalSlides(swiper);
        slides.forEach((slide, i) => {
            const target = slide.querySelector('[data-slide-index]');
            if (target && !target.dataset.permanentNumber) {
                const displayNumber = this._two(i + 1);
                target.textContent = displayNumber;
                target.dataset.permanentNumber = displayNumber;
            }
        });
    },
    _isMobile() {
        return window.innerWidth <= 767;
    },
    _getDuration(desktop, mobile) {
        return this._isMobile() ? mobile : desktop;
    },
    _getStagger() {
        return this._isMobile() ? 0.05 : 0.08;
    },
    _setupPreviewClickHandlers(swiper) {
        if (!swiper || !swiper.slides) return;
        Array.from(swiper.slides).forEach(slide => {
            const prevPreview = slide.querySelector('.preview-video.is--prev');
            if (prevPreview && !prevPreview.dataset.clickHandlerAdded) {
                prevPreview.dataset.clickHandlerAdded = 'true';
                prevPreview.style.cursor = 'pointer';
                prevPreview.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.navigatePrev();
                });
            }
            const nextPreview = slide.querySelector('.preview-video.is--next');
            if (nextPreview && !nextPreview.dataset.clickHandlerAdded) {
                nextPreview.dataset.clickHandlerAdded = 'true';
                nextPreview.style.cursor = 'pointer';
                nextPreview.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.navigateNext();
                });
            }
        });
    },
    _getActiveDataIndex(swiper) {
        const activeEl = (swiper && swiper.slides) ? swiper.slides[swiper.activeIndex] : null;
        let idx = this._getDataIndex(activeEl);
        if (idx == null && swiper) {
            const set = this._getUniqueDataIndices(swiper);
            if (set.length) {
                const ri = Number(swiper.realIndex) || 0;
                idx = set[((ri % set.length) + set.length) % set.length];
            } else {
                idx = 0;
            }
        }
        return idx == null ? 0 : idx;
    },
    _getVisibleSlides() {
        if (!this.swiper) return [];
        const all = this._getOriginalSlides(this.swiper);
        return all.filter(slide => !slide.classList.contains('is--filtered-out'));
    },
    _getVisibleIndices() {
        const visible = this._getVisibleSlides();
        return visible.map(slide => this._getDataIndex(slide)).filter(idx => idx != null);
    },
    _slideMatchesFilter(slide, category) {
        if (!slide) return false;
        if (category === 'all') return true;
        const slideFilter = this._normalizeCategory(slide.getAttribute('data-filter') || '');
        return slideFilter === category;
    },
    _applyFilter(category) {
        if (!this.swiper) return;

        const normalizedCat = this._normalizeCategory(category);
        const slides = this._getOriginalSlides(this.swiper);

        slides.forEach((slide) => {
            const matches = this._slideMatchesFilter(slide, normalizedCat);
            slide.classList.toggle('is--filtered-out', !matches);

            if (!matches) {
                const videos = slide.querySelectorAll('video');
                videos.forEach(v => {
                    v.pause();
                    v.currentTime = 0;
                });
            }
        });
    },
    _resetHeadingPositions(swiperEl) {
        if (!swiperEl || !window.gsap) return;

        const activeSlide = swiperEl.querySelector('.swiper-slide-active, .is--active-logical');
        if (activeSlide) {
            const activeRight = activeSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
            const activeLeft = activeSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
            gsap.set(activeRight, { y: '0%' });
            gsap.set(activeLeft, { y: '0%' });

            const activeTextMoving = activeSlide.querySelectorAll('.project-top .text-mono.is--moving');
            const activeTextAbs = activeSlide.querySelectorAll('.project-bottom .text-abs');
            const activeTextMonoFirst = activeSlide.querySelectorAll('.project-bottom .text-mono:first-of-type');
            if (activeTextMoving.length) gsap.set(activeTextMoving, { y: '0%' });
            if (activeTextAbs.length) gsap.set(activeTextAbs, { y: '0%' });
            if (activeTextMonoFirst.length) gsap.set(activeTextMonoFirst, { y: '0%' });

            const activeTotalNumber = activeSlide.querySelectorAll('.project-bottom .text-mono.is--total-number');
            if (activeTotalNumber.length) gsap.set(activeTotalNumber, { y: '0%', opacity: 1 });

            const activeTextMonoSecond = activeSlide.querySelectorAll('.project-bottom .text-mono:nth-of-type(2)');
            const activeIconsWrapper = activeSlide.querySelectorAll('.project-top .icons-wrapper');
            const activeTextMobileHide = activeSlide.querySelectorAll('.project-bottom .text-mono.is--mobile-hide');
            const activeTextStatic = activeSlide.querySelectorAll('.project-top .text-mono.is--static');
            if (activeTextMonoSecond.length) gsap.set(activeTextMonoSecond, { opacity: 1 });
            if (activeIconsWrapper.length) gsap.set(activeIconsWrapper, { opacity: 1 });
            if (activeTextMobileHide.length) gsap.set(activeTextMobileHide, { opacity: 1 });
            if (activeTextStatic.length) gsap.set(activeTextStatic, { opacity: 1 });

            const activePreviewTop = activeSlide.querySelectorAll('.preview-block.is--top');
            const activePreviewBottom = activeSlide.querySelectorAll('.preview-block.is--bottom');
            if (activePreviewTop.length) gsap.set(activePreviewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
            if (activePreviewBottom.length) gsap.set(activePreviewBottom, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
        }

        const prevSlides = swiperEl.querySelectorAll('.is--prev-logical');
        prevSlides.forEach(slide => {
            const rightLines = slide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
            const leftLines = slide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
            gsap.set(rightLines, { y: '110%' });
            gsap.set(leftLines, { y: '-110%' });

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

            const previewTop = slide.querySelectorAll('.preview-block.is--top');
            const previewBottom = slide.querySelectorAll('.preview-block.is--bottom');
            if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
            if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
        });

        const nextSlides = swiperEl.querySelectorAll('.is--next-logical');
        nextSlides.forEach(slide => {
            const rightLines = slide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
            const leftLines = slide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
            gsap.set(rightLines, { y: '-110%' });
            gsap.set(leftLines, { y: '110%' });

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

            const previewTop = slide.querySelectorAll('.preview-block.is--top');
            const previewBottom = slide.querySelectorAll('.preview-block.is--bottom');
            if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)' });
            if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' });
        });
    },
    getLogicalNeighbors(swiper) {
        const visibleIndices = this._getVisibleIndices();
        const N = visibleIndices.length;
        if (!N) return { prev: 0, next: 0, active: 0, N: 0, indices: visibleIndices };

        const activeIdxVal = this._getActiveDataIndex(swiper);
        const pos = visibleIndices.indexOf(activeIdxVal);
        const i = (pos === -1) ? 0 : pos;
        const prev = visibleIndices[(i - 1 + N) % N];
        const next = visibleIndices[(i + 1) % N];

        return { prev, next, active: activeIdxVal, N, indices: visibleIndices };
    },

    applyLogicalPrevNextClasses(swiper) {
        if (!swiper || !swiper.wrapperEl) return;
        Array.from(swiper.slides).forEach(el =>
            el.classList.remove('is--prev-logical', 'is--next-logical', 'is--active-logical')
        );

        const { prev, active, next, N } = this.getLogicalNeighbors(swiper);
        if (!N) return;

        this._forEachByDataIndex(swiper, prev, el => el.classList.add('is--prev-logical'));
        this._forEachByDataIndex(swiper, active, el => el.classList.add('is--active-logical'));
        this._forEachByDataIndex(swiper, next, el => el.classList.add('is--next-logical'));
    },
    _clearClipInlineStyles(swiperEl) {
        if (!swiperEl) return;
        const nodes = swiperEl.querySelectorAll(
            '.background-block, .project-block, .preview-block .preview-video'
        );
        nodes.forEach(el => {
            el.style.clipPath = '';
            el.style.webkitClipPath = '';
            el.style.transition = '';
        });
        if (this._hasGSAP()) {
            nodes.forEach(el => gsap.set(el, { clearProps: 'clipPath,webkitClipPath,transition' }));
        }
    },
    _armSlide(slide) {
        if (slide) slide.classList.add('__armed');
    },
    _armAllSlides(swiper) {
        if (!swiper || !swiper.slides) return;
        Array.from(swiper.slides).forEach(s => this._armSlide(s));
    },
    _armCurrentNext(swiper) {
        if (!swiper || !swiper.slides) return;
        const { prev, next, active } = this.getLogicalNeighbors(swiper);
        const armByIdx = (idx) => this._forEachByDataIndex(swiper, idx, el => this._armSlide(el));
        armByIdx(prev);
        armByIdx(active);
        armByIdx(next);
    },
    _ensureArmed(slide) {
        if (slide) slide.classList.add('__armed');
    },
    _animateSlideOutOnce(slide, tl, opts, direction) {
        if (!slide || !window.gsap) return;
        const d = (opts && opts.duration) || 0.8;
        const ez = (opts && opts.ease) || 'headingHoverEase';
        const stagger = (opts && opts.stagger) || 0.08;
        const isFilterChange = (opts && opts.isFilterChange) || false;
        this._ensureArmed(slide);

        const rightLines = slide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
        const leftLines = slide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');

        const textMoving = slide.querySelectorAll('.project-top .text-mono.is--moving');
        const textAbs = slide.querySelectorAll('.project-bottom .text-abs');
        const textMonoFirst = slide.querySelectorAll('.project-bottom .text-mono:first-of-type');

        const textMonoSecond = slide.querySelectorAll('.project-bottom .text-mono:nth-of-type(2)');
        const iconsWrapper = slide.querySelectorAll('.project-top .icons-wrapper');
        const textMobileHide = slide.querySelectorAll('.project-bottom .text-mono.is--mobile-hide');
        const textStatic = slide.querySelectorAll('.project-top .text-mono.is--static');

        const totalNumber = slide.querySelectorAll('.project-bottom .text-mono.is--total-number');

        if (direction === 'next') {
            rightLines.forEach((line, i) => tl.to(line, { y: '-110%', duration: d, ease: ez }, i * stagger));
            leftLines.forEach((line, i) => tl.to(line, { y: '110%', duration: d, ease: ez }, i * stagger));

            if (textMoving.length) tl.to(textMoving, { y: '-100%', duration: this._isMobile() ? 0.8 : 1.2, ease: 'mainEase' }, 0);
            if (textAbs.length) tl.to(textAbs, { y: '-100%', duration: this._isMobile() ? 0.8 : 1.2, ease: 'mainEase' }, 0);
            if (textMonoFirst.length) tl.to(textMonoFirst, { y: '-100%', duration: this._isMobile() ? 0.8 : 1.2, ease: 'mainEase' }, 0);

            if (totalNumber.length) {
                if (isFilterChange) {
                    tl.to(totalNumber, { y: '-100%', duration: this._isMobile() ? 0.8 : 1.2, ease: 'mainEase' }, 0);
                } else {
                    tl.set(totalNumber, { opacity: 0 }, 0);
                }
            }
        } else {
            rightLines.forEach((line, i) => tl.to(line, { y: '110%', duration: d, ease: ez }, i * stagger));
            leftLines.forEach((line, i) => tl.to(line, { y: '-110%', duration: d, ease: ez }, i * stagger));

            if (textMoving.length) tl.to(textMoving, { y: '100%', duration: this._isMobile() ? 0.8 : 1.2, ease: 'mainEase' }, 0);
            if (textAbs.length) tl.to(textAbs, { y: '100%', duration: this._isMobile() ? 0.8 : 1.2, ease: 'mainEase' }, 0);
            if (textMonoFirst.length) tl.to(textMonoFirst, { y: '100%', duration: this._isMobile() ? 0.8 : 1.2, ease: 'mainEase' }, 0);

            if (totalNumber.length) {
                if (isFilterChange) {
                    tl.to(totalNumber, { y: '100%', duration: this._isMobile() ? 0.8 : 1.2, ease: 'mainEase' }, 0);
                } else {
                    tl.set(totalNumber, { opacity: 0 }, 0);
                }
            }
        }

        if (textMonoSecond.length) tl.set(textMonoSecond, { opacity: 0 }, 0);
        if (iconsWrapper.length) tl.set(iconsWrapper, { opacity: 0 }, 0);
        if (textMobileHide.length) tl.set(textMobileHide, { opacity: 0 }, 0);
        if (textStatic.length) tl.set(textStatic, { opacity: 0 }, 0);

        const projectBlocks = slide.querySelectorAll('.project-block');
        const bgVideoBlocks = slide.querySelectorAll('.background-video-block');
        projectBlocks.forEach(b => tl.to(b, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)', duration: d, ease: ez }, 0));
        if (bgVideoBlocks.length) tl.to(bgVideoBlocks, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)', duration: d, ease: ez }, 0);

        if (direction === 'prev') {
            const previewBlockBottom = slide.querySelectorAll('.preview-block.is--bottom');
            const previewBlockTop = slide.querySelectorAll('.preview-block.is--top');

            previewBlockBottom.forEach(b => tl.to(b, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)', duration: d, ease: ez }, 0));
            previewBlockTop.forEach(b => tl.to(b, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)', duration: d, ease: ez }, 0));
        }
    },
    animateSwiperOut(slideOrSwiperEl, direction, isFilterChange = false) {
        return new Promise((resolve) => {
            if (!this._hasGSAP()) {
                resolve();
                return;
            }
            let activeSlide;
            if (slideOrSwiperEl && slideOrSwiperEl.classList && slideOrSwiperEl.classList.contains('swiper-slide')) {
                activeSlide = slideOrSwiperEl;
            } else {
                const swiperEl = slideOrSwiperEl;
                if (!swiperEl) {
                    resolve();
                    return;
                }
                activeSlide = swiperEl.querySelector('.swiper-slide-active, .is--active-logical');
            }
            if (!activeSlide) {
                resolve();
                return;
            }
            const swiperEl = activeSlide.closest('.project-swiper');
            const elementsToAnimate = swiperEl ? swiperEl.querySelectorAll('.background-video-block, .background-block, .project-block') : [];
            elementsToAnimate.forEach(el => gsap.set(el, { transition: 'none' }));
            const tl = gsap.timeline({
                onComplete: () => {
                    elementsToAnimate.forEach(el => gsap.set(el, { clearProps: 'transition' }));
                    resolve();
                }
            });
            this._animateSlideOutOnce(activeSlide, tl, {
                duration: .8,
                ease: 'headingHoverEase',
                stagger: this._getStagger(),
                isFilterChange: isFilterChange
            }, direction);
            if (!tl.getChildren().length) {
                elementsToAnimate.forEach(el => gsap.set(el, { clearProps: 'transition' }));
                resolve();
            }
        });
    },
    async animateActiveSlideIn(swiperEl, direction, isFilterChange = false) {
        if (!swiperEl) return Promise.resolve();

        this._clearClipInlineStyles(swiperEl);

        const activeSlide = swiperEl.querySelector('.swiper-slide-active, .is--active-logical');
        const prevSlides = swiperEl.querySelectorAll('.is--prev-logical');
        const nextSlides = swiperEl.querySelectorAll('.is--next-logical');

        if (!activeSlide) {
            return Promise.resolve();
        }

        activeSlide.style.setProperty('opacity', '1', 'important');
        activeSlide.style.transition = 'none';

        if (window.gsap) {
            gsap.killTweensOf(activeSlide);
            gsap.set(prevSlides, { opacity: 1 });
            gsap.set(nextSlides, { opacity: 1 });
        } else {
            prevSlides.forEach(s => { s.style.opacity = '1'; });
            nextSlides.forEach(s => { s.style.opacity = '1'; });
        }

        if (direction === 'next') {
            prevSlides.forEach(slide => {
                if (!window.gsap) return;
                const previewWrapper = slide.querySelector('.preview-wrapper');
                const previewTop = slide.querySelectorAll('.preview-block.is--top');
                const previewBottom = slide.querySelectorAll('.preview-block.is--bottom');
                if (previewWrapper) gsap.killTweensOf(previewWrapper);
                if (previewTop.length) previewTop.forEach(el => gsap.killTweensOf(el));
                if (previewBottom.length) previewBottom.forEach(el => gsap.killTweensOf(el));
                if (previewWrapper) gsap.set(previewWrapper, { opacity: 1 });
                if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
                if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
            });
        } else {
            prevSlides.forEach(slide => {
                if (ProjectApp.slidePresets && ProjectApp.slidePresets.setPrevSlidesHidden) {
                    ProjectApp.slidePresets.setPrevSlidesHidden(slide);
                }
            });
        }

        const textMoving = activeSlide.querySelectorAll('.project-top .text-mono.is--moving');
        const textAbs = activeSlide.querySelectorAll('.project-bottom .text-abs');
        const textMonoFirst = activeSlide.querySelectorAll('.project-bottom .text-mono:first-of-type');
        const textMonoSecond = activeSlide.querySelectorAll('.project-bottom .text-mono:nth-of-type(2)');
        const iconsWrapper = activeSlide.querySelectorAll('.project-top .icons-wrapper');
        const textMobileHide = activeSlide.querySelectorAll('.project-bottom .text-mono.is--mobile-hide');
        const textStatic = activeSlide.querySelectorAll('.project-top .text-mono.is--static');

        const totalNumber = activeSlide.querySelectorAll('.project-bottom .text-mono.is--total-number');

        if (window.gsap) {
            if (direction === 'next') {
                if (textMoving.length) gsap.set(textMoving, { y: '100%' });
                if (textAbs.length) gsap.set(textAbs, { y: '100%' });
                if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '100%' });

                if (totalNumber.length) {
                    if (isFilterChange) {
                        gsap.set(totalNumber, { y: '100%', opacity: 1 });
                    } else {
                        gsap.set(totalNumber, { y: '0%', opacity: 0 });
                    }
                }
            } else {
                if (textMoving.length) gsap.set(textMoving, { y: '-100%' });
                if (textAbs.length) gsap.set(textAbs, { y: '-100%' });
                if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '-100%' });

                if (totalNumber.length) {
                    if (isFilterChange) {
                        gsap.set(totalNumber, { y: '-100%', opacity: 1 });
                    } else {
                        gsap.set(totalNumber, { y: '0%', opacity: 0 });
                    }
                }
            }

            if (textMonoSecond.length) gsap.set(textMonoSecond, { opacity: 0 });
            if (iconsWrapper.length) gsap.set(iconsWrapper, { opacity: 0 });
            if (textMobileHide.length) gsap.set(textMobileHide, { opacity: 0 });
            if (textStatic.length) gsap.set(textStatic, { opacity: 0 });
        }

        const opts = {
            duration: 0.8,
            ease: 'headingHoverEase',
            stagger: this._getStagger(),
            projectDelay: 0.18,
            direction: direction,
            isFilterChange: isFilterChange,
            onStart: () => {
                activeSlide.style.setProperty('opacity', '1', 'important');
                activeSlide.style.transition = 'none';
            },
            onComplete: () => {
                prevSlides.forEach(slide => {
                    if (ProjectApp.slidePresets && ProjectApp.slidePresets.resetPrevSlidesVisibility) {
                        ProjectApp.slidePresets.resetPrevSlidesVisibility(slide);
                    }
                });
                activeSlide.style.removeProperty('transition');
                activeSlide.style.removeProperty('opacity');
            }
        };

        if (ProjectApp.slideAnimations && ProjectApp.slideAnimations.setSlideHidden) {
            ProjectApp.slideAnimations.setSlideHidden(activeSlide, direction);
        }

        let textAnimationPromise = Promise.resolve();
        if (window.gsap) {
            textAnimationPromise = new Promise(resolve => {
                const textTl = gsap.timeline({ onComplete: resolve });

                const textDur = this._isMobile() ? 0.8 : 1.2;
                if (textMoving.length) textTl.to(textMoving, { y: '0%', duration: textDur, ease: 'mainEase' }, 0);
                if (textAbs.length) textTl.to(textAbs, { y: '0%', duration: textDur, ease: 'mainEase' }, 0);
                if (textMonoFirst.length) textTl.to(textMonoFirst, { y: '0%', duration: textDur, ease: 'mainEase' }, 0);

                if (totalNumber.length) {
                    if (isFilterChange) {
                        textTl.to(totalNumber, { y: '0%', duration: this._isMobile() ? 0.8 : 1.2, ease: 'mainEase' }, 0);
                    } else {
                        textTl.to(totalNumber, { opacity: 1, duration: 0 }, 0);
                    }
                }

                if (textMonoSecond.length) textTl.set(textMonoSecond, { opacity: 1 }, 0);
                if (iconsWrapper.length) textTl.set(iconsWrapper, { opacity: 1 }, 0);
                if (textMobileHide.length) textTl.set(textMobileHide, { opacity: 1 }, 0);
                if (textStatic.length) textTl.set(textStatic, { opacity: 1 }, 0);

                if (!textTl.getChildren().length) resolve();
            });
        }

        if (ProjectApp.slideAnimations && ProjectApp.slideAnimations.animateSlideIn) {
            await Promise.all([
                ProjectApp.slideAnimations.animateSlideIn(activeSlide, opts),
                textAnimationPromise
            ]);
            return;
        }

        await textAnimationPromise;
    },
    updatePreviews(swiper, direction) {
        if (ProjectApp.playerModule?.state?.isPlayerNavigation) {
            this.applyLogicalPrevNextClasses(swiper);
            return;
        }
        if (!swiper || !swiper.slides || !swiper.slides.length) return;
        this.applyLogicalPrevNextClasses(swiper);
        const activeEl = swiper.slides[swiper.activeIndex];
        if (!activeEl) return;

        const { prev: prevIdx, next: nextIdx } = this.getLogicalNeighbors(swiper);
        const slides = this._getOriginalSlides(swiper);
        const visibleIndices = this._getVisibleIndices();

        const findByIdx = (idx) => {
            return slides.find(sl => sl.getAttribute('data-swiper-slide-index') === String(idx)) || null;
        };

        const prevSlide = findByIdx(prevIdx);
        const nextSlide = findByIdx(nextIdx);
        const activeSlide = findByIdx(this._getActiveDataIndex(swiper));
        const prevPos = visibleIndices.indexOf(prevIdx);
        const nextPos = visibleIndices.indexOf(nextIdx);
        const beforePrevIdx = visibleIndices[(prevPos - 1 + visibleIndices.length) % visibleIndices.length];
        const afterNextIdx = visibleIndices[(nextPos + 1) % visibleIndices.length];
        const beforePrevSlide = findByIdx(beforePrevIdx);
        const afterNextSlide = findByIdx(afterNextIdx);

        const prevPreviewVideo = activeEl.querySelector('.preview-video.is--prev');
        const nextPreviewVideo = activeEl.querySelector('.preview-video.is--next');
        const prevPreviewSource = prevPreviewVideo ? prevPreviewVideo.querySelector('source') : null;
        const nextPreviewSource = nextPreviewVideo ? nextPreviewVideo.querySelector('source') : null;
        const prevPreviewPoster = activeEl.querySelector('.preview-block:has(.preview-video.is--prev) .preview-video-poster');
        const nextPreviewPoster = activeEl.querySelector('.preview-block:has(.preview-video.is--next) .preview-video-poster');

        const nextSlideEl = swiper.el.querySelector('.is--next-logical');
        const nextSlidePrevPreview = nextSlideEl ? nextSlideEl.querySelector('.preview-video.is--prev') : null;
        const nextSlideNextPreview = nextSlideEl ? nextSlideEl.querySelector('.preview-video.is--next') : null;
        const nextSlidePrevPoster = nextSlideEl ? nextSlideEl.querySelector('.preview-block:has(.preview-video.is--prev) .preview-video-poster') : null;
        const nextSlideNextPoster = nextSlideEl ? nextSlideEl.querySelector('.preview-block:has(.preview-video.is--next) .preview-video-poster') : null;

        const prevSlideEl = swiper.el.querySelector('.is--prev-logical');
        const prevSlidePrevPreview = prevSlideEl ? prevSlideEl.querySelector('.preview-video.is--prev') : null;
        const prevSlideNextPreview = prevSlideEl ? prevSlideEl.querySelector('.preview-video.is--next') : null;
        const prevSlidePrevPoster = prevSlideEl ? prevSlideEl.querySelector('.preview-block:has(.preview-video.is--prev) .preview-video-poster') : null;
        const prevSlideNextPoster = prevSlideEl ? prevSlideEl.querySelector('.preview-block:has(.preview-video.is--next) .preview-video-poster') : null;

        const prevVideoLink = prevSlide ? prevSlide.querySelector('.video-link') : null;
        const nextVideoLink = nextSlide ? nextSlide.querySelector('.video-link') : null;
        const activeVideoLink = activeSlide ? activeSlide.querySelector('.video-link') : null;
        const afterNextVideoLink = afterNextSlide ? afterNextSlide.querySelector('.video-link') : null;
        const beforePrevVideoLink = beforePrevSlide ? beforePrevSlide.querySelector('.video-link') : null;

        const prevPoster = prevSlide ? prevSlide.querySelector('.video-poster') : null;
        const nextPoster = nextSlide ? nextSlide.querySelector('.video-poster') : null;
        const activePoster = activeSlide ? activeSlide.querySelector('.video-poster') : null;
        const afterNextPoster = afterNextSlide ? afterNextSlide.querySelector('.video-poster') : null;
        const beforePrevPoster = beforePrevSlide ? beforePrevSlide.querySelector('.video-poster') : null;

        const updateVideoSrc = (videoEl, sourceEl, newSrc, posterEl, posterSrc) => {
            if (!videoEl || !sourceEl || !newSrc) return;

            videoEl.setAttribute('loop', '');
            videoEl.setAttribute('playsinline', '');
            videoEl.setAttribute('preload', 'none');
            videoEl.removeAttribute('autoplay');
            videoEl.setAttribute('muted', '');
            videoEl.muted = true;

            if (sourceEl.getAttribute('data-src') !== newSrc) {
                sourceEl.setAttribute('data-src', newSrc);
                sourceEl.removeAttribute('src');
            }

            videoEl.pause();
            videoEl.currentTime = 0;

            if (posterEl && posterSrc) {
                posterEl.src = posterSrc;
                posterEl.style.opacity = '1';
            }
        };

        const setPosterOnly = (posterEl, posterSrc) => {
            if (!posterEl || !posterSrc) return;
            posterEl.src = posterSrc;
            posterEl.style.opacity = '1';
        };

        const setupHoverToPlay = (videoEl, posterEl) => {
            if (window.innerWidth <= 991) return;
            if (!videoEl || videoEl.dataset.hoverHandlerAdded) return;
            videoEl.dataset.hoverHandlerAdded = 'true';

            let isLoaded = false;
            const container = videoEl.parentElement;
            const sourceEl = videoEl.querySelector('source');

            container.addEventListener('mouseenter', () => {
                if (posterEl) {
                    posterEl.style.opacity = '0';
                }

                if (!isLoaded && sourceEl) {
                    const dataSrc = sourceEl.getAttribute('data-src');
                    if (dataSrc && !sourceEl.src) {
                        sourceEl.src = dataSrc;
                        videoEl.setAttribute('preload', 'auto');
                        videoEl.load();
                    }
                    isLoaded = true;
                }

                const playPromise = videoEl.play();
                if (playPromise !== undefined) {
                    playPromise.catch(e => {});
                }
            });

            container.addEventListener('mouseleave', () => {
                videoEl.pause();
                videoEl.currentTime = 0;

                if (posterEl) {
                    posterEl.style.opacity = '1';
                }
            });
        };

        if (prevVideoLink && prevPreviewVideo && prevPreviewSource) {
            const newSrc = prevVideoLink.href || prevVideoLink.getAttribute('href') || '';
            const posterSrc = prevPoster?.src || '';
            updateVideoSrc(prevPreviewVideo, prevPreviewSource, newSrc, prevPreviewPoster, posterSrc);
            setupHoverToPlay(prevPreviewVideo, prevPreviewPoster);
        }

        if (nextVideoLink && nextPreviewVideo && nextPreviewSource) {
            const newSrc = nextVideoLink.href || nextVideoLink.getAttribute('href') || '';
            const posterSrc = nextPoster?.src || '';
            updateVideoSrc(nextPreviewVideo, nextPreviewSource, newSrc, nextPreviewPoster, posterSrc);
            setupHoverToPlay(nextPreviewVideo, nextPreviewPoster);
        }

        if (nextSlidePrevPoster && activePoster?.src) {
            setPosterOnly(nextSlidePrevPoster, activePoster.src);
        }

        if (nextSlideNextPoster && afterNextPoster?.src) {
            setPosterOnly(nextSlideNextPoster, afterNextPoster.src);
        }

        if (prevSlideEl && !prevSlideEl.classList.contains('is--animating-out')) {
            if (prevSlidePrevPoster && beforePrevPoster?.src) {
                setPosterOnly(prevSlidePrevPoster, beforePrevPoster.src);
            }

            if (prevSlideNextPoster && activePoster?.src) {
                setPosterOnly(prevSlideNextPoster, activePoster.src);
            }
        }

        if (!this._backgroundAnimating && !this._playerAnimating) {
            this.updateBackgroundProjectVideos(activeVideoLink, prevVideoLink, nextVideoLink, direction);
        }
    },
    _updateVideoGroupToActive(videos, activeUrl, direction) {
        if (videos.length < 2) return;

        const playerMask = document.querySelector('.player-mask');
        if (playerMask?.classList.contains('is--full')) {
            return;
        }

        const firstVideo = videos[0];
        const isPlayerGroup = firstVideo?.closest('.player-video-block') !== null ||
            firstVideo?.classList.contains('player-video');

        const pendingKey = isPlayerGroup ? '_pendingPlayerUrl' : '_pendingBackgroundUrl';
        const animatingKey = isPlayerGroup ? '_playerAnimating' : '_backgroundAnimating';

        if (this[pendingKey] === activeUrl && !this[animatingKey]) {
            return;
        }

        const parent1 = videos[0].parentElement;
        const parent2 = videos[1].parentElement;
        const isSeparateBlocks = parent1 && parent2 &&
            parent1.classList.contains('player-video-block') &&
            parent2.classList.contains('player-video-block') &&
            parent1 !== parent2;

        const video1 = videos[0];
        const video2 = videos[1];
        const source1 = video1.querySelector('source');
        const source2 = video2.querySelector('source');

        if (!source1 || !source2) return;

        const block1 = isSeparateBlocks ? parent1 : null;
        const block2 = isSeparateBlocks ? parent2 : null;

        let currentZ1, currentZ2;
        if (isSeparateBlocks) {
            currentZ1 = parseInt(window.getComputedStyle(block1).zIndex) || parseInt(block1.style.zIndex) || 2;
            currentZ2 = parseInt(window.getComputedStyle(block2).zIndex) || parseInt(block2.style.zIndex) || 1;
        } else {
            currentZ1 = parseInt(video1.style.zIndex) || 2;
            currentZ2 = parseInt(video2.style.zIndex) || 1;
        }

        let activeVideo, transitionVideo, activeSource, transitionSource, activeBlock, transitionBlock;

        if (currentZ1 > currentZ2) {
            activeVideo = video1;
            transitionVideo = video2;
            activeSource = source1;
            transitionSource = source2;
            activeBlock = block1;
            transitionBlock = block2;
        } else {
            activeVideo = video2;
            transitionVideo = video1;
            activeSource = source2;
            transitionSource = source1;
            activeBlock = block2;
            transitionBlock = block1;
        }

        const currentActiveUrl = activeSource.src || activeSource.getAttribute('src') || '';

        if (currentActiveUrl === activeUrl) {
            return;
        }

        const activeTarget = isSeparateBlocks ? activeBlock : activeVideo;
        const transitionTarget = isSeparateBlocks ? transitionBlock : transitionVideo;

        if (this._hasGSAP()) {
            gsap.killTweensOf(activeTarget);
            gsap.killTweensOf(transitionTarget);
        }

        this[pendingKey] = activeUrl;
        this[animatingKey] = true;

        const self = this;
        const duration = this._isMobile() ? 0.8 : 1.35;

        const finalizeAnimation = (newTopTarget, newBottomTarget, newTopZ, newBottomZ) => {
            if (isSeparateBlocks) {
                block1.style.zIndex = (newTopTarget === block1) ? newTopZ : newBottomZ;
                block2.style.zIndex = (newTopTarget === block2) ? newTopZ : newBottomZ;
            } else {
                video1.style.zIndex = (newTopTarget === video1) ? newTopZ : newBottomZ;
                video2.style.zIndex = (newTopTarget === video2) ? newTopZ : newBottomZ;
            }
            gsap.set(newBottomTarget, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' });
            gsap.set(newTopTarget, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
            self[pendingKey] = null;
            self[animatingKey] = false;
        };

        if (direction === 'next') {
            if (isSeparateBlocks) {
                transitionBlock.style.zIndex = '3';
                activeBlock.style.zIndex = '2';
            } else {
                transitionVideo.style.zIndex = '3';
                activeVideo.style.zIndex = '2';
            }

            if (activeUrl) {
                transitionVideo.setAttribute('loop', '');
                transitionVideo.setAttribute('playsinline', '');
                transitionVideo.setAttribute('preload', 'auto');
                transitionVideo.setAttribute('muted', '');
                transitionVideo.muted = true;

                const currentTransitionSrc = transitionSource.src || transitionSource.getAttribute('src') || '';
                if (currentTransitionSrc !== activeUrl) {
                    transitionSource.src = activeUrl;
                    transitionVideo.load();
                }

                transitionVideo.play().catch(() => {});

                if (this._hasGSAP()) {
                    gsap.fromTo(transitionTarget,
                        { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' },
                        {
                            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                            duration: duration,
                            ease: 'transitionEase',
                            overwrite: 'auto',
                            immediateRender: true,
                            onComplete: () => {
                                finalizeAnimation(transitionTarget, activeTarget, '2', '1');
                            }
                        }
                    );
                } else {
                    transitionTarget.style.transition = 'none';
                    transitionTarget.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
                    transitionTarget.offsetHeight;
                    transitionTarget.style.transition = `clip-path ${duration}s cubic-bezier(0.75, 0.00, 0.00, 1.00)`;
                    transitionTarget.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';

                    setTimeout(() => {
                        finalizeAnimation(transitionTarget, activeTarget, '2', '1');
                    }, duration * 1000);
                }
            }

        } else if (direction === 'prev') {
            if (isSeparateBlocks) {
                transitionBlock.style.zIndex = '1';
                activeBlock.style.zIndex = '2';
            } else {
                transitionVideo.style.zIndex = '1';
                activeVideo.style.zIndex = '2';
            }

            if (activeUrl) {
                transitionVideo.setAttribute('loop', '');
                transitionVideo.setAttribute('playsinline', '');
                transitionVideo.setAttribute('preload', 'auto');
                transitionVideo.setAttribute('muted', '');
                transitionVideo.muted = true;

                transitionSource.src = activeUrl;
                transitionVideo.load();
                transitionVideo.play().catch(() => {});

                if (this._hasGSAP()) {
                    gsap.set(transitionTarget, {
                        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                        overwrite: 'auto'
                    });
                } else {
                    transitionTarget.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
                }
            }

            if (this._hasGSAP()) {
                gsap.fromTo(activeTarget,
                    { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' },
                    {
                        clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)',
                        duration: duration,
                        ease: 'transitionEase',
                        overwrite: 'auto',
                        immediateRender: true,
                        onComplete: () => {
                            finalizeAnimation(transitionTarget, activeTarget, '2', '1');
                        }
                    }
                );
            } else {
                activeTarget.style.transition = 'none';
                activeTarget.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
                activeTarget.offsetHeight;
                activeTarget.style.transition = `clip-path ${duration}s cubic-bezier(0.75, 0.00, 0.00, 1.00)`;
                activeTarget.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

                setTimeout(() => {
                    finalizeAnimation(transitionTarget, activeTarget, '2', '1');
                }, duration * 1000);
            }
        }
    },
    updateBackgroundProjectVideos(activeVideoLink, prevVideoLink, nextVideoLink, direction) {
        if (ProjectApp.playerModule?.state?.isPlayerNavigation) {
            return;
        }

        const playerMask = document.querySelector('.player-mask');
        if (playerMask?.classList.contains('is--full')) {
            return;
        }
        const activeUrl = activeVideoLink ? (activeVideoLink.href || activeVideoLink.getAttribute('href') || '') : '';
        const prevUrl = prevVideoLink ? (prevVideoLink.href || prevVideoLink.getAttribute('href') || '') : '';
        const nextUrl = nextVideoLink ? (nextVideoLink.href || nextVideoLink.getAttribute('href') || '') : '';

        const backgroundVideos = document.querySelectorAll('.background-project-video');
        const playerVideos = document.querySelectorAll('.player-video');

        this._updateVideoGroupToActive(backgroundVideos, activeUrl, direction);
        this._updateVideoGroupToActive(playerVideos, activeUrl, direction);
    },
    _attachGuards(swiper){
        if (!swiper || !swiper.on) return;

        let previousRealIndex = swiper.realIndex || 0;
        let isTransitioning = false;
        let lastProcessedSrc = null;

        const refresh = () => {
            if (!swiper || !swiper.slides) return;
            if (isTransitioning) return;

            const { prev, active, next } = this.getLogicalNeighbors(swiper);
            const originals = this._getOriginalSlides(swiper);
            const activeSlide = originals.find(s => this._getDataIndex(s) === active);

            const activeVideoLink = activeSlide ? activeSlide.querySelector('.video-link') : null;
            const activeSrc = activeVideoLink ? (activeVideoLink.href || activeVideoLink.getAttribute('href') || '') : '';

            if (activeSrc === lastProcessedSrc) {
                this.applyLogicalPrevNextClasses(swiper);
                return;
            }

            isTransitioning = true;
            lastProcessedSrc = activeSrc;

            try {
                swiper.updateSlides();
                swiper.updateProgress();
                swiper.updateSlidesClasses();
            } catch(e){}

            this.applyLogicalPrevNextClasses(swiper);

            const prevSlide = originals.find(s => this._getDataIndex(s) === prev);
            const nextSlide = originals.find(s => this._getDataIndex(s) === next);

            const currentRealIndex = swiper.realIndex || 0;
            const totalSlides = this._getUniqueDataIndices(swiper).length;

            let direction = 'next';
            if (totalSlides > 1) {
                const diff = currentRealIndex - previousRealIndex;

                if (diff === 1) {
                    direction = 'next';
                } else if (diff === -1) {
                    direction = 'prev';
                }
                else if (previousRealIndex === totalSlides - 1 && currentRealIndex === 0) {
                    direction = 'next';
                } else if (previousRealIndex === 0 && currentRealIndex === totalSlides - 1) {
                    direction = 'prev';
                }
                else if (diff > 1) {
                    direction = 'next';
                } else if (diff < -1) {
                    direction = 'prev';
                }
            }

            previousRealIndex = currentRealIndex;

            this.updatePreviews(swiper, direction);
            this._setupPreviewClickHandlers(swiper);
            this._checkAllSlidesHeadingSize(swiper);

            setTimeout(() => {
                isTransitioning = false;
            }, 700);
        };

        swiper.on('slideChange', refresh);
    },
    _updateCountsInSwiper() {
        if (ProjectApp.filterModule && ProjectApp.filterModule.updateAllCountDisplays) {
            ProjectApp.filterModule.updateAllCountDisplays();
        }
    },
    _checkAndApplyHeadingSize(slide) {
        if (!slide) return;

        const headingSwitch = slide.querySelector('.heading-switch');
        const nameXlargeElements = slide.querySelectorAll('.name-xlarge');

        if (!nameXlargeElements.length) return;

        if (headingSwitch) {
            const isVisible = window.getComputedStyle(headingSwitch).display !== 'none' &&
                window.getComputedStyle(headingSwitch).visibility !== 'hidden';

            nameXlargeElements.forEach(element => {
                if (isVisible) {
                    element.classList.add('is--smaller');
                } else {
                    element.classList.remove('is--smaller');
                }
            });
        } else {
            nameXlargeElements.forEach(element => {
                element.classList.remove('is--smaller');
            });
        }
    },
    _checkAllSlidesHeadingSize(swiper) {
        if (!swiper || !swiper.slides) return;
        const slides = this._getOriginalSlides(swiper);
        slides.forEach(slide => {
            this._checkAndApplyHeadingSize(slide);
        });
    }
};
