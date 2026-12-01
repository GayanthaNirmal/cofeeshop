/* Reportage Page - JavaScript block 9
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.reportageSwiper = {
  swiperMove: null,
  swiperFade: null,
  _cachedBackgroundImages: null,
  currentX: window.innerWidth * 0.49,
  currentY: window.innerHeight * 0.03,
  _paginationTrack: null,
  _paginationWrapper: null,
  _paginationItemHeight: 0,
  _paginationCurrentIndex: 0,
  _originalSlideCount: 0,
  _pendingPaginationIndex: 0,
  _originalSlideCount: 0,
  _pendingPaginationIndex: 0,
  isPosterExpanded: false,

  get swiper() {
    return this.swiperFade;
  },

  _two(n){ n = Number(n)||0; return n<10 ? ('0'+n) : String(n); },

  _getOriginalSlides(swiper){
    if (!swiper || !swiper.slides) return [];
    return Array.from(swiper.slides).filter(s => 
      !s.classList.contains('swiper-slide-duplicate')
    );
  },

  _initCustomPagination() {
    const paginationEl = document.querySelector('.swiper-pagination');
    if (!paginationEl) return;

    const fadeSwiper = this.swiperFade;
    if (!fadeSwiper) return;

    const wrapper = fadeSwiper.wrapperEl;
    const storedCount = wrapper?.dataset?.originalSlideCount;
    this._originalSlideCount = storedCount ? parseInt(storedCount) : this._getUniqueDataIndices(fadeSwiper).length;

    if (this._originalSlideCount === 0) return;

    paginationEl.innerHTML = '';

    paginationEl.style.cssText = `
      display: flex;
      align-items: center;
      gap: 0.3em;
    `;

    const currentWrapper = document.createElement('div');
    currentWrapper.className = 'pagination-current-wrapper';
    currentWrapper.style.cssText = `
      overflow: hidden;
      position: relative;
    `;

    const track = document.createElement('div');
    track.className = 'pagination-track';
    track.style.cssText = `
      display: flex;
      flex-direction: column;
    `;

    for (let i = 0; i <= this._originalSlideCount; i++) {
      const num = document.createElement('div');
      num.className = 'pagination-number';
      num.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 1.2;
      `;

      const displayIndex = i === this._originalSlideCount ? 0 : i;
      num.textContent = this._two(displayIndex + 1);

      track.appendChild(num);
    }

    currentWrapper.appendChild(track);

    const separator = document.createElement('span');
    separator.className = 'pagination-separator';
    separator.textContent = '/';

    const total = document.createElement('span');
    total.className = 'pagination-total';
    total.textContent = this._two(this._originalSlideCount);

    paginationEl.appendChild(currentWrapper);
    paginationEl.appendChild(separator);
    paginationEl.appendChild(total);

    this._paginationTrack = track;
    this._paginationWrapper = currentWrapper;
    this._paginationCurrentIndex = 0;

    requestAnimationFrame(() => {
      const firstNumber = track.querySelector('.pagination-number');
      if (firstNumber) {
        const rect = firstNumber.getBoundingClientRect();
        this._paginationItemHeight = rect.height;
        currentWrapper.style.height = Math.ceil(rect.height) + 'px';

        const initialIndex = this._pendingPaginationIndex || 0;
        this._updatePaginationPosition(initialIndex, false);
        this._pendingPaginationIndex = initialIndex;

      }
    });
  },

  _updatePaginationPosition(newIndex, animate = true) {
    if (!this._paginationTrack || !this._paginationItemHeight) {
      this._pendingPaginationIndex = newIndex;
      return;
    }

    const total = this._originalSlideCount;
    if (total === 0) return;

    const previousIndex = this._paginationCurrentIndex;
    const itemHeight = this._paginationItemHeight;

    let targetIndex = newIndex;

    if (previousIndex === 0 && newIndex === total - 1) {
      this._paginationTrack.style.transition = 'none';
      this._paginationTrack.style.transform = `translateY(-${total * itemHeight}px)`;

      this._paginationTrack.offsetHeight;

      requestAnimationFrame(() => {
        this._paginationTrack.style.transition = 'transform 0.8s cubic-bezier(0.75, 0, 0.25, 1)';
        this._paginationTrack.style.transform = `translateY(-${newIndex * itemHeight}px)`;
      });

      this._paginationCurrentIndex = newIndex;
      this._pendingPaginationIndex = newIndex;
      return;
    }

    if (previousIndex === total - 1 && newIndex === 0) {
      targetIndex = total;

      this._paginationTrack.style.transition = animate
        ? 'transform 0.8s cubic-bezier(0.75, 0, 0.25, 1)'
        : 'none';
      this._paginationTrack.style.transform = `translateY(-${targetIndex * itemHeight}px)`;

      if (animate) {
        setTimeout(() => {
          this._paginationTrack.style.transition = 'none';
          this._paginationTrack.style.transform = 'translateY(0px)';
          this._paginationCurrentIndex = 0;
          this._pendingPaginationIndex = 0;
        }, 420);
      } else {
        this._paginationCurrentIndex = 0;
        this._pendingPaginationIndex = 0;
      }
      return;
    }

    this._paginationTrack.style.transition = animate
      ? 'transform 0.8s cubic-bezier(0.75, 0, 0.25, 1)'
      : 'none';
    this._paginationTrack.style.transform = `translateY(-${targetIndex * itemHeight}px)`;

    this._paginationCurrentIndex = targetIndex;
    this._pendingPaginationIndex = targetIndex;
  },

  _onSlideChangeUpdatePagination(forceIndex = null) {
    const fadeSwiper = this.swiperFade;
    if (!fadeSwiper || !this._originalSlideCount) return;

    const realIndex = forceIndex !== null 
      ? forceIndex % this._originalSlideCount 
      : fadeSwiper.realIndex % this._originalSlideCount;

    this._updatePaginationPosition(realIndex, true);
  },

  _getBackgroundImages() {
  	if (!this._cachedBackgroundImages) {
    	this._cachedBackgroundImages = document.querySelectorAll('.background-image');
  	}
  	return this._cachedBackgroundImages;
	},

  updateBackgroundImages(activeSlide, prevSlide, nextSlide, direction) {
    const moveSwiper = this.swiperMove;
    if (!moveSwiper || !moveSwiper.slides) return;

    const slides = Array.from(moveSwiper.slides);
    const activeMoveSlide = slides.find(s => 
      s.classList.contains('swiper-slide-active')
    );
    const prevMoveSlide = slides.find(s => 
      s.classList.contains('swiper-slide-prev') || s.classList.contains('is--prev-logical')
    );
    const nextMoveSlide = slides.find(s => 
      s.classList.contains('swiper-slide-next') || s.classList.contains('is--next-logical')
    );

    const activeImage = activeMoveSlide ? activeMoveSlide.querySelector('.poster-image') : null;
    const prevImage = prevMoveSlide ? prevMoveSlide.querySelector('.poster-image') : null;
    const nextImage = nextMoveSlide ? nextMoveSlide.querySelector('.poster-image') : null;

    const activeSrc = activeImage ? (activeImage.src || activeImage.getAttribute('src') || '') : '';
    const prevSrc = prevImage ? (prevImage.src || prevImage.getAttribute('src') || '') : '';
    const nextSrc = nextImage ? (nextImage.src || nextImage.getAttribute('src') || '') : '';

    this._updateImageGroupToActive(activeSrc, prevSrc, nextSrc, direction);
  },

  _updateImageGroupToActive(activeSrc, prevSrc, nextSrc, direction) {

    const now = Date.now();

    this._lastBgUpdate = now;
    this._lastBgUpdateSrc = activeSrc;

    const backgroundImages = this._getBackgroundImages();
    if (backgroundImages.length < 2) return;

    const image1 = backgroundImages[0];
    const image2 = backgroundImages[1];

    const currentZ1 = parseInt(image1.style.zIndex) || 2;
    const currentZ2 = parseInt(image2.style.zIndex) || 1;

    let activeImage, transitionImage;

    if (currentZ1 >= currentZ2) {
      activeImage = image1;
      transitionImage = image2;
    } else {
      activeImage = image2;
      transitionImage = image1;
    }

    const currentActiveSrc = activeImage.src || activeImage.getAttribute('src') || '';

    if (currentActiveSrc === activeSrc) return;

    if (direction === 'next') {

      transitionImage.style.zIndex = '3';
      activeImage.style.zIndex = '2';
      
      if (activeSrc) {
        transitionImage.src = activeSrc;
        transitionImage.style.transition = 'none';
        transitionImage.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (window.gsap) {
              gsap.to(transitionImage, {
                clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                duration: 1.35,
                ease: 'transitionEase',
                onComplete: () => {
                  transitionImage.style.zIndex = '2';
                  activeImage.style.zIndex = '1';
                  activeImage.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
                }
              });
            } else {
              transitionImage.style.transition = 'clip-path 1.35s cubic-bezier(0.75, 0, 0, 1)';
              transitionImage.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';

              setTimeout(() => {
                transitionImage.style.zIndex = '2';
                activeImage.style.zIndex = '1';
                activeImage.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';
              }, 1350);
            }
          });
        });
      }

    } else if (direction === 'prev') {
      transitionImage.src = activeSrc;
      transitionImage.style.transition = 'none';
      transitionImage.style.zIndex = '1';
      transitionImage.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
      
      activeImage.style.zIndex = '2';
      activeImage.style.transition = 'none';

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (window.gsap) {
            gsap.to(activeImage, {
              clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)',
              duration: 1.35,
              ease: 'transitionEase',
              onComplete: () => {
                transitionImage.style.zIndex = '2';
                activeImage.style.zIndex = '1';
              }
            });
          } else {
            activeImage.style.transition = 'clip-path 1.35s cubic-bezier(0.75, 0, 0, 1)';
            activeImage.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

            setTimeout(() => {
              transitionImage.style.zIndex = '2';
              activeImage.style.zIndex = '1';
            }, 1350);
          }
        });
      });
    }
  },

  _initializeBackgroundImages() {
    const backgroundImages = this._getBackgroundImages();

    if (backgroundImages.length >= 2) {
      const image1 = backgroundImages[0];
      const image2 = backgroundImages[1];

      image1.style.zIndex = '2';
      image2.style.zIndex = '1';
      image1.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
      image2.style.clipPath = 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)';

      const swiper = this.swiperMove;
      if (swiper && swiper.slides && swiper.slides.length > 0) {
        const activeSlide = swiper.slides[swiper.activeIndex];
        const firstPosterImage = activeSlide ? activeSlide.querySelector('.poster-image') : null;

        if (firstPosterImage) {
          const firstSrc = firstPosterImage.src || firstPosterImage.getAttribute('src') || '';
          if (firstSrc) {
            image1.src = firstSrc;
          }
        }
      }
    }
  },

  _getDataIndex(el){
    if (!el) return null;
    const v = el.getAttribute('data-swiper-slide-index');
    if (v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  },

  _getUniqueDataIndices(swiper){
    const originals = this._getOriginalSlides(swiper);
    const seen = new Set();
    const list = [];
    originals.forEach(slide=>{
      const idx = this._getDataIndex(slide);
      if (idx != null && !seen.has(idx)) { 
        seen.add(idx); 
        list.push(idx); 
      }
    });
    return list.sort((a, b) => a - b);
  },

  _forEachByDataIndex(swiper, dataIdx, fn){
    if (!swiper || !swiper.slides) return;
    const want = String(dataIdx);
    Array.from(swiper.slides).forEach(slide=>{
      if (slide.getAttribute('data-swiper-slide-index') === want) fn(slide);
    });
  },

  _duplicateSlidesBeforeInit(wrapper) {
    const originalSlides = Array.from(wrapper.querySelectorAll('.swiper-slide'));
    const slideCount = originalSlides.length;

    wrapper.dataset.originalSlideCount = String(slideCount);

    if (slideCount >= 6) {
      return slideCount;
    }

    const duplicationsNeeded = Math.ceil(6 / slideCount);

    for (let dup = 1; dup < duplicationsNeeded; dup++) {
      originalSlides.forEach((slide) => {
        const clone = slide.cloneNode(true);
        wrapper.appendChild(clone);
      });
    }

    const finalCount = wrapper.querySelectorAll('.swiper-slide').length;

    return finalCount;
  },

  _assignDataIndices(wrapper) {
    const allSlides = Array.from(wrapper.querySelectorAll('.swiper-slide'));
    const originalCount = this._getOriginalSlideCount(wrapper);
    
    allSlides.forEach((slide, index) => {
      const dataIndex = index % originalCount;
      slide.setAttribute('data-swiper-slide-index', String(dataIndex));
      slide.setAttribute('data-source-index', String(dataIndex));
    });
  },
  
  _getOriginalSlideCount(wrapper) {
    if (wrapper.dataset.originalSlideCount) {
      return parseInt(wrapper.dataset.originalSlideCount);
    }

    const allSlides = wrapper.querySelectorAll('.swiper-slide');
    const seen = new Set();

    allSlides.forEach(slide => {
      const dataIndex = slide.getAttribute('data-swiper-slide-index');
      if (dataIndex !== null) {
        seen.add(dataIndex);
      }
    });

    return seen.size || allSlides.length;
  },

  _splitTextIntoLines(element) {
    if (!element || !window.SplitType) return;
    if (element.dataset.splitDone) return;

    const computedStyle = window.getComputedStyle(element);
    if (!element.style.width && computedStyle.width === 'auto') {
      element.style.width = '100%';
    }

    element.offsetHeight;

    new SplitType(element, {
      types: 'lines',
      tagName: 'span'
    });

    element.querySelectorAll('.line').forEach(line => {
      const wrapper = document.createElement('div');
      wrapper.style.overflow = 'hidden';
      line.parentNode.insertBefore(wrapper, line);
      wrapper.appendChild(line);
    });

    element.dataset.splitDone = 'true';
  },

  _prepareTextAnimationsForAllSlides(wrapper) {
    const allSlides = Array.from(wrapper.querySelectorAll('.swiper-slide'));
    const originalCount = this._getOriginalSlideCount(wrapper);

    const processedIndices = new Set();

    allSlides.forEach((slide, slideIndex) => {
      const dataIndex = slide.getAttribute('data-swiper-slide-index');
      
      if (!processedIndices.has(dataIndex)) {
        const textAbs = slide.querySelector('.reportage-bottom .text-abs');
        const textMono = slide.querySelector('.reportage-bottom .text-mono');
        const nameLarge = slide.querySelector('.name-large');

        if (textAbs && !textAbs.dataset.splitDone) this._splitTextIntoLines(textAbs);
        if (textMono && !textMono.dataset.splitDone) this._splitTextIntoLines(textMono);
        if (nameLarge && !nameLarge.dataset.splitDone) this._splitTextIntoLines(nameLarge);

        processedIndices.add(dataIndex);
      }
    });

    this._syncTextAcrossAllSlides(wrapper);
  },

  _syncTextAcrossAllSlides(wrapper) {
    const allSlides = Array.from(wrapper.querySelectorAll('.swiper-slide'));
    const slidesByDataIndex = new Map();

    allSlides.forEach(slide => {
      const dataIndex = slide.getAttribute('data-swiper-slide-index');
      if (!slidesByDataIndex.has(dataIndex)) {
        slidesByDataIndex.set(dataIndex, []);
      }
      slidesByDataIndex.get(dataIndex).push(slide);
    });

    let syncedCount = 0;

    slidesByDataIndex.forEach((slides, dataIndex) => {
      if (slides.length > 1) {
        const sourceSlide = slides[0];
        
        for (let i = 1; i < slides.length; i++) {
          const targetSlide = slides[i];

          const sourceTextAbs = sourceSlide.querySelector('.reportage-bottom .text-abs');
          const targetTextAbs = targetSlide.querySelector('.reportage-bottom .text-abs');
          if (sourceTextAbs && targetTextAbs && sourceTextAbs.dataset.splitDone) {
            targetTextAbs.innerHTML = sourceTextAbs.innerHTML;
            targetTextAbs.dataset.splitDone = 'true';
          }

          const sourceTextMono = sourceSlide.querySelector('.reportage-bottom .text-mono');
          const targetTextMono = targetSlide.querySelector('.reportage-bottom .text-mono');
          if (sourceTextMono && targetTextMono && sourceTextMono.dataset.splitDone) {
            targetTextMono.innerHTML = sourceTextMono.innerHTML;
            targetTextMono.dataset.splitDone = 'true';
          }

          const sourceNameLarge = sourceSlide.querySelector('.name-large');
          const targetNameLarge = targetSlide.querySelector('.name-large');
          if (sourceNameLarge && targetNameLarge && sourceNameLarge.dataset.splitDone) {
            targetNameLarge.innerHTML = sourceNameLarge.innerHTML;
            targetNameLarge.dataset.splitDone = 'true';
          }

          syncedCount++;
        }
      }
    });

    if (syncedCount > 0) {
    }
  },

  animateSlideTextLines(swiper, forceIndex = null) {
    if (!swiper || !swiper.slides || !window.gsap) return;

    if (forceIndex !== null) {
      this.applyLogicalPrevNextClasses(swiper, forceIndex);
    }

    Array.from(swiper.slides).forEach((slide, index) => {
      const isPrev = slide.classList.contains('is--prev-logical');
      const isNext = slide.classList.contains('is--next-logical');
      const isActive = slide.classList.contains('is--active-logical');

      const textAbsLines = slide.querySelectorAll('.reportage-bottom .text-abs .line');
      const textMonoLines = slide.querySelectorAll('.reportage-bottom .text-mono .line');
      const allLines = [...textAbsLines, ...textMonoLines];

      if (allLines.length === 0) return;

      if (isPrev) {
        gsap.to(allLines, {
        //allLines.forEach((line) => {
          //gsap.to(line, {
            y: '-110%',
            duration: 0.8,
            stagger: 0.08,
            ease: 'headingHoverEase',
          //});
        });
      }

      if (isNext) {
        gsap.to(allLines, {
        //allLines.forEach((line) => {
          //gsap.to(line, {
            y: '110%',
            duration: 0.8,
            stagger: 0.08,
            ease: 'headingHoverEase',
          //});
        });
      }

      if (isActive) {
        gsap.to(allLines, {
        //allLines.forEach((line) => {
          //gsap.to(line, {
            y: '0%',
            duration: 0.8,
            stagger: 0.08,
            ease: 'headingHoverEase',
          //});
        });
      }
    });
  },

  _assignPermanentNumbers(swiper){
    if (!swiper || !swiper.slides) return;

    const allSlides = Array.from(swiper.slides);

    allSlides.forEach(slide => {
      const dataIdx = slide.getAttribute('data-swiper-slide-index');
      if (dataIdx === null) return;

      const target = slide.querySelector('[data-slide-index]');
      if (target) {
        const displayNumber = this._two(parseInt(dataIdx) + 1);
        target.textContent = displayNumber;
        target.dataset.permanentNumber = displayNumber;
      }
    });
  },

  addHoverAnimationToPosterBlock(posterBlock) {
    if (posterBlock.dataset.posterAnimationsInitialized === 'true') return;
    posterBlock.dataset.posterAnimationsInitialized = 'true';

    posterBlock.querySelectorAll('[data-shuffle-move]').forEach(el => {
      if (ProjectApp.animations && ProjectApp.animations.initShuffleMove) {
        ProjectApp.animations.initShuffleMove(el);
      }
    });

    posterBlock.querySelectorAll('[data-shuffle-plain]').forEach(el => {
      if (ProjectApp.animations && ProjectApp.animations.initShufflePlain) {
        ProjectApp.animations.initShufflePlain(el);
      }
    });

    if (!posterBlock.dataset.clickHandlerAdded) {
      posterBlock.dataset.clickHandlerAdded = 'true';
      posterBlock.style.cursor = 'pointer';
      posterBlock.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();

        const parentSlide = posterBlock.closest('.swiper-slide');
        if (!parentSlide || !parentSlide.classList.contains('swiper-slide-active')) {
          return;
        }

        const isAdding = !posterBlock.classList.contains('is--large');
        posterBlock.classList.toggle('is--large');

        ProjectApp.reportageSwiper.isPosterExpanded = isAdding;

        const moveSwiper = ProjectApp.reportageSwiper.swiperMove;
        const fadeSwiper = ProjectApp.reportageSwiper.swiperFade;

        if (isAdding) {
          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.getAll().forEach(trigger => trigger.disable());
          }

          if (moveSwiper) {
            moveSwiper.allowSlideNext = false;
            moveSwiper.allowSlidePrev = false;
            moveSwiper.allowTouchMove = false;
            if (moveSwiper.mousewheel && moveSwiper.mousewheel.disable) {
              moveSwiper.mousewheel.disable();
            }
            if (moveSwiper.keyboard && moveSwiper.keyboard.disable) {
              moveSwiper.keyboard.disable();
            }
          }

          if (fadeSwiper) {
            fadeSwiper.allowSlideNext = false;
            fadeSwiper.allowSlidePrev = false;
            fadeSwiper.allowTouchMove = false;
            if (fadeSwiper.mousewheel && fadeSwiper.mousewheel.disable) {
              fadeSwiper.mousewheel.disable();
            }
            if (fadeSwiper.keyboard && fadeSwiper.keyboard.disable) {
              fadeSwiper.keyboard.disable();
            }
          }
        } else {
          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.getAll().forEach(trigger => trigger.enable());
          }

          if (moveSwiper) {
            moveSwiper.allowSlideNext = true;
            moveSwiper.allowSlidePrev = true;
            moveSwiper.allowTouchMove = true;
            if (moveSwiper.mousewheel && moveSwiper.mousewheel.enable) {
              moveSwiper.mousewheel.enable();
            }
            if (moveSwiper.keyboard && moveSwiper.keyboard.enable) {
              moveSwiper.keyboard.enable();
            }
          }

          if (fadeSwiper) {
            fadeSwiper.allowSlideNext = true;
            fadeSwiper.allowSlidePrev = true;
            fadeSwiper.allowTouchMove = true;
            if (fadeSwiper.mousewheel && fadeSwiper.mousewheel.enable) {
              fadeSwiper.mousewheel.enable();
            }
            if (fadeSwiper.keyboard && fadeSwiper.keyboard.enable) {
              fadeSwiper.keyboard.enable();
            }
          }
        }

        const cursorTextBlock = posterBlock.querySelector('.cursor-text-block');
        if (cursorTextBlock) {
          cursorTextBlock.style.transform = isAdding ? 'translateY(-100%)' : 'translateY(0%)';
        }

        const infoWrapper = document.querySelector('.info-wrapper');
        if (infoWrapper) {
          infoWrapper.style.zIndex = isAdding ? '0' : '900';
        }

        const prevSlide = document.querySelector('.swiper-slide-prev');
        const nextSlide = document.querySelector('.swiper-slide-next');

        if (prevSlide) {
          const prevPosterImage = prevSlide.querySelector('.poster-image');
          if (prevPosterImage) {
            prevPosterImage.style.transform = isAdding ? 'translateX(-100%)' : 'translateX(0%)';
          }
        }

        if (nextSlide) {
          const nextPosterImage = nextSlide.querySelector('.poster-image');
          if (nextPosterImage) {
            nextPosterImage.style.transform = isAdding ? 'translateX(100%)' : 'translateX(0%)';
          }
        }

        if (isAdding) {
          const activeSlide = document.querySelector('.swiper-slide-active');
          const logicalPrevSlide = document.querySelector('.swiper-slide.is--prev-logical');

          [activeSlide, logicalPrevSlide].forEach(slide => {
            if (!slide) return;
            const previewWrapper = slide.querySelector('.preview-wrapper_reportage');
            if (previewWrapper) {
              const previewBlocks = previewWrapper.querySelectorAll('.preview-block_reportage');
              if (previewBlocks[0]) {
                previewBlocks[0].style.clipPath = 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)';
              }
              if (previewBlocks[1]) {
                previewBlocks[1].style.clipPath = 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)';
              }
            }
          });
        } else {
          const activeSlide = document.querySelector('.swiper-slide-active');
          const logicalPrevSlide = document.querySelector('.swiper-slide.is--prev-logical');

          [activeSlide, logicalPrevSlide].forEach(slide => {
            if (!slide) return;
            const previewWrapper = slide.querySelector('.preview-wrapper_reportage');
            if (previewWrapper) {
              const previewBlocks = previewWrapper.querySelectorAll('.preview-block_reportage');
              previewBlocks.forEach(block => {
                block.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
              });
            }
          });
        }
      });
    }
  },

  initPosterBlockAnimations() {
    document.querySelectorAll('.poster-block').forEach(posterBlock => {
      ProjectApp.reportageSwiper.addHoverAnimationToPosterBlock(posterBlock);
    });
  },
  _assignDataIndices(wrapper) {
  const allSlides = Array.from(wrapper.querySelectorAll('.swiper-slide'));
  const originalCount = this._getOriginalSlideCount(wrapper);
  
  console.log('_assignDataIndices:', {
    totalSlides: allSlides.length,
    originalCount,
    datasetOriginalCount: wrapper.dataset.originalSlideCount
  });
  
  allSlides.forEach((slide, index) => {
    const dataIndex = index % originalCount;
    slide.setAttribute('data-swiper-slide-index', String(dataIndex));
    slide.setAttribute('data-source-index', String(dataIndex));
  });
},
};
