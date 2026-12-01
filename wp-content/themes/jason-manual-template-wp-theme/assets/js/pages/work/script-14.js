/* Work Page - JavaScript block 14
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

const HIDE_DELAY_MS = 100;

    if (ProjectApp.state.currentView == null) ProjectApp.state.currentView = 'list';
    if (ProjectApp.state.currentCategory == null) ProjectApp.state.currentCategory = 'all';
    if (!ProjectApp.state.switchAnim) ProjectApp.state.switchAnim = {listeners: []};

		ProjectApp.utils.norm = ProjectApp.utils.norm || function (s) {
        return String(s || '').toLowerCase().trim();
    };

    ProjectApp.utils.withTemporarilyShown = ProjectApp.utils.withTemporarilyShown || function (el, fn) {
        if (!el) return fn && fn();
        const wasNone = getComputedStyle(el).display === 'none' || el.classList.contains('is--hidden');
        const prev = { display: el.style.display, visibility: el.style.visibility, pointerEvents: el.style.pointerEvents };
        if (wasNone) {
            el.classList.remove('is--hidden');
            el.style.display = 'block';
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
        }
        try { return fn && fn(); } finally {
            if (wasNone) {
                el.style.display = prev.display || '';
                el.style.visibility = prev.visibility || '';
                el.style.pointerEvents = prev.pointerEvents || '';
                el.classList.add('is--hidden');
            }
        }
    };

    ProjectApp.utils.measureItemHeight = ProjectApp.utils.measureItemHeight || function(templates, listEl){
        const tmp = document.createElement('div');
        tmp.style.position = 'absolute';
        tmp.style.left = '-99999px';
        tmp.style.top = '0';
        tmp.style.width = (listEl && listEl.clientWidth ? listEl.clientWidth : 1000) + 'px';
        document.body.appendChild(tmp);
        const first = templates && templates[0] ? templates[0].cloneNode(true) : null;
        if (!first){ document.body.removeChild(tmp); return 120; }
        tmp.appendChild(first);
        const h = Math.max(1, first.offsetHeight || 0);
        document.body.removeChild(tmp);
        return h;
    };

    ProjectApp.templateManager = (function (prev) {
        const tm = prev || {};
        tm.captureListTemplatesOnce = tm.captureListTemplatesOnce || function () {
            if (ProjectApp.state.listTemplates && ProjectApp.state.listTemplates.length) return;
            const projectList = document.querySelector('.project-list');
            if (!projectList) return;
            if (!ProjectApp.state.listTemplates) ProjectApp.state.listTemplates = [];
            ProjectApp.utils.withTemporarilyShown(projectList, () => {
                const originals = Array.from(projectList.querySelectorAll('.project-item'));
                ProjectApp.state.listTemplates = originals.map(n => n.cloneNode(true));
            });
        };
        tm.getItemCategory = tm.getItemCategory || function (el) {
            const raw = el.getAttribute('filter') ?? el.getAttribute('data-filter') ?? '';
            return ProjectApp.utils.norm(raw || 'all');
        };
        tm.matchesCurrentCategory = function (el, category) {
            const current = ProjectApp.utils.norm(category != null ? category : (ProjectApp.state.currentCategory || 'all'));
            if (current === 'all') return true;
            return ProjectApp.templateManager.getItemCategory(el) === current;
        };
        tm.getFilteredListTemplates = function (category) {
            this.captureListTemplatesOnce();
            const list = ProjectApp.state.listTemplates || [];
            return list.filter(el => this.matchesCurrentCategory(el, category));
        };
        tm.getAllListTemplates = tm.getAllListTemplates || function () {
            this.captureListTemplatesOnce();
            return (ProjectApp.state.listTemplates || []).slice();
        };
        return tm;
    })(ProjectApp.templateManager);

    ProjectApp.uiLock = (() => {
        let depth = 0;
        function setDisabled(disabled) {
            const nodes = document.querySelectorAll('.filter-item, .option-item, .mode-block');
            nodes.forEach((el) => {
                el.classList.toggle('is--disabled', disabled);
                el.style.pointerEvents = disabled ? 'none' : '';
                el.setAttribute('aria-disabled', disabled ? 'true' : 'false');
                if (disabled) {
                    el.dataset._tabindex = el.getAttribute('tabindex') ?? '';
                    el.setAttribute('tabindex', '-1');
                } else {
                    const prev = el.dataset._tabindex;
                    if (prev !== undefined) {
                        if (prev === '') el.removeAttribute('tabindex');
                        else el.setAttribute('tabindex', prev);
                        delete el.dataset._tabindex;
                    }
                }
            });
        }
        return {
            lock()   { if (++depth === 1) setDisabled(true); },
            unlock() { depth = Math.max(0, depth - 1); if (depth === 0) setDisabled(false); },
            isLocked(){ return depth > 0; }
        };
    })();

    ProjectApp.filterCooldown = (() => {
        let until = 0, timer = null;
        function applyDisabled(disabled) {
            const btns = document.querySelectorAll('.filter-item');
            btns.forEach(b => {
                b.classList.toggle('is--disabled', disabled);
                b.setAttribute('aria-disabled', disabled ? 'true' : 'false');
                b.style.pointerEvents = disabled ? 'none' : '';
                if (disabled) {
                    b.dataset._tabindex = b.getAttribute('tabindex') ?? '';
                    b.setAttribute('tabindex', '-1');
                } else {
                    const prev = b.dataset._tabindex;
                    if (prev !== undefined) {
                        if (prev === '') b.removeAttribute('tabindex'); else b.setAttribute('tabindex', prev);
                        delete b.dataset._tabindex;
                    }
                }
            });
        }
        function isActive() { return Date.now() < until; }
        function start(ms = 50) {
            until = Date.now() + ms;
            clearTimeout(timer);
            applyDisabled(true);
            timer = setTimeout(() => { if (!isActive()) applyDisabled(false); }, ms + 5);
        }
        function cancel() { until = 0; clearTimeout(timer); applyDisabled(false); }
        return { isActive, start, cancel };
    })();

    ProjectApp.slideHelpers = {
        _CLIP_FULL: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        _CLIP_BASE: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)',
        _CLIP_TOP:  'polygon(0 0%, 100% 0%, 100% 0%, 0 0%)',
        _CLIP_BOT:  'polygon(0 100%, 100% 100%, 100% 100%, 0% 100%)',

        setSlideBaseline(slide) {
            if (!slide || !window.gsap) return;
            if (!slide.classList.contains('swiper-slide-active') && !slide.classList.contains('is--active-logical')) return;
            const gs = gsap;
            const playerMask = document.querySelector('.player-mask');
            the_bg = slide.querySelectorAll('.background-block');
            const previewBottom = slide.querySelectorAll('.preview-block.is--bottom');
            const previewTop    = slide.querySelectorAll('.preview-block.is--top');
            const projectTop    = slide.querySelectorAll('.project-top');
            const projectBottom = slide.querySelectorAll('.project-bottom');
            const nameLeftLines = slide.querySelectorAll('.name-wrapper.has--align-left .line');
            const nameRightLines= slide.querySelectorAll('.name-wrapper.has--align-right .line');

            if (playerMask) playerMask.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
            if (the_bg.length)        gs.set(the_bg,        { clipPath: this._CLIP_BASE });
            if (previewTop.length)    gs.set(previewTop,    { clipPath: this._CLIP_TOP  });
            if (previewBottom.length) gs.set(previewBottom, { clipPath: this._CLIP_BOT  });
            if (projectTop.length)    gs.set(projectTop,    { y: '100%' });
            if (projectBottom.length) gs.set(projectBottom, { y: '100%' });

            if (nameLeftLines.length)  gs.set(nameLeftLines,  { y: '100%' });
            if (nameRightLines.length) gs.set(nameRightLines, { y: '100%' });
        },

        revealSlide(slide, duration = 0.8) {
            if (!slide || !window.gsap) return Promise.resolve();
            if (!slide.classList.contains('swiper-slide-active') && !slide.classList.contains('is--active-logical')) return Promise.resolve();
            const ez = 'headingHoverEase';
            const tl = gsap.timeline();
            const playerMask    = document.querySelector('.player-mask');
            const the_bg        = slide.querySelectorAll('.background-video-block');
            const previewBottom = slide.querySelectorAll('.preview-block.is--bottom');
            const previewTop    = slide.querySelectorAll('.preview-block.is--top');
            const projectTop    = slide.querySelectorAll('.project-top');
            const projectBottom = slide.querySelectorAll('.project-bottom');
            const nameLeftLines = slide.querySelectorAll('.name-wrapper.has--align-left .line');
            const nameRightLines= slide.querySelectorAll('.name-wrapper.has--align-right .line');

            if (playerMask) playerMask.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
            if (the_bg.length)         tl.to(the_bg,        { clipPath: this._CLIP_FULL, duration, ease: ez }, 0);
            if (previewBottom.length)  tl.to(previewBottom, { clipPath: this._CLIP_FULL, duration, ease: ez }, 0);
            if (previewTop.length)     tl.to(previewTop,    { clipPath: this._CLIP_FULL, duration, ease: ez }, 0);
            if (projectTop.length)     tl.to(projectTop,    { y: '0%', duration, ease: ez, willChange: 'transform' }, 0);
            if (projectBottom.length)  tl.to(projectBottom, { y: '0%', duration, ease: ez, willChange: 'transform' }, 0);

            if (nameLeftLines.length)  tl.to(nameLeftLines,  { y: '0%', duration, ease: ez, willChange: 'transform' }, 0);
            if (nameRightLines.length) tl.to(nameRightLines, { y: '0%', duration, ease: ez, willChange: 'transform' }, 0);

            tl.add(() => {
                const clearTargets = [...the_bg, ...previewBottom, ...previewTop, ...projectTop, ...projectBottom, ...nameLeftLines, ...nameRightLines];
                if (clearTargets.length && window.gsap) {
                    gsap.set(clearTargets, { clearProps: 'clipPath,transform,opacity,filter,willChange,transition' });
                }
                clearTargets.forEach(el => {
                    el.style.removeProperty('clip-path');
                    el.style.removeProperty('transform');
                    el.style.removeProperty('opacity');
                    el.style.removeProperty('filter');
                    el.style.removeProperty('will-change');
                    el.style.removeProperty('transition');
                    if ((el.getAttribute('style') || '').trim() === '') el.removeAttribute('style');
                });
            }, '+=0.01');

            return new Promise(r => tl.eventCallback('onComplete', r));
        },

        hideToBaseline(slide, duration = 0.8, ease = 'headingHoverEase') {
            if (!slide || !window.gsap) return Promise.resolve();
            if (!slide.classList.contains('swiper-slide-active') && !slide.classList.contains('is--active-logical')) return Promise.resolve();

            const tl = gsap.timeline({ defaults: { ease } });
            const playerMask = document.querySelector('.player-mask');

            const the_bg        = slide.querySelectorAll('.background-video-block');
            const previewTop    = slide.querySelectorAll('.preview-block.is--top');
            const previewBottom = slide.querySelectorAll('.preview-block.is--bottom');
            const projectTop    = slide.querySelectorAll('.project-top');
            const projectBottom = slide.querySelectorAll('.project-bottom');
            const nameLeftLines = slide.querySelectorAll('.name-wrapper.has--align-left .line');
            const nameRightLines= slide.querySelectorAll('.name-wrapper.has--align-right .line');

            const allTargets = [...the_bg, ...previewTop, ...previewBottom, ...projectTop, ...projectBottom, ...nameLeftLines, ...nameRightLines];

            if (allTargets.length) {
                gsap.killTweensOf(allTargets);
                gsap.set(allTargets, { transition: 'none' });
            }

            if (previewTop.length)    gsap.set(previewTop,    { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
            if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });

            tl.addLabel('go', 0);

            if (playerMask) playerMask.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
            if (the_bg.length)         tl.to(the_bg,        { clipPath: this._CLIP_BASE, duration, ease, lazy: false, overwrite: 'auto', willChange: 'clip-path' }, 'go');
            if (previewTop.length)     tl.to(previewTop,    { clipPath: this._CLIP_TOP,  duration, ease, lazy: false, overwrite: 'auto', willChange: 'clip-path' }, 'go');
            if (previewBottom.length)  tl.to(previewBottom, { clipPath: this._CLIP_BOT,  duration, ease, lazy: false, overwrite: 'auto', willChange: 'clip-path' }, 'go');
            if (projectTop.length)     tl.to(projectTop,    { y: '100%', duration, ease, lazy: false, overwrite: 'auto', willChange: 'transform' }, 'go');
            if (projectBottom.length)  tl.to(projectBottom, { y: '100%', duration, ease, lazy: false, overwrite: 'auto', willChange: 'transform' }, 'go');

            if (nameLeftLines.length)  tl.to(nameLeftLines,  { y: '100%', duration, ease, lazy: false, overwrite: 'auto', willChange: 'transform' }, 'go');
            if (nameRightLines.length) tl.to(nameRightLines, { y: '100%', duration, ease, lazy: false, overwrite: 'auto', willChange: 'transform' }, 'go');

            tl.add(() => {
                if (allTargets.length) gsap.set(allTargets, { clearProps: 'transition,willChange' });
            }, 'go+=' + duration);

            return new Promise(r => tl.eventCallback('onComplete', r));
        }
    };

    ProjectApp.visibleCleaner = (function () {
        const SELECTORS = [
            '.player-mask',
            '.background-video-block',
            '.preview-block.is--top',
            '.preview-block.is--bottom',
            '.project-top',
            '.project-bottom',
            '.name-wrapper.has--align-left .line',
            '.name-wrapper.has--align-right .line'
        ];
        const cleaned = new WeakSet();

        function clearInline(el) {
            if (window.gsap) gsap.set(el, { clearProps: 'clipPath,transform,opacity,filter,willChange,transition' });
            el.style.removeProperty('clip-path');
            el.style.removeProperty('transform');
            el.style.removeProperty('opacity');
            el.style.removeProperty('filter');
            el.style.removeProperty('will-change');
            el.style.removeProperty('transition');
            if ((el.getAttribute('style') || '').trim() === '') el.removeAttribute('style');
        }

        function runFor(swiperEl) {
            if (!swiperEl || cleaned.has(swiperEl)) return;
            const activeSlide = swiperEl.querySelector('.swiper-slide-active, .swiper-slide.is--active-logical');
            if (!activeSlide) return;
            const nodes = SELECTORS.flatMap(sel => Array.from(activeSlide.querySelectorAll(sel)));
            nodes.forEach(clearInline);
            cleaned.add(swiperEl);
        }

        function scheduleFor(swiperEl, ms = 50) {
            if (!swiperEl || cleaned.has(swiperEl)) return;
            setTimeout(() => runFor(swiperEl), ms);
        }

        function reset(swiperEl) {
            if (swiperEl && cleaned.has(swiperEl)) cleaned.delete(swiperEl);
        }

        return {runFor, scheduleFor, reset};
    })();

    ProjectApp._revealedActive = ProjectApp._revealedActive || new WeakMap();

    ProjectApp.eventHandlers = {
        setupSharedListeners() {
            const form = document.querySelector('#email-form');
            if (form && !form._catHandlerInstalled) {
                form.addEventListener('change', ProjectApp.eventHandlers.handleRadioChange, true);
                form._catHandlerInstalled = true;
            }
            document.addEventListener('click', ProjectApp.eventHandlers.handleClearClick, true);
            if (!ProjectApp._filterGuardInstalled) {
                document.addEventListener('click', (e) => {
                    const el = e.target.closest('.filter-item, .option-item, .mode-block');
                    if (!el) return;
                    if (ProjectApp.uiLock?.isLocked()) {
                        e.preventDefault();
                        e.stopPropagation();
                        return;
                    }
                    if (el.matches('.filter-item') && ProjectApp.filterCooldown.isActive()) {
                        e.preventDefault();
                        e.stopPropagation();
                        return;
                    }
                }, true);
                ProjectApp._filterGuardInstalled = true;
            }
        },

        cleanupSharedListeners() {
            const form = document.querySelector('#email-form');
            if (form && form._catHandlerInstalled) {
                form.removeEventListener('change', ProjectApp.eventHandlers.handleRadioChange, true);
                delete form._catHandlerInstalled;
            }
            document.removeEventListener('click', ProjectApp.eventHandlers.handleClearClick, true);
        },

        handleRadioChange(e) {
            if (ProjectApp.uiLock?.isLocked() || ProjectApp.filterCooldown.isActive()) return;
            const input = e.target && e.target.matches ? e.target : null;
            if (!input || !input.matches('input[type="radio"][name="radio"]')) return;
            const val = String(input.value || 'all').trim().toLowerCase();
            const labels = Array.from(document.querySelectorAll('.filter-item'));
            labels.forEach(l => {
                const i = l.querySelector('input[type="radio"][name="radio"]');
                l.classList.toggle('is--active', i && i.checked);
            });
            if (ProjectApp.filterModule?.setCategory) {
                ProjectApp.filterModule.setCategory(val);
                ProjectApp.filterCooldown.start(50);
            }

            if (window.innerWidth <= 991 && ProjectApp.mobileFilter && typeof ProjectApp.mobileFilter.collapse === 'function') {
                if (!ProjectApp.mobileFilter._skipNextCollapse) {
                    ProjectApp.mobileFilter.collapse();
                }
            }
        },

        handleClearClick(e) {
            if (ProjectApp.uiLock?.isLocked() || ProjectApp.filterCooldown.isActive()) return;
            const btn = e.target.closest('[fs-list-element="clear"]');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            const form = document.querySelector('#email-form');
            const all = form ? form.querySelector('input[type="radio"][name="radio"][value="all"]') : null;
            if (all) {
                all.checked = true;
                all.dispatchEvent(new Event('change', {bubbles: true}));
            }
        }
    };

    ProjectApp.swiperFx = {
        getAll() {
            return Array.from(document.querySelectorAll('.swipers-container .project-swiper'));
        },
        getVisible() {
            return document.querySelector('.swipers-container .project-swiper');
        },
        getActiveSlide(swiperEl) {
            const inst = swiperEl && swiperEl.swiper;
            return inst ? inst.slides[inst.activeIndex] : swiperEl?.querySelector('.swiper-slide-active, .is--active-logical');
        },
        hide(swiperEl) {
            if (!swiperEl) return;
            swiperEl.classList.remove('is--visible');
            ProjectApp.visibleCleaner.reset(swiperEl);
            ProjectApp._revealedActive.delete(swiperEl);
        },
        hideAll() {
            this.getAll().forEach(el => this.hide(el));
        },
        setVisible(swiperEl) {
            if (!swiperEl) return;
            this.hideAll();
            swiperEl.classList.add('is--visible');
        },
        async animateOut(swiperEl) {
            if (!swiperEl || !window.gsap) return;
            const slide = this.getActiveSlide(swiperEl);
            if (!slide) return;
            await ProjectApp.slideHelpers.hideToBaseline(slide, .8, 'headingHoverEase');
        }
    };

    ProjectApp.viewSwitcher = {
        _getListHoverBlock() {
            return document.querySelector('.background-block');
        },
        _fade(el, toVisible) {
            if (!el) return;
            if (window.gsap) {
                gsap.killTweensOf(el);
                gsap.to(el, {opacity: toVisible ? 1 : 0, duration: 0.6, ease: 'power2.out'});
            } else {
                el.style.opacity = toVisible ? '1' : '0';
            }
        },
			  _resetPlayerAfterViewSwitch() {
            const pm = ProjectApp.playerModule;
            if (!pm || !pm.state) return;

            if (typeof pm.state.isTransitioning !== 'undefined') {
                pm.state.isTransitioning = false;
            }

            if (typeof pm.state.isFromList !== 'undefined') {
                pm.state.isFromList = false;
            }

            if (pm.el && pm.el.playerMask) {
                const targetVideo =
                    document.querySelector('.player-video-block.is--target .player-video') ||
                    document.querySelector('.player-video');
                if (targetVideo) {
                    pm.el.video = targetVideo;
                }
            }
        },

        async _revealVisibleSwiperOnce(swiperEl) {
            const active = ProjectApp.swiperFx.getActiveSlide(swiperEl);
            if (!active) {
                return;
            }
            const last = ProjectApp._revealedActive.get(swiperEl);
            if (last === active) {
                return;
            }
            if (window.gsap) {
                const t = active.querySelectorAll('.background-video-block, .preview-block.is--top, .preview-block.is--bottom, .project-top, .project-bottom');
                gsap.killTweensOf(t);
            }
            ProjectApp.slideHelpers.setSlideBaseline(active);
            await ProjectApp.slideHelpers.revealSlide(active, 0.8);
            ProjectApp._revealedActive.set(swiperEl, active);
            ProjectApp.visibleCleaner.runFor(swiperEl);
        },

        async switchView(mode) {
    if (mode === ProjectApp.state?.currentView) return;
    if (ProjectApp.uiLock?.isLocked()) return;
            if (ProjectApp.swiperModule?.swiper?.touch) {
    }
    
    ProjectApp.uiLock?.lock();
            try {
                const swipersContainer = document.querySelector('.swipers-container');
                const projectCollection = document.querySelector('.project-collection');
                const projectList = document.querySelector('.project-list');
                const LHB = this._getListHoverBlock();

                if (mode === 'list') {
                    if (ProjectApp.state?.currentView === 'swiper') {
                        const vis = ProjectApp.swiperFx.getVisible();
                        if (vis) {
                            const prevSlides = vis.querySelectorAll('.swiper-slide-prev, .is--prev-logical');
                            prevSlides.forEach(slide => {
                                const previewWrapper = slide.querySelector('.preview-wrapper');
                                if (previewWrapper) {
                                    previewWrapper.style.visibility = 'hidden';
                                }
                            });
                            
                            await ProjectApp.swiperFx.animateOut(vis);
                            await new Promise(r => setTimeout(r, HIDE_DELAY_MS));
                            ProjectApp.swiperFx.hide(vis);
                        }
                    }
                    if (projectCollection) projectCollection.classList.remove('is--hidden');
                    if (swipersContainer) swipersContainer.classList.add('is--hidden');
                    if (projectList) {
                        projectList.classList.remove('hide');
                        projectList.removeAttribute('aria-hidden');
                    }
											
                    this._fade(LHB, true);
                    ProjectApp.swiperFx.hideAll();
                    ProjectApp.eventHandlers.cleanupSharedListeners();
                    ProjectApp.state._switchingToList = true;
                    if (ProjectApp.listModule?.ensureListInit) ProjectApp.listModule.ensureListInit();
                    ProjectApp.eventHandlers.setupSharedListeners();
                    ProjectApp.state.currentView = 'list';
                    this._resetPlayerAfterViewSwitch();

                    if (window.innerWidth <= 991 && ProjectApp.playerModule?._initListScrollVideoChange) {
                        ProjectApp.playerModule._initListScrollVideoChange();
                    }
                                } else {
                    if (ProjectApp.state?.currentView === 'list') {
                        if (ProjectApp.listModule?.animateOutCurrentItems) {
                            await ProjectApp.listModule.animateOutCurrentItems(true);
                            await new Promise(r => setTimeout(r, 100));
                        }
                    }

                    if (projectCollection) projectCollection.classList.add('is--hidden');
                    if (swipersContainer) swipersContainer.classList.remove('is--hidden');
                    if (projectList) {
                        projectList.classList.add('hide');
                        projectList.setAttribute('aria-hidden', 'true');
                    }
                    if (ProjectApp.listModule?.cleanupInfiniteScroll) ProjectApp.listModule.cleanupInfiniteScroll();

                    const category = ProjectApp.state?.currentCategory || 'all';

                    if (ProjectApp.swiperModule?._applyFilter) {
                        ProjectApp.swiperModule._applyFilter(category);
                        if (ProjectApp.swiperModule?.swiper) {
                            const visibleIndices = ProjectApp.swiperModule._getVisibleIndices();
                            const currentIdx = ProjectApp.swiperModule._getActiveDataIndex(ProjectApp.swiperModule.swiper);

                            if (visibleIndices.length && !visibleIndices.includes(currentIdx)) {
                                const newIdx = visibleIndices[0];
                                ProjectApp.swiperModule.swiper.activeIndex = newIdx;
                                ProjectApp.swiperModule.swiper.realIndex = newIdx;
                                ProjectApp.swiperModule.swiper.updateSlidesClasses();
                            }
                            ProjectApp.swiperModule.applyLogicalPrevNextClasses(ProjectApp.swiperModule.swiper);
                        }
                    }

                    if (ProjectApp.swiperModule?.forceVideoSync) {
                        ProjectApp.swiperModule.forceVideoSync();
                    }

                    const currentSwiper =
                        document.querySelector('.swipers-container .project-swiper.is--visible, .swipers-container .project-swiper[data-active="1"]')
                        || document.querySelector(`.swipers-container .swiper[data-category="${category}"]`)
                        || document.querySelector('.swipers-container .project-swiper');

                    if (currentSwiper) {
                        ProjectApp.swiperFx.setVisible(currentSwiper);

                        const activeSlide = currentSwiper.querySelector('.swiper-slide-active, .swiper-slide.is--active-logical');
                        const prevSlides = currentSwiper.querySelectorAll('.swiper-slide-prev, .is--prev-logical');

                        if (activeSlide && window.gsap) {
                            const projectTop = activeSlide.querySelectorAll('.project-top');
                            const projectBottom = activeSlide.querySelectorAll('.project-bottom');
                            const bgBlocks = activeSlide.querySelectorAll('.background-video-block, .video-wrapper, .video-spacer');
                            const previewTop = activeSlide.querySelectorAll('.preview-block.is--top');
                            const previewBottom = activeSlide.querySelectorAll('.preview-block.is--bottom');
                            const previewWrapper = activeSlide.querySelector('.preview-wrapper');
                            const nameLeftLines = activeSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
                            const nameRightLines = activeSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');

                            const playerMask = document.querySelector('.player-mask');
                            if (playerMask) {
                                playerMask.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
                            }

                            if (projectTop.length) gsap.set(projectTop, { y: '100%' });
                            if (projectBottom.length) gsap.set(projectBottom, { y: '100%' });
                            if (bgBlocks.length) gsap.set(bgBlocks, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' });
                            if (previewWrapper) gsap.set(previewWrapper, { opacity: 0 });
                            if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0 0%, 100% 0%, 100% 0%, 0 0%)' });
                            if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0% 100%)' });
                            if (nameLeftLines.length) gsap.set(nameLeftLines, { y: '100%' });
                            if (nameRightLines.length) gsap.set(nameRightLines, { y: '100%' });

                            const tl = gsap.timeline();
                            const duration = 0.8;
                            const ease = 'power2.out';
                            const headingEase = 'power2.out';
                            const stagger = 0.08;

                            if (playerMask) {
                                tl.set(playerMask, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }, 0);
                            }

                            if (projectTop.length) {
                                tl.to(projectTop, { 
                                    y: '0%', 
                                    duration, 
                                    ease,
                                    clearProps: 'transform'
                                }, 0);
                            }

                            if (projectBottom.length) {
                                tl.to(projectBottom, { 
                                    y: '0%', 
                                    duration, 
                                    ease,
                                    clearProps: 'transform'
                                }, 0);
                            }

                            if (bgBlocks.length) {
                                tl.to(bgBlocks, { 
                                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', 
                                    duration: duration * 0.8, 
                                    ease 
                                }, 0);
                            }

                            if (previewWrapper) {
                                tl.to(previewWrapper, { 
                                    opacity: 1, 
                                    duration: duration * 0.8, 
                                    ease 
                                }, 0);
                            }

                            if (previewTop.length) {
                                tl.to(previewTop, { 
                                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', 
                                    duration, 
                                    ease 
                                }, 0);
                            }

                            if (previewBottom.length) {
                                tl.to(previewBottom, { 
                                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', 
                                    duration, 
                                    ease 
                                }, 0);
                            }

                            if (nameLeftLines.length) {
                                tl.to(nameLeftLines, { 
                                    y: '0%', 
                                    delay: 0.2, 
                                    duration, 
                                    ease: headingEase, 
                                    stagger,
                                    clearProps: 'transform'
                                }, 0);
                            }

                            if (nameRightLines.length) {
                                tl.to(nameRightLines, { 
                                    y: '0%', 
                                    delay: 0.2, 
                                    duration, 
                                    ease: headingEase, 
                                    stagger,
                                    clearProps: 'transform'
                                }, 0);
                            }

                            await tl;

                            prevSlides.forEach(slide => {
                                const prevPreviewWrapper = slide.querySelector('.preview-wrapper');
                                if (prevPreviewWrapper) {
                                    prevPreviewWrapper.style.removeProperty('visibility');
                                }
                            });

                            ProjectApp._revealedActive.set(currentSwiper, activeSlide);
                            if (ProjectApp.swiperModule?.updatePreviews && ProjectApp.swiperModule.swiper) {
                                ProjectApp.swiperModule.updatePreviews(ProjectApp.swiperModule.swiper, 'next');
                                ProjectApp.swiperModule._resetHeadingPositions(currentSwiper);
                            }
                        }

                        ProjectApp.visibleCleaner.scheduleFor(currentSwiper, 0);
                    }

                    this.bindRevealOnSwipers();
                    ProjectApp.eventHandlers.setupSharedListeners();
                    ProjectApp.state.currentView = 'swiper';
                    this._resetPlayerAfterViewSwitch();

                    if (ProjectApp.playerModule?._destroyListScrollVideoChange) {
                        ProjectApp.playerModule._destroyListScrollVideoChange();
                    }
                }
            } finally {
                ProjectApp.uiLock?.unlock();
            }
        },

        bindRevealOnSwipers() {
            const containers = Array.from(document.querySelectorAll('.swipers-container .project-swiper'));
            containers.forEach(swiperEl => {
                const inst = swiperEl && swiperEl.swiper;
                if (!inst || inst._revealBound) return;
                inst._revealBound = true;
                inst.on('init', () => {
                });
                inst.on('slideChangeTransitionStart', () => {
                });
            });
        },

        revealCurrentActive(forceReset = false) {
            const visibleSwiper = document.querySelector('.project-swiper.is--visible') || document.querySelector('.swipers-container .project-swiper');
            if (!visibleSwiper) return Promise.resolve();
            const inst = visibleSwiper.swiper;
            const active = inst ? inst.slides[inst.activeIndex] : visibleSwiper.querySelector('.swiper-slide-active, .is--active-logical');
            if (!active) return Promise.resolve();
            if (forceReset) ProjectApp.slideHelpers.setSlideBaseline(active);
            return ProjectApp.slideHelpers.revealSlide(active, 0.8);
        },

        animateOutListBackground() {
            return Promise.resolve();
        },
        animateInListBackground() {
            return Promise.resolve();
        },
        animateOutSwiperToBaseline() {
            const vis = ProjectApp.swiperFx.getVisible();
            return vis ? ProjectApp.swiperFx.animateOut(vis) : Promise.resolve();
        },

        initSwitchAnimation() {
            ProjectApp.viewSwitcher.cleanupSwitchAnimation();
            ProjectApp.state.switchAnim.filterButtons = Array.from(document.querySelectorAll('.filter-item'));
            ProjectApp.state.switchAnim.optionBlocks = Array.from(document.querySelectorAll('.option-item'));

            if (ProjectApp.modeSwitchModule?.init) {
                ProjectApp.modeSwitchModule.init();
            }

            ProjectApp.state.switchAnim.filterButtons.forEach((btn) => {
                const onFilterClick = async (e) => {
                    const isMobile = window.innerWidth <= 991;
                    const mobileFilter = ProjectApp.mobileFilter;

                    if (isMobile && mobileFilter && typeof mobileFilter.isAnimating === 'function' && mobileFilter.isAnimating()) {
                        e.preventDefault();
                        e.stopPropagation();
                        return;
                    }

                    const isExpanded = mobileFilter && typeof mobileFilter.isExpanded === 'function'
                      ? mobileFilter.isExpanded()
                      : false;
                    const isAlreadyActive = btn.classList.contains('is--active');

                    if (isMobile && mobileFilter) {
                        if (!isExpanded && isAlreadyActive && typeof mobileFilter.expand === 'function') {
                            e.preventDefault();
                            e.stopPropagation();
                            mobileFilter.expand();
                            return;
                        }

                        if (isExpanded && isAlreadyActive) {
                            e.preventDefault();
                            e.stopPropagation();
                            mobileFilter.collapse();
                            return;
                        }

                        if (isExpanded && !isAlreadyActive && typeof mobileFilter.selectItem === 'function') {
                            e.preventDefault();
                            e.stopPropagation();

                            await mobileFilter.selectItem(btn);

                            const input = btn.querySelector('input[type="radio"][name="radio"]');
                            if (input && !input.checked) {
                                input.checked = true;
                                const originalCollapse = mobileFilter.collapse;
                                mobileFilter._skipNextCollapse = true;
                                input.dispatchEvent(new Event('change', { bubbles: true }));
                                mobileFilter._skipNextCollapse = false;
                            }
                            return;
                        }
                    }

                    if (!btn.classList.contains('is--active')) {
                        ProjectApp.state.switchAnim.filterButtons.forEach(b => b.classList.remove('is--active'));
                        btn.classList.add('is--active');
                    }

                    const input = btn.querySelector('input[type="radio"][name="radio"]');
                    if (input && !input.checked) {
                        input.checked = true;
                        input.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                };

                ProjectApp.viewSwitcher.addTrackedListener(btn, 'click', onFilterClick);
            });

            ProjectApp.state.switchAnim.optionBlocks.forEach((opt) => {
                const onOptionClick = () => {
                    if (!opt.classList.contains('is--active')) {
                        ProjectApp.state.switchAnim.optionBlocks.forEach(b => b.classList.remove('is--active'));
                        opt.classList.add('is--active');
                        if (opt.hasAttribute('data-list')) {
                            ProjectApp.viewSwitcher.switchView('list');
                        } else {
                            ProjectApp.viewSwitcher.switchView('swiper');
                        }
                    }
                };
                ProjectApp.viewSwitcher.addTrackedListener(opt, 'click', onOptionClick);
            });
        },

        cleanupSwitchAnimation() {
            if (ProjectApp.modeSwitchModule?.cleanup) {
                ProjectApp.modeSwitchModule.cleanup();
            }

            ProjectApp.state.switchAnim.listeners.forEach(({target, type, handler, options}) => {
                try { target.removeEventListener(type, handler, options); } catch(e) {}
            });
            ProjectApp.state.switchAnim.listeners = [];
            ProjectApp.state.switchAnim.filterButtons = [];
            ProjectApp.state.switchAnim.optionBlocks = [];
        },

        addTrackedListener(target, type, handler, options) {
            target.addEventListener(type, handler, options || false);
            ProjectApp.state.switchAnim.listeners.push({ target, type, handler, options: options || false });
        }
    };
