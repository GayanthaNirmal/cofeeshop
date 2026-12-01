/* Reportage Page - JavaScript block 6
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.utils = {
     norm(str) {
         return (str || '').trim().toLowerCase();
     },

     isElementActuallyHidden(el) {
         if (!el) return true;
         const s = getComputedStyle(el);
         if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') return true;
         if (!el.offsetParent && s.position !== 'fixed') return true;
         return false;
     },

     withTemporarilyShown(el, fn) {
         if (!el) return;
         const prev = {
             display: el.style.display,
             visibility: el.style.visibility,
             position: el.style.position,
             left: el.style.left,
             top: el.style.top,
             pointerEvents: el.style.pointerEvents
         };
         const needsTemp = ProjectApp.utils.isElementActuallyHidden(el);
         if (needsTemp) {
             el.style.visibility = 'hidden';
             el.style.position = 'absolute';
             el.style.left = '-99999px';
             el.style.top = '-99999px';
             el.style.pointerEvents = 'none';
             el.style.display = 'block';
         }
         try {
             fn();
         } finally {
             if (needsTemp) {
                 el.style.display = prev.display;
                 el.style.visibility = prev.visibility;
                 el.style.position = prev.position;
                 el.style.left = prev.left;
                 el.style.top = prev.top;
                 el.style.pointerEvents = prev.pointerEvents;
             }
         }
     },

     measureItemHeight(templates, projectList) {
         if (!templates.length) return 0;
         const probe = templates[0].cloneNode(true);
         probe.style.position = 'absolute';
         probe.style.left = '-99999px';
         probe.style.top = '-99999px';
         probe.style.visibility = 'hidden';
         probe.style.width = '100%';
         projectList.appendChild(probe);
         const h = probe.getBoundingClientRect().height;
         probe.remove();
         return h;
     },

     waitForImages(container) {
         const images = Array.from(container.querySelectorAll('img'));
         const imgPromises = images.map(img => {
             if (img.complete && img.naturalWidth > 0) return Promise.resolve();
             return new Promise(res => {
                 const done = () => res();
                 img.addEventListener('load', done, {once: true});
                 img.addEventListener('error', done, {once: true});
                 setTimeout(done, 500);
             });
         });
         return Promise.all(imgPromises);
     },

     waitFor(testFn, timeoutMs, intervalMs) {
         return new Promise((resolve) => {
             const start = Date.now();
             const iv = setInterval(() => {
                 let ok = false;
                 try { ok = !!testFn(); } catch (e) { ok = false; }
                 if (ok) { clearInterval(iv); resolve(true); return; }
                 if (Date.now() - start > (timeoutMs || 3000)) { clearInterval(iv); resolve(false); }
             }, intervalMs || 50);
         });
     }
};



ProjectApp.pageAnimations = {
  initCreatorHover() {
    if (window.innerWidth <= 991) return;
    
    const creatorBlock = document.querySelector('.creator-block');
    const creatorLinks = document.querySelectorAll('.creator-link');
    
    if (!creatorBlock || !creatorLinks.length) return;
    
    const oldBlock = creatorBlock.cloneNode(true);
    creatorBlock.parentNode.replaceChild(oldBlock, creatorBlock);
    
    let hoverTimeout;
    
    oldBlock.addEventListener('mouseenter', () => {
      clearTimeout(hoverTimeout);
      hoverTimeout = setTimeout(() => {
        const links = oldBlock.querySelectorAll('.creator-link');
        links.forEach((link, index) => {
          const reverseIndex = links.length - 1 - index;
          setTimeout(() => {
            link.classList.remove('animate-out');
            link.classList.add('animate-in');
          }, reverseIndex * 80);
        });
      }, 150);
    });
    
    oldBlock.addEventListener('mouseleave', () => {
      clearTimeout(hoverTimeout);
      const links = oldBlock.querySelectorAll('.creator-link');
      links.forEach((link, index) => {
        setTimeout(() => {
          link.classList.remove('animate-in');
          link.classList.add('animate-out');
        }, index * 80);
      });
    });
  },
  
  initAll() {
    ProjectApp.pageAnimations.initCreatorHover();
  }
};




ProjectApp.timeline = {
  storageKey: 'timeline_data',
  milliseconds: 0,
  element: null,
  intervalId: null,
  saveIntervalId: null,
  visibilityHandler: null,
  
  fmt(ms) {
    const t = Math.floor(ms);
    const m = Math.floor(t / 60000);
    const s = Math.floor((t % 60000) / 1000);
    const cs = Math.floor((t % 1000) / 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(cs).padStart(2, '0')}`;
  },
  
  initTimeline() {
    this.cleanup();
    
    this.element = document.querySelector('.timeline-block .text-mono');
    if (!this.element) return;
    
    try {
      const saved = JSON.parse(sessionStorage.getItem(this.storageKey));
      if (saved) {
        this.milliseconds = (parseFloat(saved.ms) || 0) + (Date.now() - (saved.t || Date.now()));
      }
    } catch(e) {
      this.milliseconds = 0;
    }
    
    this.element.textContent = this.fmt(this.milliseconds);
    this.start();
    
    this.saveIntervalId = setInterval(() => this.save(), 2000);
    
    const self = this;
    this.visibilityHandler = function() {
      if (document.hidden) {
        self.stop();
        self.save();
      } else {
        try {
          const saved = JSON.parse(sessionStorage.getItem(self.storageKey));
          if (saved) {
            self.milliseconds = (parseFloat(saved.ms) || 0) + (Date.now() - (saved.t || Date.now()));
          }
        } catch(e) {}
        self.start();
      }
    };
    
    document.addEventListener('visibilitychange', this.visibilityHandler);
    window.addEventListener('beforeunload', () => this.save());
  },
  
  start() {
    if (this.intervalId) return;
    let frameCount = 0;
    this.intervalId = setInterval(() => {
      this.milliseconds += 10;
      frameCount++;
      if (frameCount % 3 === 0) {
        this.element.textContent = this.fmt(this.milliseconds);
      }
    }, 10);
  },
  
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  },
  
  save() {
    try {
      sessionStorage.setItem(this.storageKey, JSON.stringify({
        ms: this.milliseconds,
        t: Date.now()
      }));
    } catch(e) {}
  },
  
  cleanup() {
    this.stop();
    if (this.saveIntervalId) {
      clearInterval(this.saveIntervalId);
      this.saveIntervalId = null;
    }
    if (this.visibilityHandler) {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
      this.visibilityHandler = null;
    }
  }
};
