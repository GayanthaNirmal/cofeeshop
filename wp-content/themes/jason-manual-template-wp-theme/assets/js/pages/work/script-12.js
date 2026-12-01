/* Work Page - JavaScript block 12
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

(function () {
        const hasGSAP = () => typeof window !== 'undefined' && !!window.gsap;
        const reduceMotion = () =>
            typeof matchMedia === 'function' &&
            matchMedia('(prefers-reduced-motion: reduce)').matches;

        function collectEls(slide) {
            return {
                projectTop: slide.querySelector('.project-top'),
                projectBottom: slide.querySelector('.project-bottom'),
                previewWrapper: slide.querySelector('.preview-wrapper'),
                previewTop: Array.from(slide.querySelectorAll('.preview-block.is--top')),
                previewBottom: Array.from(slide.querySelectorAll('.preview-block.is--bottom')),
                nameRightLines: Array.from(slide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line')),
                nameLeftLines: Array.from(slide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line')),
            };
        }

        function setHiddenStates(slide, direction) {
            if (!hasGSAP() || !slide) return;
            const {
                projectTop,
                projectBottom,
                previewWrapper,
                previewTop,
                previewBottom,
                nameRightLines,
                nameLeftLines,
            } = collectEls(slide);

            const isPrevLogical = slide.classList.contains('is--prev-logical');
            const isActiveLogical = slide.classList.contains('is--active-logical');

            if (previewWrapper) gsap.set(previewWrapper, { opacity: 1 });

            if (previewBottom.length)
                gsap.set(previewBottom, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
            if (previewTop.length)
                gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });

            const textMoving = slide.querySelectorAll('.project-top .text-mono.is--moving');
            const textAbs = slide.querySelectorAll('.project-bottom .text-abs');
            const textMonoFirst = slide.querySelectorAll('.project-bottom .text-mono:first-of-type');

            const textMonoSecond = slide.querySelectorAll('.project-bottom .text-mono:nth-of-type(2)');
            const iconsWrapper = slide.querySelectorAll('.project-top .icons-wrapper');
            const textMobileHide = slide.querySelectorAll('.project-bottom .text-mono.is--mobile-hide');
            const textStatic = slide.querySelectorAll('.project-top .text-mono.is--static');

            if (direction === 'next') {
                if (nameRightLines.length) gsap.set(nameRightLines, { y: '110%' });
                if (nameLeftLines.length) gsap.set(nameLeftLines, { y: '-110%' });

                if (textMoving.length) gsap.set(textMoving, { y: '100%' });
                if (textAbs.length) gsap.set(textAbs, { y: '100%' });
                if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '100%' });
            } else {
                if (nameRightLines.length) gsap.set(nameRightLines, { y: '-110%' });
                if (nameLeftLines.length) gsap.set(nameLeftLines, { y: '110%' });

                if (textMoving.length) gsap.set(textMoving, { y: '-100%' });
                if (textAbs.length) gsap.set(textAbs, { y: '-100%' });
                if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '-100%' });
            }

            if (textMonoSecond.length) gsap.set(textMonoSecond, { opacity: 0 });
            if (iconsWrapper.length) gsap.set(iconsWrapper, { opacity: 0 });
            if (textMobileHide.length) gsap.set(textMobileHide, { opacity: 0 });
            if (textStatic.length) gsap.set(textStatic, { opacity: 0 });
        }
        
        function setHiddenStatesPreloader(slide, direction) {
            if (!hasGSAP() || !slide) return;
            const {
                projectTop,
                projectBottom,
                previewWrapper,
                previewTop,
                previewBottom,
                nameRightLines,
                nameLeftLines,
            } = collectEls(slide);

            const videoPlayer = document.querySelector('.player-mask');
            const backgroundBlock = document.querySelector('.background-block');
            const modeBlock = document.querySelector('.mode-block');
            const isModeActive = modeBlock && modeBlock.classList.contains('is--active');

            if (videoPlayer) gsap.set(videoPlayer, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' });

            if (backgroundBlock && isModeActive) {
                gsap.set(backgroundBlock, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' });
            }

            if (projectTop) gsap.set(projectTop, { y: '100%' });
            if (projectBottom) gsap.set(projectBottom, { y: '-100%' });

            if (previewWrapper) gsap.set(previewWrapper, { opacity: 0 });

            if (previewBottom.length)
                gsap.set(previewBottom, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' });
            if (previewTop.length)
                gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)' });

            if (direction === 'next') {

                if (nameRightLines.length) gsap.set(nameRightLines, { y: '110%' });
                if (nameLeftLines.length) gsap.set(nameLeftLines, { y: '-110%' });
            } else {

                if (nameRightLines.length) gsap.set(nameRightLines, { y: '-110%' });
                if (nameLeftLines.length) gsap.set(nameLeftLines, { y: '110%' });
            }
        }
        
        function clearProjectBlockInline(slide) {
            return;
        }
        
        function clearProjectBlockInlinePreloader(slide) {
            if (!slide) return;
            const videoPlayer = document.querySelector('.player-mask');
            const backgroundBlock = document.querySelector('.background-block');
            
            if (videoPlayer) {
                videoPlayer.style.clipPath = '';
                videoPlayer.style.webkitClipPath = '';
                videoPlayer.style.transition = '';
            }
            if (backgroundBlock) {
                backgroundBlock.style.clipPath = '';
                backgroundBlock.style.webkitClipPath = '';
                backgroundBlock.style.transition = '';
            }
            
            if (hasGSAP()) {
                if (videoPlayer) {
                    gsap.set(videoPlayer, { clearProps: 'clipPath,webkitClipPath' });
                }
                if (backgroundBlock) {
                    gsap.set(backgroundBlock, { clearProps: 'clipPath,webkitClipPath' });
                }
            }
        }

        ProjectApp.slideAnimations = {
            animateSlideIn(slideElement, options = {}) {
            console.time('innerSlideIn');
                if (!slideElement || !hasGSAP()) return Promise.resolve();

                const defaults = {
                    duration: 0.4,
                    ease: (gsap.parseEase && gsap.parseEase('power3.out')) || 'power3.out',
                    headingEase: (gsap.parseEase && gsap.parseEase('power3.out')) || 'power3.out',
                    stagger: 0.08,
                    onComplete: null,
                    direction: 'prev',
                };
                const s = { ...defaults, ...options };

                const textMoving = slideElement.querySelectorAll('.project-top .text-mono.is--moving');
                const textAbs = slideElement.querySelectorAll('.project-bottom .text-abs');
                const textMonoFirst = slideElement.querySelectorAll('.project-bottom .text-mono:first-of-type');

                const textMonoSecond = slideElement.querySelectorAll('.project-bottom .text-mono:nth-of-type(2)');
                const iconsWrapper = slideElement.querySelectorAll('.project-top .icons-wrapper');
                const textMobileHide = slideElement.querySelectorAll('.project-bottom .text-mono.is--mobile-hide');
                const textStatic = slideElement.querySelectorAll('.project-top .text-mono.is--static');
                const headingDelay = window.innerWidth <= 767 ? 0.3 : 0.4;
                const headingDuration = window.innerWidth <= 767 ? 0.3 : 0.4;

                if (reduceMotion()) {
                    const {
                        projectTop,
                        projectBottom,
                        previewWrapper,
                        previewTop,
                        previewBottom,
                        nameRightLines,
                        nameLeftLines,
                    } = collectEls(slideElement);

                    if (previewWrapper) gsap.set(previewWrapper, { opacity: 1 });
                    if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
                    if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
                    if (nameRightLines.length) gsap.set(nameRightLines, { y: '0%' });
                    if (nameLeftLines.length) gsap.set(nameLeftLines, { y: '0%' });

                    if (textMoving.length) gsap.set(textMoving, { y: '0%' });
                    if (textAbs.length) gsap.set(textAbs, { y: '0%' });
                    if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '0%' });
                    if (textMonoSecond.length) gsap.set(textMonoSecond, { opacity: 1 });
                    if (iconsWrapper.length) gsap.set(iconsWrapper, { opacity: 1 });
                    if (textMobileHide.length) gsap.set(textMobileHide, { opacity: 1 });
                    if (textStatic.length) gsap.set(textStatic, { opacity: 1 });

                    clearProjectBlockInline(slideElement);
                    s.onComplete && s.onComplete();
                    return Promise.resolve();
                }

                const {
                    projectTop,
                    projectBottom,
                    previewWrapper,
                    previewTop,
                    previewBottom,
                    nameRightLines,
                    nameLeftLines,
                } = collectEls(slideElement);

                if (s.direction === 'next') {
                    if (nameRightLines.length) gsap.set(nameRightLines, { y: '110%' });
                    if (nameLeftLines.length) gsap.set(nameLeftLines, { y: '-110%' });
                    if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' });
                    if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)' });

                    if (textMoving.length) gsap.set(textMoving, { y: '100%' });
                    if (textAbs.length) gsap.set(textAbs, { y: '100%' });
                    if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '100%' });
                } else {
                    if (nameRightLines.length) gsap.set(nameRightLines, { y: '-110%' });
                    if (nameLeftLines.length) gsap.set(nameLeftLines, { y: '110%' });
                    if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
                    if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });

                    if (textMoving.length) gsap.set(textMoving, { y: '-100%' });
                    if (textAbs.length) gsap.set(textAbs, { y: '-100%' });
                    if (textMonoFirst.length) gsap.set(textMonoFirst, { y: '-100%' });
                }

                if (textMonoSecond.length) gsap.set(textMonoSecond, { opacity: 0 });
                if (iconsWrapper.length) gsap.set(iconsWrapper, { opacity: 0 });
                if (textMobileHide.length) gsap.set(textMobileHide, { opacity: 0 });
                if (textStatic.length) gsap.set(textStatic, { opacity: 0 });

                return new Promise((resolve) => {
                    const tl = gsap.timeline({
                        onComplete: () => {
                        console.timeEnd('innerSlideIn');
                            clearProjectBlockInline(slideElement);
                            s.onComplete && s.onComplete();
                            resolve();
                        },
                    });

                    if (nameRightLines.length)
                        tl.to(
                            nameRightLines,
                            { y: '0%', delay: headingDelay, duration: headingDuration, ease: s.headingEase, stagger: s.stagger, clearProps: 'transform' },
                            0
                        );

                    if (nameLeftLines.length)
                        tl.to(
                            nameLeftLines,
                            { y: '0%', delay: headingDelay, duration: headingDuration, ease: s.headingEase, stagger: s.stagger, clearProps: 'transform' },
                            0
                        );

                    const textDur = window.innerWidth <= 767 ? 0.8 : 1.2;
                    if (textMoving.length)
                        tl.to(textMoving, { y: '0%', duration: textDur, ease: 'mainEase', clearProps: 'transform' }, 0);
                    if (textAbs.length)
                        tl.to(textAbs, { y: '0%', duration: textDur, ease: 'mainEase', clearProps: 'transform' }, 0);
                    if (textMonoFirst.length)
                        tl.to(textMonoFirst, { y: '0%', duration: textDur, ease: 'mainEase', clearProps: 'transform' }, 0);

                    if (textMonoSecond.length) tl.set(textMonoSecond, { opacity: 1 }, 0);
                    if (iconsWrapper.length) tl.set(iconsWrapper, { opacity: 1 }, 0);
                    if (textMobileHide.length) tl.set(textMobileHide, { opacity: 1 }, 0);
                    if (textStatic.length) tl.set(textStatic, { opacity: 1 }, 0);

                    if (s.direction === 'next') {
                        if (previewBottom.length)
                            tl.to(
                                previewBottom,
                                { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: s.duration, ease: s.ease },
                                0
                            );

                        if (previewTop.length)
                            tl.to(
                                previewTop,
                                { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: s.duration, ease: s.ease },
                                0
                            );
                    }

                    if (!tl.getChildren().length) {
                        clearProjectBlockInline(slideElement);
                        resolve();
                    }
                });
            },

            setSlideHidden(slideElement, direction) {
                setHiddenStates(slideElement, direction);
            },

            animatePreloaderSlideIn(swiperEl) {
                const container = swiperEl || document.querySelector('.project-swiper.is--visible, .project-swiper.is-visible');
                if (!container) return Promise.resolve();

                return new Promise((resolve) => {
                    let tries = 0;
                    const maxTries = 20;
                    const tick = () => {
                        const active = container.querySelector('.swiper-slide-active, .is--active-logical');
                        if (active) {
                            setHiddenStatesPreloader(active, 'next');

                            const videoPlayer = document.querySelector('.player-mask');
                            const backgroundBlock = document.querySelector('.background-block');
                            const modeBlock = document.querySelector('.mode-block');
                            const isModeActive = modeBlock && modeBlock.classList.contains('is--active');

                            if (videoPlayer) {
                                videoPlayer.style.transition = 'none';
                            }
                            if (backgroundBlock && isModeActive) {
                                backgroundBlock.style.transition = 'none';
                            }

                            const tl = gsap.timeline({
                                onComplete: () => {
                                    clearProjectBlockInlinePreloader(active);
                                    resolve();
                                },
                            });

                            const {
                                projectTop,
                                projectBottom,
                                previewWrapper,
                                previewTop,
                                previewBottom,
                                nameRightLines,
                                nameLeftLines,
                            } = collectEls(active);

                            if (videoPlayer)
                                tl.fromTo(
                                    videoPlayer,
                                    { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' },
                                    { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.35, ease: 'transitionEase' },
                                    0
                                );

                            if (backgroundBlock && isModeActive)
                                tl.fromTo(
                                    backgroundBlock,
                                    { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' },
                                    { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.35, ease: 'transitionEase', delay: 0.1 },
                                    0
                                );

                            if (projectTop)
                                tl.fromTo(
                                    projectTop,
                                    { y: '100%' },
                                    { y: '0%', duration: 1.35, ease: 'transitionEase', clearProps: 'transform' },
                                    0
                                );

                            if (projectBottom)
                                tl.fromTo(
                                    projectBottom,
                                    { y: '-100%' },
                                    { y: '0%', duration: 1.35, ease: 'transitionEase', clearProps: 'transform' },
                                    0
                                );

                            if (nameRightLines.length)
                                tl.to(
                                    nameRightLines,
                                    { y: '0%', delay: 0.4, duration: 1, ease: 'power2.out', stagger: 0.08, clearProps: 'transform' },
                                    0
                                );

                            if (nameLeftLines.length)
                                tl.to(
                                    nameLeftLines,
                                    { y: '0%', delay: 0.4, duration: 1, ease: 'power2.out', stagger: 0.08, clearProps: 'transform' },
                                    0
                                );

                            if (previewWrapper)
                                tl.fromTo(previewWrapper, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }, 0);

                            if (previewBottom.length)
                                tl.fromTo(
                                    previewBottom,
                                    { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' },
                                    { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.2, ease: 'power2.out' },
                                    0
                                );

                            if (previewTop.length)
                                tl.fromTo(
                                    previewTop,
                                    { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)' },
                                    { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.2, ease: 'power2.out' },
                                    0
                                );

                        } else if (tries++ < maxTries) {
                            requestAnimationFrame(tick);
                        } else {
                            resolve();
                        }
                    };
                    requestAnimationFrame(tick);
                });
            },

            hideNonActiveInContainer(container) {
                if (!container) return;
                const active = container.querySelector('.swiper-slide-active, .is--active-logical');
                container.querySelectorAll('.swiper-slide').forEach((s) => {
                    if (s !== active) setHiddenStates(s);
                });
            },

            animateActiveInContainer(container, options) {
                if (!container) return Promise.resolve();
                const active = container.querySelector('.swiper-slide-active, .is--active-logical');
                if (!active) return Promise.resolve();
                setHiddenStates(active);
                return this.animateSlideIn(active, options);
            },

            deactivateContainer(container) {
                if (!container || !hasGSAP()) return;
                const nodes = container.querySelectorAll(
                    '.swiper-slide, .project-top, .project-bottom, .preview-wrapper, .preview-block, .name-wrapper .line'
                );
                container.querySelectorAll('.swiper-slide').forEach(setHiddenStates);
            },

            bindSlideChangeForSwiper(swiper) {
                if (!swiper || swiper._paBound) return;
                swiper._paBound = true;

                swiper.on('init', () => {
                    const root = swiper.el;
                    this.hideNonActiveInContainer(root);
                    this.animateActiveInContainer(root, { duration: 0.75 });
                });

                swiper.on('slideChangeTransitionStart', () => {
                    const prev = swiper.slides?.[swiper.previousIndex];
                    const next = swiper.slides?.[swiper.activeIndex];
                    if (prev && prev !== next) setHiddenStates(prev);
                    if (next) {
                        if (hasGSAP()) {
                            const nodes = next.querySelectorAll(
                                '.project-top, .project-bottom, .preview-wrapper, .preview-block, .name-wrapper .line'
                            );
                        }
                        setHiddenStates(next);
                        this.animateSlideIn(next, { duration: 0.75 });
                    }
                });
            },
        };

        ProjectApp.slidePresets = {
            setSlideElementsHidden(slideElement) {
                ProjectApp.slideAnimations.setSlideHidden(slideElement);
            },
            setPrevSlidesHidden(slideElement) {
                if (!slideElement || !hasGSAP()) return;
                gsap.set(slideElement, {visibility: 'hidden'});
                
                const previewTop = slideElement.querySelectorAll('.preview-block.is--top');
                const previewBottom = slideElement.querySelectorAll('.preview-block.is--bottom');
                const previewWrapper = slideElement.querySelector('.preview-wrapper');
                
                if (previewWrapper) gsap.set(previewWrapper, { opacity: 1 });
                if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
                if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
            },
            setLogicalPrevHidden(slideElement) {
                this.setPrevSlidesHidden(slideElement);
            },
            resetSlideElements(slideElement) {
                ProjectApp.slideAnimations.animateSlideIn(slideElement, {duration: 0});
            },
            resetPrevSlidesVisibility(slideElement) {
                if (!slideElement || !hasGSAP()) return;
                gsap.set(slideElement, {visibility: 'visible'});
            },

            activateSwiperContainer(containerEl) {
                ProjectApp.slideAnimations.hideNonActiveInContainer(containerEl);
                return ProjectApp.slideAnimations.animateActiveInContainer(containerEl, {duration: 0.8});
            },

            deactivateSwiperContainer(containerEl) {
                ProjectApp.slideAnimations.deactivateContainer(containerEl);
            },
        };
    })();
