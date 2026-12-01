/* Work Page - JavaScript block 9
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.playerModule = {
  state: {
     isFromList: false,
     isPlayerNavigation: false,
     activeVideo: null,
     activeVideoClone: null,
     activeImageClone: null,
     originalVideo: null,
     originalImage: null,
     originalWrapper: null,
     originalListItem: null,
       elements: null,
       fixedContainer: null,
       isUpdatingPosters: false,
       overlay: null,
       hidePreviewTimeout: null,
       loadingLoopTimeline: null,
       currentMainPoster: null,
       isTransitioning: false, 
       hasPlayedVideo: false,
       hasNavigated: false,
       navButtonsDisabled: false,
       savedVideoTime: 0,
       cursorPlay: {
         isVisible: false,
         animationFrame: null,
         targetX: 0,
         targetY: 0,
         currentX: 0,
         currentY: 0
        },
        isLoadingForPlay: false,
        playPauseCooldown: false,
        isAutoPlaying: false,
    		loadingAnimationTimeout: null,
        previewHoverDisabled: false,
        controlsHideTimeout: null,
    		controlsHidden: false,
    },

    el: {
        playerMask: null,
        videoSpacer: null,
        playerVideoWrap: null,
        playerBlock: null,
        backBtn: null,
        video: null,
        playBtn: null,
        muteBtn: null,
        fullscreenBtn: null,
        progressBlock: null,
        currentTimeEl: null,
        totalTimeEl: null,
        radialGradient: null,
        infoBtn: null,
        infoCloseBtn: null,
        popupWrapper: null,
        playBlock: null,
        loadingText: null
    },

    _hasGSAP: () => typeof window.gsap !== 'undefined',

    _hasSplitType() { return !this.state.limited && typeof SplitType !== 'undefined'; },

    _formatTime: (s) => !s || isNaN(s)
        ? '00:00'
        : `${Math.floor(s / 60).toString().padStart(2, '0')}:${Math.floor(s % 60).toString().padStart(2, '0')}`,

    _animateElement(el, pos) {
        if (!el) return;
        this._hasGSAP()
            ? gsap.to(el, { yPercent: pos, duration: 0.3, ease: "power2.out" })
            : (el.style.transform = `translateY(${pos}%)`);
    },

    _setElementPosition(el, yPercent) {
        if (!el) return;
        this._hasGSAP()
            ? gsap.set(el, { yPercent })
            : (el.style.transform = `translateY(${yPercent}%)`);
    },

    _setRadialGradientOpacity(opacity) {
        const radialGradient = this.el.radialGradient;
        if (!radialGradient) return;
        this._hasGSAP()
            ? gsap.to(radialGradient, { opacity, duration: 0.3 })
            : (radialGradient.style.opacity = opacity);
    },
    
    _showControls() {
        if (this.state.controlsHideTimeout) {
            clearTimeout(this.state.controlsHideTimeout);
            this.state.controlsHideTimeout = null;
        }

        if (!this.state.controlsHidden) return;
        this.state.controlsHidden = false;

        const elements = [
            document.querySelector('.content-navigation'),
            document.querySelector('.player-navigation'),
            document.querySelector('.player-els-wrapper'),
            document.querySelector('.navbar'),
            this.el.radialGradient
        ].filter(Boolean);

        if (this._hasGSAP()) {
            gsap.to(elements, { opacity: 1, duration: 0.3, ease: 'power2.out' });
        } else {
            elements.forEach(el => {
                el.style.transition = 'opacity 0.3s ease-out';
                el.style.opacity = '1';
            });
        }
    },

    _hideControls() {
        if (this.state.controlsHidden) return;
        this.state.controlsHidden = true;

        const elements = [
            document.querySelector('.content-navigation'),
            document.querySelector('.player-navigation'),
            document.querySelector('.player-els-wrapper'),
            document.querySelector('.navbar'),
            this.el.radialGradient
        ].filter(Boolean);

        if (this._hasGSAP()) {
            gsap.to(elements, { opacity: 0, duration: 0.3, ease: 'power2.out' });
        } else {
            elements.forEach(el => {
                el.style.transition = 'opacity 0.3s ease-out';
                el.style.opacity = '0';
            });
        }
    },

    _startControlsHideTimer() {
        if (this.state.controlsHideTimeout) {
            clearTimeout(this.state.controlsHideTimeout);
        }

        this.state.controlsHideTimeout = setTimeout(() => {
            if (this.el.playerMask?.classList.contains('is--full')) {
                this._hideControls();
            }
        }, 3000);
    },

    _resetControlsTimer() {
        this._showControls();
        this._startControlsHideTimer();
    },

    _startControlsHideTimer() {
        if (this.state.controlsHideTimeout) {
            clearTimeout(this.state.controlsHideTimeout);
        }

        this.state.controlsHideTimeout = setTimeout(() => {
            if (this.el.playerMask?.classList.contains('is--full')) {
                this._hideControls();
            }
        }, 3000);
    },

    _animatePlayerTextOut() {
        const playerTopInner = document.querySelector('.overflow-hidden .player-top-inner');
        const timelineBlock = document.querySelector('.overflow-hidden .player-timeline-block');

        if (this._hasGSAP()) {
            gsap.to([playerTopInner, timelineBlock].filter(Boolean), {
                yPercent: 100,
                duration: 0.6,
                ease: 'headingHoverEase'
            });
        } else {
            [playerTopInner, timelineBlock].forEach(el => {
                if (el) {
                    el.style.transition = 'transform 0.45s cubic-bezier(0.55, 0, 1, 0.45)';
                    el.style.transform = 'translateY(100%)';
                }
            });
        }
    },

    _animatePlayerTextIn() {
        const playerTopInner = document.querySelector('.overflow-hidden .player-top-inner');
        const timelineBlock = document.querySelector('.overflow-hidden .player-timeline-block');

        if (this._hasGSAP()) {
            gsap.to([playerTopInner, timelineBlock].filter(Boolean), {
                yPercent: 0,
                duration: 0.6,
                ease: 'headingHoverEase'
            });
        } else {
            [playerTopInner, timelineBlock].forEach(el => {
                if (el) {
                    el.style.transition = 'transform 0.9s cubic-bezier(0, 0.55, 0.45, 1)';
                    el.style.transform = 'translateY(0%)';
                }
            });
        }
    },

    _getTargetVideo() {
        const targetFromBlock = document.querySelector('.player-video-block.is--target .player-video');
        if (targetFromBlock) return targetFromBlock;

        if (this.el && this.el.video) {
            return this.el.video;
        }

        return document.querySelector('.player-video') || null;
    },

    _getPlayerLinkElement() {
        if (ProjectApp.swiperModule?.swiper) {
            const swiper = ProjectApp.swiperModule.swiper;
            const slides = ProjectApp.swiperModule._getOriginalSlides(swiper);
            const currentIdx = ProjectApp.swiperModule._getActiveDataIndex(swiper);

            const activeSlide = slides.find(sl =>
                sl.getAttribute('data-swiper-slide-index') === String(currentIdx)
            );

            return activeSlide?.querySelector('.player-link') || null;
        }

        return null;
    },

    _loadAndAutoPlayVideo() {
        this.state.isAutoPlaying = true;
        this.state.hasPlayedVideo = true;
        this.state.savedVideoTime = 0;

        const targetVideo = this._getTargetVideo();
        const playerLink = this._getPlayerLinkElement();

        if (!targetVideo || !playerLink) {
            this.state.isAutoPlaying = false;
            return;
        }

        const newSrc = playerLink.href || playerLink.getAttribute('href') || '';
        const videoSource = targetVideo.querySelector('source');

        if (!newSrc || !videoSource) {
            this.state.isAutoPlaying = false;
            return;
        }

        this._setupAllPreviewVideos();

        this.state.isLoadingForPlay = true;
        targetVideo.pause();
        targetVideo.currentTime = 0;
        videoSource.src = newSrc;
        targetVideo.load();

        if (this.state.loadingAnimationTimeout) {
            clearTimeout(this.state.loadingAnimationTimeout);
        }
        this.state.loadingAnimationTimeout = setTimeout(() => {
            if (this.state.isLoadingForPlay) {
                this.showLoadingAnimation();
            }
        }, 500);

        const onVideoReady = () => {
            if (this.state.loadingAnimationTimeout) {
                clearTimeout(this.state.loadingAnimationTimeout);
                this.state.loadingAnimationTimeout = null;
            }

            this.state.isLoadingForPlay = false;
            this.hideLoadingAnimation();

            targetVideo.play().then(() => {
                this.hideMainPoster();
                this.state.isAutoPlaying = false;

                const playBtnInner = this.el?.playBtn?.querySelector('.player-button-inner');
                if (playBtnInner) this._animateElement(playBtnInner, 100);
            }).catch(() => {
                this.state.isAutoPlaying = false;
            });
        };

        const onVideoError = () => {
            if (this.state.loadingAnimationTimeout) {
                clearTimeout(this.state.loadingAnimationTimeout);
                this.state.loadingAnimationTimeout = null;
            }
            this.state.isLoadingForPlay = false;
            this.state.isAutoPlaying = false;
            this.hideLoadingAnimation();
        };

        targetVideo.addEventListener('canplay', onVideoReady, { once: true });
        targetVideo.addEventListener('error', onVideoError, { once: true });

        this.updateTotalTimeFromActiveSlide();
    },

    _enterPlayerCommon({ fromList = false, listItem = null, autoPlay = false } = {}) {
        const playerMask = this.el.playerMask || document.querySelector('.player-mask');
        if (!playerMask) return;
        
        const allPlayerVideos = document.querySelectorAll('.player-video');
        allPlayerVideos.forEach(v => {
            v.style.objectFit = 'contain';
        });

        this.state.isFromList = !!fromList;
        this.state.originalListItem = fromList ? listItem : null;
        this.state.isPlayerNavigation = false;
        this.state.isTransitioning = false;
        this.state.hasNavigated = false;
        this.state.hasPlayedVideo = autoPlay;

        this._stopAllBackgroundVideos(false);

        playerMask.classList.add('is--full');
        playerMask.classList.add('is--large');

        const footer = document.querySelector('.footer');
        const bgDecor = document.querySelector('.background-decor');
        if (footer) footer.style.opacity = '0';
        if (bgDecor) bgDecor.style.opacity = '0';

        const videoBlocks = document.querySelectorAll('.player-video-block');
        videoBlocks.forEach(block => block.classList.add('is--full'));

        const playBlock = this.el.playBlock || document.querySelector('.play-block');
        if (playBlock) {
            playBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
            if (autoPlay) {
                playBlock.style.transform = 'translateY(110%)';
            } else {
                const delay = fromList ? 100 : 1350;
                setTimeout(() => {
                    playBlock.style.transform = 'translateY(0%)';
                }, delay);
            }
        }
    },

    getMainPoster: () => document.querySelector('.player-video-poster:not(.is--preview-left):not(.is--preview-right)'),

  	getLeftPreviewPoster: () => document.querySelector('.player-video-poster.is--preview-left'),

 		getRightPreviewPoster: () => document.querySelector('.player-video-poster.is--preview-right'),

    _setPreviewVideoSrc(posterEl, src) {
        if (!posterEl || !src) return;

        if (posterEl.getAttribute('preload') === 'none') {
            posterEl.setAttribute('preload', 'metadata');
        }

        const source = posterEl.querySelector('source');
        if (source) {
            source.setAttribute('data-src', src);
            source.src = src;
            posterEl.load();
        } else if (posterEl.tagName === 'VIDEO') {
            posterEl.setAttribute('data-src', src);
            posterEl.src = src;
            posterEl.load();
        }
    },

    _clearPreviewVideoSrc(posterEl) {
        if (!posterEl) return;
        posterEl.pause();
        posterEl.currentTime = 0;
        const source = posterEl.querySelector('source');
        if (source) {
            source.src = '';
            source.setAttribute('data-src', '');
        } else if (posterEl.tagName === 'VIDEO') {
            posterEl.src = '';
            posterEl.setAttribute('data-src', '');
        }
    },

    _getAdjacentPreviewSrcs() {
        const result = { prev: '', next: '' };

        const isFromList = this.state.isFromList && this.state.originalListItem;

        if (isFromList) {
            const currentListItem = this.state.originalListItem;
            const allProjectItems = Array.from(document.querySelectorAll('.project-item'));
            const currentIndex = allProjectItems.indexOf(currentListItem);
            if (currentIndex === -1) return result;

            const prevIndex = (currentIndex - 1 + allProjectItems.length) % allProjectItems.length;
            const nextIndex = (currentIndex + 1) % allProjectItems.length;

            const prevItem = allProjectItems[prevIndex];
            const nextItem = allProjectItems[nextIndex];

            const prevVideo = prevItem?.querySelector('.list-video:not(.is--top)');
            const nextVideo = nextItem?.querySelector('.list-video:not(.is--top)');

            result.prev = prevVideo?.src || prevVideo?.querySelector('source')?.src || '';
            result.next = nextVideo?.src || nextVideo?.querySelector('source')?.src || '';
        } else if (ProjectApp.swiperModule?.swiper) {
            const swiper = ProjectApp.swiperModule.swiper;
            const visibleIndices = ProjectApp.swiperModule._getVisibleIndices();
            const currentIdx = ProjectApp.swiperModule._getActiveDataIndex(swiper);
            const currentPos = visibleIndices.indexOf(currentIdx);

            if (currentPos !== -1) {
                const prevPos = (currentPos - 1 + visibleIndices.length) % visibleIndices.length;
                const nextPos = (currentPos + 1) % visibleIndices.length;
                const prevIdx = visibleIndices[prevPos];
                const nextIdx = visibleIndices[nextPos];

                const slides = ProjectApp.swiperModule._getOriginalSlides(swiper);

                const prevSlide = slides.find(sl =>
                    sl.getAttribute('data-swiper-slide-index') === String(prevIdx)
                );
                const nextSlide = slides.find(sl =>
                    sl.getAttribute('data-swiper-slide-index') === String(nextIdx)
                );

                const prevVideoLink = prevSlide?.querySelector('.video-link');
                const nextVideoLink = nextSlide?.querySelector('.video-link');

                result.prev = prevVideoLink?.href || prevVideoLink?.getAttribute('href') || '';
                result.next = nextVideoLink?.href || nextVideoLink?.getAttribute('href') || '';
            }
        }

        return result;
    },

    _getCurrentPreviewSrc() {
        const isFromList = this.state.isFromList && this.state.originalListItem;

        if (isFromList) {
            const listVideo = this.state.originalListItem?.querySelector('.list-video:not(.is--top)');
            return listVideo?.src || listVideo?.querySelector('source')?.src || '';
        } else if (ProjectApp.swiperModule?.swiper) {
            const swiper = ProjectApp.swiperModule.swiper;
            const slides = ProjectApp.swiperModule._getOriginalSlides(swiper);
            const currentIdx = ProjectApp.swiperModule._getActiveDataIndex(swiper);

            const activeSlide = slides.find(sl =>
                sl.getAttribute('data-swiper-slide-index') === String(currentIdx)
            );

            const videoLink = activeSlide?.querySelector('.video-link');
            return videoLink?.href || videoLink?.getAttribute('href') || '';
        }

        return '';
    },
    
    _scrollListToCurrentItem() {
        if (!this.state.isFromList || !this.state.originalListItem) return;

        const projectList = document.querySelector('.project-list');
        const item = this.state.originalListItem;

        if (!projectList || !item || !item.parentElement) return;

        const listRect = projectList.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();

        const margin = listRect.height * 0.2;
        const isVisible = itemRect.top >= listRect.top + margin && 
                          itemRect.bottom <= listRect.bottom - margin;

        if (isVisible) return;

        const itemRelativeTop = itemRect.top - listRect.top + projectList.scrollTop;
        const targetScroll = itemRelativeTop - (listRect.height / 2) + (itemRect.height / 2);

        projectList.scrollTo({
            top: targetScroll,
            behavior: 'smooth'
        });
    },

    _setupAllPreviewVideos() {
        const mainPoster = this.getMainPoster();
        const leftPoster = this.getLeftPreviewPoster();
        const rightPoster = this.getRightPreviewPoster();

        const currentSrc = this._getCurrentPreviewSrc();
        const adjacentSrcs = this._getAdjacentPreviewSrcs();

        if (mainPoster && currentSrc) {
            this._setPreviewVideoSrc(mainPoster, currentSrc);
            mainPoster.style.display = 'block';
            mainPoster.style.zIndex = '5';
            this.state.currentMainPoster = mainPoster;
        }

        if (leftPoster && adjacentSrcs.prev) {
            this._setPreviewVideoSrc(leftPoster, adjacentSrcs.prev);
        }

        if (rightPoster && adjacentSrcs.next) {
            this._setPreviewVideoSrc(rightPoster, adjacentSrcs.next);
        }
    },

    _setupAllPreviewVideosFromList(listItem) {
        const mainPoster = this.getMainPoster();
        const leftPoster = this.getLeftPreviewPoster();
        const rightPoster = this.getRightPreviewPoster();

        const listVideo = listItem.querySelector('.list-video:not(.is--top)');
				const currentSrc = listVideo?.src || listVideo?.querySelector('source')?.src || '';

        const allProjectItems = Array.from(document.querySelectorAll('.project-item'));
        const currentIndex = allProjectItems.indexOf(listItem);

        let prevSrc = '';
        let nextSrc = '';

        if (currentIndex !== -1) {
            const prevIndex = (currentIndex - 1 + allProjectItems.length) % allProjectItems.length;
            const nextIndex = (currentIndex + 1) % allProjectItems.length;

            const prevItem = allProjectItems[prevIndex];
            const nextItem = allProjectItems[nextIndex];

            const prevVideo = prevItem?.querySelector('.list-video:not(.is--top)');
            const nextVideo = nextItem?.querySelector('.list-video:not(.is--top)');

            prevSrc = prevVideo?.src || prevVideo?.querySelector('source')?.src || '';
            nextSrc = nextVideo?.src || nextVideo?.querySelector('source')?.src || '';
        }

        if (mainPoster && currentSrc) {
            this._setPreviewVideoSrc(mainPoster, currentSrc);
            mainPoster.style.display = 'block';
            mainPoster.style.zIndex = '5';
            this.state.currentMainPoster = mainPoster;
        }

        if (leftPoster && prevSrc) {
            this._setPreviewVideoSrc(leftPoster, prevSrc);
        }

        if (rightPoster && nextSrc) {
            this._setPreviewVideoSrc(rightPoster, nextSrc);
        }
    },

    _updatePreviewVideosAfterNavigation(direction) {
    const leftPoster = this.getLeftPreviewPoster();
    const rightPoster = this.getRightPreviewPoster();
    const mainPoster = this.getMainPoster();

    const adjacentSrcs = this._getAdjacentPreviewSrcs();
    const currentSrc = this._getCurrentPreviewSrc();

    if (mainPoster && currentSrc) {
        this._setPreviewVideoSrc(mainPoster, currentSrc);
    }

    [leftPoster, rightPoster].forEach(poster => {
        if (poster) {
            poster.style.transition = 'none';
            poster.classList.remove('is--visible');
            poster.style.zIndex = '1';
            poster.pause();
            poster.currentTime = 0;
            poster.offsetHeight;
        }
    });

    requestAnimationFrame(() => {
        [leftPoster, rightPoster].forEach(poster => {
            if (poster) poster.style.transition = '';
        });

        if (leftPoster && adjacentSrcs.prev) {
            this._setPreviewVideoSrc(leftPoster, adjacentSrcs.prev);
        }

        if (rightPoster && adjacentSrcs.next) {
            this._setPreviewVideoSrc(rightPoster, adjacentSrcs.next);
        }
    });
},

    _loadAndAutoPlayAfterNavigation() {
        this.state.hasPlayedVideo = true;

        const isMobile = window.innerWidth <= 991;

        if (!isMobile) {
            const mainPoster = this.getMainPoster();

            if (mainPoster) {
                mainPoster.style.display = 'block';
                mainPoster.style.zIndex = '5';
                this.state.currentMainPoster = mainPoster;

                mainPoster.currentTime = 0;
                mainPoster.play().catch(() => {});
            }
        }

        const targetVideo = this._getTargetVideo();
        if (!targetVideo) return;

        const videoSource = targetVideo.querySelector('source');
        if (!videoSource) return;

        let newSrc = '';
        const isFromList = this.state.isFromList && this.state.originalListItem;

        if (isFromList) {
            const listPlayerLink = this.state.originalListItem.querySelector('.list-player-link');
            newSrc = listPlayerLink?.href || listPlayerLink?.getAttribute('href') || '';
        } else {
            const playerLink = this._getPlayerLinkElement()
            newSrc = playerLink?.href || playerLink?.getAttribute('href') || '';
        }

        if (!newSrc) return;

        targetVideo.pause();
        targetVideo.currentTime = 0;
        videoSource.src = newSrc;
        targetVideo.load();

        const onVideoReady = () => {
            targetVideo.play().then(() => {
                this.hideMainPoster();

                const playBtnInner = this.el?.playBtn?.querySelector('.player-button-inner');
                if (playBtnInner) this._animateElement(playBtnInner, 100);

                const playBlock = this.el.playBlock || document.querySelector('.play-block');
                if (playBlock) {
                    playBlock.style.transform = 'translateY(110%)';
                }
            }).catch(() => {});
        };

        targetVideo.addEventListener('canplay', onVideoReady, { once: true });
    },

    _loadAndAutoPlayFromList(listItem) {
        this.state.isAutoPlaying = true;
        this.state.hasPlayedVideo = true;
        this.state.savedVideoTime = 0;
        
        const playBlock = document.querySelector('.play-block');
        if (playBlock) {
            playBlock.style.transform = 'translateY(110%)';
        }

        const targetVideo = this._getTargetVideo();
        const listPlayerLink = listItem.querySelector('.list-player-link');

        if (!targetVideo || !listPlayerLink) {
            this.state.isAutoPlaying = false;
            this._hideFixedContainer();
            return;
        }

        const newSrc = listPlayerLink.href || listPlayerLink.getAttribute('href') || '';
        const videoSource = targetVideo.querySelector('source');

        if (!newSrc || !videoSource) {
            this.state.isAutoPlaying = false;
            this._hideFixedContainer();
            return;
        }

        this.state.isLoadingForPlay = true;
        targetVideo.pause();
        targetVideo.currentTime = 0;
        videoSource.src = newSrc;
        targetVideo.load();

        if (this.state.loadingAnimationTimeout) {
            clearTimeout(this.state.loadingAnimationTimeout);
        }
        this.state.loadingAnimationTimeout = setTimeout(() => {
            if (this.state.isLoadingForPlay) {
                this.showLoadingAnimation();
            }
        }, 500);

        const onVideoReady = () => {
            if (this.state.loadingAnimationTimeout) {
                clearTimeout(this.state.loadingAnimationTimeout);
                this.state.loadingAnimationTimeout = null;
            }

            this.state.isLoadingForPlay = false;
            this.hideLoadingAnimation();

            targetVideo.play().then(() => {
                this.hideMainPoster();
                this.state.isAutoPlaying = false;

                const playBlock = document.querySelector('.play-block');
                if (playBlock) {
                    playBlock.style.transform = 'translateY(110%)';
                }

                const playBtnInner = this.el?.playBtn?.querySelector('.player-button-inner');
                if (playBtnInner) this._animateElement(playBtnInner, 100);
            }).catch(() => {
                this.state.isAutoPlaying = false;
            });
        };

        const onVideoError = () => {
            if (this.state.loadingAnimationTimeout) {
                clearTimeout(this.state.loadingAnimationTimeout);
                this.state.loadingAnimationTimeout = null;
            }
            this.state.isLoadingForPlay = false;
            this.state.isAutoPlaying = false;
            this.hideLoadingAnimation();
            this._hideFixedContainer();
        };

        targetVideo.addEventListener('canplay', onVideoReady, { once: true });
        targetVideo.addEventListener('error', onVideoError, { once: true });

        this.updateTotalTimeFromActiveSlide();
    },

    _hideFixedContainer() {
        if (this.state.fixedContainer && window.gsap) {
            gsap.to(this.state.fixedContainer, {
                opacity: 0,
                pointerEvents: 'none',
                duration: 0.3,
                ease: 'power2.out'
            });
        } else if (this.state.fixedContainer) {
            this.state.fixedContainer.style.opacity = '0';
            this.state.fixedContainer.style.pointerEvents = 'none';
        }
    },

    _setupAllPreviewVideos() {
        const mainPoster = this.getMainPoster();
        const leftPoster = this.getLeftPreviewPoster();
        const rightPoster = this.getRightPreviewPoster();

        const currentSrc = this._getCurrentPreviewSrc();
        const adjacentSrcs = this._getAdjacentPreviewSrcs();

        if (mainPoster && currentSrc) {
            this._setPreviewVideoSrc(mainPoster, currentSrc);
            mainPoster.style.display = 'block';
            mainPoster.style.zIndex = '5';
            this.state.currentMainPoster = mainPoster;
        }

        if (leftPoster && adjacentSrcs.prev) {
            this._setPreviewVideoSrc(leftPoster, adjacentSrcs.prev);
        }

        if (rightPoster && adjacentSrcs.next) {
            this._setPreviewVideoSrc(rightPoster, adjacentSrcs.next);
        }
    },

    _stopAllBackgroundVideos(resetTime = true) {
        const backgroundVideos = document.querySelectorAll('.background-project-video');
        backgroundVideos.forEach(video => {
            video.pause();
            if (resetTime) {
                video.currentTime = 0;
            }
        });

        const playerVideos = document.querySelectorAll('.player-video');
        playerVideos.forEach(video => {
            video.pause();
            if (resetTime) {
                video.currentTime = 0;
            }
        });
    },

    _ensurePlayerVideoMatchesActiveSlide() {
        if (!ProjectApp.swiperModule?.swiper) return;

        const swiper = ProjectApp.swiperModule.swiper;
        const slides = ProjectApp.swiperModule._getOriginalSlides(swiper);
        const currentIdx = ProjectApp.swiperModule._getActiveDataIndex(swiper);

        const activeSlide = slides.find(sl =>
            sl.getAttribute('data-swiper-slide-index') === String(currentIdx)
        );

        if (!activeSlide) return;

        const playerLink = activeSlide.querySelector('.player-link');
        const videoLink = activeSlide.querySelector('.video-link');
        const highQualitySrc = playerLink?.href || playerLink?.getAttribute('href') || '';
        const previewSrc = videoLink?.href || videoLink?.getAttribute('href') || '';

        const targetBlock = document.querySelector('.player-video-block.is--target');
        const playerVideo = targetBlock?.querySelector('.player-video');
        const playerSource = playerVideo?.querySelector('source');

        if (playerSource && previewSrc) {
            const currentSrc = playerSource.src || '';
            const currentPath = currentSrc.split('/').pop();
            const newPath = previewSrc.split('/').pop();

            if (currentPath !== newPath) {
                playerVideo.pause();
                playerVideo.currentTime = 0;
                playerSource.src = previewSrc;
                playerVideo.load();

                this.el.video = playerVideo;
            }
        } else if (playerVideo) {
            this.el.video = playerVideo;
        }
    },

    _initCursorPlay() {
        const cursorPlay = document.querySelector('.cursor-block_play');
        if (!cursorPlay) return;
        cursorPlay.style.opacity = '0';
        cursorPlay.style.willChange = 'transform, opacity';
    },

    _updateCursorPosition() {
        const cursorPlay = document.querySelector('.cursor-block_play');
        if (!cursorPlay) return;

        const state = this.state.cursorPlay;

        if (!state.isVisible) {
            state.animationFrame = null;
            return;
        }

        state.currentX += (state.targetX - state.currentX) * 0.15;
        state.currentY += (state.targetY - state.currentY) * 0.15;

        cursorPlay.style.transform = `translate(calc(-50% + ${state.currentX}px), calc(-50% + ${state.currentY}px))`;

        state.animationFrame = requestAnimationFrame(() => this._updateCursorPosition());
    },

    _showCursorPlay() {
        const cursorPlay = document.querySelector('.cursor-block_play');
        if (!cursorPlay) return;

        this._initCursorPlay();

        if (this._hasGSAP()) {
            gsap.to(cursorPlay, { opacity: 1, duration: 0.3 });
        } else {
            cursorPlay.style.transition = 'opacity 0.3s ease';
            cursorPlay.style.opacity = '1';
        }

        if (!this.state.cursorPlay.animationFrame) {
            this.state.cursorPlay.animationFrame = requestAnimationFrame(() => this._updateCursorPosition());
        }
    },

    _hideCursorPlay() {
        const cursorPlay = document.querySelector('.cursor-block_play');
        if (!cursorPlay) return;

        this.state.cursorPlay.isVisible = false;

        if (this.state.cursorPlay.animationFrame) {
            cancelAnimationFrame(this.state.cursorPlay.animationFrame);
            this.state.cursorPlay.animationFrame = null;
        }

        if (this._hasGSAP()) {
            gsap.to(cursorPlay, { opacity: 0, duration: 0.3 });
        } else {
            cursorPlay.style.transition = 'opacity 0.3s ease';
            cursorPlay.style.opacity = '0';
        }
    },

    _ensureTargetBlockVisible() {
        const playerBlocks = document.querySelectorAll('.player-video-block');

        if (this._hasGSAP()) {
            playerBlocks.forEach(block => {
                gsap.killTweensOf(block);
                const video = block.querySelector('.player-video');
                if (video) gsap.killTweensOf(video);
            });
        }

        let blockWithSrc = null;
        let blockWithoutSrc = null;

        playerBlocks.forEach(block => {
            const video = block.querySelector('.player-video');
            const source = video?.querySelector('source');
            const hasSrc = source && source.src && source.src !== '' && !source.src.endsWith('/');

            if (hasSrc) {
                blockWithSrc = block;
            } else {
                blockWithoutSrc = block;
            }
        });

        let visibleBlock = blockWithSrc;
        let hiddenBlock = blockWithoutSrc;

        if (!visibleBlock || (blockWithSrc && blockWithoutSrc)) {
            visibleBlock = null;
            hiddenBlock = null;

            playerBlocks.forEach(block => {
                const zIndex = parseInt(block.style.zIndex) || 1;
                const clipPath = block.style.clipPath || '';
                const isVisible = zIndex >= 2 || clipPath.includes('0% 0%, 100% 0%');

                if (isVisible && !visibleBlock) {
                    visibleBlock = block;
                } else {
                    hiddenBlock = block;
                }
            });
        }

        playerBlocks.forEach(block => block.classList.remove('is--target'));

        if (visibleBlock) {
            visibleBlock.classList.add('is--target');
            visibleBlock.style.zIndex = '2';
            visibleBlock.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';

            const video = visibleBlock.querySelector('.player-video');
            if (video) this.el.video = video;
        }

        if (hiddenBlock) {
            hiddenBlock.style.zIndex = '1';
            hiddenBlock.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
        }
    },

    _syncBackgroundVideosToActiveSlide() {
        if (this.state.isFromList) return;
        if (!ProjectApp.swiperModule?.swiper) return;

        const swiper = ProjectApp.swiperModule.swiper;
        const slides = ProjectApp.swiperModule._getOriginalSlides(swiper);
        const currentIdx = ProjectApp.swiperModule._getActiveDataIndex(swiper);

        const activeSlide = slides.find(sl =>
            sl.getAttribute('data-swiper-slide-index') === String(currentIdx)
        );

        const videoLink = activeSlide?.querySelector('.video-link');
        const activeUrl = videoLink?.href || videoLink?.getAttribute('href') || '';

        if (!activeUrl) return;

        const backgroundVideos = document.querySelectorAll('.background-project-video');
        const playerBlocks = document.querySelectorAll('.player-video-block');

        const resumeTime = this.state.savedVideoTime || 0;

        backgroundVideos.forEach((video, i) => {
            const source = video.querySelector('source');
            if (i === 0) {
                video.style.zIndex = '2';
                video.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
                if (source && source.src !== activeUrl) {
                    source.src = activeUrl;
                    video.load();
                    video.addEventListener('loadedmetadata', () => {
                        video.currentTime = resumeTime;
                    }, { once: true });
                } else {
                    video.currentTime = resumeTime;
                }
                video.play().catch(() => {});
            } else {
                video.style.zIndex = '1';
                video.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
                video.pause();
                video.currentTime = 0;
            }
        });

        playerBlocks.forEach((block, i) => {
            const video = block.querySelector('.player-video');
            const source = video?.querySelector('source');

            if (i === 0) {
                block.style.zIndex = '2';
                block.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
                if (video) {
                    video.style.clipPath = '';
                    video.loop = true;
                    video.muted = true;
                }

                if (source && source.src !== activeUrl) {
                    source.src = activeUrl;
                    video.load();
                    video.addEventListener('loadedmetadata', () => {
                        video.currentTime = resumeTime;
                    }, { once: true });
                } else if (video) {
                    video.currentTime = resumeTime;
                }
                video?.play().catch(() => {});
            } else {
                block.style.zIndex = '1';
                block.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
                if (video) video.style.clipPath = '';

                video?.pause();
                if (video) video.currentTime = 0;
            }
        });
    },

    _updatePlayerVideoFromListItem(listItem) {
        if (!listItem) return;

        const listPlayerLink = listItem.querySelector('.list-player-link');
        const highQualitySrc = listPlayerLink?.href || listPlayerLink?.getAttribute('href') || '';

        if (!highQualitySrc) return;

        const playerBlocks = document.querySelectorAll('.player-video-block');
        if (playerBlocks.length < 2) return;

        const block1 = playerBlocks[0];
        const block2 = playerBlocks[1];
        const video1 = block1.querySelector('.player-video');
        const video2 = block2.querySelector('.player-video');

        if (!video1 || !video2) return;

        const z1 = parseInt(block1.style.zIndex) || 2;
        const z2 = parseInt(block2.style.zIndex) || 1;

        const activeBlock = z1 > z2 ? block1 : block2;
        const transitionBlock = z1 > z2 ? block2 : block1;
        const activeVideo = z1 > z2 ? video1 : video2;
        const transitionVideo = z1 > z2 ? video2 : video1;
        const transitionSource = transitionVideo.querySelector('source');

        if (transitionSource) {
            transitionVideo.pause();
            transitionVideo.currentTime = 0;
            transitionVideo.setAttribute('preload', 'metadata');
            transitionVideo.removeAttribute('loop');
            transitionVideo.removeAttribute('autoplay');
            transitionVideo.muted = false;
            transitionSource.src = highQualitySrc;
            transitionVideo.load();

            transitionVideo.addEventListener('loadeddata', () => {
                transitionVideo.pause();
            }, { once: true });

            transitionBlock.style.zIndex = '3';
            transitionBlock.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

            if (this._hasGSAP()) {
                gsap.killTweensOf(transitionBlock);
                gsap.killTweensOf(activeBlock);

                gsap.to(transitionBlock, {
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                    duration: 1.35,
                    ease: 'transitionEase',
                    onComplete: () => {
                       transitionBlock.style.zIndex = '2';
                       activeBlock.style.zIndex = '1';
                       activeBlock.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

                        playerBlocks.forEach(b => b.classList.remove('is--target'));
                        transitionBlock.classList.add('is--target');

                        activeVideo.pause();
                        activeVideo.currentTime = 0;

                        transitionVideo.pause();
                    }
                });
            } else {
                transitionBlock.style.transition = 'clip-path 1.35s cubic-bezier(0.75, 0.00, 0.00, 1.00)';
                transitionBlock.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';

                setTimeout(() => {
                    transitionBlock.style.zIndex = '2';
                    activeBlock.style.zIndex = '1';
                    activeBlock.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

                    playerBlocks.forEach(b => b.classList.remove('is--target'));
                    transitionBlock.classList.add('is--target');

                    activeVideo.pause();
                    activeVideo.currentTime = 0;
                }, 1350);
            }
        }
    },

    showPreviewVideo(direction) {
    if (this.state.previewHoverDisabled || this.state.isTransitioning) return;

    if (this.state.hidePreviewTimeout) {
        clearTimeout(this.state.hidePreviewTimeout);
        this.state.hidePreviewTimeout = null;
    }

    const leftPoster = this.getLeftPreviewPoster();
    const rightPoster = this.getRightPreviewPoster();

    if (!leftPoster || !rightPoster) return;

    const [targetPoster, otherPoster] = direction === 'prev'
        ? [leftPoster, rightPoster]
        : [rightPoster, leftPoster];

    const source = targetPoster.querySelector('source');
    const hasSrc = source?.src && source.src !== '' && !source.src.endsWith('/');

    if (hasSrc) {
        targetPoster.style.display = 'block';
        targetPoster.classList.add('is--visible');
        targetPoster.currentTime = 0;
        targetPoster.play().catch(() => {});

        setTimeout(() => {
            if (!this.state.isTransitioning) {
                targetPoster.style.zIndex = '10';
            }
        }, 50);

        otherPoster.classList.remove('is--visible');
        otherPoster.style.zIndex = '1';
        otherPoster.pause();
    }
},

    hidePreviewVideo() {
        if (this.state.hidePreviewTimeout) clearTimeout(this.state.hidePreviewTimeout);

        const leftPoster = this.getLeftPreviewPoster();
        const rightPoster = this.getRightPreviewPoster();

        [leftPoster, rightPoster].forEach(p => {
            if (p) {
                p.classList.remove('is--visible');
                p.pause();
            }
        });

        this.state.hidePreviewTimeout = setTimeout(() => {
            [leftPoster, rightPoster].forEach(p => {
                if (p) {
                    p.style.zIndex = '';
                    p.currentTime = 0;
                }
            });
        }, 1250);
    },

    hideMainPoster() {
        const mainPoster = this.getMainPoster();
        if (mainPoster) {
            mainPoster.style.display = 'none';
            mainPoster.pause();
            mainPoster.currentTime = 0;
            const source = mainPoster.querySelector('source');
            if (source) source.src = '';
        }

        if (this.state.currentMainPoster && this.state.currentMainPoster !== mainPoster) {
            this.state.currentMainPoster.style.display = 'none';
            this.state.currentMainPoster.pause();
            if (this.state.currentMainPoster.currentTime) {
                this.state.currentMainPoster.currentTime = 0;
            }
        }

        this.state.currentMainPoster = null;
    },

    transitionToNewVideo(direction, callback) {
        const mainPoster = this.getMainPoster();
        const leftPoster = this.getLeftPreviewPoster();
        const rightPoster = this.getRightPreviewPoster();

        if (!mainPoster || !leftPoster || !rightPoster) {
            callback?.();
            return;
        }

        if (this.state.currentMainPoster) {
            this.state.currentMainPoster.style.display = 'none';
            this.state.currentMainPoster.src = '';
        }

        const previewPoster = direction === 'prev' ? leftPoster : rightPoster;
        const otherPreview = direction === 'prev' ? rightPoster : leftPoster;

        [leftPoster, rightPoster].forEach(p => p.classList.remove('is--visible'));

        setTimeout(() => {
            mainPoster.src = previewPoster.src || '';
            mainPoster.style.display = mainPoster.src ? 'block' : 'none';
            mainPoster.style.zIndex = '5';

            previewPoster.style.display = 'none';
            this.state.currentMainPoster = mainPoster;

            otherPreview.classList.remove('is--visible');

            callback?.();
        }, 1250);
    },

    cyclePostersForPrev(immediate = false) {
        const mainPoster = this.getMainPoster();
        const leftPoster = this.getLeftPreviewPoster();
        const rightPoster = this.getRightPreviewPoster();

        if (!mainPoster || !leftPoster || !rightPoster) return;
				this.state.isUpdatingPosters = true;
        if (immediate) {
            leftPoster.classList.remove('is--visible', 'is--preview-left');
            rightPoster.classList.remove('is--visible', 'is--preview-right');

            setTimeout(() => {
                rightPoster.classList.add('is--preview-left');
                mainPoster.classList.add('is--preview-right');

                rightPoster.style.zIndex = '';
                mainPoster.style.zIndex = '';
                this.state.isUpdatingPosters = false;
            }, 1250);
        } else {
            leftPoster.classList.remove('is--visible');
            rightPoster.classList.remove('is--visible');

            setTimeout(() => {
                rightPoster.classList.remove('is--preview-right');
                leftPoster.classList.remove('is--preview-left');

                rightPoster.classList.add('is--preview-left');
                mainPoster.classList.add('is--preview-right');
                this.state.isUpdatingPosters = false;
            }, 1250);
        }
    },

    cyclePostersForNext(immediate = false) {
        const mainPoster = this.getMainPoster();
        const leftPoster = this.getLeftPreviewPoster();
        const rightPoster = this.getRightPreviewPoster();

        if (!mainPoster || !leftPoster || !rightPoster) return;
				this.state.isUpdatingPosters = true;
        if (immediate) {
            leftPoster.classList.remove('is--visible', 'is--preview-left');
            rightPoster.classList.remove('is--visible', 'is--preview-right');

            setTimeout(() => {
                leftPoster.classList.add('is--preview-right');
                mainPoster.classList.add('is--preview-left');

                leftPoster.style.zIndex = '';
                mainPoster.style.zIndex = '';
                this.state.isUpdatingPosters = false;
            }, 1250);
        } else {
            leftPoster.classList.remove('is--visible');
            rightPoster.classList.remove('is--visible');

            setTimeout(() => {
                leftPoster.classList.remove('is--preview-left');
                rightPoster.classList.remove('is--preview-right');

                leftPoster.classList.add('is--preview-right');
                mainPoster.classList.add('is--preview-left');
                this.state.isUpdatingPosters = false;
            }, 1250);
        }
    },

    showLoadingAnimation() {
        const loadingText = this.el.loadingText;
        if (!loadingText) return;

        if (this._hasSplitType() && this._hasGSAP()) {
            loadingText.style.opacity = '1';

            let chars = loadingText.querySelectorAll('.char');
            if (!chars.length) {
                const split = new SplitType(loadingText, { types: 'chars' });
                chars = split.chars || [];
            }

            if (chars.length) {
                chars.forEach((char, index) => {
                    const fromBottom = index % 2 === 0;
                    gsap.set(char, { yPercent: fromBottom ? 100 : -100 });
                });

                const timeline = gsap.timeline();
                chars.forEach((char, index) => {
                    timeline.to(
                        char,
                        { yPercent: 0, duration: 0.5, ease: "power2.out" },
                        index * 0.1
                    );
                });

                setTimeout(() => {
                    this.startLoadingLoop(Array.from(chars));
                }, 1800);
            }
        } else if (loadingText) {
            loadingText.style.opacity = '1';
        }
    },

    hideLoadingAnimation() {
        if (this.state.loadingLoopTimeline) {
            this.state.loadingLoopTimeline.kill();
            this.state.loadingLoopTimeline = null;
        }

        const loadingText = this.el.loadingText;
        if (!loadingText) return;

        const duplicates = loadingText.querySelectorAll('.char');
        duplicates.forEach(dup => {
            if (dup.style.position === 'absolute') {
                dup.remove();
            }
        });

        if (this._hasGSAP()) {
            gsap.to(loadingText, { opacity: 0, duration: 0.3 });
        } else {
            loadingText.style.opacity = '0';
        }
    },

    startLoadingLoop(chars) {
        if (!chars || !chars.length || !this._hasGSAP()) return;

        if (this.state.loadingLoopTimeline) {
            this.state.loadingLoopTimeline.kill();
        }

        const loadingText = this.el.loadingText;
        if (!loadingText) return;

        this.state.loadingLoopTimeline = gsap.timeline({
            repeat: -1,
            repeatDelay: 0.8
        });

        chars.forEach((char, index) => {
            const fromBottom = index % 2 === 0;
            this.state.loadingLoopTimeline.add(() => {
                const rect = char.getBoundingClientRect();
                const parentRect = loadingText.getBoundingClientRect();
                const charLeft = rect.left - parentRect.left;
                const charWidth = rect.width;

                const duplicate = char.cloneNode(true);
                duplicate.style.position = 'absolute';
                duplicate.style.left = charLeft + 'px';
                duplicate.style.top = '0';
                duplicate.style.width = charWidth + 'px';
                loadingText.appendChild(duplicate);

                gsap.set(duplicate, { yPercent: fromBottom ? 100 : -100 });
                gsap.to(char, {
                    yPercent: fromBottom ? -100 : 100,
                    duration: 0.5,
                    ease: "power2.out"
                });
                gsap.to(duplicate, {
                    yPercent: 0,
                    duration: 0.5,
                    ease: "power2.out",
                    onComplete: () => {
                        gsap.set(char, { yPercent: 0 });
                        if (duplicate.parentElement) {
                            duplicate.remove();
                        }
                    }
                });
            }, index * 0.5);
        });
    },

    checkVideoReadyState() {
        return this.el?.video?.readyState >= 3;
    },

    isVideoBufferedEnough() {
        const video = this.el?.video;
        return video?.buffered.length && video.buffered.end(0) - video.currentTime > 5;
    },

		_disableNavButtons(duration = 1400) {
        this.state.navButtonsDisabled = true;
        this.state.previewHoverDisabled = true;

        const prevBtn = document.querySelector('[data-prev]');
        const nextBtn = document.querySelector('[data-next]');

        if (prevBtn) prevBtn.style.pointerEvents = 'none';
        if (nextBtn) nextBtn.style.pointerEvents = 'none';

        setTimeout(() => {
            this.state.navButtonsDisabled = false;
            this.state.previewHoverDisabled = false;
            if (prevBtn) prevBtn.style.pointerEvents = '';
            if (nextBtn) nextBtn.style.pointerEvents = '';
        }, duration);
    }
};
