/* Reportage Page - JavaScript block 8
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.animations = {
    activeAnimations: new Map(),
    initialized: new WeakSet(),

    initLinkHover() {
        ProjectApp.animations.cleanupLinkHover();

        document.querySelectorAll('[data-shuffle]').forEach((link) => {
            ProjectApp.animations.initShuffleHover(link);
        });

        document.querySelectorAll('[data-shuffle-plain]').forEach((element) => {
            ProjectApp.animations.initShufflePlain(element);
        });

        document.querySelectorAll('[data-shuffle-move]').forEach((element) => {
            ProjectApp.animations.initShuffleMove(element);
        });
    },

    initShuffleHover(element) {
        if (this.initialized.has(element)) return;
        this.initialized.add(element);

        const innerEl = element.querySelector('[data-inner]');
        const targetEl = innerEl || element;
        const originalText = targetEl.textContent;

        if (getComputedStyle(targetEl).position === 'static') {
            targetEl.style.position = 'relative';
        }

        const split = new SplitType(targetEl, {types: 'chars'});
        const originalChars = split.chars;
        const duplicateChars = [];
        const charPositions = [];

        originalChars.forEach((char, index) => {
            char.style.position = 'relative';
            char.style.zIndex = '2';

            const dup = char.cloneNode(true);
            dup.style.position = 'absolute';
            dup.style.zIndex = '1';

            const cr = char.getBoundingClientRect();
            const lr = targetEl.getBoundingClientRect();

            const left = cr.left - lr.left;
            const top = cr.top - lr.top;

            charPositions.push({ left, top });

            dup.style.left = left + 'px';
            dup.style.top = top + 'px';

            const cs = getComputedStyle(char);
            dup.style.width = cr.width + 'px';
            dup.style.height = cr.height + 'px';
            dup.style.fontSize = cs.fontSize;
            dup.style.fontWeight = cs.fontWeight;
            dup.style.lineHeight = cs.lineHeight;
            dup.style.letterSpacing = cs.letterSpacing;
            dup.style.textTransform = cs.textTransform;
            dup.style.fontFamily = cs.fontFamily;
            dup.style.margin = '0';
            dup.style.padding = '0';

            const fromBottom = index % 2 === 0;
            gsap.set(dup, {yPercent: fromBottom ? 100 : -100});

            targetEl.appendChild(dup);
            duplicateChars.push(dup);
        });

        let resizeTO;
        const onResize = () => {
            clearTimeout(resizeTO);
            resizeTO = setTimeout(() => {
                if (isAnimating) return;

                const lr = targetEl.getBoundingClientRect();
                originalChars.forEach((char, i) => {
                    const cr = char.getBoundingClientRect();
                    charPositions[i].left = cr.left - lr.left;
                    charPositions[i].top = cr.top - lr.top;

                    const dup = duplicateChars[i];
                    if (dup) {
                        dup.style.left = charPositions[i].left + 'px';
                        dup.style.top = charPositions[i].top + 'px';
                    }
                });
            }, 100);
        };
        window.addEventListener('resize', onResize);

        let currentTl = null;
        let isAnimating = false;

        const onEnter = (e) => {
            if (e.target !== element && !element.contains(e.target)) return;

            if (currentTl) currentTl.kill();

            duplicateChars.forEach((dup, i) => {
                if (dup) {
                    dup.style.left = charPositions[i].left + 'px';
                    dup.style.top = charPositions[i].top + 'px';
                }
            });

            isAnimating = true;
            currentTl = gsap.timeline({
                onComplete: () => { isAnimating = false; }
            });

            originalChars.forEach((char, i) => {
                const fromBottom = i % 2 === 0;
                currentTl.to(char, {
                    yPercent: fromBottom ? -100 : 100,
                    duration: 0.5,
                    ease: 'power3.inOut'
                }, 0);
                currentTl.to(duplicateChars[i], {
                    yPercent: 0,
                    duration: 0.5,
                    ease: 'power3.inOut'
                }, 0);
            });
        };

        const onLeave = (e) => {
            if (e.relatedTarget && element.contains(e.relatedTarget)) return;

            if (currentTl) currentTl.kill();

            isAnimating = true;
            currentTl = gsap.timeline({
                onComplete: () => { isAnimating = false; }
            });

            originalChars.forEach((char, i) => {
                const fromBottom = i % 2 === 0;
                currentTl.to(char, {
                    yPercent: 0,
                    duration: 0.5,
                    ease: 'power3.inOut'
                }, 0);
                currentTl.to(duplicateChars[i], {
                    yPercent: fromBottom ? 100 : -100,
                    duration: 0.5,
                    ease: 'power3.inOut'
                }, 0);
            });
        };

        element.addEventListener('mouseenter', onEnter);
        element.addEventListener('mouseleave', onLeave);

        ProjectApp.state.linkHoverState.items.push({
            link: element,
            split,
            originalText,
            originalChars,
            duplicateChars,
            onEnter,
            onLeave,
            onResize,
            timeline: currentTl
        });
    },

    initShufflePlain(element) {
        if (this.initialized.has(element)) return;
        this.initialized.add(element);

        const innerEl = element.querySelector('[data-inner]');
        const targetEl = innerEl || element;

        const text = targetEl.textContent;
        if (!text || text.trim() === '') return;

        if (window.gsap) {
            gsap.set(targetEl, {clearProps: 'all'});
        }

        targetEl.textContent = '';
        targetEl.style.position = 'relative';
        targetEl.style.display = 'inline-block';
        targetEl.style.overflow = 'hidden';

        const chars = text.split('');
        const charElements = [];

        chars.forEach((char, index) => {
            const charWrap = document.createElement('span');
            charWrap.style.position = 'relative';
            charWrap.style.display = 'inline-block';
            charWrap.style.overflow = 'hidden';
            charWrap.style.verticalAlign = 'top';

            const charInner = document.createElement('span');
            charInner.style.display = 'block';
            charInner.textContent = char;

            charInner.style.transition = 'none';
            const fromTop = index % 2 === 0;
            charInner.style.transform = fromTop ? 'translateY(-100%)' : 'translateY(100%)';

            charWrap.appendChild(charInner);
            targetEl.appendChild(charWrap);
            charElements.push({inner: charInner, fromTop});
        });

        targetEl.offsetHeight;

        let isHovered = false;
        let animationId = null;

        const animateIn = () => {
            if (animationId) cancelAnimationFrame(animationId);

            animationId = requestAnimationFrame(() => {
                charElements.forEach(({inner}) => {
                    inner.style.transition = 'transform 0.5s cubic-bezier(0.65, 0, 0.35, 1)';
                    inner.style.transform = 'translateY(0)';
                });
            });
        };

        const animateOut = () => {
            if (animationId) cancelAnimationFrame(animationId);

            animationId = requestAnimationFrame(() => {
                charElements.forEach(({inner, fromTop}) => {
                    inner.style.transition = 'transform 0.5s cubic-bezier(0.65, 0, 0.35, 1)';
                    inner.style.transform = fromTop ? 'translateY(-100%)' : 'translateY(100%)';
                });
            });
        };

        element.addEventListener('mouseenter', function(e) {
            if (isHovered) return;
            if (e.target !== element && !element.contains(e.target)) return;

            isHovered = true;
            animateIn();
        });

        element.addEventListener('mouseleave', function(e) {
            if (!isHovered) return;
            if (e.relatedTarget && element.contains(e.relatedTarget)) return;

            isHovered = false;
            animateOut();
        });

        this.activeAnimations.set(element, {
            charElements,
            isHovered,
            animateIn,
            animateOut
        });
    },

    initShuffleMove(element) {
        this.initShufflePlain(element);
        const wrapper = element.closest('.video-hover-wrapper');
        if (!wrapper) return;
        const inner = wrapper.querySelector('.video-hover-inner');
        if (!inner) return;
        if (this.initialized.has(wrapper)) return;
        this.initialized.add(wrapper);

        if (getComputedStyle(wrapper).position === 'static') {
            wrapper.style.position = 'relative';
        }
        wrapper.style.pointerEvents = 'auto';
        inner.style.position = 'absolute';
        inner.style.left = '50%';
        inner.style.top = '50%';
        inner.style.transform = 'translate(-50%, -50%)';
        inner.style.pointerEvents = 'none';

        let isHovering = false;
        let animationFrame = null;
        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;

        const updatePosition = () => {
            if (!isHovering) {
                animationFrame = null;
                return;
            }

            currentX += (targetX - currentX) * 0.1;
            currentY += (targetY - currentY) * 0.1;

            inner.style.transform = `translate(calc(-50% + ${currentX}px), calc(-50% + ${currentY}px))`;

            if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) {
                animationFrame = requestAnimationFrame(updatePosition);
            } else {
                animationFrame = null;
            }
        };

        wrapper.addEventListener('mouseenter', function(e) {
            isHovering = true;

            const r = wrapper.getBoundingClientRect();
            const x = e.clientX - r.left - r.width / 2;
            const y = e.clientY - r.top - r.height / 2;

            currentX = x;
            currentY = y;
            targetX = x;
            targetY = y;
            inner.style.transform = `translate(calc(-50% + ${currentX}px), calc(-50% + ${currentY}px))`;

            if (animationFrame) cancelAnimationFrame(animationFrame);
            animationFrame = requestAnimationFrame(updatePosition);
        });

        wrapper.addEventListener('mousemove', function(e) {
            if (!isHovering) return;
            const r = wrapper.getBoundingClientRect();
            targetX = e.clientX - r.left - r.width / 2;
            targetY = e.clientY - r.top - r.height / 2;

            if (!animationFrame) {
                animationFrame = requestAnimationFrame(updatePosition);
            }
        });

        wrapper.addEventListener('mouseleave', function() {
            isHovering = false;

            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }
        });
    },

    addHoverAnimationToSwiperSlides(swiper) {
        if (!swiper || !swiper.slides || !Array.isArray(swiper.slides)) return;

        swiper.slides.forEach(slide => {
            if (this.initialized.has(slide)) return;
            this.initialized.add(slide);

            slide.querySelectorAll('[data-shuffle-move]').forEach(el => {
                if (!this.initialized.has(el)) {
                    this.initShuffleMove(el);
                }
            });

            slide.querySelectorAll('[data-shuffle-plain]').forEach(el => {
                if (!this.initialized.has(el)) {
                    this.initShufflePlain(el);
                }
            });
        });
    },

    initBackgroundHoverBlock() {
        const hoverWrappers = document.querySelectorAll('.hover-wrapper');

        hoverWrappers.forEach(wrapper => {
            if (this.initialized.has(wrapper)) return;
            this.initialized.add(wrapper);

            const hoverBlock = wrapper.querySelector('.background-hover-block');
            if (!hoverBlock) return;

            const magnifiedImage = hoverBlock.querySelector('.magnified-image');
            if (!magnifiedImage) return;

            const hasPointer = window.matchMedia('(pointer: fine)').matches;
            if (!hasPointer) return;

            let hoverTrigger = wrapper.querySelector('.hover-background');
            if (!hoverTrigger) {
                hoverTrigger = wrapper.closest('.hover-background');
            }
            if (!hoverTrigger) {
                hoverTrigger = wrapper;
            }

            if (getComputedStyle(wrapper).position === 'static') {
                wrapper.style.position = 'relative';
            }
            wrapper.style.overflow = 'hidden';

            hoverBlock.style.position = 'absolute';
            hoverBlock.style.overflow = 'hidden';
            hoverBlock.style.opacity = '0';
            hoverBlock.style.pointerEvents = 'none';
            hoverBlock.style.transition = 'opacity 0.4s cubic-bezier(0.75, 0, 0.25, 1)';

            magnifiedImage.style.position = 'absolute';
            magnifiedImage.style.objectFit = 'cover';

            let isHovering = false;
            let runAnimation = false;
            let animationFrame = null;
            let containerRect = null;
            const magnification = 1.15;
            const speed = 0.08;
            let mouse = { x: 0, y: 0 };
            let current = { x: 0, y: 0 };
            let target = { x: 0, y: 0 };

            const lerp = (start, end, factor) => start + (end - start) * factor;

            const animate = () => {
                if (!containerRect) {
                    animationFrame = null;
                    return;
                }

                current.x = lerp(current.x, target.x, speed);
                current.y = lerp(current.y, target.y, speed);

                const lensRect = hoverBlock.getBoundingClientRect();
                const lensWidth = lensRect.width;
                const lensHeight = lensRect.height;

                const relativeX = current.x - containerRect.left;
                const relativeY = current.y - containerRect.top;

                hoverBlock.style.left = `${relativeX - lensWidth / 2}px`;
                hoverBlock.style.top = `${relativeY - lensHeight / 2}px`;

                const percentX = relativeX / containerRect.width;
                const percentY = relativeY / containerRect.height;

                const imgWidth = containerRect.width * magnification;
                const imgHeight = containerRect.height * magnification;

                magnifiedImage.style.width = `${imgWidth}px`;
                magnifiedImage.style.height = `${imgHeight}px`;

                const offsetX = -percentX * imgWidth + lensWidth / 2;
                const offsetY = -percentY * imgHeight + lensHeight / 2;

                magnifiedImage.style.left = `${offsetX}px`;
                magnifiedImage.style.top = `${offsetY}px`;

                const distanceToTarget = Math.abs(current.x - target.x) + Math.abs(current.y - target.y);

                if (isHovering || distanceToTarget > 1) {
                    animationFrame = requestAnimationFrame(animate);
                } else {
                    runAnimation = false;
                    animationFrame = null;
                }
            };

            const updateMousePosition = (e) => {
                mouse.x = e.clientX;
                mouse.y = e.clientY;
                if (isHovering) {
                    target.x = mouse.x;
                    target.y = mouse.y;
                }
            };

            const initializeOnWrapper = (startFromCenter = true) => {
                containerRect = wrapper.getBoundingClientRect();

                const centerX = containerRect.left + containerRect.width / 2;
                const centerY = containerRect.top + containerRect.height / 2;

                if (startFromCenter && !runAnimation) {
                    current.x = centerX;
                    current.y = centerY;
                }

                target.x = mouse.x || centerX;
                target.y = mouse.y || centerY;

                runAnimation = true;
                if (!animationFrame) {
                    animationFrame = requestAnimationFrame(animate);
                }
            };

            const wrapperRect = wrapper.getBoundingClientRect();
            const isInViewport = wrapperRect.top < window.innerHeight && wrapperRect.bottom > 0;

            if (isInViewport) {
                setTimeout(() => initializeOnWrapper(true), 100);
            }

            hoverTrigger.addEventListener('mouseenter', function(e) {
                isHovering = true;
                containerRect = wrapper.getBoundingClientRect();

                current.x = e.clientX;
                current.y = e.clientY;
                target.x = e.clientX;
                target.y = e.clientY;
                mouse.x = e.clientX;
                mouse.y = e.clientY;

                hoverBlock.style.opacity = '1';

                if (!runAnimation) {
                    runAnimation = true;
                    animationFrame = requestAnimationFrame(animate);
                }
            });

            hoverTrigger.addEventListener('mousemove', updateMousePosition);

            hoverTrigger.addEventListener('mouseleave', function(e) {
                if (e.relatedTarget && hoverTrigger.contains(e.relatedTarget)) {
                    return;
                }

                isHovering = false;
                hoverBlock.style.opacity = '0';

                runAnimation = false;
                if (animationFrame) {
                    cancelAnimationFrame(animationFrame);
                    animationFrame = null;
                }

                setTimeout(() => {
                    if (!isHovering && containerRect) {
                        const centerX = containerRect.left + containerRect.width / 2;
                        const centerY = containerRect.top + containerRect.height / 2;
                        current.x = centerX;
                        current.y = centerY;
                        target.x = centerX;
                        target.y = centerY;
                    }
                }, 400);
            });
        });
    },
		
    addHoverAnimationToListItem(item) {
        requestAnimationFrame(() => {
            const textElements = item.querySelectorAll('.name-medium .line, .text-abs, .text-mono');

            item.querySelectorAll('[data-shuffle-move]').forEach(el => {
                if (!this.initialized.has(el)) {
                    this.initShuffleMove(el);
                }
            });

            item.querySelectorAll('[data-shuffle-plain]').forEach(el => {
                if (!this.initialized.has(el)) {
                    this.initShufflePlain(el);
                }
            });
        });
    },

    addVideoExpandToListItem(listItem) {
        const videoWrapper = listItem.querySelector('.list-video-wrapper');
        if (videoWrapper) {
            const videoBlock = videoWrapper.querySelector('.list-video-block');
            const video = videoBlock?.querySelector('video');

            if (video) {
                if (!video.dataset.originalMuted) {
                    video.dataset.originalMuted = video.muted;
                }

                if (window.innerWidth > 991) {
                    listItem.addEventListener('mouseenter', () => {
                        const source = video.querySelector('source');
                        if (source) {
                            const dataSrc = source.getAttribute('data-src');
                            if (dataSrc && !source.src) {
                                source.src = dataSrc;
                                video.load();
                            }
                        }

                        if (video.paused && !ProjectApp.playerModule?.state?.activeVideo) {
                            video.play().catch(e => {});
                        }
                    });

                    listItem.addEventListener('mouseleave', () => {
                        if (!video.paused && !ProjectApp.playerModule?.state?.activeVideo) {
                            video.pause();
                            video.currentTime = 0;
                        }
                    });
                }
            }

            const clickHandler = (e) => {
                e.stopPropagation();

                if (window.innerWidth > 991) {
                    if (video) {
                        video.pause();
                        video.currentTime = 0;
                    }
                }

                if (ProjectApp.playerModule?.expandVideo) {
                    ProjectApp.playerModule.expandVideo(video, listItem);
                }
            };

            listItem.addEventListener('click', clickHandler);
        }
    },

    cleanupLinkHover() {
        ProjectApp.state.linkHoverState.items.forEach(r => {
            try {
                r.link.removeEventListener('mouseenter', r.onEnter);
                r.link.removeEventListener('mouseleave', r.onLeave);
                window.removeEventListener('resize', r.onResize);
            } catch(e) {}

            if (r.timeline) {
                r.timeline.kill();
            }

            r.duplicateChars.forEach(d => {
                if (d && d.parentNode) {
                    d.parentNode.removeChild(d);
                }
            });

            try {
                if (r.split && r.split.revert) {
                    r.split.revert();
                }
            } catch(e) {}
        });

        ProjectApp.state.linkHoverState.items = [];
        this.activeAnimations.clear();
        this.initialized = new WeakSet();
    }
};
