import { progress } from './progress.js';
import { util } from '../../common/util.js';
import { cache } from '../../connection/cache.js';

export const audio = (() => {

    const statePlay = '<i class="fa-solid fa-circle-pause spin-button"></i>';
    const statePause = '<i class="fa-solid fa-circle-play"></i>';

    /**
     * @param {boolean} [playOnOpen=true]
     * @returns {Promise<void>}
     */
    const load = async (playOnOpen = true) => {

        const url = document.body.getAttribute('data-audio');
        if (!url) {
            progress.complete('audio', true);
            return;
        }

        let audioEl;

        try {
            const audioSrc = await cache('audio').withForceCache().get(url, progress.getAbort());
            audioEl = new Audio(audioSrc);
            progress.complete('audio');
        } catch (err) {
            console.warn('Gagal memuat audio dari cache, mencoba URL langsung.', err);
            // Coba gunakan URL langsung sebagai fallback jika cache gagal
            try {
                audioEl = new Audio(url);
                progress.complete('audio'); // Tandai selesai jika fallback berhasil
            } catch (fallbackErr) {
                console.error('Gagal memuat audio secara langsung dari URL.', fallbackErr);
                progress.invalid('audio');
                util.notify('File audio tidak dapat dimuat. Periksa path file.').error();
                return;
            }
        }

        audioEl.loop = true;
        audioEl.muted = false;
        audioEl.autoplay = false;
        audioEl.controls = false;

        let isPlay = false;
        const music = document.getElementById('button-music');

        /**
         * @returns {Promise<void>}
         */
        const play = async () => {
            if (!navigator.onLine || !music) {
                return;
            }

            music.disabled = true;
            try {
                await audioEl.play();
                isPlay = true;
                music.innerHTML = statePlay;
            } catch (err) {
                isPlay = false;
                console.error("Gagal memutar audio:", err);
                if (err.name === 'NotSupportedError') {
                    util.notify('Format audio tidak didukung atau file rusak.').error();
                } else {
                    util.notify('Tidak dapat memutar audio. Coba muat ulang halaman.').error();
                }
            } finally {
                music.disabled = false;
            }
        };

        /**
         * @returns {void}
         */
        const pause = () => {
            isPlay = false;
            audioEl.pause();
            music.innerHTML = statePause;
        };

        document.addEventListener('undangan.open', () => {
            music.classList.remove('d-none');
            if (playOnOpen) {
                play();
            }
        });

        music.addEventListener('offline', pause);
        music.addEventListener('click', () => isPlay ? pause() : play());
    };

    /**
     * @returns {object}
     */
    const init = () => {
        progress.add();
        return {
            load,
        };
    };

    return {
        init,
    };
})();