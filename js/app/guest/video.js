import { progress } from './progress.js';
import { util } from '../../common/util.js';
import { cache } from '../../connection/cache.js';
import { HTTP_GET, request, HTTP_STATUS_OK, HTTP_STATUS_PARTIAL_CONTENT } from '../../connection/request.js';

export const video = (() => {

    /**
     * @type {ReturnType<typeof cache>|null}
     */
    let c = null;

    /**
     * @returns {Promise<void>}
     */
    const load = async () => {
        const wrap = document.getElementById('video-love-stroy');
        if (!wrap || !wrap.hasAttribute('data-src')) {
            wrap?.remove();
            progress.complete('video', true);
            return;
        }

        const src = wrap.getAttribute('data-src');
        if (!src) {
            progress.complete('video', true);
            return;
        }

        const vid = document.createElement('video');
        vid.className = wrap.getAttribute('data-vid-class');
        vid.loop = true;
        vid.muted = true;
        vid.controls = false;
        vid.autoplay = false;
        vid.playsInline = true;
        vid.preload = 'metadata';

        const observer = new IntersectionObserver((es) => es.forEach((e) => {
            if (e.isIntersecting) {
                vid.play().catch(err => console.error("Gagal memutar video:", err));
            } else {
                vid.pause();
            }
        }));

        vid.addEventListener('error', (e) => {
            console.error('Error pada elemen video:', e);
            progress.invalid('video');
            const inf = document.getElementById('progress-info-video-love-stroy');
            if (inf) inf.innerText = `Error: Video tidak dapat diputar.`;
        });

        vid.addEventListener('loadedmetadata', () => {
            const height = vid.getBoundingClientRect().width * (vid.videoHeight / vid.videoWidth);
            vid.style.height = `${height}px`;
            wrap.style.height = `${height}px`;
            document.getElementById('video-love-stroy-loading')?.remove();
        });

        wrap.appendChild(vid);

        try {
            const videoSrc = await c.get(src, progress.getAbort());
            vid.src = videoSrc;
            observer.observe(vid);
            progress.complete('video');
        } catch (err) {
            console.error('Gagal memuat video.', err);
            progress.invalid('video');
            const bar = document.getElementById('progress-bar-video-love-stroy');
            const inf = document.getElementById('progress-info-video-love-stroy');
            if(bar) bar.style.backgroundColor = 'red';
            if(inf) inf.innerText = `Gagal memuat video. Periksa path/format.`;
        }
    };

    /**
     * @returns {object}
     */
    const init = () => {
        progress.add();
        c = cache('video').withForceCache();

        return {
            load,
        };
    };

    return {
        init,
    };
})();