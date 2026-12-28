/**
 * ==============================================================================
 * course-modals.js — מנוע ההדרכה והפצת הקורס
 * מבוא לבינה מלאכותית (20551) • האוניברסיטה הפתוחה
 * ==============================================================================
 * 1. חלון מדריך ומפת האתר (מוצג אוטומטית בכניסה ראשונה אי-פעם לעמוד הראשי בלבד)
 * 2. חלון שיתוף ומאגר הקורסים (מוצג בעמוד הראשי בלבד החל מ-24 שעות לאחר כניסה ראשונה וכל 5 ימים)
 * מנוהל במלואו באמצעות localStorage ללא איסוף מידע וללא שרת.
 * ==============================================================================
 */

(function () {
    'use strict';

    if (window.__AI_MODALS_INITIALIZED__) return;
    window.__AI_MODALS_INITIALIZED__ = true;

    const COURSE_URL = 'https://introduction-to-artificial-intelligence.pages.dev/';
    const PORTAL_URL = 'https://all-the-courses.pages.dev/';

    const STORAGE_KEYS = {
        FIRST_VISIT: 'ai_modal_first_seen_ts',
        WELCOME_SHOWN: 'ai_welcome_modal_shown',
        SHARE_LAST_SHOWN: 'ai_last_share_popup_ts'
    };

    const ONE_DAY_MS = 24 * 60 * 60 * 1000;
    const FIVE_DAYS_MS = 5 * ONE_DAY_MS;

    let activeWelcomeEscHandler = null;
    let activeShareEscHandler = null;

    function isMainPage() {
        try {
            const pathname = (window.location.pathname || '').toLowerCase().replace(/\\/g, '/');
            if (pathname === '' || pathname === '/' || pathname.endsWith('/')) return true;
            const segments = pathname.split('/').filter(Boolean);
            if (segments.length === 0) return true;
            const lastSegment = segments[segments.length - 1];
            return lastSegment === 'index.html' || lastSegment === 'index.htm' || lastSegment === 'index';
        } catch (e) {
            return false;
        }
    }

    function isStorageAvailable() {
        try {
            const testKey = '__ai_ls_test__';
            localStorage.setItem(testKey, '1');
            localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    function injectStyles() {
        if (document.getElementById('ai-modals-styles')) return;

        const styleEl = document.createElement('style');
        styleEl.id = 'ai-modals-styles';
        styleEl.textContent = `
            @keyframes aiFadeInBackdrop {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes aiScaleInModal {
                from { opacity: 0; transform: scale(0.94) translateY(16px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
            }
            @keyframes aiToastSlide {
                from { opacity: 0; transform: translate(-50%, -20px); }
                to { opacity: 1; transform: translate(-50%, 0); }
            }

            .ai-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(15, 23, 42, 0.72);
                backdrop-filter: blur(4px);
                -webkit-backdrop-filter: blur(4px);
                z-index: 99999;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 16px;
                opacity: 0;
                animation: aiFadeInBackdrop 0.25s ease-out forwards;
                font-family: 'Heebo', 'Rubik', system-ui, -apple-system, sans-serif;
                direction: rtl;
                text-align: right;
                box-sizing: border-box;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
            }
            .ai-backdrop * {
                box-sizing: border-box;
            }

            .ai-modal-card {
                position: relative;
                width: 100%;
                background: #ffffff;
                color: #0f172a;
                border: 1.5px solid #ddd6fe;
                border-radius: 22px;
                box-shadow: 0 24px 54px -12px rgba(15, 23, 42, 0.42), 0 0 28px rgba(124, 58, 237, 0.22);
                display: flex;
                flex-direction: column;
                max-height: 88vh;
                opacity: 0;
                animation: aiScaleInModal 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                overflow: hidden;
            }
            .ai-modal-card.welcome-size {
                max-width: 800px;
            }
            .ai-modal-card.share-size {
                max-width: 560px;
            }

            .ai-close-btn {
                position: absolute;
                top: 14px;
                left: 14px;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: #f1f5f9;
                border: 1px solid #cbd5e1;
                color: #334155;
                font-size: 17px;
                font-weight: 700;
                line-height: 1;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
                z-index: 10;
            }
            .ai-close-btn:hover {
                background: #ef4444;
                color: #ffffff;
                border-color: #ef4444;
                transform: rotate(90deg);
            }

            .ai-header {
                padding: 20px 26px 14px 56px;
                border-bottom: 1px solid #ddd6fe;
                background: linear-gradient(180deg, #f5f3ff 0%, #ffffff 100%);
                position: relative;
                flex-shrink: 0;
            }
            .ai-badge {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 4px 12px;
                border-radius: 9999px;
                font-size: 12.5px;
                font-weight: 800;
                background: #f5f3ff;
                color: #6d28d9;
                border: 1px solid #ddd6fe;
                margin-bottom: 8px;
            }
            .ai-title {
                margin: 0 0 4px 0;
                font-size: 20px;
                font-weight: 900;
                color: #6d28d9;
                line-height: 1.3;
            }
            .ai-subtitle {
                margin: 0;
                font-size: 13.5px;
                color: #475569;
                line-height: 1.45;
            }

            .ai-body {
                padding: 18px 26px;
                overflow-y: auto;
                -webkit-overflow-scrolling: touch;
                flex-grow: 1;
            }

            .ai-guide-card {
                background: linear-gradient(135deg, #f5f3ff 0%, #ffffff 100%);
                border: 1px solid #ddd6fe;
                border-radius: 14px;
                padding: 14px 16px;
                margin-bottom: 16px;
            }
            .ai-guide-title {
                font-size: 14.5px;
                font-weight: 800;
                color: #6d28d9;
                margin-bottom: 4px;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .ai-guide-text {
                font-size: 13.5px;
                color: #334155;
                line-height: 1.55;
                margin: 0;
            }

            .ai-acc-container {
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin-bottom: 10px;
            }
            .ai-acc-item {
                border: 1.5px solid #e2e8f0;
                background: #ffffff;
                border-radius: 14px;
                transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
                overflow: hidden;
                flex-shrink: 0;
            }
            .ai-acc-item:hover {
                border-color: #ddd6fe;
                background: #f5f3ff;
                box-shadow: 0 4px 14px rgba(124, 58, 237, 0.16);
            }
            .ai-acc-item.open {
                border-color: #7c3aed;
                box-shadow: 0 4px 18px rgba(124, 58, 237, 0.18);
                background: #ffffff;
            }
            .ai-acc-header {
                width: 100%;
                background: none;
                border: none;
                padding: 13px 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                cursor: pointer;
                text-align: right;
                gap: 12px;
                font-family: inherit;
            }
            .ai-acc-header-left {
                display: flex;
                align-items: center;
                gap: 12px;
                flex: 1;
                min-width: 0;
            }
            .ai-acc-icon {
                font-size: 20px;
                width: 38px;
                height: 38px;
                border-radius: 10px;
                background: #f5f3ff;
                border: 1px solid #ddd6fe;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            .ai-acc-header-text {
                flex: 1;
                min-width: 0;
            }
            .ai-acc-name {
                font-size: 14.5px;
                font-weight: 800;
                color: #0f172a;
                line-height: 1.35;
                margin-bottom: 2px;
            }
            .ai-acc-item.open .ai-acc-name {
                color: #6d28d9;
            }
            .ai-acc-snippet {
                font-size: 12.5px;
                color: #64748b;
                line-height: 1.4;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .ai-acc-chevron {
                font-size: 12px;
                color: #94a3b8;
                width: 28px;
                height: 28px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: transform 0.25s ease, color 0.2s ease, background 0.2s ease;
                flex-shrink: 0;
            }
            .ai-acc-item.open .ai-acc-chevron {
                transform: rotate(180deg);
                color: #7c3aed;
                background: #f5f3ff;
            }

            .ai-acc-content {
                display: none;
                padding: 0 18px 16px 18px;
                animation: aiFadeInBackdrop 0.2s ease-out forwards;
            }
            .ai-acc-item.open .ai-acc-content {
                display: block;
            }
            .ai-acc-desc {
                font-size: 13.5px;
                color: #0f172a;
                line-height: 1.65;
                padding-top: 12px;
                border-top: 1px dashed #ddd6fe;
            }
            .ai-acc-desc code {
                background: #f1f5f9;
                padding: 1px 5px;
                border-radius: 5px;
                font-size: 12px;
                color: #0f172a;
                direction: ltr;
                unicode-bidi: isolate;
            }
            .ai-acc-tags {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                margin: 12px 0 8px 0;
            }
            .ai-tag {
                font-size: 11.5px;
                font-weight: 700;
                background: #f5f3ff;
                color: #6d28d9;
                border: 1px solid #ddd6fe;
                padding: 2px 10px;
                border-radius: 9999px;
            }
            .ai-acc-action-btn {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                font-size: 12.5px;
                font-weight: 800;
                color: #ffffff;
                background: #7c3aed;
                padding: 7px 14px;
                border-radius: 9px;
                text-decoration: none;
                margin-top: 6px;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .ai-acc-action-btn:hover {
                background: #6d28d9;
                transform: translateX(-2px);
            }

            .ai-footer {
                padding: 14px 26px;
                border-top: 1px solid #e2e8f0;
                background: #f8fafc;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                flex-wrap: wrap;
                flex-shrink: 0;
            }
            .ai-footer-notice {
                font-size: 12.5px;
                color: #475569;
                font-weight: 600;
                line-height: 1.45;
                flex: 1;
                min-width: 200px;
            }
            .ai-btn-row {
                display: flex;
                gap: 8px;
                align-items: center;
            }
            .ai-btn-primary {
                background: #7c3aed;
                color: #ffffff;
                border: none;
                padding: 8px 18px;
                border-radius: 10px;
                font-size: 13.5px;
                font-weight: 800;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                text-decoration: none;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .ai-btn-primary:hover {
                background: #6d28d9;
                transform: translateY(-1px);
            }
            .ai-btn-secondary {
                background: #ffffff;
                border: 1.5px solid #cbd5e1;
                color: #334155;
                padding: 8px 14px;
                border-radius: 10px;
                font-size: 13px;
                font-weight: 700;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                text-decoration: none;
                transition: all 0.15s ease;
            }
            .ai-btn-secondary:hover {
                background: #f1f5f9;
                border-color: #94a3b8;
            }
            .ai-btn-success {
                background: #10b981 !important;
                border-color: #10b981 !important;
                color: #ffffff !important;
            }

            .ai-share-box {
                background: #f5f3ff;
                border: 1.5px solid #ddd6fe;
                border-radius: 14px;
                padding: 14px 16px;
                margin-bottom: 14px;
            }
            .ai-share-text {
                margin: 0;
                font-size: 13.5px;
                color: #1e293b;
                line-height: 1.6;
                font-weight: 600;
            }
            .ai-share-hub-card {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 14px;
                padding: 14px 16px;
                background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
                border: 1.5px solid #bbf7d0;
                border-radius: 14px;
                flex-wrap: wrap;
            }
            .ai-hub-btn {
                padding: 8px 16px;
                background: #16a34a;
                color: #ffffff;
                text-decoration: none;
                border-radius: 10px;
                font-weight: 800;
                font-size: 13px;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
                white-space: nowrap;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .ai-hub-btn:hover {
                background: #15803d;
                transform: translateY(-1px);
            }

            .ai-toast {
                position: fixed;
                top: 24px;
                left: 50%;
                transform: translateX(-50%);
                background: #0f172a;
                color: #ffffff;
                padding: 11px 22px;
                border-radius: 9999px;
                font-size: 13.5px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 8px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
                border: 1px solid #7c3aed;
                z-index: 100000;
                animation: aiToastSlide 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            }

            @media (max-width: 640px) {
                .ai-header {
                    padding: 18px 18px 12px 52px;
                }
                .ai-title {
                    font-size: 17.5px;
                }
                .ai-body {
                    padding: 14px 16px;
                }
                .ai-footer {
                    padding: 12px 16px 16px 16px;
                }
                .ai-btn-row {
                    flex-direction: column;
                    width: 100%;
                }
                .ai-btn-primary, .ai-btn-secondary {
                    width: 100%;
                }
            }
        `;
        document.head.appendChild(styleEl);
    }

    function showToast(message, emoji) {
        const existing = document.querySelector('.ai-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'ai-toast no-invert';
        toast.innerHTML = `<span>${emoji || '✅'}</span><span>${message}</span>`;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.25s ease';
            setTimeout(() => toast.remove(), 260);
        }, 3000);
    }

    function copyCourseLink(btnElement) {
        const handleSuccess = () => {
            showToast('הקישור הועתק ללוח: ' + COURSE_URL, '📋');
            if (btnElement) {
                const origHtml = btnElement.innerHTML;
                btnElement.classList.add('ai-btn-success');
                btnElement.innerHTML = '<span>✓</span><span>הקישור הועתק!</span>';
                setTimeout(() => {
                    btnElement.classList.remove('ai-btn-success');
                    btnElement.innerHTML = origHtml;
                }, 2200);
            }
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(COURSE_URL).then(handleSuccess).catch(() => {
                fallbackCopy(COURSE_URL, handleSuccess);
            });
        } else {
            fallbackCopy(COURSE_URL, handleSuccess);
        }
    }

    function fallbackCopy(text, callback) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.top = '-9999px';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            if (callback) callback();
        } catch (e) {
            showToast('הקישור הישיר: ' + text, '🔗');
        }
        document.body.removeChild(textArea);
    }

    function removeWelcomeModal() {
        if (activeWelcomeEscHandler) {
            document.removeEventListener('keydown', activeWelcomeEscHandler);
            activeWelcomeEscHandler = null;
        }
        const existing = document.getElementById('ai-welcome-backdrop');
        if (existing) existing.remove();
    }

    function removeShareModal() {
        if (activeShareEscHandler) {
            document.removeEventListener('keydown', activeShareEscHandler);
            activeShareEscHandler = null;
        }
        const existing = document.getElementById('ai-share-backdrop');
        if (existing) existing.remove();
    }

    function createWelcomeModal() {
        try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}

        injectStyles();
        removeWelcomeModal();

        const backdrop = document.createElement('div');
        backdrop.id = 'ai-welcome-backdrop';
        backdrop.className = 'ai-backdrop no-invert';

        backdrop.innerHTML = `
            <div class="ai-modal-card welcome-size" role="dialog" aria-modal="true" aria-labelledby="ai-welcome-title">
                <button type="button" class="ai-close-btn" id="ai-welcome-close-x" aria-label="סגור חלון">✕</button>

                <div class="ai-header">
                    <div class="ai-badge">
                        <span>🤖</span>
                        <span>מדריך התמצאות ולמידה בקורס</span>
                    </div>
                    <h2 class="ai-title" id="ai-welcome-title">מבוא לבינה מלאכותית (20551)</h2>
                    <p class="ai-subtitle">מפת האתר העדכנית: פרקי הלימוד, סימולציות אינטראקטיביות, תרגול ומאגרי בחינות</p>
                </div>

                <div class="ai-body">
                    <div class="ai-guide-card">
                        <div class="ai-guide-title">
                            <span>🧭</span>
                            <span>ברוכים הבאים! איך מפיקים את המקסימום מהאתר:</span>
                        </div>
                        <p class="ai-guide-text">
                            כל אחד מ-5 הכלים והמרכזים מטה סגור ומסודר לנוחיותכם. לחצו על כל סעיף כדי לפתוח פירוט מלא ולקפוץ ישר לחלק הרלוונטי באתר:
                        </p>
                    </div>

                    <div class="ai-acc-container">
                        <!-- פריט 1 (סגור בהתחלה) -->
                        <div class="ai-acc-item" id="ai-acc-1">
                            <button type="button" class="ai-acc-header" onclick="window.__aiToggleAcc(1)">
                                <div class="ai-acc-header-left">
                                    <div class="ai-acc-icon">📚</div>
                                    <div class="ai-acc-header-text">
                                        <div class="ai-acc-name">1. יחידה 0, 11 פרקי הלימוד, 3 מצבי הלימוד ו-3 החלקים</div>
                                        <div class="ai-acc-snippet">שער מבוא (0.html) + 11 פרקים ב-3 מצבי לימוד (מעמיק/בסיסי/מהיר) ובמבנה 3 חלקים</div>
                                    </div>
                                </div>
                                <div class="ai-acc-chevron">▼</div>
                            </button>
                            <div class="ai-acc-content">
                                <div class="ai-acc-desc">
                                    מפת המסלול המלאה מ-<a href="0.html" style="color: #7c3aed; font-weight: 700; text-decoration: underline;">יחידה 0 (מבוא לקורס ולבחינה)</a> ועד <strong>11 פרקי הלימוד</strong> (<code>1.html</code>–<code>11.html</code>):
                (1) סוכנים רציונליים וחיפוש עיוור, (2) חיפוש יוריסטי ו-A*/IDA*/SMA*, (3) חיפוש מקומי, אופטימיזציה ואלגוריתמים גנטיים, (4) חיפוש בתנאי יריבות (Minimax, α–β, Expectiminimax), (5) בעיות סיפוק אילוצים (CSP ו-AC-3), (6–7) לוגיקה ו-FOL, (8–9) אי-ודאות ורשתות בייסיאניות, (10) תהליכי החלטה מרקוביים (MDP ומשוואות בלמן), ו-(11) למידה מדוגמאות ועצי החלטה.
                <div style="background: #f5f3ff; border: 1.5px solid #ddd6fe; border-radius: 12px; padding: 10px 14px; margin-top: 8px; font-size: 12.5px; color: #1e293b; line-height: 1.6;">
                    <strong style="color: #6d28d9; display: block; margin-bottom: 4px;">🎚️ 3 מצבי הלימוד בראש סרגל הצד + כפתור דילוג לחומר הבחינה:</strong>
                    <strong>📚 מעמיק</strong> • <strong>📖 בסיסי</strong> • <strong>⚡ מהיר</strong> (ובחלק מהפרקים כפתור 🚀 דילוג ישיר לחומר הבחינה).
                    <strong style="color: #6d28d9; display: block; margin: 6px 0 3px 0;">📑 מבנה 3 החלקים בכל פרק:</strong>
                    <strong>חלק א׳:</strong> הבנה מושגית ועזרים גרפיים • <strong>חלק ב׳:</strong> פורמליזם מתמטי והוכחות (נכונות, אופטימליות, קבילות, עקביות, הסתברות ומשוואות בלמן) • <strong>חלק ג׳:</strong> דגשים ממצגות ותרגול ממבחנים.
                </div>
                                </div>
                                <div class="ai-acc-tags">
                                    <span class="ai-tag">יחידה 0 + 11 פרקים</span>
                                    <span class="ai-tag">3 מצבי לימוד</span>
                                    <span class="ai-tag">מבנה 3 חלקים</span>
                                </div>
                                <a href="1.html" class="ai-acc-action-btn">
                                    <span>כניסה לפרק 1: סוכנים וחיפוש עיוור</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 2 (סגור בהתחלה) -->
                        <div class="ai-acc-item" id="ai-acc-2">
                            <button type="button" class="ai-acc-header" onclick="window.__aiToggleAcc(2)">
                                <div class="ai-acc-header-left">
                                    <div class="ai-acc-icon">🌊</div>
                                    <div class="ai-acc-header-text">
                                        <div class="ai-acc-name">2. סימולטורים ומעבדות אינטראקטיביות חיות</div>
                                        <div class="ai-acc-snippet">עץ מול גרף ושני הכדים, A* ו-SMA*, חישול מדומה, α–β/בריתות, CSP/AC-3 ועולם הרשת MDP</div>
                                    </div>
                                </div>
                                <div class="ai-acc-chevron">▼</div>
                            </button>
                            <div class="ai-acc-content">
                                <div class="ai-acc-desc">
                                    מעבדות ויזואליות המשולבות לאורך הפרקים להבנת האלגוריתמים בפעולה:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>🎯 מה מודגם בקורס:</strong> פריסת גרף מצבים לעץ חיפוש ובעיית שני הכדים (4L ו-3L), קיבולת זיכרון M ב-SMA*, חישול מדומה והסתברות בולצמן, גיזום α–β, עץ 3 שחקנים ובריתות וצומתי סיכוי Expectiminimax, עקביות קשתות AC-3 ב-CSP, ועולם הרשת 4×3 ב-MDP.</li>
                    <li><strong>💡 איך לעבוד איתן:</strong> שנו היוריסטיקות, טמפרטורה, תגמולי R(s) וסדרי סריקה כדי לראות את השפעתם בזמן אמת.</li>
                </ul>
                                </div>
                                <div class="ai-acc-tags">
                                    <span class="ai-tag">A* ו-SMA*</span>
                                    <span class="ai-tag">Minimax ו-α–β</span>
                                    <span class="ai-tag">AC-3 ו-MDP 4×3</span>
                                </div>
                                <a href="1.html" class="ai-acc-action-btn">
                                    <span>למעבדות בפרק הראשון</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 3 (סגור בהתחלה) -->
                        <div class="ai-acc-item" id="ai-acc-3">
                            <button type="button" class="ai-acc-header" onclick="window.__aiToggleAcc(3)">
                                <div class="ai-acc-header-left">
                                    <div class="ai-acc-icon">🎯</div>
                                    <div class="ai-acc-header-text">
                                        <div class="ai-acc-name">3. תרגול שאלות ❓, אמריקאיות וניתוח מסיחים</div>
                                        <div class="ai-acc-snippet">שאלות הכוונה ❓ לצד תתי-סעיפים, שאלות אמריקאיות ברמת מבחן בכל פרק ו-3 שלבי פתרון</div>
                                    </div>
                                </div>
                                <div class="ai-acc-chevron">▼</div>
                            </button>
                            <div class="ai-acc-content">
                                <div class="ai-acc-desc">
                                    מערך תרגול אקטיבי משולב בכל אחד מ-11 הפרקים ובמאגר הבחינות:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>❓ שאלות הכוונה (Active Recall):</strong> לצד תתי-סעיפים מוטמע כפתור ❓ לבדיקת שליטה עצמית לפני קריאת ההסבר.</li>
                    <li><strong>🧠 אמריקאיות וניתוח מסיחים בכל פרק:</strong> שאלות ברמת מבחן הכוללות פירוט מלא מדוע כל מסיח שגוי ואיזו הנחה שגויה הובילה אליו.</li>
                    <li><strong>🎚️ 3 שלבי חשיפת פתרון במאגר הבחינות:</strong> רמז ראשוני, שלד פתרון, ופתרון מלא ומנומק.</li>
                </ul>
                                </div>
                                <div class="ai-acc-tags">
                                    <span class="ai-tag">שאלות ❓</span>
                                    <span class="ai-tag">ניתוח מסיחים בכל פרק</span>
                                    <span class="ai-tag">3 שלבי פתרון</span>
                                </div>
                                <a href="1.html" class="ai-acc-action-btn">
                                    <span>לתרגול בפרקים</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 4 (סגור בהתחלה) -->
                        <div class="ai-acc-item" id="ai-acc-4">
                            <button type="button" class="ai-acc-header" onclick="window.__aiToggleAcc(4)">
                                <div class="ai-acc-header-left">
                                    <div class="ai-acc-icon">📑</div>
                                    <div class="ai-acc-header-text">
                                        <div class="ai-acc-name">4. מאגר 73 הבחינות (2012–2026ב) ו-Google Drive</div>
                                        <div class="ai-acc-snippet">73 מבחנים, מאגרים נושאיים וסימולציה במצב מיקוד נקי + 190 קישורי דרייב ומחברות 91–100</div>
                                    </div>
                                </div>
                                <div class="ai-acc-chevron">▼</div>
                            </button>
                            <div class="ai-acc-content">
                                <div class="ai-acc-desc">
                                    מאגר בחינות מקיף להכנה ממוקדת לבחינה ב-20551:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>📝 73 מבחנים מלאים (2012–2026ב):</strong> כולל מאגרי שאלות נושאיים ומבחן סימולציה מסכם, עם כרטיסי סטטוס לימוד ושרטוטים מקוריים.</li>
                    <li><strong>📁 190 קישורי Google Drive ומצב מיקוד:</strong> תרגול שאלה-אחר-שאלה במצב מיקוד נקי עם פתרונות ב-3 שלבים, וגישה ישירה לשאלוני המקור, פתרונות רשמיים ומחברות בחינה (91–100).</li>
                </ul>
                                </div>
                                <div class="ai-acc-tags">
                                    <span class="ai-tag">73 מבחנים (2012–2026ב)</span>
                                    <span class="ai-tag">מצב מיקוד נקי</span>
                                    <span class="ai-tag">190 קישורי Google Drive</span>
                                </div>
                                <a href="exams.html" class="ai-acc-action-btn">
                                    <span>למאגר 73 הבחינות והדרייב</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 5 (סגור בהתחלה) -->
                        <div class="ai-acc-item" id="ai-acc-5">
                            <button type="button" class="ai-acc-header" onclick="window.__aiToggleAcc(5)">
                                <div class="ai-acc-header-left">
                                    <div class="ai-acc-icon">📝</div>
                                    <div class="ai-acc-header-text">
                                        <div class="ai-acc-name">5. סיכום ממוקד לבחינה ועוזר AI מובנה</div>
                                        <div class="ai-acc-snippet">סיכום 100% חומר מבחן לאחר ניפוי רקע בסגנון מחברת עם מרקרים + עוזר AI בכל עמוד</div>
                                    </div>
                                </div>
                                <div class="ai-acc-chevron">▼</div>
                            </button>
                            <div class="ai-acc-content">
                                <div class="ai-acc-desc">
                                    כלי החזרה המסכמים והעזרה המיידית באתר:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>📝 <a href="summary.html" style="color: #7c3aed; font-weight: 700; text-decoration: underline;">סיכום הקורס הממוקד (summary.html)</a>:</strong> סיכום ממוקד לבחינה ולמטלות (100% חומר מבחן לאחר ניפוי חומר הרקע) בעיצוב מחברת דיגיטלית עם מרקרים וטבלאות השוואה.</li>
                    <li><strong>🤖 עוזר AI מובנה:</strong> פועל בכל עמוד באתר ועונה על שאלות באלגוריתמי חיפוש, קבילות, הסתברות ו-MDP.</li>
                </ul>
                                </div>
                                <div class="ai-acc-tags">
                                    <span class="ai-tag">סיכום 100% חומר מבחן</span>
                                    <span class="ai-tag">מחברת עם מרקרים</span>
                                    <span class="ai-tag">עוזר AI מובנה</span>
                                </div>
                                <a href="summary.html" class="ai-acc-action-btn">
                                    <span>לסיכום הממוקד לבחינה</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="ai-footer">
                    <div class="ai-footer-notice">
                        💬 מכירים חברים שלומדים את הקורס? נשמח שתשתפו אותם בקישור הישיר לאתר.
                    </div>
                    <div class="ai-btn-row">
                        <button type="button" class="ai-btn-secondary" id="ai-welcome-copy-btn">
                            📋 העתקת קישור לאתר
                        </button>
                        <button type="button" class="ai-btn-primary" id="ai-welcome-start-btn">
                            🚀 הבנתי, בואו נתחיל
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);

        const closeBtnX = document.getElementById('ai-welcome-close-x');
        const startBtn = document.getElementById('ai-welcome-start-btn');
        const copyBtn = document.getElementById('ai-welcome-copy-btn');

        if (closeBtnX) closeBtnX.addEventListener('click', window.closeCourseWelcomeModal);
        if (startBtn) startBtn.addEventListener('click', window.closeCourseWelcomeModal);
        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                copyCourseLink(this);
            });
        }

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) window.closeCourseWelcomeModal();
        });

        activeWelcomeEscHandler = (e) => {
            if (e.key === 'Escape') window.closeCourseWelcomeModal();
        };
        document.addEventListener('keydown', activeWelcomeEscHandler);
    }

    function createShareModal() {
        injectStyles();
        removeShareModal();

        const backdrop = document.createElement('div');
        backdrop.id = 'ai-share-backdrop';
        backdrop.className = 'ai-backdrop no-invert';

        backdrop.innerHTML = `
            <div class="ai-modal-card share-size" role="dialog" aria-modal="true" aria-labelledby="ai-share-title">
                <button type="button" class="ai-close-btn" id="ai-share-close-x" aria-label="סגור חלון">✕</button>

                <div class="ai-header">
                    <div class="ai-badge">
                        <span>💙</span>
                        <span>לומדים ונהנים? עוזרים גם לחברים!</span>
                    </div>
                    <h2 class="ai-title" id="ai-share-title">נהנים מהלימוד בבינה מלאכותית? שתפו והמליצו! 😊</h2>
                    <p class="ai-subtitle">שיתוף קורס מבוא לבינה מלאכותית (20551) ומאגר הקורסים החינמי</p>
                </div>

                <div class="ai-body">
                    <div class="ai-share-box">
                        <p class="ai-share-text">מאגר הקורסים והסיכומים שלנו מתעדכן באופן שוטף לרווחת הסטודנטים. אם האתר עוזר לכם להבין אלגוריתמי חיפוש, A*, גיזום α–β, CSP, רשתות בייסיאניות ו-MDP — נשמח שתשתפו את הקישור הישיר בקבוצות הקורס!</p>
                    </div>

                    <div style="background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 12px 14px; margin-bottom: 14px;">
                        <label for="ai-share-link-input" style="display: block; font-size: 13px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">
                            📋 קישור ישיר לאתר (נטו קישור):
                        </label>
                        <div style="display: flex; gap: 8px; align-items: center;">
                            <input id="ai-share-link-input" type="text" readonly value="https://introduction-to-artificial-intelligence.pages.dev/"
                                style="flex: 1; padding: 9px 12px; border: 1.5px solid #94a3b8; border-radius: 8px; font-size: 12.5px; background: #f8fafc; color: #0f172a; direction: ltr; text-align: left; font-family: monospace; font-weight: 600; outline: none;">
                            <button type="button" class="ai-btn-primary" id="ai-share-copy-btn" style="padding: 9px 15px; font-size: 13px; white-space: nowrap;">
                                <span>📋</span>
                                <span>העתק קישור</span>
                            </button>
                        </div>
                    </div>

                    <div class="ai-share-hub-card">
                        <div style="flex: 1; min-width: 210px;">
                            <h4 style="margin: 0; font-size: 14px; font-weight: 800; color: #166534;">
                                🌐 מחפשים קורסים נוספים במדעי המחשב ומתמטיקה?
                            </h4>
                            <p style="margin: 4px 0 0 0; font-size: 12.5px; color: #15803d; line-height: 1.45;">
                                כל 11 הקורסים בפורטל הראשי: מתמטיקה (אינפי 1–2, ליניארית 1–2), שפות תכנות, OOP, מודלים חישוביים, בינה מלאכותית, מערכות הפעלה, רשתות וסייבר!
                            </p>
                        </div>
                        <a href="https://all-the-courses.pages.dev/" target="_blank" rel="noopener noreferrer" class="ai-hub-btn">
                            <span>למאגר הקורסים הראשי</span>
                            <span>←</span>
                        </a>
                    </div>
                </div>

                <div class="ai-footer">
                    <div class="ai-footer-notice">
                        הכל פתוח וחינמי לחלוטין לטובת כל הסטודנטים באוניברסיטה הפתוחה.
                    </div>
                    <div class="ai-btn-row">
                        <button type="button" class="ai-btn-secondary" id="ai-share-dismiss-btn">
                            סגור חלון
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);

        const closeBtnX = document.getElementById('ai-share-close-x');
        const dismissBtn = document.getElementById('ai-share-dismiss-btn');
        const copyBtn = document.getElementById('ai-share-copy-btn');

        if (closeBtnX) closeBtnX.addEventListener('click', window.closeCourseShareModal);
        if (dismissBtn) dismissBtn.addEventListener('click', window.closeCourseShareModal);
        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                const input = document.getElementById('ai-share-link-input');
                if (input) {
                    input.select();
                    if (input.setSelectionRange) input.setSelectionRange(0, 99999);
                }
                copyCourseLink(this);
            });
        }

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) window.closeCourseShareModal();
        });

        activeShareEscHandler = (e) => {
            if (e.key === 'Escape') window.closeCourseShareModal();
        };
        document.addEventListener('keydown', activeShareEscHandler);
    }

    window.__aiToggleAcc = function (index) {
        const item = document.getElementById(`ai-acc-${index}`);
        if (!item) return;
        const isOpen = item.classList.contains('open');

        document.querySelectorAll('.ai-acc-item').forEach(el => {
            if (el !== item) el.classList.remove('open');
        });

        if (isOpen) {
            item.classList.remove('open');
        } else {
            item.classList.add('open');
        }
    };

    window.showCourseWelcomeModal = function () {
        createWelcomeModal();
    };

    window.closeCourseWelcomeModal = function () {
        try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}
        if (activeWelcomeEscHandler) {
            document.removeEventListener('keydown', activeWelcomeEscHandler);
            activeWelcomeEscHandler = null;
        }
        const backdrop = document.getElementById('ai-welcome-backdrop');
        if (!backdrop) return;
        backdrop.style.opacity = '0';
        backdrop.style.transition = 'opacity 0.22s ease';
        setTimeout(() => {
            if (backdrop.parentNode) backdrop.remove();
        }, 220);
    };

    window.showCourseShareModal = function () {
        createShareModal();
    };

    window.closeCourseShareModal = function () {
        try { localStorage.setItem(STORAGE_KEYS.SHARE_LAST_SHOWN, Date.now().toString()); } catch (e) {}
        if (activeShareEscHandler) {
            document.removeEventListener('keydown', activeShareEscHandler);
            activeShareEscHandler = null;
        }
        const backdrop = document.getElementById('ai-share-backdrop');
        if (!backdrop) return;
        backdrop.style.opacity = '0';
        backdrop.style.transition = 'opacity 0.22s ease';
        setTimeout(() => {
            if (backdrop.parentNode) backdrop.remove();
        }, 220);
    };


    function isChromeExtPopupBlocking() {
        try {
            if (window.__chromeExtPopupShownThisLoad === true) return true;
            const extEl = document.getElementById('modal-chrome-extension');
            return !!(extEl && !extEl.classList.contains('hidden'));
        } catch (e) {
            return false;
        }
    }

    function evaluateTriggers() {
        try {
            if (!isMainPage()) return;
            if (!isStorageAvailable()) return;

            const now = Date.now();
            let firstVisitTs = parseInt(localStorage.getItem(STORAGE_KEYS.FIRST_VISIT) || '0', 10);
            if (!firstVisitTs || isNaN(firstVisitTs)) {
                firstVisitTs = now;
                localStorage.setItem(STORAGE_KEYS.FIRST_VISIT, firstVisitTs.toString());
            }

            // מניעת התנגשות: אם הודעת תוסף ה-Chrome מוצגת/מתוכננת בכניסה זו, דחה את המודאל לכניסה הבאה
            if (isChromeExtPopupBlocking()) return;

            const welcomeShown = localStorage.getItem(STORAGE_KEYS.WELCOME_SHOWN) === 'true';

            // תרחיש 1: כניסה ראשונה אי-פעם לעמוד הראשי של האתר בלבד
            if (!welcomeShown) {
                window.__courseModalScheduledThisLoad = true;
                setTimeout(() => {
                    if (isChromeExtPopupBlocking()) return;
                    try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}
                    createWelcomeModal();
                }, 800);
                return;
            }

            // תרחיש 2: משתמש חוזר (לאחר 24 שעות ומחזורי כל 5 ימים) - בעמוד הראשי בלבד
            const timeSinceFirstVisit = now - firstVisitTs;
            const lastShareTs = parseInt(localStorage.getItem(STORAGE_KEYS.SHARE_LAST_SHOWN) || '0', 10);

            if (timeSinceFirstVisit >= ONE_DAY_MS) {
                const timeSinceLastShare = now - lastShareTs;
                if (!lastShareTs || isNaN(lastShareTs) || timeSinceLastShare >= FIVE_DAYS_MS) {
                    window.__courseModalScheduledThisLoad = true;
                    setTimeout(() => {
                        if (isChromeExtPopupBlocking()) return;
                        try { localStorage.setItem(STORAGE_KEYS.SHARE_LAST_SHOWN, Date.now().toString()); } catch (e) {}
                        createShareModal();
                    }, 1200);
                }
            }
        } catch (e) {
            console.error('[aiModals] Error evaluating triggers:', e);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', evaluateTriggers);
    } else {
        evaluateTriggers();
    }
})();
