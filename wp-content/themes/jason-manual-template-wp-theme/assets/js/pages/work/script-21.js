/* Work Page - JavaScript block 21
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.textStyling = {
    config: {
        leftPaddingLetters: ['B', 'D', 'E', 'F', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S'],
        mediumPaddingLetters: ['X'],
        largePaddingLetters: ['A'],
        tinyMarginLetters: ['C', 'G'],
        leftMarginLetters: ['T', 'Y'],
        largeMarginLetters: ['W'],

        leftPaddingValue: '0.4vw',
        mediumPaddingValue: '0.6vw',
        largePaddingValue: '0.9vw',
        tinyMarginValue: '-0.25vw',
        leftMarginValue: '-0.4vw',
        largeMarginValue: '-0.9vw'
    },

    italicizeFirstLetters(selectors, opts) {
        const options = Object.assign({ lettersOnly: true }, opts || {});
        const targets = Array.isArray(selectors) ? selectors : [selectors];
        const letterRegex = /[A-Za-zÀ-ÖØ-öø-ÿĀ-žА-Яа-яЇїІіЄєҐґ]/;

        targets.forEach(selector => {
            document.querySelectorAll(selector).forEach(rootEl => {
                const currentText = rootEl.textContent.trim();
                if (!currentText) return;

                if (rootEl._splitType) {
                    rootEl._splitType.revert();
                }

                rootEl.innerHTML = '';
                rootEl.textContent = currentText;

                const split = new SplitType(rootEl, { types: 'lines, words', tagName: 'span' });
                rootEl._splitType = split;

                const wordEls = Array.from(rootEl.querySelectorAll('.word'));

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

                    if (before) {
                        word.appendChild(document.createTextNode(before));
                    }

                    if (firstChar) {
                        const charSpan = document.createElement('span');
                        charSpan.className = 'char has--style-italic';
                        charSpan.textContent = firstChar;
                        word.appendChild(charSpan);
                    }

                    if (after) {
                        word.appendChild(document.createTextNode(after));
                    }
                });

                rootEl.querySelectorAll('.line').forEach(line => {
                    if (!line.parentElement.classList.contains('line-wrapper')) {
                        const wrapper = document.createElement('div');
                        wrapper.className = 'line-wrapper';
                        wrapper.style.overflow = 'hidden';
                        line.parentNode.insertBefore(wrapper, line);
                        wrapper.appendChild(line);
                    }
                });
            });
        });
    },

    applyLetterPadding() {
        const charElements = document.querySelectorAll('.name-xlarge .line-wrapper .line .word .char.has--style-italic');
        const cfg = this.config;

        charElements.forEach(element => {
            const letter = element.textContent.trim();

            element.style.paddingLeft = '';
            element.style.marginLeft = '';

            if (cfg.leftPaddingLetters.includes(letter)) {
                element.style.paddingLeft = cfg.leftPaddingValue;
            } else if (cfg.mediumPaddingLetters.includes(letter)) {
                element.style.paddingLeft = cfg.mediumPaddingValue;
            } else if (cfg.largePaddingLetters.includes(letter)) {
                element.style.paddingLeft = cfg.largePaddingValue;
            }

            if (cfg.tinyMarginLetters.includes(letter)) {
                element.style.marginLeft = cfg.tinyMarginValue;
            } else if (cfg.leftMarginLetters.includes(letter)) {
                element.style.marginLeft = cfg.leftMarginValue;
            } else if (cfg.largeMarginLetters.includes(letter)) {
                element.style.marginLeft = cfg.largeMarginValue;
            }
        });
    },

    init() {
        this.italicizeFirstLetters(['.name-block .name-medium', '.name-xlarge'], { lettersOnly: true });
        this.applyLetterPadding();
    }
};


document.addEventListener('DOMContentLoaded', async function() {

    const getResponsiveValues = () => {
        const windowWidth = window.innerWidth;

        if (windowWidth >= 992) {
            return {
                breakpoint: 'desktop',
                textFinalWidth: { first: '25vw', second: '61vw' },
                imageBlockOffset: '-380%'
            };
        } else if (windowWidth >= 768) {
            return {
                breakpoint: 'tablet',
                textFinalWidth: { first: '287px', second: '740px' },
                imageBlockOffset: '-340%'
            };
        } else {
            return {
                breakpoint: 'mobile',
                textFinalWidth: { first: '142px', second: 'calc(100vw - 50px)' },
                imageBlockOffset: '-270%'
            };
        }
    };

    function setInitialHiddenStates() {
        const activeSlide = document.querySelector('.swiper-slide-active');
        const logicalPrevSlide = document.querySelector('.swiper-slide.is--prev-logical');
        const logicalNextSlide = document.querySelector('.swiper-slide.is--next-logical');

        if (window.gsap && activeSlide) {
            const rightLines = activeSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
            const leftLines = activeSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
            const videoPlayer = document.querySelector('.player-mask');
            const backgroundBlock = document.querySelector('.background-block');
            const previewWrapper = activeSlide.querySelector('.preview-wrapper');
            const previewTop = activeSlide.querySelectorAll('.preview-block.is--top');
            const previewBottom = activeSlide.querySelectorAll('.preview-block.is--bottom');
            const projectTop = activeSlide.querySelector('.project-top');
            const projectBottom = activeSlide.querySelector('.project-bottom');

            gsap.set(rightLines, { y: '110%' });
            gsap.set(leftLines, { y: '-110%' });
            if (videoPlayer) gsap.set(videoPlayer, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' });
            if (backgroundBlock) gsap.set(backgroundBlock, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' });
            if (projectTop) gsap.set(projectTop, { y: '100%' });
            if (projectBottom) gsap.set(projectBottom, { y: '-100%' });
            if (previewWrapper) gsap.set(previewWrapper, { opacity: 0 });
            if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' });
            if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)' });
        }

        if (window.gsap && logicalPrevSlide) {
            const rightLines = logicalPrevSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
            const leftLines = logicalPrevSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
            gsap.set(rightLines, { y: '-110%' });
            gsap.set(leftLines, { y: '110%' });
            ProjectApp.slidePresets.setPrevSlidesHidden(logicalPrevSlide);
        }

        if (window.gsap && logicalNextSlide) {
            const rightLines = logicalNextSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
            const leftLines = logicalNextSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
            gsap.set(rightLines, { y: '110%' });
            gsap.set(leftLines, { y: '-110%' });
        }
    }

    function setPreloaderPreviews() {
        const slides = document.querySelectorAll('.swiper-slide');
        if (slides.length < 2) return;

        const prevPoster = slides[slides.length - 1]?.querySelector('.video-poster');
        const nextPoster = slides[1]?.querySelector('.video-poster');

        const prevTarget = document.querySelector('[data-preview-prev]');
        const nextTarget = document.querySelector('[data-preview-next]');

        if (prevTarget && prevPoster?.src) prevTarget.src = prevPoster.src;
        if (nextTarget && nextPoster?.src) nextTarget.src = nextPoster.src;
    }

    const hasVisitedThisSession = sessionStorage.getItem('hasVisited');

    if (hasVisitedThisSession) {
        document.body.classList.add('has-visited');

        setTimeout(() => {
            document.body.classList.remove('has-visited');
        }, 1000);

        ProjectApp.init.initAll();
        ProjectApp.playerModule.init();
        ProjectApp.templateManager.captureListTemplatesOnce();
        ProjectApp.filterModule.initializeTotalCounts();

        if (ProjectApp.textStyling && ProjectApp.textStyling.init) {
            ProjectApp.textStyling.init();
        }

        await new Promise(resolve => {
            requestAnimationFrame(() => {
                ProjectApp.swiperModule.initAll();

                setTimeout(() => {
                    const allSwiper = document.querySelector('.project-swiper.is--all');
                    if (allSwiper && !ProjectApp.swiperModule.swiper) {
                        ProjectApp.swiperModule.initSwiper();
                    }
                    resolve();
                }, 100);
            });
        });

        ProjectApp.viewSwitcher.initSwitchAnimation();
        ProjectApp.eventHandlers.setupSharedListeners();

        await new Promise(resolve => setTimeout(resolve, 50));

        const activeSlide = document.querySelector('.swiper-slide-active');
        const logicalPrevSlide = document.querySelector('.swiper-slide.is--prev-logical');
        const logicalNextSlide = document.querySelector('.swiper-slide.is--next-logical');

        if (window.gsap) {
            if (logicalPrevSlide) {
                const rightLines = logicalPrevSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
                const leftLines = logicalPrevSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
                gsap.set(rightLines, { y: '-110%' });
                gsap.set(leftLines, { y: '110%' });
                ProjectApp.slidePresets.setPrevSlidesHidden(logicalPrevSlide);
            }

            if (logicalNextSlide) {
                const rightLines = logicalNextSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
                const leftLines = logicalNextSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
                gsap.set(rightLines, { y: '110%' });
                gsap.set(leftLines, { y: '-110%' });
            }

            if (activeSlide) {
                const rightLines = activeSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
                const leftLines = activeSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
                gsap.set(rightLines, { y: '0%' });
                gsap.set(leftLines, { y: '0%' });
            }
        }

        if (activeSlide && ProjectApp.slidePresets && ProjectApp.slidePresets.resetSlideElements) {
            ProjectApp.slidePresets.resetSlideElements(activeSlide);
        }

        if (logicalPrevSlide && ProjectApp.slidePresets && ProjectApp.slidePresets.resetPrevSlidesVisibility) {
            ProjectApp.slidePresets.resetPrevSlidesVisibility(logicalPrevSlide);
        }

        ProjectApp.state.currentView = 'swiper';
        const swipersContainer = document.querySelector('.swipers-container');
        const projectCollection = document.querySelector('.project-collection');
        if (swipersContainer) swipersContainer.classList.remove('is--hidden');
        if (projectCollection) projectCollection.classList.add('is--hidden');

        const preloader = document.querySelector('.preloader');
        if (preloader) {
            preloader.style.display = 'none';
            preloader.style.opacity = '0';
        }

        const blockedBlock = document.querySelector('.blocked-block');
        if (blockedBlock) {
            blockedBlock.style.display = 'none';
        }

    } else {

        setInitialHiddenStates();
        setPreloaderPreviews();

        ProjectApp.init.initAll();
        ProjectApp.playerModule.init();

        ProjectApp.templateManager.captureListTemplatesOnce();
        ProjectApp.filterModule.initializeTotalCounts();
        if (ProjectApp.textStyling && ProjectApp.textStyling.init) {
            ProjectApp.textStyling.init();
        }
        ProjectApp.swiperModule.initAll();
        ProjectApp.viewSwitcher.initSwitchAnimation();
        ProjectApp.eventHandlers.setupSharedListeners();

        await new Promise(resolve => {
            const checkSwiper = setInterval(() => {
                const allSwiper = document.querySelector('.project-swiper.is--all');
                if (allSwiper && ProjectApp.swiperModule.swiper) {
                    clearInterval(checkSwiper);
                    resolve();
                }
            }, 50);

            setTimeout(() => {
                clearInterval(checkSwiper);
                resolve();
            }, 2000);
        });

        function prepareSlide() {
            const activeSlide = document.querySelector('.swiper-slide-active');
            const logicalPrevSlide = document.querySelector('.swiper-slide.is--prev-logical');
            const logicalNextSlide = document.querySelector('.swiper-slide.is--next-logical');

            if (!activeSlide && !logicalPrevSlide) {
                return false;
            }

            if (window.gsap) {
                if (logicalPrevSlide) {
                    const rightLines = logicalPrevSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
                    const leftLines = logicalPrevSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
                    gsap.set(rightLines, { y: '-110%' });
                    gsap.set(leftLines, { y: '110%' });
                    ProjectApp.slidePresets.setPrevSlidesHidden(logicalPrevSlide);
                }

                if (logicalNextSlide) {
                    const rightLines = logicalNextSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
                    const leftLines = logicalNextSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
                    gsap.set(rightLines, { y: '110%' });
                    gsap.set(leftLines, { y: '-110%' });
                }

                if (activeSlide) {
                    const rightLines = activeSlide.querySelectorAll('.name-wrapper.has--align-right .name-xlarge .line');
                    const leftLines = activeSlide.querySelectorAll('.name-wrapper.has--align-left .name-xlarge .line');
                    const videoPlayer = document.querySelector('.player-mask');
                    const backgroundBlock = document.querySelector('.background-block');
                    const previewWrapper = activeSlide.querySelector('.preview-wrapper');
                    const previewTop = activeSlide.querySelectorAll('.preview-block.is--top');
                    const previewBottom = activeSlide.querySelectorAll('.preview-block.is--bottom');
                    const projectTop = activeSlide.querySelector('.project-top');
                    const projectBottom = activeSlide.querySelector('.project-bottom');

                    gsap.set(rightLines, { y: '110%' });
                    gsap.set(leftLines, { y: '-110%' });
                    if (videoPlayer) gsap.set(videoPlayer, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' });
                    if (backgroundBlock) gsap.set(backgroundBlock, { clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' });
                    if (projectTop) gsap.set(projectTop, { y: '100%' });
                    if (projectBottom) gsap.set(projectBottom, { y: '-100%' });
                    if (previewWrapper) gsap.set(previewWrapper, { opacity: 0 });
                    if (previewBottom.length) gsap.set(previewBottom, { clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0% 100%)' });
                    if (previewTop.length) gsap.set(previewTop, { clipPath: 'polygon(0 0%, 100% 0%, 100% 0%, 0 0%)' });
                }
            }

            return !!(activeSlide && (logicalPrevSlide || document.querySelectorAll('.swiper-slide').length === 1));
        }

        if (!prepareSlide()) {
            const checkInterval = setInterval(() => {
                if (prepareSlide()) {
                    clearInterval(checkInterval);
                }
            }, 50);

            setTimeout(() => {
                clearInterval(checkInterval);
                setInitialHiddenStates();
            }, 2000);
        }

        const timeline = gsap.timeline({ delay: 1 });
        const responsiveValues = getResponsiveValues();
        const textInner = document.querySelector('.preloader-text-inner');
        const leftImageBlock = document.querySelector('.preloader-image-block.is--left');
        const rightImageBlock = document.querySelector('.preloader-image-block.is--right');
        const preloader = document.querySelector('.preloader');
        const navbar = document.querySelector('.navbar');
        const footer = document.querySelector('.footer');
        const textRowsWrap = document.querySelector('.text-rows-wrap');
        const loadingTexts = textRowsWrap ? textRowsWrap.querySelectorAll('.preloader-text.loading') : [];
if (textInner) gsap.set(textInner, { y: '0%' });

        if (leftImageBlock) {
            timeline.to(leftImageBlock, { x: '0%', y: '0vh', duration: 1.2, ease: "power3.out" }, 0.05);
        }

        if (rightImageBlock) {
            timeline.to(rightImageBlock, { x: '0%', y: '0vh', duration: 1.2, ease: "power3.out" }, 0.05);
        }

        if (loadingTexts.length >= 2) {
            timeline.fromTo(
                loadingTexts[0],
                { yPercent: 100 },
                { yPercent: 0, duration: 0.8, ease: "power3.out" },
                0.1
            );

            timeline.fromTo(
                loadingTexts[1],
                { yPercent: -100 },
                { yPercent: 0, duration: 0.8, ease: "power3.out" },
                0.1
            );
        }

        timeline.add(() => {}, '-=1');

        const odometerPreload = document.querySelector('.odometer');
        const odometerContainer = document.querySelector('.odometer-container');
        const leftDecor = document.querySelector('.decor-numbers.is--left');
        const rightDecor = document.querySelector('.decor-numbers.is--right');

        let odometerTextPreload = null;
        let digitHeightPreload = 0;

        if (odometerPreload) {
            odometerTextPreload = odometerPreload.querySelector('.preloader-text');
        }

        if (odometerTextPreload) {
            const computedStylePreload = window.getComputedStyle(odometerTextPreload);
            const fontSizePreload = parseFloat(computedStylePreload.fontSize);
            const lineHeightPreload = parseFloat(computedStylePreload.lineHeight);
            digitHeightPreload = isNaN(lineHeightPreload) ? fontSizePreload * 1.2 : lineHeightPreload;

            const tempDigits = odometerTextPreload.textContent.split('');
            odometerTextPreload.innerHTML = '';

            tempDigits.forEach((digit, index) => {
                const span = document.createElement('span');
                span.textContent = digit;
                span.style.display = 'inline-block';

                if (index === 0) {
                    span.style.transform = `translateY(${digitHeightPreload * 5}px)`;
                    span.style.opacity = '0';
                }

                odometerTextPreload.appendChild(span);
            });
        }

        timeline.add('moveText');

        if (loadingTexts) {
            timeline.to(loadingTexts, { y: '-100%', stagger: 0.1, duration: 0.4, ease: 'power1.in' }, 'moveText+=0.1');
        }

        if (textInner) {
            timeline.to(textInner, { y: '-50%', duration: 0.55, ease: 'power1.in' }, 'moveText+=0.35');
        }

        timeline.add('odometerStart');

        timeline.add(() => { animateOdometer(); }, 'odometerStart-=0.05');

        if (leftImageBlock) {
            timeline.to(leftImageBlock, { x: '0%', top: responsiveValues.imageBlockOffset, duration: 3.5, ease: 'power2.inOut' }, 'odometerStart-=1');
        }
        if (rightImageBlock) {
            timeline.to(rightImageBlock, { x: '0%', bottom: responsiveValues.imageBlockOffset, duration: 3.5, ease: 'power2.inOut' }, 'odometerStart-=1');
        }
        if (leftDecor) {
            timeline.to(leftDecor, { y: '120vw', duration: 3.5, ease: 'power2.inOut' }, 'odometerStart-=1');
        }
        if (rightDecor) {
            timeline.to(rightDecor, { y: '-120vw', duration: 3.5, ease: 'power2.inOut' }, 'odometerStart-=1');
        }

        timeline.add(() => {}, 'odometerStart+=2.5');

        const leftText = document.querySelector('.preloader-text.is--left');
        const rightText = document.querySelector('.preloader-text.is--right');
        const textFinal = document.querySelector('.preloader-text-final');
        const preloaderBackground = document.querySelector('.preloader-background');
        const imageWrapper = document.querySelector('.preloader-image-wrapper');

        const leftWidth = leftText ? window.getComputedStyle(leftText).width : '0px';
        const rightWidth = rightText ? window.getComputedStyle(rightText).width : '0px';
        const rightMargin = rightText ? window.getComputedStyle(rightText).marginLeft : '0px';

        if (textFinal) {
            timeline.to(textFinal, { width: responsiveValues.textFinalWidth.first, duration: 0.7, delay: 0.1, ease: 'power3.inOut' }, 'odometerStart+=1.5');
        }

        if (leftText) {
            gsap.set(leftText, { width: '0px' });
        }
        if (rightText) {
            gsap.set(rightText, { width: '0px', marginLeft: '0px' });
        }

        if (odometerContainer) {
            timeline.to(odometerContainer, { yPercent: -125, duration: 0.6, ease: 'power2.inOut' }, 'odometerStart+=1.5');
        }

        if (textFinal) {
            timeline.to(textFinal, { width: responsiveValues.textFinalWidth.second, duration: 0.8, ease: 'power3.inOut' }, 'odometerStart+=2.5');
        }
        if (leftText) {
            timeline.to(leftText, { width: leftWidth, duration: 0.7, delay: 0.1, ease: 'power3.inOut' }, 'odometerStart+=1.5');
        }
        if (rightText) {
            timeline.to(rightText, { width: rightWidth, marginLeft: rightMargin, duration: 0.7, delay: 0.1, ease: 'power3.inOut' }, 'odometerStart+=1.5');
        }

        if (imageWrapper) {
            timeline.to(imageWrapper, { width: '0%', duration: 0.8, ease: 'transitionEase' }, 'odometerStart+=2.5');
        }
        if (preloaderBackground) {
            timeline.to(preloaderBackground, { opacity: 0, duration: 0.8, ease: 'power3.inOut' }, 'odometerStart+=3');
        }

        if (leftImageBlock) {
            timeline.to(leftImageBlock, { x: '-50%', duration: 0.4, ease: 'transitionEase' }, 'odometerStart+=2.65');
        }
        if (rightImageBlock) {
            timeline.to(rightImageBlock, { x: '50%', duration: 0.4, ease: 'transitionEase' }, 'odometerStart+=2.65');
        }

        if (navbar) {
            timeline.from(navbar, { yPercent: -100, duration: 0.6, ease: 'power3.inOut' }, 'odometerStart+=2.8');
        }
        if (footer) {
            const isDesktop = window.innerWidth >= 992;

            if (isDesktop) {
                timeline.from(footer, {
                    yPercent: 100,
                    duration: 0.6,
                    ease: 'power3.inOut'
                }, 'odometerStart+=2.8');
            } else {
                gsap.set(footer, { opacity: 0 });

                timeline.to(footer, {
                    opacity: 1,
                    duration: 0.6,
                    ease: 'power3.inOut'
                }, 'odometerStart+=2.8');
            }
        }


        if (leftText) {
            timeline.to(leftText, { y: '-100%', duration: 0.8, ease: 'headingHoverEase' }, 'odometerStart+=3.5');
        }
        if (rightText) {
            timeline.to(rightText, { y: '100%', duration: 0.8, ease: 'headingHoverEase' }, 'odometerStart+=3.5');
        }

        timeline.add(() => {
            ProjectApp.slideAnimations.animatePreloaderSlideIn();
        }, 'odometerStart+=3.6');

        if (preloader) {
            timeline.add(() => {
                const logicalPrevSlide = document.querySelector('.swiper-slide.is--prev-logical');
                if (logicalPrevSlide) {
                    gsap.set(logicalPrevSlide, { visibility: 'visible' });
                }
            }, 'odometerStart+=5.8');

            timeline.to(preloader, { opacity: '0', duration: 0 }, 'odometerStart+=4.6');
        }

        timeline.set('.blocked-block', { pointerEvents: 'none' }, 'odometerStart+=5.5');

        timeline.add(() => {
            const backgroundVideos = document.querySelectorAll('.background-project-video');
            if (backgroundVideos.length >= 2) {
                const video1 = backgroundVideos[0];
                const source1 = video1.querySelector('source');

                if (source1 && source1.src) {
                    const playPromise = video1.play();
                    if (playPromise !== undefined) {
                        playPromise.catch(e => {});
                    }
                }
            }

            const playerVideoBlocks = document.querySelectorAll('.player-video-block');
            if (playerVideoBlocks.length >= 2) {
                const block1 = playerVideoBlocks[0];
                const video1 = block1.querySelector('.player-video');
                const source1 = video1 ? video1.querySelector('source') : null;

                if (video1 && source1 && source1.src) {
                    const playPromise = video1.play();
                    if (playPromise !== undefined) {
                        playPromise.catch(e => {});
                    }
                }
            }
        }, 'odometerStart+=4.8');

        timeline.add(() => {
            sessionStorage.setItem('hasVisited', 'true');
        }, 'odometerStart+=5.5');

        function animateOdometer() {
            const odometer = document.querySelector('.odometer');
            if (!odometer) return;

            const odometerText = odometer.querySelector('.preloader-text');
            const endValue = 99;

            let fontSize = 16, lineHeight = 19.2;
            if (odometerText) {
                const computedStyle = window.getComputedStyle(odometerText);
                fontSize = parseFloat(computedStyle.fontSize) || 16;
                lineHeight = parseFloat(computedStyle.lineHeight) || fontSize * 1.2;
            }
            const digitHeight = lineHeight;

            odometer.innerHTML = '';

            const endDigits = endValue.toString().split('').map(Number);
            endDigits.forEach((endDigit, digitIndex) => {
                const digitContainer = document.createElement('div');
                digitContainer.classList.add('digit-container');
                digitContainer.style.height = `${digitHeight}px`;
                digitContainer.style.overflow = 'hidden';
                digitContainer.style.display = 'inline-block';
                digitContainer.style.position = 'relative';

                const digitStrip = document.createElement('div');
                digitStrip.classList.add('digit-strip');
                digitStrip.style.position = 'relative';

                const repeatCount = digitIndex === 0 ? 1 : 2;

                for (let repeat = 0; repeat < repeatCount; repeat++) {
                    for (let i = 0; i < 10; i++) {
                        const digit = document.createElement('div');
                        digit.textContent = i;
                        digit.classList.add('digit');
                        digit.style.height = `${digitHeight}px`;
                        digit.style.fontSize = `${fontSize}px`;
                        digit.style.lineHeight = `${digitHeight}px`;
                        digitStrip.appendChild(digit);
                    }
                }

                digitContainer.appendChild(digitStrip);
                odometer.appendChild(digitContainer);

                const finalPosition = digitIndex === 0 ? 9 : 19;
                const targetY = -(finalPosition * digitHeight);

                if (digitIndex === 0) {
                    gsap.set(digitStrip, { y: digitHeight * 5 });
                } else {
                    gsap.set(digitStrip, { y: 0 });
                }

                const delay = digitIndex === 0 ? 0.05 : 0;
                const duration = digitIndex === 0 ? 1.3 : 1.25;

                gsap.to(digitStrip, {
                    y: targetY,
                    duration,
                    delay,
                    ease: 'transitionEase'
                });
            });
        }
    }
});
