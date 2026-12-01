/* Reportage Page - JavaScript block 7
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

ProjectApp.modeSwitchModule = (function() {
    const STORAGE_KEY = 'projectapp_mode_active';
    const FIRST_VISIT_KEY = 'projectapp_first_visit';
    let videoTimeouts = [];
    let modeBlock = null;
    let clickHandler = null;

    function init() {
        cleanup();
        
        modeBlock = document.querySelector('.mode-block');
        if (!modeBlock) return;

        clickHandler = handleModeClick;
        modeBlock.addEventListener('click', clickHandler);
        
        restoreSavedState();
    }

    function getSavedState() {
        try {
            return localStorage.getItem(STORAGE_KEY) === 'true';
        } catch (e) {
            return false;
        }
    }

    function isFirstVisit() {
        try {
            const visited = localStorage.getItem(FIRST_VISIT_KEY);
            if (!visited) {
                localStorage.setItem(FIRST_VISIT_KEY, 'true');
                return true;
            }
            return false;
        } catch (e) {
            return false;
        }
    }

    function saveState(isActive) {
        try {
            localStorage.setItem(STORAGE_KEY, isActive ? 'true' : 'false');
        } catch (e) {
        }
    }

    function isConnectionFast() {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        
        if (!connection) {
            return true;
        }

        if (connection.saveData === true) {
            return false;
        }

        const effectiveType = connection.effectiveType;

        if (effectiveType === '4g') {
            return true;
        }

        return false;
    }

    function restoreSavedState() {
        const isActive = getSavedState();
        const firstVisit = isFirstVisit();
        
        if (firstVisit && isConnectionFast()) {
            modeBlock.classList.add('is--active');
            saveState(true);
            applyModeState(true, false);
        }
        else if (isActive && isConnectionFast()) {
            modeBlock.classList.add('is--active');
            applyModeState(true, false);
        } 
        else {
            if (isActive && !isConnectionFast()) {
                saveState(false);
            }
            initializeVideoStates();
        }
    }

    function handleModeClick() {
        modeBlock.classList.toggle('is--active');
        const isActive = modeBlock.classList.contains('is--active');
        
        saveState(isActive);
        
        applyModeState(isActive, true);
    }

    function applyModeState(isActive, withDelay = true) {
   			const autoplayVideos = document.querySelectorAll('.background-block video:not(.background-project-video)');
				const allImageBlocks = document.querySelectorAll('.background-block img');
        const allBlocks = document.querySelectorAll('.background-block');

        clearVideoTimeouts();

        allBlocks.forEach(block => {
            block.classList.toggle('is--on', isActive);
        });

        autoplayVideos.forEach(video => {
            if (isActive) {
                video.setAttribute('autoplay', 'autoplay');
                video.setAttribute('preload', 'auto');
                video.load();
                video.play().catch(e => {});
            } else {
                if (withDelay) {
                    const timeout = setTimeout(() => {
                        video.removeAttribute('autoplay');
                        video.setAttribute('preload', 'none');
                        video.pause();
                        video.currentTime = 0;
                    }, 1200);
                    videoTimeouts.push(timeout);
                } else {
                    video.removeAttribute('autoplay');
                    video.setAttribute('preload', 'none');
                    video.pause();
                    video.currentTime = 0;
                }
            }
        });

        allImageBlocks.forEach(img => {
            const parentBlock = img.closest('.background-block');
            if (parentBlock) {
                parentBlock.classList.toggle('is--on', isActive);
            }
        });
    }

    function initializeVideoStates() {
        const autoplayVideos = document.querySelectorAll('.background-block video:not(.background-project-video)');
        const allImageBlocks = document.querySelectorAll('.background-block img');

        autoplayVideos.forEach(video => {
            const parentBlock = video.closest('.background-block');
            if (!parentBlock || !parentBlock.classList.contains('is--on')) {
                video.removeAttribute('autoplay');
                video.setAttribute('preload', 'none');
                video.pause();
                video.currentTime = 0;
            }
        });

        allImageBlocks.forEach(img => {
            const parentBlock = img.closest('.background-block');
            if (parentBlock && !parentBlock.classList.contains('is--on')) {
                parentBlock.classList.remove('is--on');
            }
        });
		}

    function clearVideoTimeouts() {
        videoTimeouts.forEach(timeout => clearTimeout(timeout));
        videoTimeouts = [];
    }

    function cleanup() {
        clearVideoTimeouts();
        
        if (modeBlock && clickHandler) {
            modeBlock.removeEventListener('click', clickHandler);
        }
        
        modeBlock = null;
        clickHandler = null;
    }

    return {
        init,
        cleanup
    };
})();
