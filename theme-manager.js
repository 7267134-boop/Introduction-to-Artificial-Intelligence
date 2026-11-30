(function () {
    // 1. Get saved theme or default to 'normal'
    let currentTheme = localStorage.getItem('site-theme') || 'normal';

    // 2. Inject dynamic styles based on theme
    function applyTheme() {
        // Remove existing theme style if any
        const existing = document.getElementById('dynamic-theme-style');
        if (existing) existing.remove();

        if (currentTheme !== 'normal') {
            const style = document.createElement('style');
            style.id = 'dynamic-theme-style';
            let css = '';

            if (currentTheme === 'dark') {
                css = `
                    html {
                        filter: invert(0.9) hue-rotate(180deg);
                    }
                    img, video, iframe, aside, pre, .bg-slate-900, .bg-slate-800, .bg-darker, .bg-dark, .no-invert, #questions-modal, #ai-widget-container, #ai-quick-tooltip, #ai-quick-modal, #ai-panel, #ai-welcome-modal, #ai-share-modal {
                        filter: invert(1) hue-rotate(180deg);
                    }
                `;
            } else if (currentTheme === 'reading') {
                css = `
                    html {
                        filter: sepia(0.5) brightness(0.95);
                    }
                `;
            }

            style.textContent = css;
            document.head.appendChild(style);
        }
        updateThemeIcon();
    }

    // 3. Update the floating button icon based on state (on index.html)
    function updateThemeIcon() {
        const btn = document.getElementById('theme-toggle-btn');
        if (!btn) return;

        let iconHtml = '';
        if (currentTheme === 'normal') {
            iconHtml = '☀️';
            btn.title = 'מצב תצוגה: רגיל (לחץ למצב לילה)';
        } else if (currentTheme === 'dark') {
            iconHtml = '🌙';
            btn.title = 'מצב תצוגה: לילה (לחץ למצב קריאה)';
        } else {
            iconHtml = '📖';
            btn.title = 'מצב תצוגה: קריאה (לחץ למצב רגיל)';
        }
        btn.innerHTML = iconHtml;
    }

    // 4. Expose the toggle function globally
    window.toggleTheme = function () {
        if (currentTheme === 'normal') {
            currentTheme = 'dark';
        } else if (currentTheme === 'dark') {
            currentTheme = 'reading';
        } else {
            currentTheme = 'normal';
        }
        localStorage.setItem('site-theme', currentTheme);
        applyTheme();
    };

    // 5. Universal Navigation Helper to ensure all course links work reliably
    function navigateToLocalFile(url, newTab) {
        try {
            if (newTab) {
                window.open(url, '_blank', 'noopener,noreferrer');
            } else {
                window.location.href = url;
            }
        } catch (e) {
            window.location.href = url;
        }
    }
    window.navigateToLocalFile = navigateToLocalFile;
    window.navigateExternal = navigateToLocalFile;
    window.navigateCourseFile = navigateToLocalFile;

    // Apply initially upon load
    
    // 6. Cross-tab storage listener to sync theme changes from index.html in real-time
    window.addEventListener('storage', function (e) {
        if (e.key === 'site-theme') {
            currentTheme = e.newValue || 'normal';
            applyTheme();
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyTheme);
    } else {
        applyTheme();
    }

    // 7. Universal 90%-Screen Zero-Scroll Auto-Fit Engine for Simulation Modals
    (function initSimModalAutoFit() {
        const MODAL_SELECTORS = ['#sim-modal-overlay', '#sim-modal', '#simulation-modal'];
        let isFitting = false;
        let isDispatchingFitResize = false;
        let lastZoom = 1;
        let bodyObserver = null;
        let fitTimers = [];
        let mutationDebounce = null;

        function injectSimFitStyles() {
            if (document.getElementById('sim-modal-90-fit-style')) return;
            const st = document.createElement('style');
            st.id = 'sim-modal-90-fit-style';
            st.textContent = `
                @media (min-width: 768px) {
                    #sim-modal-overlay, #sim-modal, #simulation-modal {
                        padding: 0 !important;
                    }
                    #sim-modal-overlay > div:first-child,
                    #sim-modal > div:first-child,
                    #simulation-modal > div:first-child {
                        width: 90vw !important;
                        max-width: 90vw !important;
                        height: 90dvh !important;
                        max-height: 90dvh !important;
                    }
                    #sim-modal-overlay > div:first-child > div:first-child,
                    #sim-modal > div:first-child > div:first-child,
                    #simulation-modal > div:first-child > div:first-child {
                        padding-top: 0.65rem !important;
                        padding-bottom: 0.65rem !important;
                    }
                    #sim-modal-overlay > div:first-child > div.overflow-y-auto,
                    #sim-modal > div:first-child > div.overflow-y-auto,
                    #simulation-modal > div:first-child > div.overflow-y-auto {
                        padding: 0.75rem 1.1rem !important;
                    }
                    #sim-modal-mount {
                        min-height: 0 !important;
                    }
                }
            `;
            document.head.appendChild(st);
        }

        function findSimModal() {
            for (const sel of MODAL_SELECTORS) {
                const el = document.querySelector(sel);
                if (el) return el;
            }
            return null;
        }

        function getModalBody(overlay) {
            if (!overlay || !overlay.firstElementChild) return null;
            const card = overlay.firstElementChild;
            const children = Array.from(card.children);
            for (const ch of children) {
                if (ch.classList.contains('overflow-y-auto') || ch.classList.contains('flex-1')) {
                    if (ch !== children[0]) return ch;
                }
            }
            return children.length > 1 ? children[children.length - 1] : null;
        }

        function isModalOpen(overlay) {
            if (!overlay) return false;
            return !overlay.classList.contains('opacity-0') && !overlay.classList.contains('pointer-events-none');
        }

        function getVisibleTargets(bodyEl) {
            return Array.from(bodyEl.children).filter(el => {
                if (el.classList.contains('hidden')) return false;
                const cs = window.getComputedStyle(el);
                return cs.display !== 'none' && cs.visibility !== 'hidden';
            });
        }

        function applyZoom(targets, z) {
            const val = z === 1 ? '' : String(Number(z.toFixed(4)));
            for (const el of targets) {
                el.style.zoom = val;
            }
        }

        function clearZoom(bodyEl) {
            if (!bodyEl) return;
            for (const el of Array.from(bodyEl.children)) {
                el.style.zoom = '';
            }
            bodyEl.style.overflowY = '';
            bodyEl.style.overflowX = '';
            lastZoom = 1;
        }

        function fitSimModal(forceFullSearch) {
            const overlay = findSimModal();
            if (!overlay) return;
            const bodyEl = getModalBody(overlay);
            if (!bodyEl) return;

            if (!isModalOpen(overlay)) {
                clearZoom(bodyEl);
                return;
            }

            // On small mobile screens, preserve normal touch scrolling for legibility
            if (window.innerWidth < 768) {
                clearZoom(bodyEl);
                return;
            }

            const targets = getVisibleTargets(bodyEl);
            if (!targets.length) return;

            const availH = bodyEl.clientHeight;
            const availW = bodyEl.clientWidth;
            if (availH < 120 || availW < 200) return;

            if (isFitting) return;
            isFitting = true;

            try {
                bodyEl.style.overflowY = 'hidden';
                bodyEl.style.overflowX = 'hidden';

                const fits = () => (bodyEl.scrollHeight <= bodyEl.clientHeight + 1) && (bodyEl.scrollWidth <= bodyEl.clientWidth + 1);

                // Keep current zoom stable on minor interactive updates if it still fits without scroll
                if (!forceFullSearch && fits()) {
                    return;
                }

                const prevZ = lastZoom;
                const MIN_Z = 0.45;
                const MAX_Z = 1.40;

                applyZoom(targets, MAX_Z);
                let bestZ = MIN_Z;
                if (fits()) {
                    bestZ = MAX_Z;
                } else {
                    applyZoom(targets, MIN_Z);
                    if (!fits()) {
                        bestZ = MIN_Z;
                    } else {
                        let lo = MIN_Z;
                        let hi = MAX_Z;
                        for (let step = 0; step < 9; step++) {
                            const mid = (lo + hi) / 2;
                            applyZoom(targets, mid);
                            if (fits()) {
                                lo = mid;
                            } else {
                                hi = mid;
                            }
                        }
                        bestZ = Math.max(MIN_Z, lo - 0.008);
                    }
                }

                applyZoom(targets, bestZ);
                lastZoom = bestZ;

                if (!fits()) {
                    bodyEl.style.overflowY = 'auto';
                } else {
                    bodyEl.style.overflowY = 'hidden';
                    bodyEl.style.overflowX = 'hidden';
                }

                if (Math.abs(bestZ - prevZ) > 0.025 && bodyEl.querySelector('canvas')) {
                    isDispatchingFitResize = true;
                    try {
                        window.dispatchEvent(new Event('resize'));
                    } finally {
                        setTimeout(() => { isDispatchingFitResize = false; }, 60);
                    }
                }
            } finally {
                isFitting = false;
            }
        }

        function scheduleFitSequence(forceFull) {
            fitTimers.forEach(clearTimeout);
            fitTimers = [];
            [50, 180, 380, 750].forEach((delay, idx) => {
                fitTimers.push(setTimeout(() => {
                    fitSimModal(forceFull || idx <= 1);
                }, delay));
            });
        }

        function setup() {
            injectSimFitStyles();
            const overlay = findSimModal();
            if (!overlay) return;
            const bodyEl = getModalBody(overlay);
            if (!bodyEl) return;

            let wasOpen = isModalOpen(overlay);

            function startBodyObserver() {
                if (bodyObserver) bodyObserver.disconnect();
                bodyObserver = new MutationObserver((mutations) => {
                    if (isFitting || !isModalOpen(overlay)) return;
                    const majorChange = mutations.some(m =>
                        m.target === bodyEl ||
                        (m.type === 'attributes' && m.attributeName === 'class' && m.target.parentElement === bodyEl)
                    );
                    if (mutationDebounce) clearTimeout(mutationDebounce);
                    mutationDebounce = setTimeout(() => {
                        fitSimModal(majorChange);
                    }, 90);
                });
                bodyObserver.observe(bodyEl, {
                    childList: true,
                    subtree: true,
                    attributes: true,
                    attributeFilter: ['class']
                });
            }

            const overlayObserver = new MutationObserver(() => {
                const openNow = isModalOpen(overlay);
                if (openNow && !wasOpen) {
                    wasOpen = true;
                    lastZoom = 1;
                    clearZoom(bodyEl);
                    startBodyObserver();
                    scheduleFitSequence(true);
                } else if (!openNow && wasOpen) {
                    wasOpen = false;
                    fitTimers.forEach(clearTimeout);
                    fitTimers = [];
                    if (bodyObserver) {
                        bodyObserver.disconnect();
                        bodyObserver = null;
                    }
                    clearZoom(bodyEl);
                }
            });
            overlayObserver.observe(overlay, { attributes: true, attributeFilter: ['class'] });

            let resizeTimer = null;
            window.addEventListener('resize', () => {
                if (isDispatchingFitResize || !isModalOpen(overlay)) return;
                if (resizeTimer) clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => fitSimModal(true), 120);
            });

            window.refitSimModal = () => fitSimModal(true);
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', setup);
        } else {
            setup();
        }
    })();
})();
