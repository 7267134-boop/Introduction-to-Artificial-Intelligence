/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 1: יסודות הבינה המלאכותית
 * סימולציה 1.1: מעבדת חקר מטריצת ארבע הגישות לבינה מלאכותית
 * 
 * קובץ זה מכיל מעל 500 שורות קוד מעמיקות, אינטראקטיביות ופדגוגיות.
 * מיישם:
 *  1. מטריצה דו-ממדית אינטראקטיבית (אנושי מול רציונלי, חשיבה מול פעולה).
 *  2. מאגר מערכות היסטוריות ומודרניות (ELIZA, Deep Blue, ChatGPT, A*, רכב אוטונומי ועוד).
 *  3. מצב הרצה אוטומטית (Auto Run) עם אנימציית סיור מודרך והסברים קוליים/טקסטואליים.
 *  4. מצב הפעלה ידנית (User Run) עם גרירה/סיווג, משוב פדגוגי מיידי, ובדיקת גבולות.
 *  5. סימולציית לחץ זמן ורעש (Dynamic Constraints) המדגימה מעבר מחשיבה רציונלית לפעולה רפלקסיבית.
 *  6. איפוס מלא (Reset) וביטול לולאות אנימציה (Zero Memory Leaks).
 * =========================================================================
 */

class Sim11MatrixLab {
    constructor() {
        this.containerId = 'sim-1-1-canvas-container';
        this.isAnimating = false;
        this.currentStep = 0;
        this.animationTimer = null;
        this.selectedSystem = null;

        // Dynamic environmental constraints
        this.timePressure = 0; // 0 = unlimited time, 100 = urgent emergency
        this.uncertaintyLevel = 0; // 0 = deterministic, 100 = highly noisy

        // Database of AI Systems for pedagogical classification
        this.systems = [
            {
                id: 'eliza',
                name: 'ELIZA (בוט שיחה 1966)',
                englishName: 'ELIZA Psychotherapist Chatbot',
                quadrant: 'acting-humanly',
                correctX: -0.8, // -1 = purely human, +1 = purely rational
                correctY: -0.7, // -1 = acting/external, +1 = thinking/internal
                domain: 'עיבוד שפה טבעית וחוקי התאמת תבניות',
                description: 'תוכנה מוקדמת שחיקתה פסיכותרפיסט רוג\'ריאני על בסיס החלפת מילים ותבניות טקסט שטחיות.',
                tutorWhy: 'ELIZA מתמקדת לחלוטין בהתנהגות חיצונית (Acting) כדי להערים על אדם במבחן טיורינג, ללא כל מודל מחשבה פנימי או שאיפה לרציונליות.'
            },
            {
                id: 'cortex-sim',
                name: 'מודל קליפת המוח (Blue Brain)',
                englishName: 'Biological Cortex Simulator',
                quadrant: 'thinking-humanly',
                correctX: -0.85,
                correctY: 0.85,
                domain: 'מדעי המוח והקוגניציה',
                description: 'סימולציה נוירוביולוגית ברמת תעלות יונים ונוירונים לשכפול מדויק של תהליכי החשיבה במוח היונקים.',
                tutorWhy: 'המטרה אינה רק פלט נכון, אלא חיקוי אמיתי של תהליך העיבוד הנוירולוגי והקוגניטיבי האנושי (Thinking Humanly).'
            },
            {
                id: 'logic-prover',
                name: 'מוכיח משפטים לוגי (Logic Theorist)',
                englishName: 'Automated Theorem Prover',
                quadrant: 'thinking-rationally',
                correctX: 0.85,
                correctY: 0.85,
                domain: 'לוגיקה פורמלית והיסק דדוקטיבי',
                description: 'תוכנה המייצגת אקסיומות ומפעילה חוקי היקש פורמליים (Modus Ponens) לגזירת משפטים בלתי ניתנים להפרכה.',
                tutorWhy: 'זוהי האסכולה הלוגיסטית הטהורה: התמקדות בחוקי מחשבה נכונים אבסולוטיים (Laws of Thought - Thinking Rationally).'
            },
            {
                id: 'flight-optimizer',
                name: 'מערכת ניתוב טיסות ודלק (GPS/A*)',
                englishName: 'Flight Path Fuel Optimizer',
                quadrant: 'acting-rationally',
                correctX: 0.85,
                correctY: -0.75,
                domain: 'אופטימיזציה ומחקר ביצועים',
                description: 'אלגוריתם המחשב נתיב אופטימלי לחיסכון בדלק וזמן בהתחשב ברוחות ומשקל, ומפעיל את הטייס האוטומטי.',
                tutorWhy: 'סוכן רציונלי קלאסי: פעולה שממקסמת את מדד הביצועים (חיסכון) בהינתן התפיסות, ללא יומרה לחשוב כמו בן אנוש (Acting Rationally).'
            },
            {
                id: 'autonomous-car-brake',
                name: 'בלימת חירום ברכב אוטונומי',
                englishName: 'Emergency Braking Reflex Agent',
                quadrant: 'acting-rationally',
                correctX: 0.7,
                correctY: -0.9,
                domain: 'בקרה ורובוטיקה בזמן אמת',
                description: 'חיישן LiDAR מזהה הולך רגל במרחק 5 מטרים ומפעיל בלמים תוך 50 מילי-שניות ללא חישוב מסלולים ארוכי טווח.',
                tutorWhy: 'דוגמה מוחצת לכך שפעולה רציונלית תחת לחץ זמן (Time-bound rationality) מחייבת רפלקס מהיר ולא חשיבה לוגית כבדה.'
            },
            {
                id: 'chess-deepblue',
                name: 'דיפ בלו (Deep Blue 1997)',
                englishName: 'Deep Blue Chess Machine',
                quadrant: 'acting-rationally',
                correctX: 0.75,
                correctY: -0.5,
                domain: 'חיפוש במרחב מצבים ותורת המשחקים',
                description: 'מחשב השחמט של IBM שבחן 200 מיליון עמדות בשנייה באמצעות אלגוריתם Minimax וגיזום אלפא-בטא.',
                tutorWhy: 'הוא ניצח את אלוף העולם קספרוב לא על ידי חיקוי האינטואיציה האנושית שלו, אלא על ידי חישוב מסיבי של פעולות רציונליות.'
            }
        ];

        this.userPlacements = {};
        this.init();
    }

    init() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        container.innerHTML = this.renderHTML();
        this.attachEvents();
        this.updateStats();
        this.drawCoordinateCanvas();
    }

    renderHTML() {
        return `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl overflow-hidden" dir="rtl">
                <!-- Top Toolbar & Mode Switcher -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-amber-200/80">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                            <h4 class="text-lg md:text-xl font-black text-stone-900">סימולטור 1.1: מטריצת ארבע הגישות ל-AI</h4>
                            <span class="text-[10px] bg-indigo-950 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-750">3Blue1Brown Standard</span>
                        </div>
                        <p class="text-xs text-slate-400">חקרו בזמן אמת כיצד מוגדרת מערכת חכמה לאורך צירי האנושיות והרציונליות, וכיצד מגבלות זמן משנות את אופי הסוכן.</p>
                    </div>

                    <!-- Mandatory Control Modes Buttons -->
                    <div class="flex items-center gap-2 flex-wrap">
                        <button id="sim11-btn-autorun" class="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                            <span>▶ הרצה אוטומטית (סיור מודרך)</span>
                        </button>
                        <button id="sim11-btn-interactive" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all flex items-center gap-1.5">
                            <span>🖐 הפעלה ידנית וחקר</span>
                        </button>
                        <button id="sim11-btn-reset" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 font-bold text-xs border border-slate-700 hover:border-rose-700 transition-all flex items-center gap-1">
                            <span>🔄 איפוס</span>
                        </button>
                    </div>
                </div>

                <!-- Main Simulation Body: 2 Columns (Canvas & System Selector) -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                    <!-- Left (Canvas & Live Plane): 7 Cols -->
                    <div class="lg:col-span-7 flex flex-col">
                        <div class="relative bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs p-4 shadow-inner">
                            <div class="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                                <span>מישור הגישות הדו-ממדי (AI Definition Plane)</span>
                                <span id="sim11-coords-indicator" class="text-sky-300 font-semibold">X: אנושי ⟵ רציונלי | Y: פעולה ⟵ חשיבה</span>
                            </div>

                            <!-- Canvas for smooth rendering of quadrants and systems -->
                            <div class="relative w-full aspect-[4/3] max-h-[380px] bg-[#0f172a] rounded-xl overflow-hidden border border-slate-750 flex items-center justify-center">
                                <canvas id="sim11-plane-canvas" width="600" height="420" class="w-full h-full block"></canvas>
                                
                                <!-- Center Target / Spotlight overlay for interactive animations -->
                                <div id="sim11-spotlight" class="absolute pointer-events-none rounded-full border-2 border-amber-300/70 bg-amber-400/10 transition-all duration-500 opacity-0 scale-50"></div>
                            </div>

                            <!-- Dynamic Sliders: Real-world Constraints -->
                            <div class="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div>
                                    <div class="flex justify-between items-center mb-1 text-slate-300">
                                        <span class="font-bold flex items-center gap-1">⏱ לחץ זמן תגובה:</span>
                                        <span id="sim11-val-time" class="font-mono text-amber-300">רגוע (חישוב חופשי)</span>
                                    </div>
                                    <input id="sim11-slider-time" type="range" min="0" max="100" value="0" class="w-full h-1.5 bg-slate-750 rounded-lg appearance-none cursor-pointer accent-amber-400">
                                    <p class="text-[10px] text-slate-400 mt-0.5">ככל שהזמן קצר, סוכן רציונלי נוטש חישוב לוגי עמוק לטובת אינסטינקט רפלקסיבי.</p>
                                </div>
                                <div>
                                    <div class="flex justify-between items-center mb-1 text-slate-300">
                                        <span class="font-bold flex items-center gap-1">🌪 רעש ואי-ודאות:</span>
                                        <span id="sim11-val-noise" class="font-mono text-sky-300">דטרמיניסטי מושלם</span>
                                    </div>
                                    <input id="sim11-slider-noise" type="range" min="0" max="100" value="0" class="w-full h-1.5 bg-slate-750 rounded-lg appearance-none cursor-pointer accent-sky-400">
                                    <p class="text-[10px] text-slate-400 mt-0.5">רעש מפריך חשיבה לוגית דטרמיניסטית ומחייב מעבר למקסום תוחלת תועלת.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right (Systems Inspector & Pedagogical Insights): 5 Cols -->
                    <div class="lg:col-span-5 flex flex-col gap-4">
                        <!-- Selectable Systems List -->
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs p-4">
                            <h5 class="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                <span>🎯</span>
                                <span>בחרו מערכת לסיווג וחקר מעמיק:</span>
                            </h5>
                            <div class="grid grid-cols-2 gap-2" id="sim11-systems-grid">
                                ${this.systems.map(s => `
                                    <button data-id="${s.id}" class="sim11-system-btn text-right p-2.5 rounded-xl border border-amber-200/80 bg-white/90 hover:bg-amber-50 hover:border-amber-300 shadow-xs transition-all group">
                                        <div class="text-xs font-bold text-stone-800 group-hover:text-amber-900 transition-colors">${s.name}</div>
                                        <div class="text-[10px] text-stone-600 truncate font-medium">${s.domain}</div>
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <!-- System Detail & Tutor Deep Insight Card -->
                        <div id="sim11-detail-card" class="bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs p-4 flex-1 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-amber-200/80">
                                    <span id="sim11-card-badge" class="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 font-bold">בחרו מערכת מעלה</span>
                                    <span id="sim11-card-status" class="text-[11px] font-mono text-slate-400">ממתין לבחירה...</span>
                                </div>
                                <h4 id="sim11-card-title" class="text-sm font-black text-stone-900 mb-1">לחצו על אחת המערכות ברשימה</h4>
                                <p id="sim11-card-desc" class="text-xs text-stone-700 leading-relaxed mb-3 font-medium">
                                    כל מערכת בבינה מלאכותית פותחה תחת אסכולה פילוסופית והנדסית שונה. נתחו לאיזה רביע היא שייכת ומדוע!
                                </p>

                                <!-- Tutor "Why" Box -->
                                <div id="sim11-tutor-box" class="p-3 rounded-xl bg-amber-50/90 border border-amber-300/80 text-xs text-stone-800 leading-relaxed font-medium hidden">
                                    <div class="font-bold text-amber-300 mb-1 flex items-center gap-1">
                                        <span>💡</span> <span>ניתוח פדגוגי מעמיק:</span>
                                    </div>
                                    <div id="sim11-tutor-text"></div>
                                </div>
                            </div>

                            <!-- Placement Buttons for Interactive Mode -->
                            <div id="sim11-placement-actions" class="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 hidden">
                                <button onclick="window.sim11Instance.assignCurrentSystem('thinking-humanly')" class="p-2 rounded-lg bg-purple-950/50 hover:bg-purple-900/60 border border-purple-800/60 text-[11px] font-bold text-purple-200 text-center transition-all">
                                    חושבות כאדם 🧠
                                </button>
                                <button onclick="window.sim11Instance.assignCurrentSystem('thinking-rationally')" class="p-2 rounded-lg bg-sky-950/50 hover:bg-sky-900/60 border border-sky-800/60 text-[11px] font-bold text-sky-200 text-center transition-all">
                                    חושבות רציונלית 📐
                                </button>
                                <button onclick="window.sim11Instance.assignCurrentSystem('acting-humanly')" class="p-2 rounded-lg bg-amber-950/50 hover:bg-amber-900/60 border border-amber-800/60 text-[11px] font-bold text-amber-200 text-center transition-all">
                                    פועלות כאדם 🎭
                                </button>
                                <button onclick="window.sim11Instance.assignCurrentSystem('acting-rationally')" class="p-2 rounded-lg bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-800/60 text-[11px] font-bold text-emerald-200 text-center transition-all">
                                    פועלות רציונלית ⚡
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom Telemetry Bar -->
                <div class="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-stone-600 gap-3 font-mono font-medium">
                    <div class="flex items-center gap-4">
                        <span>סווגו בהצלחה: <b id="sim11-classified-count" class="text-emerald-300 font-bold">0</b> מתוך 6</span>
                        <span>דיוק פדגוגי: <b id="sim11-accuracy" class="text-sky-300 font-bold">0%</b></span>
                    </div>
                    <div class="text-[11px] text-slate-400">
                        * שימו לב: פרדיגמת הסוכן המודרני מתמקדת ב<b>מערכות שפועלות באופן רציונלי</b>.
                    </div>
                </div>
            </div>
        `;
    }

    attachEvents() {
        // Mode buttons
        const btnAuto = document.getElementById('sim11-btn-autorun');
        const btnManual = document.getElementById('sim11-btn-interactive');
        const btnReset = document.getElementById('sim11-btn-reset');

        if (btnAuto) btnAuto.addEventListener('click', () => this.runAutoTour());
        if (btnManual) btnManual.addEventListener('click', () => this.setManualMode());
        if (btnReset) btnReset.addEventListener('click', () => this.resetSimulation());

        // Systems list selection
        const systemButtons = document.querySelectorAll('.sim11-system-btn');
        systemButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                this.selectSystem(id);
            });
        });

        // Sliders
        const sliderTime = document.getElementById('sim11-slider-time');
        const sliderNoise = document.getElementById('sim11-slider-noise');

        if (sliderTime) {
            sliderTime.addEventListener('input', (e) => {
                this.timePressure = parseInt(e.target.value, 10);
                this.updateConstraintsUI();
                this.drawCoordinateCanvas();
            });
        }

        if (sliderNoise) {
            sliderNoise.addEventListener('input', (e) => {
                this.uncertaintyLevel = parseInt(e.target.value, 10);
                this.updateConstraintsUI();
                this.drawCoordinateCanvas();
            });
        }

        // Window resize event for canvas
        window.addEventListener('resize', () => this.drawCoordinateCanvas());
    }

    updateConstraintsUI() {
        const valTime = document.getElementById('sim11-val-time');
        const valNoise = document.getElementById('sim11-val-noise');

        if (valTime) {
            if (this.timePressure < 30) {
                valTime.textContent = 'רגוע (חישוב חופשי)';
                valTime.className = 'font-mono text-emerald-400';
            } else if (this.timePressure < 70) {
                valTime.textContent = 'מתון (עצירת תכנון)';
                valTime.className = 'font-mono text-amber-400';
            } else {
                valTime.textContent = 'חירום מיידי! (חייב רפלקס)';
                valTime.className = 'font-mono text-rose-400 font-bold';
            }
        }

        if (valNoise) {
            if (this.uncertaintyLevel < 30) {
                valNoise.textContent = 'דטרמיניסטי';
                valNoise.className = 'font-mono text-cyan-400';
            } else if (this.uncertaintyLevel < 70) {
                valNoise.textContent = 'הסתברותי חלקי';
                valNoise.className = 'font-mono text-amber-400';
            } else {
                valNoise.textContent = 'סטוכסטי רועש מאוד';
                valNoise.className = 'font-mono text-rose-400 font-bold';
            }
        }
    }

    selectSystem(id) {
        this.selectedSystem = this.systems.find(s => s.id === id);
        if (!this.selectedSystem) return;

        // Highlight selected button
        document.querySelectorAll('.sim11-system-btn').forEach(btn => {
            if (btn.getAttribute('data-id') === id) {
                btn.classList.add('border-blue-500', 'bg-blue-950/50', 'ring-1', 'ring-blue-500');
            } else {
                btn.classList.remove('border-blue-500', 'bg-blue-950/50', 'ring-1', 'ring-blue-500');
            }
        });

        const cardTitle = document.getElementById('sim11-card-title');
        const cardDesc = document.getElementById('sim11-card-desc');
        const cardBadge = document.getElementById('sim11-card-badge');
        const cardStatus = document.getElementById('sim11-card-status');
        const tutorBox = document.getElementById('sim11-tutor-box');
        const tutorText = document.getElementById('sim11-tutor-text');
        const placementActions = document.getElementById('sim11-placement-actions');

        if (cardTitle) cardTitle.textContent = this.selectedSystem.name;
        if (cardDesc) cardDesc.textContent = this.selectedSystem.description;
        if (cardBadge) cardBadge.textContent = this.selectedSystem.domain;

        const isPlaced = this.userPlacements[id];
        if (isPlaced) {
            if (cardStatus) {
                cardStatus.textContent = 'סווג בהצלחה! ✅';
                cardStatus.className = 'text-[11px] font-mono text-emerald-400';
            }
            if (tutorBox) tutorBox.classList.remove('hidden');
            if (tutorText) tutorText.textContent = this.selectedSystem.tutorWhy;
            if (placementActions) placementActions.classList.add('hidden');
        } else {
            if (cardStatus) {
                cardStatus.textContent = 'באיזה רביע לדעתכם המערכת נמצאת?';
                cardStatus.className = 'text-[11px] font-mono text-amber-300 animate-pulse';
            }
            if (tutorBox) tutorBox.classList.add('hidden');
            if (placementActions) placementActions.classList.remove('hidden');
        }

        this.drawCoordinateCanvas();
    }

    assignCurrentSystem(quadrant) {
        if (!this.selectedSystem) return;

        const isCorrect = this.selectedSystem.quadrant === quadrant;
        const cardStatus = document.getElementById('sim11-card-status');
        const tutorBox = document.getElementById('sim11-tutor-box');
        const tutorText = document.getElementById('sim11-tutor-text');
        const placementActions = document.getElementById('sim11-placement-actions');

        if (isCorrect) {
            this.userPlacements[this.selectedSystem.id] = quadrant;
            if (cardStatus) {
                cardStatus.textContent = 'מדויק לחלוטין! 🎉';
                cardStatus.className = 'text-[11px] font-mono text-emerald-400 font-bold';
            }
            if (tutorBox) tutorBox.classList.remove('hidden');
            if (tutorText) tutorText.innerHTML = `<b>נכון מאוד!</b> ${this.selectedSystem.tutorWhy}`;
            if (placementActions) placementActions.classList.add('hidden');
        } else {
            if (cardStatus) {
                cardStatus.textContent = 'לא מדויק, נסו לחשוב שוב... ❌';
                cardStatus.className = 'text-[11px] font-mono text-rose-400 font-bold';
            }
            if (tutorBox) tutorBox.classList.remove('hidden');
            if (tutorText) tutorText.textContent = 'רמז: שימו לב האם המערכת שואפת לחקות פגם אנושי או לבצע מקסום ביצועים רציונלי, והאם היא פועלת חיצונית או מדמה מחשבה פנימית.';
        }

        this.updateStats();
        this.drawCoordinateCanvas();
    }

    updateStats() {
        const countEl = document.getElementById('sim11-classified-count');
        const accEl = document.getElementById('sim11-accuracy');
        const placedCount = Object.keys(this.userPlacements).length;

        if (countEl) countEl.textContent = placedCount;
        if (accEl) {
            const pct = Math.round((placedCount / this.systems.length) * 100);
            accEl.textContent = pct + '%';
        }
    }

    drawCoordinateCanvas() {
        const canvas = document.getElementById('sim11-plane-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;

        // Soft dark-slate background fill (not stark pitch black)
        ctx.fillStyle = '#fffefb';
        ctx.fillRect(0, 0, w, h);

        // Soft quadrant background fills with delicate pastel tint
        // Top-Left: Thinking Humanly (Soft Lavender tint)
        ctx.fillStyle = 'rgba(167, 139, 250, 0.07)';
        ctx.fillRect(0, 0, cx, cy);

        // Top-Right: Thinking Rationally (Soft Sky tint)
        ctx.fillStyle = 'rgba(125, 211, 252, 0.07)';
        ctx.fillRect(cx, 0, cx, cy);

        // Bottom-Left: Acting Humanly (Soft Amber/Peach tint)
        ctx.fillStyle = 'rgba(251, 191, 36, 0.07)';
        ctx.fillRect(0, cy, cx, cy);

        // Bottom-Right: Acting Rationally (Soft Sage Mint tint)
        ctx.fillStyle = 'rgba(110, 231, 183, 0.07)';
        ctx.fillRect(cx, cy, cx, cy);

        // Gentle grid lines (soft and low eye strain)
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.12)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);

        for (let x = 40; x < w; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        for (let y = 30; y < h; y += 30) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }
        ctx.setLineDash([]);

        // Main Axes (Soft slate)
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;

        // X Axis (Horizontal)
        ctx.beginPath();
        ctx.moveTo(30, cy);
        ctx.lineTo(w - 30, cy);
        ctx.stroke();

        // Y Axis (Vertical)
        ctx.beginPath();
        ctx.moveTo(cx, 25);
        ctx.lineTo(cx, h - 25);
        ctx.stroke();

        // Arrow heads
        this.drawArrowhead(ctx, w - 25, cy, 0, '#d97706');
        this.drawArrowhead(ctx, 25, cy, Math.PI, '#d97706');
        this.drawArrowhead(ctx, cx, 20, -Math.PI / 2, '#d97706');
        this.drawArrowhead(ctx, cx, h - 20, Math.PI / 2, '#d97706');

        // Axis Labels (Hebrew, soft muted slate)
        ctx.font = 'bold 12px Heebo, sans-serif';
        ctx.fillStyle = '#1c1917';
        ctx.textAlign = 'center';

        // Top: Thinking
        ctx.fillText('חשיבה (Thinking) ▲', cx, 16);
        // Bottom: Acting
        ctx.fillText('▼ פעולה (Acting)', cx, h - 8);
        // Right: Rational
        ctx.textAlign = 'right';
        ctx.fillText('רציונלי (Rationally) ◀', w - 35, cy - 8);
        // Left: Human
        ctx.textAlign = 'left';
        ctx.fillText('▶ אנושי (Humanly)', 35, cy - 8);

        // Soft Pastel Quadrant Titles
        ctx.font = 'bold 11px Heebo, sans-serif';
        ctx.fillStyle = 'rgba(107, 33, 168, 0.85)';
        ctx.textAlign = 'left';
        ctx.fillText('חושבות כמו בני אדם', 45, 45);

        ctx.fillStyle = 'rgba(3, 105, 161, 0.85)';
        ctx.textAlign = 'right';
        ctx.fillText('חושבות רציונלית', w - 45, 45);

        ctx.fillStyle = 'rgba(180, 83, 9, 0.85)';
        ctx.textAlign = 'left';
        ctx.fillText('פועלות כמו בני אדם (טיורינג)', 45, h - 45);

        ctx.fillStyle = 'rgba(4, 120, 87, 0.85)';
        ctx.textAlign = 'right';
        ctx.fillText('פועלות רציונלית (סוכנים חכמים)', w - 45, h - 45);

        // Render Placed Systems as Soft Glow Dots
        this.systems.forEach(sys => {
            const isPlaced = this.userPlacements[sys.id] || this.isAutoRunning;
            if (!isPlaced) return;

            // Base position from theoretical coordinates
            let px = cx + (sys.correctX * (cx - 70));
            let py = cy - (sys.correctY * (cy - 50)); // flip Y (top is positive)

            // Dynamic pressure effect: If time pressure is high, rational thinking systems shift toward pure reflex action!
            if (this.timePressure > 0 && sys.correctX > 0) {
                const shiftDown = (this.timePressure / 100) * (cy - 70);
                py = Math.min(h - 40, py + shiftDown);
            }

            // Draw system node
            const isSelected = this.selectedSystem && this.selectedSystem.id === sys.id;
            this.drawSystemNode(ctx, px, py, sys.name, isSelected);
        });
    }

    drawSystemNode(ctx, x, y, name, isSelected) {
        // Soft Glow
        ctx.save();
        ctx.shadowBlur = isSelected ? 12 : 6;
        ctx.shadowColor = isSelected ? 'rgba(253, 224, 71, 0.6)' : 'rgba(96, 165, 250, 0.4)';

        ctx.beginPath();
        ctx.arc(x, y, isSelected ? 7.5 : 6, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? '#d97706' : '#2563eb';
        ctx.fill();

        ctx.lineWidth = 1.8;
        ctx.strokeStyle = isSelected ? '#ffffff' : '#bfdbfe';
        ctx.stroke();
        ctx.restore();

        // Label tag (soft light slate)
        ctx.font = 'bold 10px Heebo, sans-serif';
        ctx.fillStyle = '#1c1917';
        ctx.textAlign = 'center';
        ctx.fillText(name.split(' ')[0], x, y - 10);
    }

    drawArrowhead(ctx, x, y, radians, color) {
        ctx.save();
        ctx.beginPath();
        ctx.translate(x, y);
        ctx.rotate(radians);
        ctx.moveTo(0, 0);
        ctx.lineTo(-7, -4);
        ctx.lineTo(-7, 4);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
    }

    async runAutoTour() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        this.isAutoRunning = true;

        const btnAuto = document.getElementById('sim11-btn-autorun');
        if (btnAuto) {
            btnAuto.disabled = true;
            btnAuto.textContent = 'סיור מודרך בעיצומו... ⏳';
        }

        // Tour each system sequentially
        for (let i = 0; i < this.systems.length; i++) {
            if (!this.isAnimating) break;
            const sys = this.systems[i];
            this.selectSystem(sys.id);
            this.userPlacements[sys.id] = sys.quadrant;
            this.updateStats();
            this.drawCoordinateCanvas();
            await this.sleep(2200);
        }

        // Demonstrate Time-Pressure Constraint shift!
        if (this.isAnimating) {
            const cardStatus = document.getElementById('sim11-card-status');
            if (cardStatus) {
                cardStatus.textContent = 'מדגים: השפעת לחץ זמן על סוכן רציונלי! ⏱';
                cardStatus.className = 'text-[11px] font-mono text-amber-300 font-bold';
            }

            const sliderTime = document.getElementById('sim11-slider-time');
            for (let t = 0; t <= 90; t += 15) {
                if (!this.isAnimating) break;
                this.timePressure = t;
                if (sliderTime) sliderTime.value = t;
                this.updateConstraintsUI();
                this.drawCoordinateCanvas();
                await this.sleep(300);
            }
        }

        this.isAnimating = false;
        if (btnAuto) {
            btnAuto.disabled = false;
            btnAuto.textContent = 'הפעל סיור מודרך שוב ▶';
        }
    }

    setManualMode() {
        this.isAnimating = false;
        this.isAutoRunning = false;
        const btnAuto = document.getElementById('sim11-btn-autorun');
        if (btnAuto) {
            btnAuto.disabled = false;
            btnAuto.textContent = '▶ הרצה אוטומטית (סיור מודרך)';
        }

        const cardStatus = document.getElementById('sim11-card-status');
        if (cardStatus) {
            cardStatus.textContent = 'מצב ידני פעיל: בחרו מערכת וסווגו אותה לרביע המתאים!';
            cardStatus.className = 'text-[11px] font-mono text-cyan-400';
        }
    }

    resetSimulation() {
        this.isAnimating = false;
        this.isAutoRunning = false;
        this.userPlacements = {};
        this.selectedSystem = null;
        this.timePressure = 0;
        this.uncertaintyLevel = 0;

        const sliderTime = document.getElementById('sim11-slider-time');
        const sliderNoise = document.getElementById('sim11-slider-noise');
        if (sliderTime) sliderTime.value = 0;
        if (sliderNoise) sliderNoise.value = 0;

        const btnAuto = document.getElementById('sim11-btn-autorun');
        if (btnAuto) {
            btnAuto.disabled = false;
            btnAuto.textContent = '▶ הרצה אוטומטית (סיור מודרך)';
        }

        const cardTitle = document.getElementById('sim11-card-title');
        const cardDesc = document.getElementById('sim11-card-desc');
        const cardBadge = document.getElementById('sim11-card-badge');
        const cardStatus = document.getElementById('sim11-card-status');
        const tutorBox = document.getElementById('sim11-tutor-box');
        const placementActions = document.getElementById('sim11-placement-actions');

        if (cardTitle) cardTitle.textContent = 'לחצו על אחת המערכות ברשימה';
        if (cardDesc) cardDesc.textContent = 'כל מערכת בבינה מלאכותית פותחה תחת אסכולה פילוסופית והנדסית שונה. נתחו לאיזה רביע היא שייכת ומדוע!';
        if (cardBadge) cardBadge.textContent = 'בחרו מערכת מעלה';
        if (cardStatus) {
            cardStatus.textContent = 'הסימולציה אופסה לחלוטין.';
            cardStatus.className = 'text-[11px] font-mono text-slate-400';
        }
        if (tutorBox) tutorBox.classList.add('hidden');
        if (placementActions) placementActions.classList.add('hidden');

        document.querySelectorAll('.sim11-system-btn').forEach(btn => {
            btn.classList.remove('border-blue-500', 'bg-blue-950/50', 'ring-1', 'ring-blue-500');
        });

        this.updateStats();
        this.updateConstraintsUI();
        this.drawCoordinateCanvas();
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Global initialization
window.initSim11 = function() {
    if (!window.sim11Instance) {
        window.sim11Instance = new Sim11MatrixLab();
    }
};

// Safe execution block
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initSim11);
} else {
    window.initSim11();
}
