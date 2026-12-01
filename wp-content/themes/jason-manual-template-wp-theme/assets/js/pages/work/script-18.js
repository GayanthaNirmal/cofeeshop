/* Work Page - JavaScript block 18
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.listModule = {
    _throttle(fn, wait) {
        let lastTime = 0;
        return function(...args) {
            const now = Date.now();
            if (now - lastTime >= wait) {
                lastTime = now;
                fn.apply(this, args);
            }
        };
    },

    animateOutCurrentItems: function(animateDividers = false) {
        return new Promise((resolve) => {
            const projectList = document.querySelector('.project-list');
            if (!projectList) { resolve(); return; }
            const visibleItems = Array.from(projectList.querySelectorAll('.project-item'));
            if (!visibleItems.length || !window.gsap) { resolve(); return; }

            const d = 0.6;
            const ez = 'mainEase';
            const tl = gsap.timeline({
                onComplete: resolve,
                defaults: {duration: d, ease: ez}
            });

            visibleItems.forEach((item, index) => {
                const delay = index * 0.01;
                if (animateDividers) {
                    const dividers = item.querySelectorAll('.list-divider');
                    if (dividers.length) tl.to(dividers, {scaleX: 0}, delay);
                }
                const clips = item.querySelectorAll('.hover-trigger, .list-video-wrapper');
                const texts = item.querySelectorAll('.name-medium, .text-abs, .text-mono:not(.description-block .text-mono)');
                if (clips.length) tl.to(clips, {clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)'}, delay);
                if (texts.length) tl.to(texts, {y: '110%'}, delay);
                const video = item.querySelector('.list-video.is--top');
                if (video) tl.to(video, {scale: '1.1'}, delay);
            });

            if (!tl.getChildren().length) resolve();
        });
    },

    initInfiniteScroll: function (animateDividers = true) {
        if (ProjectApp.state.scrollInitialized) return;
        const projectList = document.querySelector('.project-list');
        if (!projectList) return;

        const templates = ProjectApp.templateManager.getFilteredListTemplates();
        ProjectApp.listModule.hardResetListContainer(projectList);
        const total = templates.length;

        if (total === 0) {
            setTimeout(() => {
                const empty = document.createElement('div');
                empty.className = 'project-empty';
                empty.style.padding = '2rem';
                empty.textContent = 'No results found';
                empty.style.opacity = '0';
                projectList.appendChild(empty);
                if (window.gsap) {
                    gsap.to(empty, {opacity: 1, duration: 0.3});
                } else {
                    empty.style.opacity = '1';
                }
            }, 100);
            ProjectApp.state.scrollInitialized = true;
            return;
        }

        let itemHeight = ProjectApp.state.cachedItemHeight || ProjectApp.utils.measureItemHeight(templates, projectList);
        if (itemHeight <= 10) {
            return requestAnimationFrame(() => {
                itemHeight = ProjectApp.utils.measureItemHeight(templates, projectList);
                if (itemHeight > 10) ProjectApp.listModule.buildVirtual(itemHeight, templates, projectList, animateDividers);
            });
        }

        ProjectApp.listModule.buildVirtual(itemHeight, templates, projectList, animateDividers);
    },

    cleanupInfiniteScroll: function () {
        const projectList = document.querySelector('.project-list');
        if (projectList && ProjectApp.state.scrollListener) {
            projectList.removeEventListener('scroll', ProjectApp.state.scrollListener);
        }
        ProjectApp.state.scrollInitialized = false;
        ProjectApp.state.scrollListener = null;
        ProjectApp.state.cachedItemHeight = null;
    },

    rebuildListForCurrentFilter: async function () {
        const projectList = document.querySelector('.project-list');
        if (!projectList) return;

        const savedScrollTop = projectList.scrollTop;

        await ProjectApp.listModule.animateOutCurrentItems(false);
        await new Promise(resolve => setTimeout(resolve, 100));

        ProjectApp.listModule.cleanupInfiniteScroll();
        ProjectApp.state.cachedItemHeight = null;
        ProjectApp.state.scrollInitialized = false;

        ProjectApp.state.restoreScrollTop = savedScrollTop;

        ProjectApp.listModule.initInfiniteScroll(false);

        if (ProjectApp.filterModule && ProjectApp.filterModule.updateCurrentTotalCount) {
            ProjectApp.filterModule.updateCurrentTotalCount();
        }
    },

    buildVirtual: function (itemHeight, templates, projectList, animateDividers = true) {
        const sentinelTop = document.createElement('div');
        sentinelTop.className = 'virtual-sentinel';
        sentinelTop.style.height = (templates.length * itemHeight * 100) + 'px';
        sentinelTop.style.position = 'absolute';
        sentinelTop.style.top = '0';
        sentinelTop.style.left = '0';
        sentinelTop.style.right = '0';
        sentinelTop.style.pointerEvents = 'none';
        projectList.appendChild(sentinelTop);

        const bufferSize = window.innerWidth > 991 ? 10 : 3;
        let offset = 0;
        const itemPool = new Map();
        const animatedItems = new Set();

        function getItem(index) {
            const N = templates.length;
            const sourceIndex = ((index % N) + N) % N;
            if (itemPool.has(index)) return itemPool.get(index);

            const clone = templates[sourceIndex].cloneNode(true);
            clone.style.position = 'absolute';
            clone.style.width = '100%';
            clone.style.left = '0';
            clone.dataset.index = String(index);

            const idxEl = clone.querySelector('[data-index]');
            if (idxEl) {
                const displayIndex = sourceIndex + 1;
                idxEl.textContent = displayIndex < 10 ? `0${displayIndex}` : String(displayIndex);
            }
            
            if (ProjectApp.animations && ProjectApp.animations.addVideoExpandToListItem) {
                ProjectApp.animations.addVideoExpandToListItem(clone);
            }

            if (ProjectApp.textStyling && ProjectApp.textStyling.italicizeFirstLetters) {
                const nameMediums = clone.querySelectorAll('.name-medium');
                nameMediums.forEach(el => {
                    const alreadySplit = el.querySelector('.word');
                    if (!alreadySplit) {
                        new SplitType(el, { types: 'lines, words', tagName: 'span' });

                        const lines = el.querySelectorAll('.line');
                        lines.forEach(function(line) {
                            if (!line.parentElement.classList.contains('line-wrapper')) {
                                const wrapper = document.createElement('div');
                                wrapper.className = 'line-wrapper';
                                wrapper.style.overflow = 'hidden';
                                line.parentNode.insertBefore(wrapper, line);
                                wrapper.appendChild(line);
                            }
                        });

                        const words = el.querySelectorAll('.word');
                        words.forEach(word => {
                            const text = word.textContent || '';
                            const match = text.match(/[A-Za-zÀ-ÖØ-öø-ÿĀ-žА-Яа-яЇїІіЄєҐґ]/);
                            if (match) {
                                const idx = match.index;
                                const before = text.slice(0, idx);
                                const firstChar = text[idx];
                                const after = text.slice(idx + 1);

                                word.innerHTML = before + 
                                    '<span class="char has--style-italic">' + firstChar + '</span>' + 
                                    after;
                            }
                        });
                    }
                });
            }

            if (window.gsap) {
                if (animateDividers) {
                    const dividers = clone.querySelectorAll('.list-divider');
                    if (dividers.length) gsap.set(dividers, {scaleX: 0});
                }
                const clips = clone.querySelectorAll('.hover-trigger, .list-video-wrapper');
                const texts = clone.querySelectorAll('.name-medium, .text-abs, .text-mono:not(.description-block .text-mono)');
                const video = clone.querySelector('.list-video.is--top');
                if (clips.length) gsap.set(clips, {clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)'});
                if (texts.length) gsap.set(texts, {y: '110%'});
                if (video) gsap.set(video, {scale: 1.1});
            }

        if (window.innerWidth > 991) {
            if (ProjectApp.animations && ProjectApp.animations.addHoverAnimationToListItem) {
                ProjectApp.animations.addHoverAnimationToListItem(clone);
            }
        }

            itemPool.set(index, clone);
            return clone;
        }

        const isSwitchingToList = ProjectApp.state._switchingToList || false;
    
        function animateItem(item, delay = 0) {
            const itemIndex = item.dataset.index;
            if (animatedItems.has(itemIndex)) return;
            animatedItems.add(itemIndex);

            const isMobile = window.innerWidth <= 991;
            const d = isMobile ? 0.3 : 0.6;
            const ez = 'mainEase';

            const shouldAnimate = !isMobile || isSwitchingToList;

            if (animateDividers) {
                const dividers = item.querySelectorAll('.list-divider');
                if (dividers.length) {
                    if (shouldAnimate) {
                        gsap.to(dividers, {scaleX: 1, duration: d, ease: ez, delay: isMobile ? 0 : delay});
                    } else {
                        gsap.set(dividers, {scaleX: 1});
                    }
                }
            }

            const clips = item.querySelectorAll('.hover-trigger, .list-video-wrapper');
            const texts = item.querySelectorAll('.name-medium, .text-abs, .text-mono:not(.description-block .text-mono)');
            const video = item.querySelector('.list-video.is--top');

            if (shouldAnimate) {
                if (clips.length) gsap.to(clips, {
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                    duration: d,
                    ease: ez,
                    delay: isMobile ? 0 : delay
                });
                if (texts.length) gsap.to(texts, {y: '0%', duration: d, ease: ez, delay: isMobile ? 0 : delay});
                if (video) gsap.to(video, {scale: 1, duration: d, ease: ez, delay: isMobile ? 0 : delay});
            } else {
                if (clips.length) gsap.set(clips, {clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'});
                if (texts.length) gsap.set(texts, {y: '0%'});
                if (video) gsap.set(video, {scale: 1});
            }
        }

        function updateVisible() {
            const containerH = projectList.clientHeight || window.innerHeight;
            const scrollTop = projectList.scrollTop;
            const adjusted = scrollTop + (offset * itemHeight);
            const startIndex = Math.floor(adjusted / itemHeight) - bufferSize;
            const endIndex = Math.ceil((adjusted + containerH) / itemHeight) + bufferSize;
            const active = new Set();

            const toAdd = [];
            for (let i = startIndex; i <= endIndex; i++) {
                active.add(i);
                const node = getItem(i);
                const wasNew = !node.parentElement;
                if (wasNew) {
                    node.style.top = ((i - offset) * itemHeight) + 'px';
                    toAdd.push(node);
                } else {
                    node.style.top = ((i - offset) * itemHeight) + 'px';
                }
            }

            if (toAdd.length) {
                const fragment = document.createDocumentFragment();
                toAdd.forEach(node => fragment.appendChild(node));
                projectList.appendChild(fragment);

                requestAnimationFrame(() => {
                    toAdd.forEach(node => animateItem(node));
                });
            }

            const toRemove = [];
            Array.from(projectList.children).forEach(child => {
                if (child.classList.contains('virtual-sentinel')) return;
                const idx = parseInt(child.dataset && child.dataset.index, 10);
                if (!isNaN(idx) && !active.has(idx)) {
                    toRemove.push({ child, idx });
                }
            });

            toRemove.forEach(({ child, idx }) => {
                child.remove();
                itemPool.delete(idx);
                animatedItems.delete(String(idx));
            });

            if (scrollTop < itemHeight * 3) {
                offset -= templates.length;
                projectList.scrollTop = scrollTop + (templates.length * itemHeight);
            } else if (scrollTop > projectList.scrollHeight - containerH - (itemHeight * 3)) {
                offset += templates.length;
                projectList.scrollTop = scrollTop - (templates.length * itemHeight);
            }

            if (ProjectApp.playerModule?._observeListItems && window.innerWidth <= 991) {
                ProjectApp.playerModule._observeListItems();
            }
        }

        if (ProjectApp.state.restoreScrollTop !== undefined) {
            projectList.scrollTop = ProjectApp.state.restoreScrollTop;
            delete ProjectApp.state.restoreScrollTop;
        } else {
            projectList.scrollTop = 0;
        }

        ProjectApp.state.scrollListener = ProjectApp.listModule._throttle(updateVisible, 16);
        projectList.addEventListener('scroll', ProjectApp.state.scrollListener);
        updateVisible();
        ProjectApp.state.scrollInitialized = true;

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                const items = Array.from(projectList.querySelectorAll('.project-item')).filter(el => el.offsetParent !== null);
                if (!items.length || !window.gsap) return;
                items.forEach(item => {
                    animatedItems.delete(item.dataset.index);
                });
                items.forEach((item, index) => {
                    animateItem(item, index * 0.01);
                });
            });
        });
        
        if (isSwitchingToList) {
            setTimeout(() => {
                ProjectApp.state._switchingToList = false;
            }, 1000);
        }
    },

    hardResetListContainer: function(projectList) {
        projectList.innerHTML = '';
    },

    ensureListInit: function() {
        if(ProjectApp.state.scrollInitialized) return;
        const projectList = document.querySelector('.project-list');
        if(!projectList) return;
        ProjectApp.state.currentView = 'list';
        ProjectApp.listModule.initInfiniteScroll(true);

        if (window.innerWidth > 991) {
            setTimeout(() => {
                if (ProjectApp.swiperModule && ProjectApp.swiperModule.initBackgroundVideoHover) {
                    ProjectApp.swiperModule.initBackgroundVideoHover();
                }
            }, 100);
        }
    },

    updateListItemIndices: function() {
        const projectList = document.querySelector('.project-list');
        if(!projectList) return;
        const visibleItems = Array.from(projectList.querySelectorAll('.project-item'));
        visibleItems.forEach((item, index) => {
            const indexElements = item.querySelectorAll('[data-index]');
            indexElements.forEach(el => {
                const displayIndex = index + 1;
                el.textContent = displayIndex < 10 ? `0${displayIndex}` : String(displayIndex);
            });
        });
    }
};
