/* Archive Page - JavaScript block 9
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.archivePlayerModule = {
    state: {
        activeVideo: null,
        originalImage: null,
        originalArchiveItem: null,
        isFromArchive: false,
        isTransitioning: false,
        isLoadingForPlay: false,
        isAutoPlaying: false,
        loadingAnimationTimeout: null,
        navButtonsDisabled: false,
    },

    el: {
        playerMask: null,
        video: null,
        playBtn: null,
        muteBtn: null,
        fullscreenBtn: null,
        progressBlock: null,
        currentTimeEl: null,
        totalTimeEl: null,
        radialGradient: null,
        playBlock: null,
        loadingText: null,
        backBtn: null,
    },

    _hasGSAP: () => typeof window.gsap !== 'undefined',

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

    _getTargetVideo() {
        const targetFromBlock = document.querySelector('.player-video-block.is--target .player-video');
        if (targetFromBlock) return targetFromBlock;
        return this.el.video || document.querySelector('.player-video') || null;
    },

    _stopAllBackgroundVideos() {
        document.querySelectorAll('.player-video').forEach(video => {
            video.pause();
            video.currentTime = 0;
        });
    },

    _disableNavButtons(duration = 1400) {
        this.state.navButtonsDisabled = true;

        const prevBtn = document.querySelector('[data-prev]');
        const nextBtn = document.querySelector('[data-next]');

        if (prevBtn) prevBtn.style.pointerEvents = 'none';
        if (nextBtn) nextBtn.style.pointerEvents = 'none';

        setTimeout(() => {
            this.state.navButtonsDisabled = false;
            if (prevBtn) prevBtn.style.pointerEvents = '';
            if (nextBtn) nextBtn.style.pointerEvents = '';
        }, duration);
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
        }
    },

    expandFromArchive(archiveItem) {
        if (!archiveItem || this.state.activeVideo) return;

        const mobileImage = archiveItem.querySelector('.archive-image_mobile');
        if (!mobileImage) return;

        const imageRect = mobileImage.getBoundingClientRect();

        const playerMask = this.el.playerMask || document.querySelector('.player-mask');
        if (playerMask) {
            playerMask.style.setProperty('--start-top', imageRect.top + 'px');
            playerMask.style.setProperty('--start-left', imageRect.left + 'px');
            playerMask.style.setProperty('--start-width', imageRect.width + 'px');
            playerMask.style.setProperty('--start-height', imageRect.height + 'px');
            playerMask.classList.add('is--from-list');
        }

        this.state.originalImage = mobileImage;
        this.state.activeVideo = mobileImage;
        this.state.originalArchiveItem = archiveItem;
        this.state.isFromArchive = true;

        this._initPlayerFromArchiveItem(archiveItem);
    },

    _initPlayerFromArchiveItem(archiveItem) {
        if (!archiveItem) return;

        const playerMask = this.el.playerMask || document.querySelector('.player-mask');
        if (!playerMask) return;

        this._stopAllBackgroundVideos();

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
            playBlock.style.transform = 'translateY(110%)';
        }

        const allBlocks = document.querySelectorAll('.player-video-block');
        let targetPlayerVideoBlock = null;

        allBlocks.forEach((block, i) => {
            const video = block.querySelector('.player-video');

            if (this._hasGSAP()) {
                gsap.killTweensOf(block);
                if (video) gsap.killTweensOf(video);
            }

            if (video) {
                video.pause();
                video.currentTime = 0;
                const source = video.querySelector('source');
                if (source) source.src = '';
            }

            if (i === 0) {
                block.classList.add('is--target');
                block.style.zIndex = '2';
                block.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
                targetPlayerVideoBlock = block;
            } else {
                block.classList.remove('is--target');
                block.style.zIndex = '1';
                block.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
            }
        });

        targetPlayerVideoBlock?.classList.add('is--from-list');

        const listPlayerLink = archiveItem.querySelector('.list-player-link');

        if (listPlayerLink && targetPlayerVideoBlock) {
            const highQualitySrc = listPlayerLink.href || listPlayerLink.getAttribute('href') || '';

            const playerLink = document.querySelector('.player-link');
            if (playerLink) playerLink.href = highQualitySrc;

            const playerVideo = targetPlayerVideoBlock.querySelector('.player-video');
            if (playerVideo) {
                playerVideo.removeAttribute('loop');
                playerVideo.removeAttribute('muted');
                playerVideo.muted = false;
                playerVideo.currentTime = 0;
                this.el.video = playerVideo;
            }
        }

        const { progressBlock, currentTimeEl, playBtn, muteBtn } = this.el;

        if (progressBlock) progressBlock.style.width = '0%';
        if (currentTimeEl) currentTimeEl.textContent = '00:00';

        const playBtnInner = playBtn?.querySelector('.player-button-inner');
        if (playBtnInner) this._setElementPosition(playBtnInner, 0);

        const muteBtnInner = muteBtn?.querySelector('.player-button-inner');
        if (muteBtnInner) this._setElementPosition(muteBtnInner, 0);

        this._transferContentFromArchiveItem(archiveItem);
        this._setRadialGradientOpacity(1);
        this._loadAndAutoPlay(archiveItem);
    },

    _transferContentFromArchiveItem(archiveItem) {
        if (!archiveItem) return;

        const nameFromEls = archiveItem.querySelectorAll('[data-name-from]');
        const nameToEls = document.querySelectorAll('[data-name-to]');
        if (nameFromEls.length > 0 && nameToEls.length > 0) {
            const combinedName = nameFromEls.length >= 2
                ? `${nameFromEls[0].textContent.trim()}: ${nameFromEls[1].textContent.trim()}`
                : nameFromEls[0].textContent.trim();
            nameToEls.forEach(el => {
                el.innerHTML = '';
                el.textContent = combinedName;
            });
        }

        const categoryFrom = archiveItem.querySelector('[data-category-from]');
        const categoryToEls = document.querySelectorAll('[data-category-to]');
        if (categoryFrom && categoryToEls.length > 0) {
            categoryToEls.forEach(el => el.textContent = categoryFrom.textContent.trim());

            const infoBtn = document.querySelector('[data-info]');
            if (infoBtn) {
                const categoryText = categoryFrom.textContent.trim().toLowerCase();
                infoBtn.style.display = ['tv & film', 'tv film', 'tv-film'].includes(categoryText) ? '' : 'none';
            }
        }

        const typeFrom = archiveItem.querySelector('[data-type-from]');
        const typeToEls = document.querySelectorAll('[data-type-to]');
        if (typeFrom && typeToEls.length > 0) {
            typeToEls.forEach(el => el.textContent = typeFrom.textContent.trim());
        }

        if (ProjectApp.textStyling?.italicizeFirstLetters) {
            ProjectApp.textStyling.italicizeFirstLetters(['.player-top-inner .name-large'], { lettersOnly: true });
        }
    },

    _loadAndAutoPlay(archiveItem) {
        this.state.isAutoPlaying = true;

        const targetVideo = this._getTargetVideo();
        const listPlayerLink = archiveItem.querySelector('.list-player-link');

        if (!targetVideo || !listPlayerLink) {
            this.state.isAutoPlaying = false;
            return;
        }

        const newSrc = listPlayerLink.href || listPlayerLink.getAttribute('href') || '';
        const videoSource = targetVideo.querySelector('source');

        if (!newSrc || !videoSource) {
            this.state.isAutoPlaying = false;
            return;
        }

        this._setRadialGradientOpacity(1);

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
                this._showLoadingAnimation();
            }
        }, 500);

        const onVideoReady = () => {
            if (this.state.loadingAnimationTimeout) {
                clearTimeout(this.state.loadingAnimationTimeout);
                this.state.loadingAnimationTimeout = null;
            }

            this.state.isLoadingForPlay = false;
            this._hideLoadingAnimation();

            targetVideo.play().then(() => {
                this._setRadialGradientOpacity(0);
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
            this._hideLoadingAnimation();
        };

        targetVideo.addEventListener('canplay', onVideoReady, { once: true });
        targetVideo.addEventListener('error', onVideoError, { once: true });

        // Get total time
        const tempVideo = document.createElement('video');
        tempVideo.src = newSrc;
        tempVideo.addEventListener('loadedmetadata', () => {
            if (this.el?.totalTimeEl && tempVideo.duration) {
                this.el.totalTimeEl.textContent = this._formatTime(tempVideo.duration);
            }
            tempVideo.remove();
        });
        tempVideo.load();
    },

    playVideo() {
        if (this.state.isLoadingForPlay) return;

        const playBlock = document.querySelector('.play-block');
        this._setRadialGradientOpacity(0);

        if (playBlock) {
            playBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
            playBlock.style.transform = 'translateY(110%)';
        }

        const targetVideo = this._getTargetVideo();
        if (targetVideo) {
            targetVideo.play().catch(() => {});
        }

        const playBtnInner = this.el?.playBtn?.querySelector('.player-button-inner');
        if (playBtnInner) this._animateElement(playBtnInner, 100);
    },

    pauseVideo() {
        const targetVideo = this._getTargetVideo();
        if (targetVideo) {
            targetVideo.pause();
        }

        this._setRadialGradientOpacity(1);

        const playBlock = document.querySelector('.play-block');
        if (playBlock && this.el?.playerMask?.classList.contains('is--full')) {
            playBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
            playBlock.style.transform = 'translateY(0%)';
        }

        const playBtnInner = this.el?.playBtn?.querySelector('.player-button-inner');
        if (playBtnInner) this._animateElement(playBtnInner, 0);
    },

    _getAllArchiveItems() {
        const archiveList = document.querySelector('.archive-list');
        if (!archiveList) return [];
        return Array.from(archiveList.querySelectorAll('.archive-item'));
    },

    _getCurrentArchiveIndex() {
        const allItems = this._getAllArchiveItems();
        const currentItem = this.state.originalArchiveItem;
        
        if (!currentItem || !allItems.length) return -1;
        
        const currentDataIndex = currentItem.dataset?.index;
        if (currentDataIndex !== undefined) {
            const archiveCollection = document.querySelector('.archive-collection');
            const originalItems = archiveCollection ? 
                Array.from(archiveCollection.querySelectorAll('.archive-item')) : [];
            const totalOriginal = originalItems.length;
            
            if (totalOriginal > 0) {
                const sourceIndex = ((parseInt(currentDataIndex) % totalOriginal) + totalOriginal) % totalOriginal;
                return sourceIndex;
            }
        }
        
        return allItems.indexOf(currentItem);
    },

    _getArchiveItemBySourceIndex(sourceIndex) {
        const allItems = this._getAllArchiveItems();
        const archiveCollection = document.querySelector('.archive-collection');
        const originalItems = archiveCollection ? 
            Array.from(archiveCollection.querySelectorAll('.archive-item')) : [];
        const totalOriginal = originalItems.length;
        
        if (totalOriginal === 0) return null;
        
        const normalizedIndex = ((sourceIndex % totalOriginal) + totalOriginal) % totalOriginal;
        
        for (const item of allItems) {
            const itemDataIndex = item.dataset?.index;
            if (itemDataIndex !== undefined) {
                const itemSourceIndex = ((parseInt(itemDataIndex) % totalOriginal) + totalOriginal) % totalOriginal;
                if (itemSourceIndex === normalizedIndex) {
                    return item;
                }
            }
        }
        
        return null;
    },

    navigatePrev() {
        if (this.state.isTransitioning || this.state.navButtonsDisabled) return;
        this.state.isTransitioning = true;

        this._disableNavButtons(1400);
        this._animatePlayerTextOut();

        const targetVideo = this._getTargetVideo();
        if (targetVideo) {
            targetVideo.pause();
        }

        const archiveCollection = document.querySelector('.archive-collection');
        const originalItems = archiveCollection ? 
            Array.from(archiveCollection.querySelectorAll('.archive-item')) : [];
        const totalOriginal = originalItems.length;

        if (totalOriginal === 0) {
            this.state.isTransitioning = false;
            return;
        }

        const currentSourceIndex = this._getCurrentArchiveIndex();
        const prevSourceIndex = (currentSourceIndex - 1 + totalOriginal) % totalOriginal;
        const prevItem = this._getArchiveItemBySourceIndex(prevSourceIndex);

        if (!prevItem) {
            this.state.isTransitioning = false;
            return;
        }

        this.state.originalArchiveItem = prevItem;
        this.state.originalImage = prevItem.querySelector('.archive-image_mobile');

        setTimeout(() => {
            this._transferContentFromArchiveItem(prevItem);
            this._animatePlayerTextIn();
            this._loadAndAutoPlayAfterNavigation(prevItem);
            this.state.isTransitioning = false;
        }, 0);
    },

    navigateNext() {
        if (this.state.isTransitioning || this.state.navButtonsDisabled) return;
        this.state.isTransitioning = true;

        this._disableNavButtons(1400);
        this._animatePlayerTextOut();

        const targetVideo = this._getTargetVideo();
        if (targetVideo) {
            targetVideo.pause();
        }

        const archiveCollection = document.querySelector('.archive-collection');
        const originalItems = archiveCollection ? 
            Array.from(archiveCollection.querySelectorAll('.archive-item')) : [];
        const totalOriginal = originalItems.length;

        if (totalOriginal === 0) {
            this.state.isTransitioning = false;
            return;
        }

        const currentSourceIndex = this._getCurrentArchiveIndex();
        const nextSourceIndex = (currentSourceIndex + 1) % totalOriginal;
        const nextItem = this._getArchiveItemBySourceIndex(nextSourceIndex);

        if (!nextItem) {
            this.state.isTransitioning = false;
            return;
        }

        this.state.originalArchiveItem = nextItem;
        this.state.originalImage = nextItem.querySelector('.archive-image_mobile');

        setTimeout(() => {
            this._transferContentFromArchiveItem(nextItem);
            this._animatePlayerTextIn();
            this._loadAndAutoPlayAfterNavigation(nextItem);
            this.state.isTransitioning = false;
        }, 0);
    },

    _loadAndAutoPlayAfterNavigation(archiveItem) {
        const targetVideo = this._getTargetVideo();
        if (!targetVideo) return;

        const videoSource = targetVideo.querySelector('source');
        if (!videoSource) return;

        const listPlayerLink = archiveItem.querySelector('.list-player-link');
        const newSrc = listPlayerLink?.href || listPlayerLink?.getAttribute('href') || '';

        if (!newSrc) return;

        targetVideo.pause();
        targetVideo.currentTime = 0;
        videoSource.src = newSrc;
        targetVideo.load();

        const onVideoReady = () => {
            targetVideo.play().then(() => {
                this._setRadialGradientOpacity(0);

                const playBtnInner = this.el?.playBtn?.querySelector('.player-button-inner');
                if (playBtnInner) this._animateElement(playBtnInner, 100);

                const playBlock = this.el.playBlock || document.querySelector('.play-block');
                if (playBlock) {
                    playBlock.style.transform = 'translateY(110%)';
                }
            }).catch(() => {});
        };

        targetVideo.addEventListener('canplay', onVideoReady, { once: true });

        const tempVideo = document.createElement('video');
        tempVideo.src = newSrc;
        tempVideo.addEventListener('loadedmetadata', () => {
            if (this.el?.totalTimeEl && tempVideo.duration) {
                this.el.totalTimeEl.textContent = this._formatTime(tempVideo.duration);
            }
            tempVideo.remove();
        });
        tempVideo.load();
    },

    closePlayer() {
        const playerMask = this.el.playerMask || document.querySelector('.player-mask');
        const targetPlayerVideoBlock = document.querySelector('.player-video-block.is--target');

        if (!this.state.activeVideo) return;

        if (targetPlayerVideoBlock) {
            targetPlayerVideoBlock.classList.remove('is--from-list');
        }

        const originalEl = this.state.originalImage;
        if (originalEl && playerMask) {
            const targetRect = originalEl.getBoundingClientRect();
            playerMask.style.setProperty('--start-top', targetRect.top + 'px');
            playerMask.style.setProperty('--start-left', targetRect.left + 'px');
            playerMask.style.setProperty('--start-width', targetRect.width + 'px');
            playerMask.style.setProperty('--start-height', targetRect.height + 'px');
        }

        const playBlock = document.querySelector('.play-block');
        if (playBlock) {
            playBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
            playBlock.style.transform = 'translateY(105%)';
        }

        if (playerMask) {
            playerMask.classList.add('is--closing');
        }

        setTimeout(() => {
            if (targetPlayerVideoBlock) {
                const playerVideo = targetPlayerVideoBlock.querySelector('.player-video');
                if (playerVideo) {
                    playerVideo.pause();
                    playerVideo.currentTime = 0;
                }
            }

            if (playerMask) {
                playerMask.classList.remove('is--full');
                playerMask.classList.remove('is--large');
                playerMask.classList.remove('is--from-list');
                playerMask.classList.remove('is--closing');
            }

            const footer = document.querySelector('.footer');
            const bgDecor = document.querySelector('.background-decor');
            if (footer) footer.style.opacity = '1';
            if (bgDecor) bgDecor.style.opacity = '1';

            document.querySelectorAll('.player-video-block').forEach(block => {
                block.classList.remove('is--full');
            });

            this._cleanupState();

            if (playerMask) {
                playerMask.style.display = 'none';
                setTimeout(() => {
                    playerMask.style.display = '';
                }, 1000);
            }

        }, 1250);
    },

    _cleanupState() {
        this.state.activeVideo = null;
        this.state.originalImage = null;
        this.state.originalArchiveItem = null;
        this.state.isFromArchive = false;
    },

    // ===== LOADING ANIMATION =====
    _showLoadingAnimation() {
        const loadingText = this.el.loadingText;
        if (!loadingText) return;
        loadingText.style.opacity = '1';
    },

    _hideLoadingAnimation() {
        const loadingText = this.el.loadingText;
        if (!loadingText) return;

        if (this._hasGSAP()) {
            gsap.to(loadingText, { opacity: 0, duration: 0.3 });
        } else {
            loadingText.style.opacity = '0';
        }
    },

    _attachEventListeners() {
        const { backBtn, playBtn, muteBtn, fullscreenBtn, progressBlock, playerMask } = this.el;
        const playerBlock = document.querySelector('.player-block');
        const playBlock = document.querySelector('.play-block');

        backBtn?.addEventListener('click', () => {
            this.closePlayer();
        });

        [playBlock, playerBlock].forEach(block => {
            block?.addEventListener('click', (e) => {
                if (!playerMask?.classList.contains('is--full')) return;
                if (block === playerBlock && e.target.closest('[data-play], [data-mute], [data-fullscreen], [data-prev], [data-next], .player-line-wrap, .play-block')) return;

                e.stopPropagation();

                const targetVideo = this._getTargetVideo();
                targetVideo?.paused ? this.playVideo() : this.pauseVideo();
            });
        });

        playBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetVideo = this._getTargetVideo();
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
        prevBtn?.addEventListener('click', () => this.navigatePrev());
        nextBtn?.addEventListener('click', () => this.navigateNext());

        fullscreenBtn?.addEventListener('click', () => {
            const playerWrap = document.querySelector('.player-video-wrap');
            const isFullscreen = !!document.fullscreenElement;
            const methods = isFullscreen
                ? ['exitFullscreen', 'webkitExitFullscreen', 'msExitFullscreen']
                : ['requestFullscreen', 'webkitRequestFullscreen', 'msRequestFullscreen'];
            const target = isFullscreen ? document : playerWrap;
            methods.find(method => target[method] && target[method]());
        });

        const setupVideoEvents = (videoEl) => {
            if (!videoEl || videoEl._archivePlayerEventsAttached) return;
            videoEl._archivePlayerEventsAttached = true;

            videoEl.addEventListener('timeupdate', () => {
                const targetVideo = this._getTargetVideo();
                if (videoEl !== targetVideo || !videoEl.duration) return;

                const progress = (videoEl.currentTime / videoEl.duration) * 100;
                if (this.el.progressBlock) this.el.progressBlock.style.width = `${progress}%`;
                if (this.el.currentTimeEl) {
                    this.el.currentTimeEl.textContent = this._formatTime(videoEl.currentTime);
                }
            });

            videoEl.addEventListener('loadedmetadata', () => {
                const targetVideo = this._getTargetVideo();
                if (videoEl !== targetVideo) return;
                if (this.el.totalTimeEl) {
                    this.el.totalTimeEl.textContent = this._formatTime(videoEl.duration);
                }
            });

            videoEl.addEventListener('ended', () => {
                const targetVideo = this._getTargetVideo();
                if (videoEl !== targetVideo) return;

                const playBtnInner = this.el.playBtn?.querySelector('.player-button-inner');
                if (playBtnInner) this._setElementPosition(playBtnInner, 0);
                this._setRadialGradientOpacity(1);

                const pBlock = document.querySelector('.play-block');
                if (pBlock) {
                    pBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
                    pBlock.style.transform = 'translateY(0%)';
                }
            });
        };

        document.querySelectorAll('.player-video').forEach(v => setupVideoEvents(v));

        const timelineWrap = progressBlock?.parentElement;
        if (timelineWrap) {
            timelineWrap.addEventListener('click', (e) => {
                const targetVideo = this._getTargetVideo();
                if (!targetVideo?.duration) return;

                const rect = timelineWrap.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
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

    _cacheElements() {
        this.el.playerMask = document.querySelector('.player-mask');
        this.el.video = document.querySelector('.player-video');
        this.el.playBtn = document.querySelector('[data-play]');
        this.el.muteBtn = document.querySelector('[data-mute]');
        this.el.fullscreenBtn = document.querySelector('[data-fullscreen]');
        this.el.progressBlock = document.querySelector('.player-line-block');
        this.el.currentTimeEl = document.querySelector('[data-time-current]');
        this.el.totalTimeEl = document.querySelector('[data-time-total]');
        this.el.radialGradient = document.querySelector('.radial-gradient');
        this.el.playBlock = document.querySelector('.play-block');
        this.el.loadingText = document.querySelector('.loading-text');
        this.el.backBtn = document.querySelector('[back]');
    },

    init() {
        this._cacheElements();

        if (!this.el.playerMask) return;

        this._attachEventListeners();
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        ProjectApp.archivePlayerModule.init();
    });
} else {
    ProjectApp.archivePlayerModule.init();
}
