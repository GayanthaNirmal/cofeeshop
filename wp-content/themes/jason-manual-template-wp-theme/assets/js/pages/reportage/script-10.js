/* Reportage Page - JavaScript block 10
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

Object.assign(ProjectApp.reportageSwiper, {

  _addCustomTouchHandling(swiper, swiperEl) {
    if (!swiper || !swiperEl) return;
    
    const module = this;
    
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    let isSwiping = false;
    let lastSwipeTime = 0;
    const swipeThreshold = 50;
    const swipeCooldown = 1400;
    
    const handleTouchStart = (e) => {
      if (module.isPosterExpanded) return;
      if (module.popup && module.popup.isOpen) return;
      if (swiper.animating) return;
      
      const touch = e.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      touchStartTime = Date.now();
      isSwiping = true;
    };
    
    const handleTouchMove = (e) => {
      if (!isSwiping) return;
      
      const touch = e.touches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;
      
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        e.preventDefault();
      }
    };
    
    const handleTouchEnd = (e) => {
      if (!isSwiping) return;
      isSwiping = false;
      
      if (module.isPosterExpanded) return;
      if (module.popup && module.popup.isOpen) return;
      
      const now = Date.now();
      if (now - lastSwipeTime < swipeCooldown) return;
      if (swiper.animating) return;
      
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;
      const deltaTime = now - touchStartTime;
      
      const isHorizontalSwipe = Math.abs(deltaX) > Math.abs(deltaY) * 1.5;
      const velocity = Math.abs(deltaX) / deltaTime;
      const isValidSwipe = Math.abs(deltaX) > swipeThreshold || 
                          (velocity > 0.3 && Math.abs(deltaX) > 30);
      
      if (isHorizontalSwipe && isValidSwipe) {
        lastSwipeTime = now;
        
        if (deltaX < 0) {
          if (swiper.params.loop) {
            swiper.slideNext();
          } else if (swiper.activeIndex < swiper.slides.length - 1) {
            swiper.slideNext();
          }
        } else {
          if (swiper.params.loop) {
            swiper.slidePrev();
          } else if (swiper.activeIndex > 0) {
            swiper.slidePrev();
          }
        }
      }
    };
    
    swiperEl.addEventListener('touchstart', handleTouchStart, { passive: true });
    swiperEl.addEventListener('touchmove', handleTouchMove, { passive: false });
    swiperEl.addEventListener('touchend', handleTouchEnd, { passive: true });
    
    let mouseStartX = 0;
    let mouseStartY = 0;
    let mouseStartTime = 0;
    let isMouseDragging = false;
    let lastMouseSwipeTime = 0;
    
    const handleMouseDown = (e) => {
      if (e.target.closest('button, a, [data-open-popup], [data-close-popup]')) return;
      if (module.isPosterExpanded) return;
      if (module.popup && module.popup.isOpen) return;
      if (swiper.animating) return;
      
      mouseStartX = e.clientX;
      mouseStartY = e.clientY;
      mouseStartTime = Date.now();
      isMouseDragging = true;
      
      swiperEl.style.cursor = 'grabbing';
    };
    
    const handleMouseMove = (e) => {
      if (!isMouseDragging) return;
      e.preventDefault();
    };
    
    const handleMouseUp = (e) => {
      if (!isMouseDragging) return;
      isMouseDragging = false;
      
      swiperEl.style.cursor = '';
      
      if (module.isPosterExpanded) return;
      if (module.popup && module.popup.isOpen) return;
      
      const now = Date.now();
      if (now - lastMouseSwipeTime < swipeCooldown) return;
      if (swiper.animating) return;
      
      const deltaX = e.clientX - mouseStartX;
      const deltaY = e.clientY - mouseStartY;
      const deltaTime = now - mouseStartTime;
      
      const isHorizontalDrag = Math.abs(deltaX) > Math.abs(deltaY);
      const velocity = Math.abs(deltaX) / deltaTime;
      const isValidDrag = Math.abs(deltaX) > swipeThreshold || 
                         (velocity > 0.3 && Math.abs(deltaX) > 30);
      
      if (isHorizontalDrag && isValidDrag) {
        lastMouseSwipeTime = now;
        
        if (deltaX < 0) {
          if (swiper.params.loop) {
            swiper.slideNext();
          } else if (swiper.activeIndex < swiper.slides.length - 1) {
            swiper.slideNext();
          }
        } else {
          if (swiper.params.loop) {
            swiper.slidePrev();
          } else if (swiper.activeIndex > 0) {
            swiper.slidePrev();
          }
        }
      }
    };
    
    const handleMouseLeave = () => {
      if (isMouseDragging) {
        isMouseDragging = false;
        swiperEl.style.cursor = '';
      }
    };
    
    swiperEl.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    swiperEl.addEventListener('mouseleave', handleMouseLeave);
    
    swiper._customTouchCleanup = () => {
      swiperEl.removeEventListener('touchstart', handleTouchStart);
      swiperEl.removeEventListener('touchmove', handleTouchMove);
      swiperEl.removeEventListener('touchend', handleTouchEnd);
      swiperEl.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      swiperEl.removeEventListener('mouseleave', handleMouseLeave);
    };
  },

  popup: {
    wrapper: null,
    background: null,
    block: null,
    cursor: null,
    activeSlideIndex: null,
    isOpen: false,
    cursorRevealed: false,
    charDataMap: new WeakMap(),

    cursorState: {
      isVisible: false,
      animationFrame: null,
      targetX: 0,
      targetY: 0,
      currentX: 0,
      currentY: 0
    },

    _updateCursorPosition() {
      const cursorBlock = this.cursor;
      if (!cursorBlock) return;

      const state = this.cursorState;

      if (!state.isVisible) {
        state.animationFrame = null;
        return;
      }

      state.currentX += (state.targetX - state.currentX) * 0.15;
      state.currentY += (state.targetY - state.currentY) * 0.15;

      cursorBlock.style.transform = `translate(calc(-50% + ${state.currentX}px), calc(-50% + ${state.currentY}px))`;

      state.animationFrame = requestAnimationFrame(() => this._updateCursorPosition());
    },

    _prepareCursorShuffle() {
      if (!this.cursor) return;

      const textElements = this.cursor.querySelectorAll('[data-cursor-shuffle]');

      textElements.forEach(element => {
        const text = element.dataset.originalText || element.textContent;
        if (!text || text.trim() === '') return;

        if (!element.dataset.originalText) {
          element.dataset.originalText = text;
        }

        element.textContent = '';
        element.style.position = 'relative';
        element.style.display = 'inline-block';
        element.style.overflow = 'hidden';

        const chars = text.split('');
        const charElements = [];

        chars.forEach((char, charIndex) => {
          const charWrap = document.createElement('span');
          charWrap.style.cssText = 'position:relative;display:inline-block;overflow:hidden;vertical-align:top;';

          const charInner = document.createElement('span');
          charInner.style.display = 'block';
          charInner.textContent = char;

          const fromTop = charIndex % 2 === 0;
          charInner.style.transform = fromTop ? 'translateY(-100%)' : 'translateY(100%)';
          charInner.style.transition = 'transform 0.4s cubic-bezier(0.65, 0, 0, 1)';

          charWrap.appendChild(charInner);
          element.appendChild(charWrap);
          charElements.push({ inner: charInner, fromTop });
        });

        this.charDataMap.set(element, charElements);
      });
    },

    _showCursorWithShuffle() {
      if (!this.cursor || this.cursorRevealed) return;

      this.cursorRevealed = true;

      this.cursor.style.visibility = 'visible';

      const textDot = this.cursor.querySelector('.text-dot');
      if (textDot) {
        if (window.gsap) {
          gsap.to(textDot, { opacity: 1, duration: 0.3 });
        } else {
          textDot.style.transition = 'opacity 0.3s ease';
          textDot.style.opacity = '1';
        }
      }

      const textElements = this.cursor.querySelectorAll('[data-cursor-shuffle]');
      textElements.forEach(element => {
        const charData = this.charDataMap.get(element) || [];
        charData.forEach(charObj => {
          charObj.inner.style.transform = 'translateY(0%)';
        });
      });

      if (!this.cursorState.animationFrame) {
        this.cursorState.animationFrame = requestAnimationFrame(() => this._updateCursorPosition());
      }
    },

    _hideCursorWithShuffle() {
      if (!this.cursor) return;

      this.cursorState.isVisible = false;
      this.cursorRevealed = false;

      if (this.cursorState.animationFrame) {
        cancelAnimationFrame(this.cursorState.animationFrame);
        this.cursorState.animationFrame = null;
      }

      const textDot = this.cursor.querySelector('.text-dot');
      if (textDot) {
        if (window.gsap) {
          gsap.to(textDot, { opacity: 0, duration: 0.3 });
        } else {
          textDot.style.transition = 'opacity 0.3s ease';
          textDot.style.opacity = '0';
        }
      }

      const textElements = this.cursor.querySelectorAll('[data-cursor-shuffle]');
      textElements.forEach(element => {
        const charData = this.charDataMap.get(element) || [];
        charData.forEach(charObj => {
          charObj.inner.style.transform = charObj.fromTop ? 'translateY(-100%)' : 'translateY(100%)';
        });
      });
    },

    _resetCursorShuffle() {
      if (!this.cursor) return;

      this.cursor.style.visibility = 'hidden';

      const textElements = this.cursor.querySelectorAll('[data-cursor-shuffle]');
      textElements.forEach(element => {
        const charData = this.charDataMap.get(element) || [];
        charData.forEach(charObj => {
          charObj.inner.style.transition = 'none';
          charObj.inner.style.transform = charObj.fromTop ? 'translateY(-100%)' : 'translateY(100%)';
          charObj.inner.offsetHeight;
          charObj.inner.style.transition = 'transform 0.4s cubic-bezier(0.65, 0, 0, 1)';
        });
      });

      const textDot = this.cursor.querySelector('.text-dot');
      if (textDot) {
        textDot.style.transition = 'none';
        textDot.style.opacity = '0';
        textDot.offsetHeight;
        textDot.style.transition = 'opacity 0.3s ease';
      }

      this.cursorRevealed = false;
    },

    init() {
      const popup = this;

      this.wrapper = document.querySelector('.popup-wrapper_reportage');
      if (!this.wrapper) return;

      this.background = this.wrapper.querySelector('.popup-background');
      this.block = this.wrapper.querySelector('.popup-block_reportage');
      this.cursor = this.wrapper.querySelector('.cursor-block_reportage');

      this.wrapper.style.display = 'none';
      if (this.background) this.background.style.opacity = '0';
      
      if (this.cursor) {
        this.cursor.style.position = 'fixed';
        this.cursor.style.pointerEvents = 'none';
        this.cursor.style.left = '0';
        this.cursor.style.top = '0';
        this.cursor.style.willChange = 'transform';
        this.cursor.style.visibility = 'hidden';

        const initialX = window.innerWidth * 0.49;
        const initialY = window.innerHeight * 0.03;
        this.cursor.style.transform = `translate(calc(-50% + ${initialX}px), calc(-50% + ${initialY}px))`;

        this.cursorState.currentX = initialX;
        this.cursorState.currentY = initialY;
        this.cursorState.targetX = initialX;
        this.cursorState.targetY = initialY;

        const textDot = this.cursor.querySelector('.text-dot');
        if (textDot) {
          textDot.style.opacity = '0';
        }

        this._prepareCursorShuffle();
      }

      this._handleBackgroundClick = (e) => {
        if (e.target === this.background) {
          e.stopPropagation();
          popup.close();
        }
      };

      this._handleBlockClick = (e) => {
        e.stopPropagation();
      };

      this._handleMouseMove = (e) => {
        if (!popup.isOpen) return;

        const state = popup.cursorState;
        const blockRect = popup.block ? popup.block.getBoundingClientRect() : null;

        const isOutsideBlock = !blockRect || 
                               e.clientX < blockRect.left || 
                               e.clientX > blockRect.right || 
                               e.clientY < blockRect.top || 
                               e.clientY > blockRect.bottom;

        if (isOutsideBlock) {
          if (!state.isVisible) {
            state.currentX = e.clientX;
            state.currentY = e.clientY;
            state.targetX = e.clientX;
            state.targetY = e.clientY;

            if (popup.cursor) {
              popup.cursor.style.transform = `translate(calc(-50% + ${state.currentX}px), calc(-50% + ${state.currentY}px))`;
            }

            state.isVisible = true;

            popup._showCursorWithShuffle();
          } else {
            state.targetX = e.clientX;
            state.targetY = e.clientY;
          }
        } else if (state.isVisible) {
          state.isVisible = false;
          popup._hideCursorWithShuffle();
        }
      };

      if (this.background) {
        this.background.addEventListener('click', this._handleBackgroundClick);
      }

      if (this.block) {
        this.block.addEventListener('click', this._handleBlockClick);
      }

      this.wrapper.addEventListener('mousemove', this._handleMouseMove);

      document.querySelectorAll('[data-open-popup]').forEach(button => {
        if (button.dataset.popupListenerAdded) return;
        button.dataset.popupListenerAdded = 'true';
        button.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          popup.openActive();
        });
      });

      document.querySelectorAll('[data-close-popup]').forEach(button => {
        if (button.dataset.popupListenerAdded) return;
        button.dataset.popupListenerAdded = 'true';
        button.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          popup.close();
        });
      });
    },

    _updateContent(slideIndex) {
      const fadeSwiper = ProjectApp.reportageSwiper.swiperFade;
      if (!fadeSwiper) return;

      const originals = ProjectApp.reportageSwiper._getOriginalSlides(fadeSwiper);
      const slide = originals[slideIndex];
      if (!slide) return;

      const name = slide.querySelector('.name-large')?.textContent || '';
      const subheading = slide.querySelector('.reportage-bottom .text-abs')?.textContent || '';
      const paragraph = slide.querySelector('.text-regular')?.innerHTML || '';

      const headingTarget = this.wrapper.querySelector('[data-info-heading]');
      const subheadingTarget = this.wrapper.querySelector('[data-info-subheading]');
      const paragraphTarget = this.wrapper.querySelector('[data-info-paragraph]');

      if (headingTarget) headingTarget.textContent = name;
      if (subheadingTarget) subheadingTarget.textContent = subheading;
      if (paragraphTarget) paragraphTarget.innerHTML = paragraph;
    },

    _getActiveSlideIndex() {
      const fadeSwiper = ProjectApp.reportageSwiper.swiperFade;
      if (!fadeSwiper) return 0;
      return ProjectApp.reportageSwiper._getActiveDataIndex(fadeSwiper);
    },

    openActive() {
      const activeIndex = this._getActiveSlideIndex();
      this.open(activeIndex);
    },

    open(slideIndex) {
      if (this.isOpen || !this.wrapper) return;

      const barbaContainer = document.querySelector('.barba-container');

      this.activeSlideIndex = slideIndex;
      this.isOpen = true;

      this._updateContent(slideIndex);

      this.cursorState.isVisible = false;
      this._resetCursorShuffle();

      this.wrapper.style.display = 'block';

      if (barbaContainer) {
        barbaContainer.style.zIndex = '10050';
      }

      requestAnimationFrame(() => {
        if (this.background) {
          this.background.style.transition = 'opacity .6s ease';
          this.background.style.opacity = '1';
        }

        if (this.block) {
          this.block.style.transition = 'clip-path .6s cubic-bezier(0.75,0,0.25,1)';
          this.block.style.clipPath = 'inset(0% 0% 0% 0%)';
        }
      });
    },

    close() {
      if (!this.isOpen || !this.wrapper) return;

      const barbaContainer = document.querySelector('.barba-container');

      this._hideCursorWithShuffle();

      setTimeout(() => {
        if (this.cursor) {
          this.cursor.style.visibility = 'hidden';
        }
      }, 400);

      if (this.background) {
        this.background.style.opacity = '0';
      }

      if (this.block) {
        this.block.style.clipPath = 'inset(0% 0% 0% 100%)';
      }

      setTimeout(() => {
        this.wrapper.style.display = 'none';
        this.activeSlideIndex = null;
        this.isOpen = false;

        if (barbaContainer) {
          barbaContainer.style.zIndex = '1';
        }
      }, 600);
    },

    cleanup() {
      if (window.gsap) {
        gsap.killTweensOf('.background-image');
        gsap.killTweensOf('.line');
        gsap.killTweensOf('.cursor-block_reportage');
        gsap.killTweensOf('.text-dot');
      }

      this.cursorState = {
        isVisible: false,
        animationFrame: null,
        targetX: 0,
        targetY: 0,
        currentX: 0,
        currentY: 0
      };

      if (this.background && this._handleBackgroundClick) {
        this.background.removeEventListener('click', this._handleBackgroundClick);
      }
      if (this.block && this._handleBlockClick) {
        this.block.removeEventListener('click', this._handleBlockClick);
      }
      if (this.wrapper && this._handleMouseMove) {
        this.wrapper.removeEventListener('mousemove', this._handleMouseMove);
      }

      this.wrapper = null;
      this.background = null;
      this.block = null;
      this.cursor = null;
      this.activeSlideIndex = null;
      this.isOpen = false;
      this.cursorRevealed = false;
      this.charDataMap = new WeakMap();

      document.querySelectorAll('[data-open-popup], [data-close-popup]').forEach(button => {
        delete button.dataset.popupListenerAdded;
      });
    }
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

  getLogicalNeighbors(swiper) {
    const set = this._getUniqueDataIndices(swiper);
    const N = set.length;
    if (!N) return { prev: 0, next: 0, active: 0, N: 0, indices: set };
    
    const activeIdxVal = this._getActiveDataIndex(swiper);
    const pos = set.indexOf(activeIdxVal);
    const i = pos === -1 ? 0 : pos;
    
    const prev = set[(i - 1 + N) % N];
    const next = set[(i + 1) % N];
    
    return { prev, next, active: activeIdxVal, N, indices: set };
  },

  applyLogicalPrevNextClasses(swiper, forceActiveIndex = null) {
    if (!swiper || !swiper.wrapperEl) return;

    Array.from(swiper.slides).forEach(el => {
      el.classList.remove('is--prev-logical', 'is--next-logical', 'is--active-logical');
    });

    const set = this._getUniqueDataIndices(swiper);
    const N = set.length;
    if (!N) return;

    let activeIdxVal;
    if (forceActiveIndex !== null) {
      activeIdxVal = forceActiveIndex % N;
    } else {
      activeIdxVal = this._getActiveDataIndex(swiper);
    }

    const pos = set.indexOf(activeIdxVal);
    const i = pos === -1 ? 0 : pos;

    const prev = set[(i - 1 + N) % N];
    const next = set[(i + 1) % N];
    const active = set[i];

    this._forEachByDataIndex(swiper, prev, el => el.classList.add('is--prev-logical'));
    this._forEachByDataIndex(swiper, active, el => el.classList.add('is--active-logical'));
    this._forEachByDataIndex(swiper, next, el => el.classList.add('is--next-logical'));
  },

  _syncSwipers(moveSwiper, fadeSwiper) {
    if (!moveSwiper || !fadeSwiper) return;

    const module = this;

    const syncFadeToMove = () => {
      const moveIndex = moveSwiper.realIndex;

      if (fadeSwiper.params.loop) {
        fadeSwiper.slideToLoop(moveIndex, 0, false);
      } else {
        fadeSwiper.slideTo(moveIndex, 0, false);
      }

      module.applyLogicalPrevNextClasses(moveSwiper);
      module.applyLogicalPrevNextClasses(fadeSwiper, moveIndex);
      module.animateSlideTextLines(fadeSwiper, moveIndex);
      module._onSlideChangeUpdatePagination(moveIndex);
    };

    moveSwiper.on('slideChangeTransitionStart', syncFadeToMove);

    setTimeout(syncFadeToMove, 0);
  },

  _addClickToActivate(swiper) {
    const module = this;

    Array.from(swiper.slides).forEach((slide) => {
      if (slide.dataset.clickHandlerAdded === 'true') return;
      slide.dataset.clickHandlerAdded = 'true';

      const posterImage = slide.querySelector('.poster-image');

      if (posterImage) {
        posterImage.style.cursor = 'pointer';

        posterImage.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();

          if (e.target.closest('[data-open-popup], .poster-block.is--large, button, a, .popup-wrapper_reportage')) {
            return;
          }

          const clickedDataIndex = slide.getAttribute('data-swiper-slide-index');
          if (clickedDataIndex !== null) {
            const targetIndex = parseInt(clickedDataIndex);

            if (swiper.params.loop) {
              swiper.slideToLoop(targetIndex, 600);
            } else {
              swiper.slideTo(targetIndex, 600);
            }
          }
        });
      }
    });
  },

  cleanup() {
    if (this.swiperMove && this.swiperMove._customTouchCleanup) {
      this.swiperMove._customTouchCleanup();
    }
    
    this._cachedBackgroundImages = null;
    this._paginationTrack = null;
    this._paginationWrapper = null;
    this._paginationItemHeight = 0;
    this._paginationCurrentIndex = 0;
    this._originalSlideCount = 0;
  
    if (this.swiperMove) {
      try {
        this.swiperMove.destroy(true, true);
      } catch(e) {}
      this.swiperMove = null;
    }

    if (this.swiperFade) {
      try {
        this.swiperFade.destroy(true, true);
      } catch(e) {}
      this.swiperFade = null;
    }

    const openButtons = document.querySelectorAll('[data-open-popup]');
    const closeButtons = document.querySelectorAll('[data-close-popup]');
    const popupBackground = document.querySelector('.popup-wrapper_reportage .popup-background');

    openButtons.forEach(button => {
      delete button.dataset.popupListenerAdded;
    });

    closeButtons.forEach(button => {
      delete button.dataset.popupListenerAdded;
    });

    if (popupBackground) {
      const newBg = popupBackground.cloneNode(true);
      popupBackground.parentNode.replaceChild(newBg, popupBackground);
    }

    if (this.popup && this.popup.cleanup) {
      this.popup.cleanup();
    }

    const shuffleElements = document.querySelectorAll('[data-shuffle]');
    shuffleElements.forEach(element => {
      delete element.dataset.popupShuffleInitialized;
      delete element.dataset.charElements;
    });

    const textElements = document.querySelectorAll('[data-split-done]');
    textElements.forEach(element => {
      delete element.dataset.splitDone;
    });

    document.querySelectorAll('.poster-block').forEach(posterBlock => {
      delete posterBlock.dataset.posterAnimationsInitialized;
      delete posterBlock.dataset.clickHandlerAdded;
    });
  },

  init() {
    const swiperMoveEl = document.querySelector('.swiper.reportage-move');
    const swiperFadeEl = document.querySelector('.swiper.reportage-fade');

    if (!swiperMoveEl || !swiperFadeEl) {
      return null;
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        this._initializeSwipers(swiperMoveEl, swiperFadeEl);
      });
    } else {
      setTimeout(() => {
        this._initializeSwipers(swiperMoveEl, swiperFadeEl);
      }, 100);
    }
  },

  _attachGuards(swiper) {
    if (!swiper || !swiper.on) return;

    const module = this;
    let previousRealIndex = swiper.realIndex || 0;

    swiper.on('slideChangeTransitionStart', () => {
    	document.body.classList.add('swiper-transitioning');
      if (!swiper || !swiper.slides) return;

      module.applyLogicalPrevNextClasses(swiper);
      module.animateSlideTextLines(swiper);

      const { prev, active, next } = module.getLogicalNeighbors(swiper);
      const originals = module._getOriginalSlides(swiper);
      const activeSlide = originals.find(s => module._getDataIndex(s) === active);
      const prevSlide = originals.find(s => module._getDataIndex(s) === prev);
      const nextSlide = originals.find(s => module._getDataIndex(s) === next);

      const currentRealIndex = swiper.realIndex || 0;
      const totalSlides = module._getUniqueDataIndices(swiper).length;

      let direction = 'next';
      if (totalSlides > 1) {
        const diff = currentRealIndex - previousRealIndex;
        if (diff === 1 || (previousRealIndex === totalSlides - 1 && currentRealIndex === 0)) {
          direction = 'next';
        } else if (diff === -1 || (previousRealIndex === 0 && currentRealIndex === totalSlides - 1)) {
          direction = 'prev';
        } else if (diff > 1) {
          direction = 'prev';
        } else if (diff < -1) {
          direction = 'next';
        }
      }
      previousRealIndex = currentRealIndex;

      module.updateBackgroundImages(activeSlide, prevSlide, nextSlide, direction);
    });
    
    swiper.on('slideChangeTransitionEnd', () => {
      document.body.classList.remove('swiper-transitioning');
    });

    module.applyLogicalPrevNextClasses(swiper);
    module.animateSlideTextLines(swiper);
  },

  _initializeSwipers(swiperMoveEl, swiperFadeEl) {
    this.cleanup();

    const wrapperMove = swiperMoveEl.querySelector('.swiper-wrapper');
    const wrapperFade = swiperFadeEl.querySelector('.swiper-wrapper');

    if (!wrapperMove || !wrapperFade) {
      return null;
    }

    this._duplicateSlidesBeforeInit(wrapperMove);
    this._duplicateSlidesBeforeInit(wrapperFade);

    this._assignDataIndices(wrapperMove);
    this._assignDataIndices(wrapperFade);

    this._prepareTextAnimationsForAllSlides(wrapperMove);
    this._prepareTextAnimationsForAllSlides(wrapperFade);

    const allSlides = Array.from(wrapperMove.querySelectorAll('.swiper-slide'));
    const enableLoop = allSlides.length > 1;

    const module = this;

    const swiperFadeInstance = new Swiper('.swiper.reportage-fade', {
      loop: enableLoop,
      loopPreventsSliding: false,
      loopAdditionalSlides: 0,
      speed: 950,
      slidesPerView: 1,
      centeredSlides: false,
      allowTouchMove: false,
      simulateTouch: false,
      touchRatio: 0,
      watchSlidesProgress: true,
      normalizeSlideIndex: true,
      effect: 'fade',
      fadeEffect: { crossFade: true },
      mousewheel: false,
      keyboard: false,
      initialSlide: 0,
      on: {
        init: function() {
          const s = this;

          requestAnimationFrame(() => {
            try { 
              s.updateSlides();
              s.updateProgress();
              s.updateSlidesClasses();
            } catch(e) {}

            module.applyLogicalPrevNextClasses(s);
            module._assignPermanentNumbers(s);
            module.animateSlideTextLines(s);

            setTimeout(() => {
              module._addClickToActivate(s);
              module.initPosterBlockAnimations();
            }, 150);
          });
        }
      }
    });

    const swiperMoveInstance = new Swiper('.swiper.reportage-move', {
      loop: enableLoop,
      loopPreventsSliding: false,
      loopAdditionalSlides: 0,
      speed: 1350,
      slidesPerView: window.innerWidth <= 767 ? 'auto' : 3,
      slideToClickedSlide: true,
      centeredSlides: true,
      allowTouchMove: false,
      simulateTouch: false,
      touchRatio: 0,
      grabCursor: false,
      watchSlidesProgress: true,
      normalizeSlideIndex: true,
      mousewheel: {
        enabled: true,
        sensitivity: 1,
        releaseOnEdges: false,
        thresholdDelta: 6,
        thresholdTime: 1400,
        eventsTarget: 'container'
      },
      initialSlide: 0,
      on: {
        init: function() {
          const s = this;

          requestAnimationFrame(() => {
            try { 
              s.updateSlides();
              s.updateProgress();
              s.updateSlidesClasses();
            } catch(e) {}

            module.applyLogicalPrevNextClasses(s);
            module._assignPermanentNumbers(s);
            module.animateSlideTextLines(s);
            module._attachGuards(s);

            setTimeout(() => {
              module._addClickToActivate(s);
              module.initPosterBlockAnimations();
            }, 150);
          });
        }
      }
    });

    module._addCustomTouchHandling(swiperMoveInstance, swiperMoveEl);

    this.swiperMove = swiperMoveInstance;
    this.swiperFade = swiperFadeInstance;

    window.swiperMove = swiperMoveInstance;
    window.swiperFade = swiperFadeInstance;

    this._syncSwipers(swiperMoveInstance, swiperFadeInstance);
    this._initializeBackgroundImages();
    this._initCustomPagination();

    setTimeout(() => {
      module.popup.init();
    }, 200);

    return { move: swiperMoveInstance, fade: swiperFadeInstance };
  }
});
