/* Work Page - JavaScript block 10
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

Object.assign(ProjectApp.playerModule, {
		playVideo() {
        if (this.state.isLoadingForPlay) {
            return;
        }
        this._resetControlsTimer();
        this.state.hasPlayedVideo = true;
        const playBlock = document.querySelector('.play-block');

        if (playBlock) {
            playBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
            playBlock.style.transform = 'translateY(110%)';
        }

        this.hideMainPoster();

        const targetVideo = this._getTargetVideo();

            let playerLink;
            let newSrc = '';

            if (this.state.isFromList && this.state.originalListItem) {
                playerLink = this.state.originalListItem.querySelector('.list-player-link');
                newSrc = playerLink?.href || playerLink?.getAttribute('href') || '';
            } else {
                playerLink = this._getPlayerLinkElement();
                newSrc = playerLink?.href || playerLink?.getAttribute('href') || '';
            }

            this.updateTotalTimeFromActiveSlide();

            if (newSrc && targetVideo) {
                const videoSource = targetVideo.querySelector('source');
                const currentSrc = videoSource?.src || '';

            const applySavedTime = () => {
                if (this.state.savedVideoTime > 0 && targetVideo.duration) {
                    targetVideo.currentTime = this.state.savedVideoTime;

                    const progress = (targetVideo.currentTime / targetVideo.duration) * 100;
                    if (this.el.progressBlock) this.el.progressBlock.style.width = `${progress}%`;
                    if (this.el.currentTimeEl) {
                        this.el.currentTimeEl.textContent = this._formatTime(targetVideo.currentTime);
                    }

                    this.state.savedVideoTime = 0;
                }
            };

            const listSrc = playerLink.dataset.listSrc;
            const isListPreview =
                this.state.isFromList &&
                listSrc &&
                currentSrc &&
                currentSrc.indexOf(listSrc) !== -1;

            if (isListPreview) {
                this.state.isLoadingForPlay = true;
                targetVideo.pause();
                targetVideo.currentTime = 0;
                videoSource.src = newSrc;
                this.showLoadingAnimation();
                targetVideo.load();

                const handlers = {};
                const cleanup = () => {
                    ['canplay', 'canplaythrough', 'error'].forEach(event =>
                        targetVideo.removeEventListener(event, handlers[event])
                    );
                };
                handlers.canplay = () => {
                    this.state.isLoadingForPlay = false;
                    cleanup();
                    this.hideLoadingAnimation();
                    applySavedTime();
                    targetVideo.play().catch(() => {});
                };
                handlers.canplaythrough = () => {
                    this.state.isLoadingForPlay = false;
                    cleanup();
                    this.hideLoadingAnimation();
                    applySavedTime();
                    targetVideo.play().catch(() => {});
                };
                handlers.error = () => {
                    this.state.isLoadingForPlay = false;
                    cleanup();
                    this.hideLoadingAnimation();
                };

                Object.entries(handlers).forEach(([event, handler]) =>
                    targetVideo.addEventListener(event, handler, { once: true })
                );
            } else if (videoSource && newSrc && videoSource.src !== newSrc) {
                this.state.isLoadingForPlay = true;
                targetVideo.pause();
                targetVideo.currentTime = 0;
                videoSource.src = newSrc;
                this.showLoadingAnimation();
                targetVideo.load();
                targetVideo.addEventListener('canplay', () => {
                    this.state.isLoadingForPlay = false;
                    this.hideLoadingAnimation();
                    applySavedTime();
                    targetVideo.play().catch(() => {});
                }, { once: true });
            } else if (!this.checkVideoReadyState()) {
                this.state.isLoadingForPlay = true;
                this.showLoadingAnimation();
                targetVideo.addEventListener('canplay', () => {
                    this.state.isLoadingForPlay = false;
                    this.hideLoadingAnimation();
                    applySavedTime();
                    targetVideo.play().catch(() => {});
                }, { once: true });
                targetVideo.load();
            } else {
                applySavedTime();
                targetVideo.play().catch(() => {});
            }
        } else if (targetVideo) {
            if (this.state.savedVideoTime > 0) {
                targetVideo.currentTime = this.state.savedVideoTime;
                this.state.savedVideoTime = 0;
            }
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

        this._resetControlsTimer();

        const playBlock = document.querySelector('.play-block');
        if (playBlock && this.el?.playerMask?.classList.contains('is--full')) {
            playBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
            playBlock.style.transform = 'translateY(0%)';
        }

        const playBtnInner = this.el?.playBtn?.querySelector('.player-button-inner');
        if (playBtnInner) this._animateElement(playBtnInner, 0);
    },

		initLoopMode() {
        const video = this.el?.video;
        if (!video) return;

        ['loop', 'muted'].forEach(attr => video.setAttribute(attr, ''));
        video.muted = true;
        video.currentTime = 0;

        const { progressBlock, currentTimeEl, totalTimeEl, playBtn, muteBtn } = this.el;
        if (progressBlock) progressBlock.style.width = '0%';
        [currentTimeEl, totalTimeEl].forEach(el => el && (el.textContent = '00:00'));

        const playBtnInner = playBtn?.querySelector('.player-button-inner');
        const muteBtnInner = muteBtn?.querySelector('.player-button-inner');
        if (playBtnInner) this._setElementPosition(playBtnInner, 0);
        if (muteBtnInner) this._setElementPosition(muteBtnInner, 100);

        video.load();

        if (!this.el.playerMask?.classList.contains('is--full')) {
            video.play().catch(() => {});
        }
    },

    initPlayerMode() {
        const backgroundVideos = document.querySelectorAll('.background-project-video');

        backgroundVideos.forEach(bgVideo => {
            const source = bgVideo.querySelector('source');
            const hasSrc = source && source.src && source.src !== '';

            if (hasSrc && !bgVideo.paused && bgVideo.currentTime > 0) {
                this.state.savedVideoTime = bgVideo.currentTime;
            }
        });

        if (this.state.savedVideoTime === 0) {
            const playerVideos = document.querySelectorAll('.player-video');
            playerVideos.forEach(pVideo => {
                const source = pVideo.querySelector('source');
                const hasSrc = source && source.src && source.src !== '';

                if (hasSrc && !pVideo.paused && pVideo.currentTime > 0) {
                    this.state.savedVideoTime = pVideo.currentTime;
                }
            });
        }

        this._stopAllBackgroundVideos(false);

        const playerBlocks = document.querySelectorAll('.player-video-block');
        if (this._hasGSAP()) {
            playerBlocks.forEach(block => {
                gsap.killTweensOf(block);
                const video = block.querySelector('.player-video');
                if (video) gsap.killTweensOf(video);
            });
        }

        let visibleBlock = null;
        let hiddenBlock = null;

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

        playerBlocks.forEach(block => block.classList.remove('is--target'));

        if (visibleBlock) {
            visibleBlock.classList.add('is--target');
            visibleBlock.style.zIndex = '2';
            visibleBlock.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
        }

        if (hiddenBlock) {
            hiddenBlock.style.zIndex = '1';
            hiddenBlock.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
        }

        this._ensurePlayerVideoMatchesActiveSlide();

        const video = this.el?.video;
        if (!video) return;

        ['loop', 'muted'].forEach(attr => video.removeAttribute(attr));
        video.muted = false;
        video.pause();
        video.setAttribute('preload', 'metadata');

        const { progressBlock, currentTimeEl, totalTimeEl, playBtn, muteBtn } = this.el;

        if (progressBlock) progressBlock.style.width = '0%';
        if (currentTimeEl) currentTimeEl.textContent = '00:00';
        if (totalTimeEl) totalTimeEl.textContent = '00:00';

        video.currentTime = 0;

        [playBtn, muteBtn].forEach(btn => {
            const btnInner = btn?.querySelector('.player-button-inner');
            if (btnInner) this._setElementPosition(btnInner, 0);
        });

        const setSavedTime = () => {
            if (this.state.savedVideoTime > 0 && video.duration) {
                video.currentTime = this.state.savedVideoTime;
            } else {
                video.currentTime = 0;
            }

            if (progressBlock) progressBlock.style.width = '0%';
            if (currentTimeEl) currentTimeEl.textContent = '00:00';
        };

        if (video.readyState >= 1 && video.duration) {
            setSavedTime();
        } else {
            video.addEventListener('loadedmetadata', setSavedTime, { once: true });
        }

        [playBtn, muteBtn].forEach(btn => {
            const btnInner = btn?.querySelector('.player-button-inner');
            if (btnInner) this._setElementPosition(btnInner, 0);
        });

        const targetVideo = this._getTargetVideo();
        if (targetVideo) {
            targetVideo.pause();
            this.el.video = targetVideo;
        }
    },

    updateTotalTimeFromActiveSlide() {
        let videoHref = '';

        if (this.state.isFromList && this.state.originalListItem) {
            const listPlayerLink = this.state.originalListItem.querySelector('.list-player-link');
            videoHref = listPlayerLink?.href || listPlayerLink?.getAttribute('href') || '';
        } else {
            const playerLink = this._getPlayerLinkElement();
            videoHref = playerLink?.href || playerLink?.getAttribute('href') || '';
        }

        if (!videoHref) return;

        const tempVideo = document.createElement('video');
        tempVideo.src = videoHref;

        tempVideo.addEventListener('loadedmetadata', () => {
            if (this.el?.totalTimeEl && tempVideo.duration) {
                this.el.totalTimeEl.textContent = this._formatTime(tempVideo.duration);
            }
            tempVideo.remove();
        });

        tempVideo.load();
    },

    transferContentFromActiveSlide() {
        const activeSlide = ProjectApp.swiperModule?.swiper?.slides[ProjectApp.swiperModule.swiper.activeIndex];
        if (!activeSlide) return;

        const nameFromEls = activeSlide.querySelectorAll('[data-name-from]');
        const nameToEls = document.querySelectorAll('[data-name-to]');
        if (nameFromEls.length && nameToEls.length) {
            const combinedName = nameFromEls.length >= 2
            ? `${nameFromEls[0].textContent.trim()}: ${nameFromEls[1].textContent.trim()}`
            : nameFromEls[0].textContent.trim();
            nameToEls.forEach((el, index) => {
                el.innerHTML = '';
                el.textContent = combinedName;
            });
        }

        const infoFrom = activeSlide.querySelector('[data-info-from]');
        const infoTo = document.querySelector('[data-info-to]');
        if (infoFrom && infoTo) infoTo.innerHTML = infoFrom.innerHTML;

        const categoryFrom = activeSlide.querySelector('[data-category-from]');
        const categoryToEls = document.querySelectorAll('[data-category-to]');
        if (categoryFrom && categoryToEls.length) {
            categoryToEls.forEach(el => el.textContent = categoryFrom.textContent.trim());
            const infoBtn = document.querySelector('[data-info]');
            if (infoBtn) {
                const categoryText = categoryFrom.textContent.trim().toLowerCase();
                infoBtn.style.display = ['tv & film', 'tv film', 'tv-film'].includes(categoryText) ? '' : 'none';
            }
        }

        const typeFrom = activeSlide.querySelector('[data-type-from]');
        const typeToEls = document.querySelectorAll('[data-type-to]');
        if (typeFrom && typeToEls.length > 0) {
            typeToEls.forEach(el => {
                el.textContent = typeFrom.textContent.trim();
            });
        }
        if (ProjectApp.textStyling?.italicizeFirstLetters) {
            ProjectApp.textStyling.italicizeFirstLetters(['.player-top-inner .name-large'], { lettersOnly: true });
        }
        
        const positionFrom = activeSlide.querySelector('[data-position-from]');
        const positionTo = document.querySelector('[data-position-to]');
        if (positionFrom && positionTo) {
            positionTo.textContent = positionFrom.textContent.trim();
        }

        const subFrom = activeSlide.querySelector('[data-sub-from]');
        const subTo = document.querySelector('[data-sub-to]');
        if (subFrom && subTo) {
            subTo.textContent = subFrom.textContent.trim();
        }
    },

    transferContentFromListItem: function(listItem) {
        const nameFromEls = listItem.querySelectorAll('[data-name-from]');
        const nameToEls = document.querySelectorAll('[data-name-to]');
        if (nameFromEls.length > 0 && nameToEls.length > 0) {
            const combinedName = nameFromEls.length >= 2
            ? `${nameFromEls[0].textContent.trim()}: ${nameFromEls[1].textContent.trim()}`
            : nameFromEls[0].textContent.trim();
            nameToEls.forEach((el, index) => {
                el.innerHTML = '';
                el.textContent = combinedName;
            });
        }

        const infoFrom = listItem.querySelector('[data-info-from]');
        const infoTo = document.querySelector('[data-info-to]');
        if (infoFrom && infoTo) {
            infoTo.innerHTML = infoFrom.innerHTML;
        }

        const categoryFrom = listItem.querySelector('[data-category-from]');
        const categoryToEls = document.querySelectorAll('[data-category-to]');
        if (categoryFrom && categoryToEls.length > 0) {
            categoryToEls.forEach(el => {
                el.textContent = categoryFrom.textContent.trim();
            });

            const infoBtn = document.querySelector('[data-info]');
            if (infoBtn) {
                const categoryText = categoryFrom.textContent.trim().toLowerCase();
                if (categoryText === 'tv & film' || categoryText === 'tv film' || categoryText === 'tv-film') {
                    infoBtn.style.display = '';
                } else {
                    infoBtn.style.display = 'none';
                }
            }
        }

        const typeFrom = listItem.querySelector('[data-type-from]');
        const typeToEls = document.querySelectorAll('[data-type-to]');
        if (typeFrom && typeToEls.length > 0) {
            typeToEls.forEach(el => {
                el.textContent = typeFrom.textContent.trim();
            });
        }

        const positionFrom = listItem.querySelector('[data-position-from]');
        const positionTo = document.querySelector('[data-position-to]');
        if (positionFrom && positionTo) {
            positionTo.textContent = positionFrom.textContent.trim();
        }

        const subFrom = listItem.querySelector('[data-sub-from]');
        const subTo = document.querySelector('[data-sub-to]');
        if (subFrom && subTo) {
            subTo.textContent = subFrom.textContent.trim();
        }

        if (ProjectApp.textStyling?.italicizeFirstLetters) {
            ProjectApp.textStyling.italicizeFirstLetters(['.player-top-inner .name-large'], { lettersOnly: true });
        }
    },

    updateContentForNewVideo() {
        const isFromList = this.state.isFromList && this.state.originalListItem;

        if (isFromList && this.state.originalListItem) {
            this.transferContentFromListItem(this.state.originalListItem);
        } else {
            this.transferContentFromActiveSlide();
        }

        this.updatePlayerLinkFromContext();
        this.updateTotalTimeFromActiveSlide();

        const playBtnInner = this.el?.playBtn?.querySelector('.player-button-inner');
        if (playBtnInner) this._setElementPosition(playBtnInner, 0);
    },

    updatePlayerLinkFromContext() {
        let newVideoSrc = '';

        const isFromList = this.state.isFromList && this.state.originalListItem;
        if (isFromList) {
            const currentListItem = this.state.originalListItem;
            const listPlayerLink = currentListItem?.querySelector('.list-player-link');
            newVideoSrc = listPlayerLink?.href || listPlayerLink?.getAttribute('href') || '';
        } else if (ProjectApp.swiperModule?.swiper) {
            const swiper = ProjectApp.swiperModule.swiper;
            const slides = ProjectApp.swiperModule._getOriginalSlides(swiper);
            const currentIdx = ProjectApp.swiperModule._getActiveDataIndex(swiper);

            const activeSlide = slides.find(sl =>
                sl.getAttribute('data-swiper-slide-index') === String(currentIdx)
            );
            const playerLink = activeSlide?.querySelector('.player-link');
            newVideoSrc = playerLink?.href || playerLink?.getAttribute('href') || '';
        }

        if (!newVideoSrc) return;

        const playerLink = this._getPlayerLinkElement()
        if (playerLink) playerLink.href = newVideoSrc;

        if (ProjectApp.swiperModule?.updateBackgroundProjectVideos) {
            ProjectApp.swiperModule.updateBackgroundProjectVideos(
                { href: newVideoSrc },
                null,
                null,
                'next'
            );
        }
    },

    _stopCurrentVideo(resetImmediately = false) {
    const targetVideo = this._getTargetVideo();
    if (targetVideo) {
        targetVideo.pause();
        targetVideo.oncanplay = null;
        if (resetImmediately) {
            targetVideo.currentTime = 0;
        }
    }
    
    if (window.innerWidth >= 992) {
        const playBtnInner = this.el?.playBtn?.querySelector('.player-button-inner');
        if (playBtnInner) this._setElementPosition(playBtnInner, 0);
        
        const playBlock = document.querySelector('.play-block');
        if (playBlock) {
            playBlock.style.transition = '0.6s transform cubic-bezier(0.75,0,0,1)';
            playBlock.style.transform = 'translateY(0%)';
        }
    }
    
    return targetVideo;
},

    _resetVideoAfterTransition(video, delay = 1000) {
        setTimeout(() => {
            if (video) {
                video.pause();
                video.currentTime = 0;
                if (this.el.progressBlock) this.el.progressBlock.style.width = '0%';
                if (this.el.currentTimeEl) this.el.currentTimeEl.textContent = '00:00';
            }
            this.state.isTransitioning = false;
        }, delay);
    },

    _ensurePreviewReady(direction) {
    const leftPoster = this.getLeftPreviewPoster();
    const rightPoster = this.getRightPreviewPoster();
    const mainPoster = this.getMainPoster();

    if (!leftPoster || !rightPoster) return;

    const targetPoster = direction === 'prev' ? leftPoster : rightPoster;
    const otherPoster = direction === 'prev' ? rightPoster : leftPoster;

    otherPoster.style.transition = 'none';
    otherPoster.classList.remove('is--visible');
    otherPoster.style.zIndex = '1';
    otherPoster.pause();
    otherPoster.currentTime = 0;
    otherPoster.offsetHeight;
    
    requestAnimationFrame(() => {
        otherPoster.style.transition = '';
    });

    targetPoster.style.zIndex = '10';
    targetPoster.style.display = 'block';
    targetPoster.classList.add('is--visible');
    targetPoster.currentTime = 0;
    targetPoster.play().catch(() => {});

    this.state.hasNavigated = true;
},
    navigatePrev() {
        if (this.state.isTransitioning || this.state.navButtonsDisabled) return;
        this.state.isTransitioning = true;

        this._disableNavButtons(1400);

        this.state.hasPlayedVideo = false;

        this._animatePlayerTextOut();

        const currentVideo = this._stopCurrentVideo(false);

        const isMobile = window.innerWidth <= 991;

        if (!isMobile) {
            this._ensurePreviewReady('prev');
            this.cyclePostersForPrev(true);
        }

        const isFromList = this.state.isFromList && this.state.originalListItem;

        if (isFromList) {
            const currentListItem = this.state.originalListItem;
            const allProjectItems = Array.from(document.querySelectorAll('.project-item'));
            const currentIndex = allProjectItems.indexOf(currentListItem);

            const prevIndex = currentIndex <= 0 ? allProjectItems.length - 1 : currentIndex - 1;
            const prevItem = allProjectItems[prevIndex];

            this.state.originalListItem = prevItem;
            this.state.originalVideo = prevItem.querySelector('.list-video-block video.list-video:not(.is--top)');
						this._scrollListToCurrentItem();
            setTimeout(() => {
                this.updateContentForNewVideo();
                this._animatePlayerTextIn();
                if (!isMobile) {
                    this._updatePreviewVideosAfterNavigation('prev');
                }
                this._loadAndAutoPlayAfterNavigation();
                this._resetVideoAfterTransition(currentVideo, 0);
            }, isMobile ? 0 : 1250);

        } else if (ProjectApp.swiperModule?.swiper) {
            this.state.isPlayerNavigation = true;

            const swiper = ProjectApp.swiperModule.swiper;
            const visibleIndices = ProjectApp.swiperModule._getVisibleIndices();
            if (!visibleIndices.length) {
                this.state.isPlayerNavigation = false;
                this.state.isTransitioning = false;
                return;
            }

            const currentIdx = ProjectApp.swiperModule._getActiveDataIndex(swiper);
            const currentPos = visibleIndices.indexOf(currentIdx);
            const prevPos = (currentPos - 1 + visibleIndices.length) % visibleIndices.length;
            const prevIdx = visibleIndices[prevPos];

            swiper._lastDirection = 'prev';
            swiper.slideTo(prevIdx, 0);

            setTimeout(() => {
                if (ProjectApp.swiperModule?.updatePreviews) {
                    ProjectApp.swiperModule.updatePreviews(swiper, 'prev');
                }
                this.updateContentForNewVideo();
                this._animatePlayerTextIn();
                if (!isMobile) {
                    this._updatePreviewVideosAfterNavigation('prev');
                }
                this._loadAndAutoPlayAfterNavigation();
                this._resetVideoAfterTransition(currentVideo, 0);

                setTimeout(() => {
                    this.state.isPlayerNavigation = false;
                }, 100);
            }, isMobile ? 0 : 1250);
        }
    },

    navigateNext() {
        if (this.state.isTransitioning || this.state.navButtonsDisabled) return;
        this.state.isTransitioning = true;

        this._disableNavButtons(1400);

        this.state.hasPlayedVideo = false;
        this._animatePlayerTextOut();

        const currentVideo = this._stopCurrentVideo(false);

        const isMobile = window.innerWidth <= 991;

        if (!isMobile) {
            this._ensurePreviewReady('next');
            this.cyclePostersForNext(true);
        }

        const isFromList = this.state.isFromList && this.state.originalListItem;

        if (isFromList) {
            const currentListItem = this.state.originalListItem;
            const allProjectItems = Array.from(document.querySelectorAll('.project-item'));
            const currentIndex = allProjectItems.indexOf(currentListItem);

            const nextIndex = currentIndex >= allProjectItems.length - 1 ? 0 : currentIndex + 1;
            const nextItem = allProjectItems[nextIndex];

            this.state.originalListItem = nextItem;
            this.state.originalVideo = nextItem.querySelector('.list-video-block video.list-video:not(.is--top)');
						this._scrollListToCurrentItem();
            setTimeout(() => {
                this.updateContentForNewVideo();
                this._animatePlayerTextIn();
                if (!isMobile) {
                    this._updatePreviewVideosAfterNavigation('next');
                }
                this._loadAndAutoPlayAfterNavigation();
                this._resetVideoAfterTransition(currentVideo, 0);
            }, isMobile ? 0 : 1250);

        } else if (ProjectApp.swiperModule?.swiper) {
            this.state.isPlayerNavigation = true;

            const swiper = ProjectApp.swiperModule.swiper;
            const visibleIndices = ProjectApp.swiperModule._getVisibleIndices();
            if (!visibleIndices.length) {
                this.state.isPlayerNavigation = false;
                this.state.isTransitioning = false;
                return;
            }

            const currentIdx = ProjectApp.swiperModule._getActiveDataIndex(swiper);
            const currentPos = visibleIndices.indexOf(currentIdx);
            const nextPos = (currentPos + 1) % visibleIndices.length;
            const nextIdx = visibleIndices[nextPos];

            swiper._lastDirection = 'next';
            swiper.slideTo(nextIdx, 0);

            setTimeout(() => {
                if (ProjectApp.swiperModule?.updatePreviews) {
                    ProjectApp.swiperModule.updatePreviews(swiper, 'next');
                }
                this.updateContentForNewVideo();
                this._animatePlayerTextIn();
                if (!isMobile) {
                    this._updatePreviewVideosAfterNavigation('next');
                }
                this._loadAndAutoPlayAfterNavigation();
                this._resetVideoAfterTransition(currentVideo, 0);

                setTimeout(() => {
                    this.state.isPlayerNavigation = false;
                }, 100);
            }, isMobile ? 0 : 1250);
        }
    },

    performPrevTransition() {
        this.transitionToNewVideo('prev', () => {
            const swiper = ProjectApp.swiperModule?.swiper;
            if (!swiper) return;

            const prevLogicalSlide = document.querySelector('.swiper-slide.is--prev-logical');
            if (prevLogicalSlide) {
                const prevIndex = Array.from(swiper.slides).indexOf(prevLogicalSlide);
                if (prevIndex !== -1) swiper.slideTo(prevIndex, 0);
            } else {
                swiper.slidePrev(0);
            }

            setTimeout(() => {
                if (ProjectApp.swiperModule?.updatePreviews) {
                    ProjectApp.swiperModule.updatePreviews(swiper, 'prev');
                }
                this.updateContentForNewVideo();
            }, 100);
        });
    },

    performNextTransition() {
        this.transitionToNewVideo('next', () => {
            const swiper = ProjectApp.swiperModule?.swiper;
            if (!swiper) return;

            swiper.slideNext(0);

            setTimeout(() => {
                if (ProjectApp.swiperModule?.updatePreviews) {
                    ProjectApp.swiperModule.updatePreviews(swiper, 'next');
                }
                this.updateContentForNewVideo();
            }, 100);
        });
    },

    initFixedContainer() {
        if (!this.state.fixedContainer) {
            this.state.fixedContainer = document.createElement('div');
            this.state.fixedContainer.className = 'video-fixed-container';
            document.body.appendChild(this.state.fixedContainer);
        }
    },

    expandVideo: function(video, listItem) {
        if (this.state.activeVideo || !listItem) {
            return;
        }

        const projectList = document.querySelector('.project-list');

        const listVideo = listItem.querySelector('.list-video-block video.list-video:not(.is--top)');
        if (!listVideo) {
            return;
        }

        const videoRect = listVideo.getBoundingClientRect();

        const playerMask = document.querySelector('.player-mask');
        if (playerMask) {
            playerMask.style.setProperty('--start-top', videoRect.top + 'px');
            playerMask.style.setProperty('--start-left', videoRect.left + 'px');
            playerMask.style.setProperty('--start-width', videoRect.width + 'px');
            playerMask.style.setProperty('--start-height', videoRect.height + 'px');
            playerMask.classList.add('is--from-list');
        }

        this.state.originalVideo = listVideo;
        this.state.activeVideo = listVideo;
        this.state.originalWrapper = listVideo.closest('.list-video-wrapper') || listVideo.closest('.list-video-block');
        this.state.originalListItem = listItem;

        if (projectList) {
            projectList.style.overflow = 'hidden';
        }

        this.initPlayerFromListItem(listItem);
    },

    initPlayerFromListItem: function(listItem) {
        if (!listItem) return;

        const playerMask = document.querySelector('.player-mask');
        if (!playerMask) return;

        this.initPlayerMode();

        this._enterPlayerCommon({ fromList: true, listItem, autoPlay: true });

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
                if (source) {
                    source.src = '';
                }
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

        const listPlayerLink = listItem.querySelector('.list-player-link');

        if (listPlayerLink && targetPlayerVideoBlock) {
            const highQualitySrc = listPlayerLink.href || listPlayerLink.getAttribute('href') || '';

            const playerLink = document.querySelector('.player-link');
            if (playerLink) {
                playerLink.href = highQualitySrc;
            }

            const playerVideo = targetPlayerVideoBlock.querySelector('.player-video');
            if (playerVideo) {
                playerVideo.removeAttribute('loop');
                playerVideo.removeAttribute('muted');
                playerVideo.muted = false;
                playerVideo.currentTime = 0;

                this.el.video = playerVideo;
            }
        }

        this._setupAllPreviewVideosFromList(listItem);

        const { progressBlock, currentTimeEl, playBtn, muteBtn } = this.el;

        if (progressBlock) progressBlock.style.width = '0%';
        if (currentTimeEl) currentTimeEl.textContent = '00:00';

        const playBtnInner = playBtn?.querySelector('.player-button-inner');
        if (playBtnInner) this._setElementPosition(playBtnInner, 0);

        const muteBtnInner = muteBtn?.querySelector('.player-button-inner');
        if (muteBtnInner) this._setElementPosition(muteBtnInner, 0);

        this.transferContentFromListItem(listItem);
        this.updateTotalTimeFromActiveSlide();

        this._loadAndAutoPlayFromList(listItem);
    },

    closePlayer: function() {
        this.state.hasNavigated = false;
        this.state.hasPlayedVideo = false;
        this.state.savedVideoTime = 0;

        const playerMask = document.querySelector('.player-mask');
        const targetPlayerVideoBlock = document.querySelector('.player-video-block.is--target');
        const projectList = document.querySelector('.project-list');

        if (!this.state.activeVideo) {
            return;
        }

        if (targetPlayerVideoBlock) {
            targetPlayerVideoBlock.classList.remove('is--from-list');
        }

        const originalEl = this.state.originalVideo;
        if (originalEl && playerMask) {
            const targetRect = originalEl.getBoundingClientRect();
            playerMask.style.setProperty('--start-top', targetRect.top + 'px');
            playerMask.style.setProperty('--start-left', targetRect.left + 'px');
            playerMask.style.setProperty('--start-width', targetRect.width + 'px');
            playerMask.style.setProperty('--start-height', targetRect.height + 'px');
        }

        const mainPoster = this.getMainPoster();
        if (mainPoster) {
            mainPoster.style.display = 'none';
            mainPoster.pause?.();
            const source = mainPoster.querySelector('source');
            if (source) source.src = '';
        }
        this.state.currentMainPoster = null;

        const leftPoster = this.getLeftPreviewPoster();
        const rightPoster = this.getRightPreviewPoster();
        [leftPoster, rightPoster].forEach(poster => {
            if (poster) {
                poster.pause?.();
                poster.currentTime = 0;
                const source = poster.querySelector?.('source');
                if (source) source.src = '';
            }
        });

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

            if (this.state.originalVideo) {
                if (window.gsap) {
                    gsap.set(this.state.originalVideo, { opacity: 1 });
                } else {
                    this.state.originalVideo.style.opacity = '1';
                }
                this.state.originalVideo.loop = true;
                this.state.originalVideo.muted = true;
                if (window.innerWidth > 991) {
                    this.state.originalVideo.play().catch(() => {});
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

            if (projectList) {
                projectList.style.overflow = 'scroll';
            }

            document.querySelectorAll('.player-video-block').forEach(block => {
                block.classList.remove('is--full');
            });

            this.state.isFromList = false;
            this._cleanupExpandState();

            if (playerMask) {
                playerMask.style.display = 'none';

                setTimeout(() => {
                    playerMask.style.display = '';
                }, 1000);
            }
            
            const allPlayerVideos = document.querySelectorAll('.player-video');
            allPlayerVideos.forEach(v => {
                v.style.objectFit = 'cover';
            });

        }, 1250);
    },

    _cleanupExpandState() {
        this.state.activeVideo = null;
        this.state.activeVideoClone = null;
        this.state.activeImageClone = null;
        this.state.originalVideo = null;
        this.state.originalImage = null;
        this.state.originalWrapper = null;
        this.state.originalListItem = null;
    }
});
