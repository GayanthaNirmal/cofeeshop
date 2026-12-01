/* Work Page - JavaScript block 11
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

Object.assign(ProjectApp.playerModule, {
		_attachEventListeners() {
        if (this._eventsAttached) {
            return;
        }
        this._eventsAttached = true;
        const {
            videoSpacer,
            backBtn,
            playBtn,
            muteBtn,
            fullscreenBtn,
            playerBlock,
            progressBlock,
            video,
            infoBtn,
            infoCloseBtn,
            popupWrapper,
            playerMask,
            playerVideoWrap
        } = this.el;

				videoSpacer?.addEventListener('click', () => {
            this.initPlayerMode();
            this.transferContentFromActiveSlide();
            this._enterPlayerCommon({ fromList: false, autoPlay: true });
            this._loadAndAutoPlayVideo();
        });

        backBtn?.addEventListener('click', () => {
            this.state.isPlayerNavigation = false;
            this.state.isTransitioning = false;
            this.state.hasNavigated = false;
            this.state.hasPlayedVideo = false;

            if (this.state.activeVideo) {
                this.closePlayer();
            } else {
            
            		const allPlayerVideos = document.querySelectorAll('.player-video');
                allPlayerVideos.forEach(v => {
                    v.style.objectFit = 'cover';
                });

                const playerVideo = document.querySelector('.player-video-block.is--target .player-video') || video;
                if (playerVideo && playerVideo.currentTime > 0) {
                    this.state.savedVideoTime = playerVideo.currentTime;
                }

                [playerMask].forEach(el => el && (el.classList.remove('is--full'), el.classList.remove('is--large')));
                playerVideo?.pause();
                this.initLoopMode();
                ['footer', 'background-decor'].forEach(sel => {
                    const el = document.querySelector(`.${sel}`);
                    if (el) el.style.opacity = '1';
                });
                setTimeout(() => {
                    document.querySelectorAll('.player-video-block').forEach(block => block.classList.remove('is--full'));
                }, 600);
                const playBlock = document.querySelector('.play-block');
                if (playBlock) {
                    playBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
                    playBlock.style.transform = 'translateY(105%)';
                }

                this._syncBackgroundVideosToActiveSlide();

                this.state.savedVideoTime = 0;

                setTimeout(() => {
                    if (ProjectApp.swiperModule?.swiper && ProjectApp.swiperModule.updatePreviews) {
                        ProjectApp.swiperModule.updatePreviews(ProjectApp.swiperModule.swiper, 'next');
                    }
                }, 700);
            }
        });

        const playBlock = document.querySelector('.play-block');
        [playBlock, playerBlock].forEach(block => {
            block?.addEventListener('click', (e) => {
                if (!playerMask?.classList.contains('is--full')) return;
                if (block === playerBlock && e.target.closest('[data-play], [data-mute], [data-fullscreen], [data-prev], [data-next], [data-info], .player-line-wrap, .play-block')) return;

                e.stopPropagation();

                if (this.state.playPauseCooldown || this.state.isLoadingForPlay) {
                    return;
                }

                const targetVideo = this._getTargetVideo();

                if (this.state.isLoadingForPlay) {
                    this.state.isLoadingForPlay = false;
                    this.pauseVideo();
                    return;
                }

                this.state.playPauseCooldown = true;
                setTimeout(() => { this.state.playPauseCooldown = false; }, 300);

                targetVideo?.paused ? this.playVideo() : this.pauseVideo();
            });
        });

        playBtn?.addEventListener('click', (e) => {
            e.stopPropagation();

    				if (this.state.playPauseCooldown || this.state.isLoadingForPlay) return;

            const targetVideo = this._getTargetVideo();

            this.state.playPauseCooldown = true;
            setTimeout(() => { this.state.playPauseCooldown = false; }, 300);

            targetVideo?.paused ? this.playVideo() : this.pauseVideo();
        });

       muteBtn?.addEventListener('click', () => {
    				const targetVideo = this._getTargetVideo();

            if (targetVideo) {
                targetVideo.muted = !targetVideo.muted;
                const muteBtnInner = muteBtn.querySelector('.player-button-inner');
                if (muteBtnInner) this._animateElement(muteBtnInner, targetVideo.muted ? 100 : 0);
            }
        });

        const [prevBtn, nextBtn] = ['[data-prev]', '[data-next]'].map(sel => document.querySelector(sel));

        if (prevBtn) {
            if (window.innerWidth > 991) {
                prevBtn.addEventListener('mouseenter', () => this.showPreviewVideo('prev'));
                prevBtn.addEventListener('mouseleave', () => this.hidePreviewVideo());
            }
            prevBtn.addEventListener('click', () => this.navigatePrev());
        }

        if (nextBtn) {
            if (window.innerWidth > 991) {
                nextBtn.addEventListener('mouseenter', () => this.showPreviewVideo('next'));
                nextBtn.addEventListener('mouseleave', () => this.hidePreviewVideo());
            }
            nextBtn.addEventListener('click', () => this.navigateNext());
        }

        fullscreenBtn?.addEventListener('click', () => {
            const playerWrap = document.querySelector('.player-video-wrap') || playerVideoWrap;
            const isFullscreen = !!document.fullscreenElement;
            const methods = isFullscreen
                ? ['exitFullscreen', 'webkitExitFullscreen', 'msExitFullscreen']
                : ['requestFullscreen', 'webkitRequestFullscreen', 'msRequestFullscreen'];
            const target = isFullscreen ? document : playerWrap;
            methods.find(method => target[method] && target[method]());
        });  

        playerMask?.addEventListener('mousemove', () => {
            if (playerMask.classList.contains('is--full')) {
                this._resetControlsTimer();
            }
        });

        playerMask?.addEventListener('click', () => {
            if (playerMask.classList.contains('is--full')) {
                this._resetControlsTimer();
            }
        });

        if (infoBtn && popupWrapper) {
            [infoBtn, infoCloseBtn].forEach((btn, isClose) => {
                btn?.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const clipPath = isClose ? 'inset(0 0 0 100%)' : 'inset(0 0 0 0%)';

                    if (isClose) {
                        popupWrapper.classList.remove('is--open');
                        this._hideCursorPlay();
                    } else {
                        popupWrapper.classList.add('is--open');
                        this._initCursorPlay();
                    }

                    if (this._hasGSAP()) {
                        gsap.to(popupWrapper, { clipPath, duration: 0.6, ease: "headingHoverEase" });
                    } else {
                        popupWrapper.style.transition = 'clip-path 0.6s cubic-bezier(0.75, 0, 0.25, 1)';
                        popupWrapper.style.clipPath = clipPath;
                    }
                });
            });

            document.addEventListener('mousemove', (e) => {
                if (!popupWrapper.classList.contains('is--open')) return;

                const cursorPlay = document.querySelector('.cursor-block_play');
                if (!cursorPlay) return;

                const state = this.state.cursorPlay;

                const popupRect = popupWrapper.getBoundingClientRect();
                const isOutside = e.clientX < popupRect.left || 
                                  e.clientX > popupRect.right || 
                                  e.clientY < popupRect.top || 
                                  e.clientY > popupRect.bottom;

                if (isOutside) {
                    if (!state.isVisible) {
                        state.currentX = e.clientX;
                        state.currentY = e.clientY;
                        state.targetX = e.clientX;
                        state.targetY = e.clientY;

                        cursorPlay.style.transform = `translate(calc(-50% + ${state.currentX}px), calc(-50% + ${state.currentY}px))`;

                        state.isVisible = true;
                        this._showCursorPlay();
                    } else {
                        state.targetX = e.clientX;
                        state.targetY = e.clientY;
                    }
                } else {
                    if (state.isVisible) {
                        state.isVisible = false;
                        if (this._hasGSAP()) {
                            gsap.to(cursorPlay, { opacity: 0, duration: 0.3 });
                        } else {
                            cursorPlay.style.opacity = '0';
                        }
                    }
                }
            });

            document.addEventListener('click', (e) => {
                if (!popupWrapper.classList.contains('is--open')) return;
                if (!popupWrapper.contains(e.target)) {
                    e.stopPropagation();
                    e.stopImmediatePropagation();
                    popupWrapper.classList.remove('is--open');
                    this._hideCursorPlay();
                    if (this._hasGSAP()) {
                        gsap.to(popupWrapper, { clipPath: 'inset(0 0 0 100%)', duration: 0.6, ease: "headingHoverEase" });
                    } else {
                        popupWrapper.style.transition = 'clip-path 0.6s cubic-bezier(0.75, 0, 0.25, 1)';
                        popupWrapper.style.clipPath = 'inset(0 0 0 100%)';
                    }
                }
            }, true);
        }

        const setupVideoEvents = (videoEl) => {
            if (!videoEl || videoEl._playerEventsAttached) return;
            videoEl._playerEventsAttached = true;

             videoEl.addEventListener('timeupdate', () => {
                const targetVideo = this._getTargetVideo();

                if (videoEl !== targetVideo) return;

                if (!this.state.hasPlayedVideo) return;

                if (!videoEl.duration) return;
                const progress = (videoEl.currentTime / videoEl.duration) * 100;
                if (this.el.progressBlock) this.el.progressBlock.style.width = `${progress}%`;
                if (this.el.currentTimeEl) {
                    this.el.currentTimeEl.textContent = this._formatTime(videoEl.currentTime);
                }
            });

            videoEl.addEventListener('loadedmetadata', () => {
                const targetVideo = this._getTargetVideo();

                if (videoEl !== targetVideo) return;
                
    						if (!this.state.hasPlayedVideo) return;

                if (this.el.totalTimeEl) {
                    this.el.totalTimeEl.textContent = this._formatTime(videoEl.duration);
                }
            });

            videoEl.addEventListener('ended', () => {
                const targetVideo = this._getTargetVideo();

                if (videoEl !== targetVideo) return;

                const playBtnInner = this.el.playBtn?.querySelector('.player-button-inner');
                if (playBtnInner) this._setElementPosition(playBtnInner, 0);

                const pBlock = document.querySelector('.play-block');
                if (pBlock) {
                    pBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
                    pBlock.style.transform = 'translateY(0%)';
                }
            });

            videoEl.addEventListener('playing', () => {
                const targetVideo = this._getTargetVideo();
                if (videoEl !== targetVideo) return;

                this.hideLoadingAnimation();
                this.hideMainPoster();
            });

            videoEl.addEventListener('play', () => {
                const targetVideo = this._getTargetVideo();
                if (videoEl !== targetVideo) return;

                const playBtnInner = this.el.playBtn?.querySelector('.player-button-inner');
                if (playBtnInner) this._animateElement(playBtnInner, 100);

                const pBlock = document.querySelector('.play-block');
                if (pBlock) {
                    pBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
                    pBlock.style.transform = 'translateY(110%)';
                }
            });

            videoEl.addEventListener('pause', () => {
                const targetVideo = this._getTargetVideo();
                if (videoEl !== targetVideo) return;

                if (this.state.isTransitioning) return;

                const playBtnInner = this.el.playBtn?.querySelector('.player-button-inner');
                if (playBtnInner) this._animateElement(playBtnInner, 0);

                const pBlock = document.querySelector('.play-block');
                if (pBlock && this.el.playerMask?.classList.contains('is--full')) {
                    pBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
                    pBlock.style.transform = 'translateY(0%)';
                }
            });
        };

        document.querySelectorAll('.player-video').forEach(v => setupVideoEvents(v));

        const timelineWrap = progressBlock?.parentElement;
        if (timelineWrap) {
            const handleTimelineClick = (e) => {
                const targetVideo = this._getTargetVideo();

                if (!targetVideo?.duration) return;

                const rect = timelineWrap.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const newTime = (clickX / rect.width) * targetVideo.duration;

                targetVideo.currentTime = Math.max(0, Math.min(newTime, targetVideo.duration));

                const progress = (targetVideo.currentTime / targetVideo.duration) * 100;
                if (this.el.progressBlock) this.el.progressBlock.style.width = `${progress}%`;
                if (this.el.currentTimeEl) this.el.currentTimeEl.textContent = this._formatTime(targetVideo.currentTime);
            };

            timelineWrap.addEventListener('click', handleTimelineClick);

            const expandedHitArea = document.createElement('div');
            expandedHitArea.style.cssText = `
                position: absolute;
                left: 0;
                right: 0;
                top: -5px;
                bottom: -5px;
                cursor: pointer;
                z-index: 5;
            `;

            const computedStyle = window.getComputedStyle(timelineWrap);
            if (computedStyle.position === 'static') {
                timelineWrap.style.position = 'relative';
            }

            timelineWrap.appendChild(expandedHitArea);

            expandedHitArea.addEventListener('click', (e) => {
                e.stopPropagation();
                const rect = timelineWrap.getBoundingClientRect();
                const clickX = e.clientX - rect.left;

                const targetVideo = this._getTargetVideo();

                if (!targetVideo?.duration) return;

                const newTime = (clickX / rect.width) * targetVideo.duration;
                targetVideo.currentTime = Math.max(0, Math.min(newTime, targetVideo.duration));

                const progress = (targetVideo.currentTime / targetVideo.duration) * 100;
                if (this.el.progressBlock) this.el.progressBlock.style.width = `${progress}%`;
                if (this.el.currentTimeEl) this.el.currentTimeEl.textContent = this._formatTime(targetVideo.currentTime);
            });
        }

        const keyMap = {
            ArrowLeft: () => prevBtn?.click(),
            ArrowRight: () => nextBtn?.click(),
            ' ': () => playBtn?.click(),
            Spacebar: () => playBtn?.click(),
            m: () => muteBtn?.click(),
            M: () => muteBtn?.click(),
            f: () => fullscreenBtn?.click(),
            F: () => fullscreenBtn?.click(),
            Escape: () => backBtn?.click()
        };

        document.addEventListener('keydown', (e) => {
            if (!playerMask?.classList.contains('is--full')) return;
            const action = keyMap[e.key];
            if (action) {
                e.preventDefault();
                action();
            }
        });
    },

    _waitForDependencies(callback) {
        let attempts = 0;
        const maxAttempts = 50;
        const check = () => {
            attempts++;
            if (typeof gsap !== 'undefined' && typeof SplitType !== 'undefined') {
                callback();
            } else if (attempts < maxAttempts) {
                setTimeout(check, 100);
            } else {
                callback(true);
            }
        };
        check();
    },

    _cacheElements() {
        this.el.playerMask = document.querySelector('.player-mask');
        this.el.videoSpacer = document.querySelector('.video-spacer');
        this.el.playerVideoWrap = document.querySelector('.player-video-wrap');
        this.el.playerBlock = document.querySelector('.player-block');
        this.el.backBtn = document.querySelector('[back]');
        this.el.video = document.querySelector('.player-video');
        this.el.playBtn = document.querySelector('[data-play]');
        this.el.muteBtn = document.querySelector('[data-mute]');
        this.el.fullscreenBtn = document.querySelector('[data-fullscreen]');
        this.el.progressBlock = document.querySelector('.player-line-block');
        this.el.currentTimeEl = document.querySelector('[data-time-current]');
        this.el.totalTimeEl = document.querySelector('[data-time-total]');
        this.el.radialGradient = document.querySelector('.radial-gradient');
        this.el.infoBtn = document.querySelector('[data-info]');
        this.el.infoCloseBtn = document.querySelector('[data-info-close]');
        this.el.popupWrapper = document.querySelector('.popup-wrapper');
        this.el.playBlock = document.querySelector('.play-block');
        this.el.loadingText = document.querySelector('.loading-text');
    },

    init() {
        this._waitForDependencies((limited) => {
            this._cacheElements();

            if (!this.el.video || !this.el.videoSpacer || !this.el.playerMask) return;

            this.state.limited = limited;

            if (this.el.popupWrapper) {
                this._hasGSAP()
                    ? gsap.set(this.el.popupWrapper, { clipPath: 'inset(0 0 0 100%)' })
                    : this.el.popupWrapper.style.clipPath = 'inset(0 0 0 100%)';
            }

            const mainPoster = this.getMainPoster();
            const leftPoster = this.getLeftPreviewPoster();
            const rightPoster = this.getRightPreviewPoster();

            [mainPoster, leftPoster, rightPoster].forEach(poster => {
                if (poster) {
                    poster.style.display = poster === mainPoster ? 'none' : '';
                    poster.pause?.();
                    if (poster.currentTime) poster.currentTime = 0;
                    const source = poster.querySelector?.('source');
                    if (source) {
                        source.src = '';
                    } else if (poster.src !== undefined) {
                        poster.src = '';
                    }
                }
            });

            if (this.el.loadingText) {
                this.el.loadingText.style.opacity = '0';
                if (this._hasSplitType() && this._hasGSAP()) {
                    const chars = new SplitType(this.el.loadingText, { types: 'chars' }).chars || [];
                    chars.forEach((char, i) => this._setElementPosition(char, i % 2 === 0 ? 100 : -100));
                }
            }

            this.initFixedContainer();
            this._attachEventListeners();
            this.initLoopMode();
        });
    },

    _initListScrollVideoChange() {
        if (window.innerWidth > 991) return;

        const projectList = document.querySelector('.project-list');
        if (!projectList) return;

        if (this._listScrollHandler) {
            projectList.removeEventListener('scroll', this._listScrollHandler);
        }

        let hasScrolled = false;

        this._listScrollHandler = () => {
            if (!hasScrolled) {
                hasScrolled = true;
                setTimeout(() => {
                    this._setupListVideoObserver();
                }, 100);
            }
        };

        projectList.addEventListener('scroll', this._listScrollHandler, { passive: true });
    },

    _setupListVideoObserver() {
        const projectList = document.querySelector('.project-list');
        const backgroundVideo = document.querySelector('.background-project-video');

        if (!projectList || !backgroundVideo) return;

        if (this._listScrollObserver) {
            this._listScrollObserver.disconnect();
        }

        this._listScrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const listItem = entry.target;
                    const listVideo = listItem.querySelector('.list-video:not(.is--top)');
                    const videoSrc = listVideo?.src || listVideo?.querySelector('source')?.src || '';

                    if (!videoSrc) return;

                    const bgSource = backgroundVideo.querySelector('source');
                    const currentSrc = bgSource?.src || backgroundVideo.src || '';

                    const currentFile = currentSrc.split('/').pop()?.split('?')[0] || '';
                    const newFile = videoSrc.split('/').pop()?.split('?')[0] || '';

                    if (currentFile !== newFile) {
                        if (bgSource) {
                            bgSource.src = videoSrc;
                            backgroundVideo.load();
                        } else {
                            backgroundVideo.src = videoSrc;
                        }
                        backgroundVideo.play().catch(() => {});
                    }
                }
            });
        }, {
            root: projectList,
            rootMargin: '-50% 0px -50% 0px'
        });

        this._observeListItems();
    },

    _observeListItems() {
        if (!this._listScrollObserver) return;

        const projectItems = document.querySelectorAll('.project-list .project-item');
        projectItems.forEach(item => {
            if (!item._listVideoObserved) {
                this._listScrollObserver.observe(item);
                item._listVideoObserved = true;
            }
        });
    },

    _destroyListScrollVideoChange() {
        const projectList = document.querySelector('.project-list');

        if (this._listScrollHandler && projectList) {
            projectList.removeEventListener('scroll', this._listScrollHandler);
            this._listScrollHandler = null;
        }

        if (this._listScrollObserver) {
            this._listScrollObserver.disconnect();
            this._listScrollObserver = null;
        }

        const projectItems = document.querySelectorAll('.project-list .project-item');
        projectItems.forEach(item => {
            delete item._listVideoObserved;
        });
    }
});
