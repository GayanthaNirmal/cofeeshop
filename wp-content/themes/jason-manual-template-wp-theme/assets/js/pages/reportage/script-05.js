/* Reportage Page - JavaScript block 5
   Extracted from the original page source.
   Script order is important for Webflow/animation behavior. */

const sequence = [
            {
                order: 1,
                type: 'image',
                urls: 'https://cdn.prod.website-files.com/65e61ac90950149fdb15e419/6895e3dd991ef13ff3f166b3_V_04.png'
            },
            {
                order: 2,
                type: 'video',
                urls: [
                    'https://cdn.prod.website-files.com/65e61ac90950149fdb15e419%2F6895e7fb20825e8a37dbc051_Video%201-S-transcode.mp4',
                    'https://cdn.prod.website-files.com/65e61ac90950149fdb15e419%2F6895e7fb20825e8a37dbc051_Video%201-S-transcode.webm'
                ],
                cover: 'https://cdn.prod.website-files.com/65e61ac90950149fdb15e419%2F6895e7fb20825e8a37dbc051_Video%201-S-poster-00001.jpg'
            },
            {
                order: 3,
                type: 'image',
                urls: 'https://cdn.prod.website-files.com/65e61ac90950149fdb15e419/6895e3dd12f642e0ea537483_V_02.png'
            },
            {
                order: 4,
                type: 'image',
                urls: 'https://cdn.prod.website-files.com/65e61ac90950149fdb15e419/6895e3de01c6547e79dd29b8_V_01.png'
            },
            {
                order: 5,
                type: 'image',
                urls: 'https://cdn.prod.website-files.com/65e61ac90950149fdb15e419/6895e3ddb34fb4c7682e8113_V_03.png'
            }
        ];

sequence.sort((a, b) => a.order - b.order);

const coverCache = {};
sequence.forEach(it => {
    if (it.type === 'video' && it.cover) {
        const im = new Image();
        im.src = it.cover;
        coverCache[it.cover] = im;
    }
});

window.addEventListener('load', () => {
    const container = document.querySelector('.screensaver-container');
    const item = container?.querySelector('.screensaver-item');
    const img = item?.querySelector('#screensaver-image');
    const video = item?.querySelector('#screensaver-video');
    const canvas = container?.querySelector('#screensaver-canvas');

    if (!container || !item || !img || !video || !canvas) {
        console.warn('Screensaver: missing elements');
        return;
    }

    const ctx = canvas.getContext('2d');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    let x = 0, y = 0, speed = 2, angle = 0;
    let width = 0, height = 0, contW = 0, contH = 0;
    let savedState = null, tickerHandler = null, idleTimeout = null, active = false;
    let sequenceIndex = 0, mode = sequence[0].type;
    let lastX = null, lastY = null;
    let prevTime = 0;
    const steps = 5;
    const mobileBreakpoint = 768;

    const setX = gsap.quickSetter(item, 'x', 'px');
    const setY = gsap.quickSetter(item, 'y', 'px');
    const idleTime = parseInt(container.dataset.idleTime, 10) || 4000;

    function isMobile() {
        return window.innerWidth <= mobileBreakpoint;
    }

    function parseValue(val) {
        if (!val) return null;
        if (val.includes('-')) {
            const [min, max] = val.split('-').map(Number);
            return Math.random() * (max - min) + min;
        }
        return parseFloat(val);
    }

    function updateSize() {
        const r = container.getBoundingClientRect();
        contW = r.width;
        contH = r.height;
        const rect = item.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
    }

    function resizeCanvas() {
        const w = container.clientWidth, h = container.clientHeight;
        canvas.width = w * 2;
        canvas.height = h * 2;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(2, 2);
    }

    function getCoverSrcRect(iw, ih, boxW, boxH) {
        const scale = Math.max(boxW / iw, boxH / ih);
        const dispW = iw * scale;
        const dispH = ih * scale;
        const overflowX = Math.max(0, dispW - boxW);
        const overflowY = Math.max(0, dispH - boxH);
        const sx = (overflowX / 2) / scale;
        const sy = (overflowY / 2) / scale;
        const sw = boxW / scale;
        const sh = boxH / scale;
        return { sx, sy, sw, sh };
    }

    function showImage(url) {
        mode = 'image';
        img.style.display = '';
        img.src = url;
        video.pause();
        video.style.display = 'none';
    }

    function showVideo(urls, cover) {
        mode = 'video';
        if (cover) img.src = cover;
        img.style.display = 'none';
        video.style.display = '';
        video.innerHTML = '';
        urls.forEach(src => {
            const s = document.createElement('source');
            s.src = src;
            s.type = src.endsWith('.webm') ? 'video/webm' : 'video/mp4';
            video.appendChild(s);
        });
        const p = video.play();
        if (p && typeof p.catch === 'function') {
            p.catch(() => setTimeout(() => video.play().catch(() => {}), 50));
        }
    }

    function showSequenceItem(index) {
        const it = sequence[index];
        if (it.type === 'image') {
            showImage(it.urls);
        } else {
            showVideo(it.urls, it.cover);
        }
    }

    function nextSequenceItem() {
        sequenceIndex = (sequenceIndex + 1) % sequence.length;
        showSequenceItem(sequenceIndex);
    }

    function startScreensaver() {
        if (active || isMobile()) return;
        active = true;
        container.style.display = 'block';
        if (canvas instanceof HTMLCanvasElement) canvas.style.display = 'block';
        resizeCanvas();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        lastX = null;
        lastY = null;
        updateSize();
        
        if (savedState) {
            ({ x, y, angle, speed, sequenceIndex } = savedState);
            showSequenceItem(sequenceIndex);
        } else {
            x = 0;
            y = 0;
            speed = parseValue(container.dataset.speed) || 2;
            angle = (parseValue(container.dataset.angle) || 45) * Math.PI / 180;
            sequenceIndex = 0;
            showSequenceItem(sequenceIndex);
        }
        
        prevTime = performance.now();
        tickerHandler = () => {
            const now = performance.now();
            const dt = (now - prevTime) / 60;
            prevTime = now;
            x += Math.cos(angle) * speed * dt;
            y += Math.sin(angle) * speed * dt;
            let bounced = false;
            
            if (x <= 0 || x + width >= contW) {
                angle = Math.PI - angle;
                x = Math.max(0, Math.min(x, contW - width));
                bounced = true;
            }
            
            if (y <= 0 || y + height >= contH) {
                angle = -angle;
                y = Math.max(0, Math.min(y, contH - height));
                bounced = true;
            }
            
            if (bounced) nextSequenceItem();
            setX(x);
            setY(y);
        };
        gsap.ticker.add(tickerHandler);
    }

    function stopScreensaver() {
        if (!active) return;
        active = false;
        gsap.ticker.remove(tickerHandler);
        container.style.display = 'none';
        if (canvas instanceof HTMLCanvasElement) canvas.style.display = 'none';
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        savedState = { x, y, angle, speed, sequenceIndex };
        video.pause();
    }

    function resetIdleTimer() {
        clearTimeout(idleTimeout);
        stopScreensaver();
        
        if (isMobile()) return;
        
        idleTimeout = setTimeout(startScreensaver, idleTime);
    }

    if (isMobile()) return;
    
    ['mousemove', 'keydown', 'wheel', 'touchstart'].forEach(evt =>
        document.addEventListener(evt, resetIdleTimer, { passive: true })
    );

    window.addEventListener('resize', () => {
        if (isMobile()) {
            stopScreensaver();
            clearTimeout(idleTimeout);
            return;
        }
        
        resizeCanvas();
        savedState = null;
        updateSize();
        
        resetIdleTimer();
    });

    gsap.ticker.add(() => {
        if (!active) return;
        if (!img || !img.src || img.naturalWidth === 0 || img.naturalHeight === 0) return;
        
        if (lastX === null || lastY === null) {
            lastX = x;
            lastY = y;
        }
        
        const { sx, sy, sw, sh } = getCoverSrcRect(
            img.naturalWidth, img.naturalHeight, width, height
        );
        
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const ix = lastX + (x - lastX) * t;
            const iy = lastY + (y - lastY) * t;
            ctx.drawImage(img, sx, sy, sw, sh, ix, iy, width, height);
        }
        
        lastX = x;
        lastY = y;
    });

    document.addEventListener('visibilitychange', () => {
        if (!active) return;
        if (document.hidden) {
            gsap.ticker.remove(tickerHandler);
        } else {
            prevTime = performance.now();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            lastX = null;
            lastY = null;
            gsap.ticker.add(tickerHandler);
        }
    });

    if (!isMobile()) {
        resetIdleTimer();
    }
});
