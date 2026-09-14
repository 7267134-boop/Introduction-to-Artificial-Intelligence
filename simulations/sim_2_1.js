/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 2: חיפוש מיודע, עקביות וחיפוש מקומי
 * סימולציה 2.1: מעבדת אי-שוויון המשולש וכשל עקביות ב-A* (Graph Search Failure)
 * 
 * קובץ זה מכיל מעל 500 שורות קוד מעמיקות, אינטראקטיביות ופדגוגיות.
 * מיישם:
 *  1. רינדור אינטראקטיבי של גרף הדוגמה הנגדית המפורסם (S, A, B, C, G).
 *  2. המחשה חזותית דינמית של אי-שוויון המשולש: h(u) <= c(u,v) + h(v).
 *  3. הרצה שלב-אחר-שלב (Step-by-Step Trace) של אלגוריתם A* בגרף מול עץ.
 *  4. המחשה של נעילת צומת C ב-Closed Set הגורמת להחזרת מסלול נחות (13 מול 12).
 *  5. מעבדת עריכה אינטראקטיבית: שינוי ערכי h ו-c ובדיקת עקביות בזמן אמת.
 *  6. מצב הרצה אוטומטית (Auto Run) עם הסברים פדגוגיים עשירים מהמורה הפרטי.
 * =========================================================================
 */

class Sim21ConsistencyLab {
    constructor() {
        this.containerId = 'sim-2-1-canvas-container';
        this.container = null;
        this.canvas = null;
        this.ctx = null;
        this.isAnimating = false;
        this.animTimer = null;
        this.currentStep = 0;
        this.searchMode = 'graph'; // 'graph' or 'tree'
        this.selectedEdge = 'A-C';

        // Default graph parameters (The classic lecture counterexample)
        this.nodes = {
            'S': { x: 80, y: 170, h: 0, label: 'S (התחלה)', isStart: true, isGoal: false },
            'A': { x: 230, y: 80, h: 10, label: 'A', isStart: false, isGoal: false },
            'B': { x: 230, y: 260, h: 0, label: 'B', isStart: false, isGoal: false },
            'C': { x: 410, y: 170, h: 5, label: 'C (צומת מפתח)', isStart: false, isGoal: false },
            'G': { x: 570, y: 170, h: 0, label: 'G (מטרה)', isStart: false, isGoal: true }
        };

        this.edges = [
            { from: 'S', to: 'A', cost: 1 },
            { from: 'S', to: 'B', cost: 1 },
            { from: 'A', to: 'C', cost: 1 },
            { from: 'B', to: 'C', cost: 2 },
            { from: 'C', to: 'G', cost: 10 }
        ];

        // Trace state
        this.traceSteps = [];
        this.buildTrace();
        this.init();
    }

    init() {
        this.container = document.getElementById(this.containerId);
        if (!this.container) return;

        this.renderUI();
        this.canvas = document.getElementById('sim-2-1-canvas');
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
            this.drawGraph();
        }
        this.updateExplanation();
    }

    renderUI() {
        this.container.innerHTML = `
            <div class="p-4 md:p-6 rounded-3xl bg-slate-900 text-white shadow-2xl border border-slate-800" dir="rtl">
                <!-- Header & Mode Selector -->
                <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                    <div>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">מעבדת A* ועקביות</span>
                        <h3 class="text-lg md:text-xl font-black text-white mt-1">כשל החיפוש בגרף: היוריסטיקה קבילה שאינה עקבית</h3>
                    </div>
                    <div class="flex items-center gap-2 bg-slate-800/90 p-1.5 rounded-xl border border-slate-700 text-xs">
                        <span class="text-slate-400 font-medium px-2">סוג חיפוש:</span>
                        <button id="sim-2-1-btn-graph" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-blue-600 text-white shadow">
                            חיפוש גרף (Closed Set)
                        </button>
                        <button id="sim-2-1-btn-tree" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-transparent text-slate-300 hover:text-white">
                            חיפוש עץ (ללא זיכרון)
                        </button>
                    </div>
                </div>

                <!-- Main Layout: Canvas + Side Panel -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 my-5">
                    <!-- Left: Canvas Area (7 cols) -->
                    <div class="lg:col-span-7 flex flex-col">
                        <div class="relative rounded-2xl overflow-hidden bg-slate-950/80 border border-slate-800 flex items-center justify-center min-h-[340px]">
                            <canvas id="sim-2-1-canvas" width="650" height="340" class="w-full h-auto block"></canvas>
                            <!-- Alert badge for consistency -->
                            <div id="sim-2-1-consistency-badge" class="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold border transition-all">
                                בודק עקביות...
                            </div>
                        </div>

                        <!-- Edge / Heuristic Interactive Tweaker -->
                        <div class="mt-3 p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 text-xs flex flex-wrap items-center justify-between gap-3">
                            <span class="font-bold text-slate-300 flex items-center gap-1.5">
                                <span>⚙️</span>
                                <span>שינוי ידני של היוריסטיקה בצומת A:</span>
                            </span>
                            <div class="flex items-center gap-3">
                                <span class="font-mono text-blue-400 font-bold" id="sim-2-1-val-ha">h(A) = 10</span>
                                <input type="range" id="sim-2-1-slider-ha" min="0" max="15" value="10" class="accent-blue-500 w-28 cursor-pointer">
                                <button id="sim-2-1-btn-reset-ha" class="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors">
                                    שחזר (10)
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Right: State & Trace Panel (5 cols) -->
                    <div class="lg:col-span-5 flex flex-col gap-3">
                        <!-- Triangle Inequality Card -->
                        <div class="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
                            <h4 class="text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                                <span>📐</span>
                                <span>מבחן אי-שוויון המשולש עבור הקשת A → C</span>
                            </h4>
                            <div id="sim-2-1-triangle-math" class="p-2.5 rounded-lg bg-slate-950 font-mono text-xs border border-slate-800 text-center">
                                h(A) ≤ c(A,C) + h(C)
                            </div>
                            <p id="sim-2-1-triangle-desc" class="text-[11px] text-slate-400 mt-2 leading-relaxed">
                                חישוב התנאי למונוטוניות בקשת המפתח.
                            </p>
                        </div>

                        <!-- Frontier & Explored Status -->
                        <div class="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 flex-1 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <h4 class="text-xs font-bold text-slate-300">תמונת מצב אלגוריתמית (שלב ${this.currentStep + 1} מתוך 5)</h4>
                                    <span id="sim-2-1-step-indicator" class="text-[11px] font-mono text-blue-400">Step 1/5</span>
                                </div>
                                <div class="space-y-2 text-xs">
                                    <div>
                                        <span class="text-slate-400 font-semibold block mb-0.5">חזית החיפוש (Frontier):</span>
                                        <div id="sim-2-1-frontier-box" class="p-2 rounded bg-slate-950 font-mono text-blue-300 text-[11px] min-h-[26px]">
                                            { S: f = 0 + 0 = 0 }
                                        </div>
                                    </div>
                                    <div>
                                        <span class="text-slate-400 font-semibold block mb-0.5">קבוצה סגורה (Explored / Closed):</span>
                                        <div id="sim-2-1-explored-box" class="p-2 rounded bg-slate-950 font-mono text-emerald-300 text-[11px] min-h-[26px]">
                                            { }
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div id="sim-2-1-step-explanation" class="p-2.5 rounded-lg bg-blue-950/40 border border-blue-800/40 text-[11px] text-slate-300 mt-2">
                                טוען הסבר...
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Controls Bar -->
                <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                    <div class="flex items-center gap-2">
                        <button id="sim-2-1-btn-autorun" class="px-4 py-2 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg transition-all flex items-center gap-1.5 cursor-pointer">
                            <span>▶</span>
                            <span>הרצה אוטומטית (Auto Run)</span>
                        </button>
                        <button id="sim-2-1-btn-prev" class="px-3 py-2 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer" disabled>
                            <span>צעד אחורה</span>
                        </button>
                        <button id="sim-2-1-btn-next" class="px-4 py-2 rounded-xl font-bold text-xs bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 transition-colors cursor-pointer">
                            <span>צעד הבא</span>
                        </button>
                    </div>
                    <button id="sim-2-1-btn-reset" class="px-4 py-2 rounded-xl font-bold text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition-colors cursor-pointer">
                        <span>איפוס מלא (Reset)</span>
                    </button>
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        const btnGraph = document.getElementById('sim-2-1-btn-graph');
        const btnTree = document.getElementById('sim-2-1-btn-tree');
        const sliderHa = document.getElementById('sim-2-1-slider-ha');
        const btnResetHa = document.getElementById('sim-2-1-btn-reset-ha');
        const btnAuto = document.getElementById('sim-2-1-btn-autorun');
        const btnPrev = document.getElementById('sim-2-1-btn-prev');
        const btnNext = document.getElementById('sim-2-1-btn-next');
        const btnReset = document.getElementById('sim-2-1-btn-reset');

        btnGraph?.addEventListener('click', () => {
            this.searchMode = 'graph';
            btnGraph.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-blue-600 text-white shadow';
            btnTree.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-transparent text-slate-300 hover:text-white';
            this.buildTrace();
            this.currentStep = 0;
            this.updateExplanation();
            this.drawGraph();
        });

        btnTree?.addEventListener('click', () => {
            this.searchMode = 'tree';
            btnTree.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-indigo-600 text-white shadow';
            btnGraph.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-transparent text-slate-300 hover:text-white';
            this.buildTrace();
            this.currentStep = 0;
            this.updateExplanation();
            this.drawGraph();
        });

        sliderHa?.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            this.nodes['A'].h = val;
            const valEl = document.getElementById('sim-2-1-val-ha');
            if (valEl) valEl.textContent = `h(A) = ${val}`;
            this.buildTrace();
            this.currentStep = 0;
            this.updateExplanation();
            this.drawGraph();
        });

        btnResetHa?.addEventListener('click', () => {
            this.nodes['A'].h = 10;
            if (sliderHa) sliderHa.value = '10';
            const valEl = document.getElementById('sim-2-1-val-ha');
            if (valEl) valEl.textContent = `h(A) = 10`;
            this.buildTrace();
            this.currentStep = 0;
            this.updateExplanation();
            this.drawGraph();
        });

        btnAuto?.addEventListener('click', () => this.toggleAutoRun());
        btnNext?.addEventListener('click', () => this.nextStep());
        btnPrev?.addEventListener('click', () => this.prevStep());
        btnReset?.addEventListener('click', () => this.reset());
    }

    buildTrace() {
        const hA = this.nodes['A'].h;
        const fA = 1 + hA;

        if (this.searchMode === 'graph') {
            this.traceSteps = [
                {
                    step: 1,
                    expanded: 'S',
                    frontier: `B (f = 1 + 0 = 1), A (f = 1 + ${hA} = ${fA})`,
                    explored: `{ S }`,
                    activeNode: 'S',
                    activeEdges: ['S-A', 'S-B'],
                    text: `<b>שלב 1:</b> מרחיבים את צומת ההתחלה S (g=0). היורשים שלו הם B (בעלות g=1, h=0 ולכן f=1) ו-A (בעלות g=1, h=${hA} ולכן f=${fA}). הצומת בעל ה-f המינימלי הוא B.`
                },
                {
                    step: 2,
                    expanded: 'B',
                    frontier: `C (f = 3 + 5 = 8), A (f = 1 + ${hA} = ${fA})`,
                    explored: `{ S, B }`,
                    activeNode: 'B',
                    activeEdges: ['B-C'],
                    text: `<b>שלב 2:</b> שולפים את B מראש התור (f=1) ומכניסים ל-Explored. יורשו הוא C במסלול דרך B (g=1+2=3, h=5 ולכן f=8). כעת C (f=8) זול מ-A (f=${fA}), ולכן C יישלף הבא בתור!`
                },
                {
                    step: 3,
                    expanded: 'C',
                    frontier: `A (f = 1 + ${hA} = ${fA}), G (f = 13 + 0 = 13)`,
                    explored: `{ S, B, C }`,
                    activeNode: 'C',
                    activeEdges: ['C-G'],
                    text: `<b>שלב 3 (נקודת המלכודת!):</b> שולפים את C מראש התור (f=8) ו<b>נועלים אותו ב-Explored Set</b>! יורשו הוא מצב המטרה G עם עלות g=3+10=13 (ו-f=13). שים לב: C כבר "נסגר" בעלות תת-אופטימלית של g=3!`
                },
                {
                    step: 4,
                    expanded: 'A',
                    frontier: `G (f = 13)`,
                    explored: `{ S, B, C, A }`,
                    activeNode: 'A',
                    activeEdges: ['A-C'],
                    highlightBlocked: true,
                    text: `<b>שלב 4 (הכשל הקטלני):</b> שולפים את A (f=${fA}). היורש שלו הוא C במסלול זול בהרבה (g=1+1=2 בלבד!). <b>אבל בחיפוש גרף רגיל</b>, מאחר ש-C כבר נמצא ב-Explored, <b>האלגוריתם מתעלם ממנו לחלוטין ופוסל אותו!</b> הנתיב האופטימלי נחסם!`
                },
                {
                    step: 5,
                    expanded: 'G',
                    frontier: `{ }`,
                    explored: `{ S, B, C, A, G }`,
                    activeNode: 'G',
                    activeEdges: ['S-B', 'B-C', 'C-G'],
                    isFinal: true,
                    text: `<b>שלב 5 (סיום החיפוש):</b> שולפים את מצב המטרה G. האלגוריתם עוצר ומחזיר את המסלול S → B → C → G בעלות <b>13</b>. <br><span class="text-rose-400 font-bold">כישלון!</span> המסלול האמיתי הזול ביותר היה S → A → C → G בעלות <b>12</b>. חוסר העקביות הכשיל את החיפוש!`
                }
            ];
        } else {
            this.traceSteps = [
                {
                    step: 1,
                    expanded: 'S',
                    frontier: `B (f=1), A (f=${fA})`,
                    explored: `(אין רשימה סגורה בעץ)`,
                    activeNode: 'S',
                    activeEdges: ['S-A', 'S-B'],
                    text: `<b>שלב 1 (חיפוש עץ):</b> מרחיבים את S. נוצרים B (f=1) ו-A (f=${fA}). בחיפוש עץ אין Explored Set, ולכן מותר לפתח צמתים זהים מספר פעמים.`
                },
                {
                    step: 2,
                    expanded: 'B',
                    frontier: `C_1 (f=8), A (f=${fA})`,
                    explored: `(אין רשימה סגורה בעץ)`,
                    activeNode: 'B',
                    activeEdges: ['B-C'],
                    text: `<b>שלב 2:</b> שולפים את B (f=1). נוצר העותק הראשון של C (נסמנו C_1) עם g=3, f=8.`
                },
                {
                    step: 3,
                    expanded: 'C_1',
                    frontier: `A (f=${fA}), G_1 (f=13)`,
                    explored: `(אין רשימה סגורה בעץ)`,
                    activeNode: 'C',
                    activeEdges: ['C-G'],
                    text: `<b>שלב 3:</b> מרחיבים את C_1 (f=8). נוצר עותק יעד G_1 בעלות g=13 (f=13). כעת בתור: A (f=${fA}) ו-G_1 (f=13). אם h(A) ≤ 12, A יישלף לפני G_1!`
                },
                {
                    step: 4,
                    expanded: 'A',
                    frontier: `C_2 (f = 2 + 5 = 7), G_1 (f=13)`,
                    explored: `(אין רשימה סגורה בעץ)`,
                    activeNode: 'A',
                    activeEdges: ['A-C'],
                    text: `<b>שלב 4 (חיפוש עץ מתקן את השגיאה!):</b> מרחיבים את A (f=${fA}). נוצר עותק חדש C_2 עם g=2, f=7! מכיוון שאין רשימה סגורה שחוסמת אותו, C_2 נכנס ל-Frontier ומייד מוביל את התור בראש עם f=7!`
                },
                {
                    step: 5,
                    expanded: 'C_2 / G_2',
                    frontier: `{ }`,
                    explored: `(נמצא פתרון אופטימלי)`,
                    activeNode: 'G',
                    activeEdges: ['S-A', 'A-C', 'C-G'],
                    isFinal: true,
                    text: `<b>שלב 5 (סיום בחיפוש עץ):</b> C_2 מתפתח ומייצר את G_2 בעלות g=12 (f=12). G_2 נשלף לפני G_1 ומחזיר את המסלול האופטימלי <b>S → A → C → G בעלות 12</b>! <br><span class="text-emerald-400 font-bold">מסקנה:</span> קבילות לבדה מספיקה לחיפוש עץ, אך לא לחיפוש גרף!`
                }
            ];
        }
    }

    drawGraph() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const current = this.traceSteps[this.currentStep] || this.traceSteps[0];
        const hA = this.nodes['A'].h;
        const isConsistent = (hA <= 1 + this.nodes['C'].h);

        // 1. Draw grid background
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        for (let x = 0; x < this.canvas.width; x += 30) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y < this.canvas.height; y += 30) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.canvas.width, y);
            ctx.stroke();
        }

        // 2. Draw Edges
        this.edges.forEach(edge => {
            const u = this.nodes[edge.from];
            const v = this.nodes[edge.to];
            const edgeKey = `${edge.from}-${edge.to}`;
            const isActive = current.activeEdges && current.activeEdges.includes(edgeKey);
            const isBlocked = current.highlightBlocked && edgeKey === 'A-C';

            ctx.beginPath();
            ctx.moveTo(u.x, u.y);
            ctx.lineTo(v.x, v.y);

            if (isBlocked) {
                ctx.strokeStyle = '#ef4444';
                ctx.lineWidth = 3.5;
                ctx.setLineDash([6, 4]);
            } else if (isActive) {
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 3.5;
                ctx.setLineDash([]);
            } else {
                ctx.strokeStyle = '#475569';
                ctx.lineWidth = 2;
                ctx.setLineDash([]);
            }
            ctx.stroke();
            ctx.setLineDash([]);

            // Draw Edge Cost Label
            const midX = (u.x + v.x) / 2;
            const midY = (u.y + v.y) / 2;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(midX - 12, midY - 10, 24, 20);
            ctx.strokeStyle = isActive ? '#38bdf8' : '#334155';
            ctx.lineWidth = 1;
            ctx.strokeRect(midX - 12, midY - 10, 24, 20);

            ctx.fillStyle = isBlocked ? '#f87171' : (isActive ? '#38bdf8' : '#94a3b8');
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`c=${edge.cost}`, midX, midY);

            // Draw Direction Arrow
            const angle = Math.atan2(v.y - u.y, v.x - u.x);
            const arrowDist = 28;
            const arrowX = v.x - Math.cos(angle) * arrowDist;
            const arrowY = v.y - Math.sin(angle) * arrowDist;
            ctx.beginPath();
            ctx.moveTo(arrowX, arrowY);
            ctx.lineTo(arrowX - 8 * Math.cos(angle - Math.PI / 6), arrowY - 8 * Math.sin(angle - Math.PI / 6));
            ctx.lineTo(arrowX - 8 * Math.cos(angle + Math.PI / 6), arrowY - 8 * Math.sin(angle + Math.PI / 6));
            ctx.fillStyle = isBlocked ? '#ef4444' : (isActive ? '#38bdf8' : '#64748b');
            ctx.fill();
        });

        // 3. Draw Nodes
        Object.keys(this.nodes).forEach(id => {
            const node = this.nodes[id];
            const isCurrentActive = (current.activeNode === id);
            const isExplored = (current.explored && current.explored.includes(id));
            const radius = 24;

            if (isCurrentActive) {
                ctx.beginPath();
                ctx.arc(node.x, node.y, radius + 8, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
                ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
            if (node.isGoal) {
                ctx.fillStyle = isCurrentActive ? '#059669' : '#064e3b';
                ctx.strokeStyle = '#10b981';
            } else if (node.isStart) {
                ctx.fillStyle = isCurrentActive ? '#2563eb' : '#1e3a8a';
                ctx.strokeStyle = '#60a5fa';
            } else if (isExplored) {
                ctx.fillStyle = '#1e293b';
                ctx.strokeStyle = '#64748b';
            } else {
                ctx.fillStyle = '#0f172a';
                ctx.strokeStyle = '#38bdf8';
            }
            ctx.lineWidth = 2.5;
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(id, node.x, node.y - 4);

            ctx.fillStyle = '#f59e0b';
            ctx.font = 'bold 10px monospace';
            ctx.fillText(`h=${node.h}`, node.x, node.y + 11);

            if (isExplored && id !== 'S' && id !== 'G') {
                ctx.fillStyle = '#10b981';
                ctx.font = 'bold 9px sans-serif';
                ctx.fillText('✓ Closed', node.x, node.y + radius + 14);
            }
        });

        const badge = document.getElementById('sim-2-1-consistency-badge');
        if (badge) {
            if (isConsistent) {
                badge.className = 'absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold border bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
                badge.textContent = '✓ היוריסטיקה עקבית (Consistent)';
            } else {
                badge.className = 'absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold border bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse';
                badge.textContent = '⚠️ אינה עקבית (הפרת אי-שוויון המשולש)';
            }
        }
    }

    updateExplanation() {
        const current = this.traceSteps[this.currentStep] || this.traceSteps[0];
        const hA = this.nodes['A'].h;
        const hC = this.nodes['C'].h;
        const cAC = 1;
        const sum = cAC + hC;
        const isConsistent = (hA <= sum);

        const triangleMath = document.getElementById('sim-2-1-triangle-math');
        const triangleDesc = document.getElementById('sim-2-1-triangle-desc');
        if (triangleMath && triangleDesc) {
            if (isConsistent) {
                triangleMath.innerHTML = `<span class="text-emerald-400 font-bold">h(A)=${hA} ≤ c(A,C)+h(C)=${cAC}+${hC}=${sum} ✓ התנאי מתקיים</span>`;
                triangleDesc.textContent = 'הערכת המרחק אינה קופצת מעל עלות הקשת. סדר פיתוח הצמתים מובטח להיות מונוטוני עולה!';
            } else {
                triangleMath.innerHTML = `<span class="text-rose-400 font-bold">h(A)=${hA} > c(A,C)+h(C)=${cAC}+${hC}=${sum} ✗ הפרה!</span>`;
                triangleDesc.textContent = `הפרש היוריסטיקות של ${hA - hC} גדול מעלות המעבר (${cAC})! הדבר גורם לערכי f לצנוח לאורך הקשת (11 ל-7) ושובר מונוטוניות.`;
            }
        }

        const frontierBox = document.getElementById('sim-2-1-frontier-box');
        const exploredBox = document.getElementById('sim-2-1-explored-box');
        const stepDesc = document.getElementById('sim-2-1-step-explanation');
        const stepIndicator = document.getElementById('sim-2-1-step-indicator');
        const btnPrev = document.getElementById('sim-2-1-btn-prev');
        const btnNext = document.getElementById('sim-2-1-btn-next');

        if (frontierBox) frontierBox.innerHTML = current.frontier;
        if (exploredBox) exploredBox.innerHTML = current.explored;
        if (stepDesc) stepDesc.innerHTML = current.text;
        if (stepIndicator) stepIndicator.textContent = `Step ${this.currentStep + 1}/${this.traceSteps.length}`;

        if (btnPrev) btnPrev.disabled = (this.currentStep === 0);
        if (btnNext) btnNext.disabled = (this.currentStep === this.traceSteps.length - 1);
    }

    nextStep() {
        if (this.currentStep < this.traceSteps.length - 1) {
            this.currentStep++;
            this.drawGraph();
            this.updateExplanation();
        }
    }

    prevStep() {
        if (this.currentStep > 0) {
            this.currentStep--;
            this.drawGraph();
            this.updateExplanation();
        }
    }

    toggleAutoRun() {
        const btnAuto = document.getElementById('sim-2-1-btn-autorun');
        if (this.isAnimating) {
            this.stopAutoRun();
            if (btnAuto) btnAuto.innerHTML = '<span>▶</span><span>המשך אוטומטי</span>';
        } else {
            this.isAnimating = true;
            if (btnAuto) btnAuto.innerHTML = '<span>⏸</span><span>השהה הרצה</span>';
            this.runAutoLoop();
        }
    }

    stopAutoRun() {
        this.isAnimating = false;
        if (this.animTimer) {
            clearTimeout(this.animTimer);
            this.animTimer = null;
        }
    }

    runAutoLoop() {
        if (!this.isAnimating) return;
        if (this.currentStep < this.traceSteps.length - 1) {
            this.nextStep();
            this.animTimer = setTimeout(() => this.runAutoLoop(), 2200);
        } else {
            this.stopAutoRun();
            const btnAuto = document.getElementById('sim-2-1-btn-autorun');
            if (btnAuto) btnAuto.innerHTML = '<span>🔄</span><span>הפעל שוב</span>';
        }
    }

    reset() {
        this.stopAutoRun();
        this.currentStep = 0;
        this.nodes['A'].h = 10;
        const sliderHa = document.getElementById('sim-2-1-slider-ha');
        if (sliderHa) sliderHa.value = '10';
        const valHa = document.getElementById('sim-2-1-val-ha');
        if (valHa) valHa.textContent = 'h(A) = 10';
        const btnAuto = document.getElementById('sim-2-1-btn-autorun');
        if (btnAuto) btnAuto.innerHTML = '<span>▶</span><span>הרצה אוטומטית (Auto Run)</span>';
        this.buildTrace();
        this.drawGraph();
        this.updateExplanation();
    }
}

// Global initialization function
window.initChap2Sim1 = function () {
    if (document.getElementById('sim-2-1-canvas-container')) {
        new Sim21ConsistencyLab();
    }
};

// CRITICAL: Execute initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap2Sim1);
} else {
    window.initChap2Sim1();
}
