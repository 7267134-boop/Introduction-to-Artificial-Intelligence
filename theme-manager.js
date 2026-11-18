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

    // Auto-load course-modals.js across all course pages
    if (!document.querySelector('script[src*="course-modals.js"]')) {
        const modalScript = document.createElement('script');
        modalScript.src = 'course-modals.js';
        modalScript.async = true;
        document.head.appendChild(modalScript);
    }
})();
