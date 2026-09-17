/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 2: חיפוש מיודע, עקביות וחיפוש מקומי
 * סימולציה 2.1: מעבדת אי-שוויון המשולש וכשל עקביות ב-A* (Graph Search Failure)
 * 
 * עיצוב: Golden-Amber System תואם סיידבר (רקע שמנת-ענבר, קשתות ברונזה, ניגודיות מקסימלית)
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
            <div class="p-4 md:p-6 rounded-3xl bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 shadow-2xl border-2 border-stone-700/80" dir="rtl">
                <!-- Header & Mode Selector -->
                <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/80">
                    <div>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300/80">מעבדת A* ועקביות</span>
                        <h3 class="text-lg md:text-xl font-black text-stone-900 mt-1">כשל החיפוש בגרף: היוריסטיקה קבילה שאינה עקבית</h3>
                    </div>
                    <div class="flex items-center gap-2 bg-white/85 p-1.5 rounded-xl border border-amber-200/80 text-xs shadow-xs">
                        <span class="text-stone-600 font-bold px-2">סוג חיפוש:</span>
                        <button id="sim-2-1-btn-graph" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs">
                            חיפוש גרף (Closed Set)
                        </button>
                        <button id="sim-2-1-btn-tree" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-transparent text-stone-600 hover:text-amber-900">
                            חיפוש עץ (ללא זיכרון)
                        </button>
                    </div>
                </div>

                <!-- Main Layout: Canvas + Side Panel -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 my-5">
                    <!-- Left: Canvas Area (7 cols) -->
                    <div class="lg:col-span-7 flex flex-col">
                        <div class="relative rounded-2xl overflow-hidden bg-[#fffefb] border border-amber-200/80 shadow-inner flex items-center justify-center min-h-[340px]">
                            <canvas id="sim-2-1-canvas" width="650" height="340" class="w-full h-auto block"></canvas>
                            <!-- Alert badge for consistency -->
                            <div id="sim-2-1-consistency-badge" class="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold border transition-all shadow-xs">
                                בודק עקביות...
                            </div>
                        </div>

                        <!-- Edge / Heuristic Interactive Tweaker -->
                        <div class="mt-3 p-3 bg-white/85 rounded-xl border border-amber-200/80 text-xs flex flex-wrap items-center justify-between gap-3 shadow-xs">
                            <span class="font-bold text-stone-700 flex items-center gap-1.5">
                                <span>⚙️</span>
                                <span>שינוי ידני של היוריסטיקה בצומת A:</span>
                            </span>
                            <div class="flex items-center gap-3">
                                <span class="font-mono text-amber-900 font-extrabold" id="sim-2-1-val-ha">h(A) = 10</span>
                                <input type="range" id="sim-2-1-slider-ha" min="0" max="15" value="10" class="accent-amber-500 w-28 cursor-pointer">
                                <button id="sim-2-1-btn-reset-ha" class="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300/70 font-bold transition-colors">
                                    שחזר (10)
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Right: State & Trace Panel (5 cols) -->
                    <div class="lg:col-span-5 flex flex-col gap-3">
                        <!-- Triangle Inequality Card -->
                        <div class="p-3.5 rounded-2xl bg-white/85 border border-amber-200/80 shadow-xs">
                            <h4 class="text-xs font-bold text-stone-800 mb-1 flex items-center gap-1.5">
                                <span>📐</span>
                                <span>מבחן אי-שוויון המשולש עבור הקשת A → C</span>
                            </h4>
                            <div id="sim-2-1-triangle-math" class="p-2.5 rounded-xl bg-amber-50/90 font-mono text-xs border border-amber-200/90 text-stone-900 text-center font-bold">
                                h(A) ≤ c(A,C) + h(C)
                            </div>
                            <p id="sim-2-1-triangle-desc" class="text-[11px] text-stone-600 mt-2 leading-relaxed font-medium">
                                חישוב התנאי למונוטוניות בקשת המפתח.
                            </p>
                        </div>

                        <!-- Frontier & Explored Status -->
                        <div class="p-3.5 rounded-2xl bg-white/85 border border-amber-200/80 shadow-xs flex-1 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <h4 class="text-xs font-bold text-stone-800">תמונת מצב אלגוריתמית (שלב ${this.currentStep + 1} מתוך 5)</h4>
                                    <span id="sim-2-1-step-indicator" class="text-[11px] font-mono text-amber-800 font-bold">Step 1/5</span>
                                </div>
                                <div class="space-y-2 text-xs">
                                    <div>
                                        <span class="text-stone-600 font-semibold block mb-0.5">חזית החיפוש (Frontier):</span>
                                        <div id="sim-2-1-frontier-box" class="p-2 rounded-lg bg-amber-50/90 border border-amber-200/80 font-mono text-amber-950 font-bold text-[11px] min-h-[26px]">
                                            { S: f = 0 + 0 = 0 }
                                        </div>
                                    </div>
                                    <div>
                                        <span class="text-stone-600 font-semibold block mb-0.5">קבוצה סגורה (Explored / Closed):</span>
                                        <div id="sim-2-1-explored-box" class="p-2 rounded-lg bg-emerald-50/90 border border-emerald-200/80 font-mono text-emerald-950 font-bold text-[11px] min-h-[26px]">
                                            { }
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div id="sim-2-1-step-explanation" class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-stone-800 mt-2 font-medium leading-relaxed">
                                טוען הסבר...
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Controls Bar -->
                <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-amber-200/80">
                    <div class="flex items-center gap-2">
                        <button id="sim-2-1-btn-autorun" class="px-4 py-2 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer">
                            <span>▶</span>
                            <span>הרצה אוטומטית (Auto Run)</span>
                        </button>
                        <button id="sim-2-1-btn-prev" class="px-3 py-2 rounded-xl font-bold text-xs bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 transition-colors cursor-pointer" disabled>
                            <span>צעד אחורה</span>
                        </button>
                        <button id="sim-2-1-btn-next" class="px-4 py-2 rounded-xl font-bold text-xs bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300/80 transition-colors cursor-pointer">
                            <span>צעד הבא</span>
                        </button>
                    </div>
                    <button id="sim-2-1-btn-reset" class="px-4 py-2 rounded-xl font-bold text-xs bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300/80 transition-colors cursor-pointer">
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
            btnGraph.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs';
            btnTree.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-transparent text-stone-600 hover:text-amber-900';
            this.buildTrace();
            this.currentStep = 0;
            this.updateExplanation();
            this.drawGraph();
        });

        btnTree?.addEventListener('click', () => {
            this.searchMode = 'tree';
            btnTree.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs';
            btnGraph.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-transparent text-stone-600 hover:text-amber-900';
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
                    text: `<b>שלב 2:</b> מרחיבים את B דרך המסלול התחתון הנחות (g=1). מגיעים לצומת C עם g=3 ו-h=5 (סה"כ f=8). C נכנס ל-Frontier עם עלות גבוהה.`
                },
                {
                    step: 3,
                    expanded: (fA < 8 ? 'A' : 'C'),
                    frontier: (fA < 8 ? `C (f = 8 דרך B), C (f = 2 + 5 = 7 דרך A)` : `G (f = 13), A (f = ${fA})`),
                    explored: `{ S, B, C }`,
                    activeNode: 'C',
                    activeEdges: ['C-G'],
                    text: `<b>שלב 3 קריטי (כשל ה-Closed Set):</b> צומת C נשלף ומורחב דרך המסלול הנחות (עלות מסלול 3)! הוא מוכנס מיד לקבוצה הסגורה (Explored Set).`
                },
                {
                    step: 4,
                    expanded: 'A',
                    frontier: `G (f = 13)`,
                    explored: `{ S, B, C, A }`,
                    activeNode: 'A',
                    activeEdges: ['A-C'],
                    highlightBlocked: true,
                    text: `<b>שלב 4 (החסימה):</b> מרחיבים לבסוף את A (g=1). מנסים להגיע ל-C בעלות זולה בהרבה (g=2)! אך <b>צומת C כבר נמצא ב-Closed Set</b>, ולכן אלגוריתם חיפוש הגרף מתעלם ממנו וחוסם את השיפור האופטימלי!`
                },
                {
                    step: 5,
                    expanded: 'G',
                    frontier: `{ }`,
                    explored: `{ S, B, C, A, G }`,
                    activeNode: 'G',
                    activeEdges: [],
                    text: `<b>שלב 5 (סיום סאב-אופטימלי):</b> שולפים את צומת המטרה G בעלות מסלול כוללת של <b>13</b> במקום <b>12</b>! חוסר עקביות של h הכשיל את חיפוש הגרף.`
                }
            ];
        } else {
            // Tree Search (Can reopen nodes)
            this.traceSteps = [
                {
                    step: 1,
                    expanded: 'S',
                    frontier: `B (f = 1), A (f = ${fA})`,
                    explored: `(ללא Explored Set בחיפוש עץ)`,
                    activeNode: 'S',
                    activeEdges: ['S-A', 'S-B'],
                    text: `<b>שלב 1 (חיפוש עץ):</b> מרחיבים את S. נוצרים שני ענפים: B ו-A.`
                },
                {
                    step: 2,
                    expanded: 'B',
                    frontier: `C (f = 8), A (f = ${fA})`,
                    explored: `(ללא Explored Set)`,
                    activeNode: 'B',
                    activeEdges: ['B-C'],
                    text: `<b>שלב 2:</b> מרחיבים את B, נוצר מופע ראשון של C בעץ (g=3).`
                },
                {
                    step: 3,
                    expanded: 'A',
                    frontier: `C (f = 7 דרך A), C (f = 8 דרך B)`,
                    explored: `(ללא Explored Set)`,
                    activeNode: 'A',
                    activeEdges: ['A-C'],
                    text: `<b>שלב 3:</b> מרחיבים את A. נוצר מופע שני וזול יותר של C (g=2)! בעץ אין נעילה של C, ולכן שני המסלולים מתקיימים במקביל.`
                },
                {
                    step: 4,
                    expanded: 'C (הטוב)',
                    frontier: `G (f = 12), C (f = 8)`,
                    explored: `(ללא Explored Set)`,
                    activeNode: 'C',
                    activeEdges: ['C-G'],
                    text: `<b>שלב 4:</b> מרחיבים את מופע C הזול (g=2). מגיעים ליעד G בעלות אופטימלית 12.`
                },
                {
                    step: 5,
                    expanded: 'G',
                    frontier: `{ }`,
                    explored: `(ללא Explored Set)`,
                    activeNode: 'G',
                    activeEdges: [],
                    text: `<b>שלב 5 (אופטימלי בעץ!):</b> שולפים את היעד G בעלות <b>12</b>. היוריסטיקה קבילה תמיד מבטיחה אופטימליות בחיפוש עץ!`
                }
            ];
        }
    }

    drawGraph() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        
        // 1. Fill clean warm ivory canvas background
        ctx.fillStyle = '#fffefb';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const current = this.traceSteps[this.currentStep] || this.traceSteps[0];
        const hA = this.nodes['A'].h;
        const isConsistent = (hA <= 1 + this.nodes['C'].h);

        // 2. Draw delicate warm golden grid
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.12)';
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

        // 3. Draw Edges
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
                ctx.strokeStyle = '#dc2626';
                ctx.lineWidth = 3.5;
                ctx.setLineDash([6, 4]);
            } else if (isActive) {
                ctx.strokeStyle = '#ea580c';
                ctx.lineWidth = 3.8;
                ctx.setLineDash([]);
            } else {
                ctx.strokeStyle = '#92400e';
                ctx.lineWidth = 2.4;
                ctx.setLineDash([]);
            }
            ctx.stroke();
            ctx.setLineDash([]);

            // Draw Edge Cost Label
            const midX = (u.x + v.x) / 2;
            const midY = (u.y + v.y) / 2;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(midX - 14, midY - 11, 28, 22);
            ctx.strokeStyle = isActive ? '#ea580c' : '#f59e0b';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(midX - 14, midY - 11, 28, 22);

            ctx.fillStyle = isBlocked ? '#dc2626' : (isActive ? '#ea580c' : '#78350f');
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
            ctx.lineTo(arrowX - 9 * Math.cos(angle - Math.PI / 6), arrowY - 9 * Math.sin(angle - Math.PI / 6));
            ctx.lineTo(arrowX - 9 * Math.cos(angle + Math.PI / 6), arrowY - 9 * Math.sin(angle + Math.PI / 6));
            ctx.fillStyle = isBlocked ? '#dc2626' : (isActive ? '#ea580c' : '#92400e');
            ctx.fill();
        });

        // 4. Draw Nodes
        Object.keys(this.nodes).forEach(id => {
            const node = this.nodes[id];
            const isCurrentActive = (current.activeNode === id);
            const isExplored = (current.explored && current.explored.includes(id));
            const radius = 24;

            if (isCurrentActive) {
                ctx.beginPath();
                ctx.arc(node.x, node.y, radius + 8, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(234, 88, 12, 0.22)';
                ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
            if (node.isGoal) {
                ctx.fillStyle = isCurrentActive ? '#fef3c7' : '#fffbeb';
                ctx.strokeStyle = '#d97706';
            } else if (node.isStart) {
                ctx.fillStyle = isCurrentActive ? '#d1fae5' : '#ecfdf5';
                ctx.strokeStyle = '#059669';
            } else if (isExplored) {
                ctx.fillStyle = '#f5f5f4';
                ctx.strokeStyle = '#a8a29e';
            } else if (isCurrentActive) {
                ctx.fillStyle = '#fed7aa';
                ctx.strokeStyle = '#ea580c';
            } else {
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#f59e0b';
            }
            ctx.lineWidth = 2.5;
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#1c1917';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(id, node.x, node.y - 4);

            ctx.fillStyle = '#7c2d12';
            ctx.font = 'bold 11px monospace';
            ctx.fillText(`h=${node.h}`, node.x, node.y + 11);

            if (isExplored && id !== 'S' && id !== 'G') {
                ctx.fillStyle = '#059669';
                ctx.font = 'bold 9px sans-serif';
                ctx.fillText('✓ Closed', node.x, node.y + radius + 14);
            }
        });

        const badge = document.getElementById('sim-2-1-consistency-badge');
        if (badge) {
            if (isConsistent) {
                badge.className = 'absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold border bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs';
                badge.textContent = '✓ היוריסטיקה עקבית (Consistent)';
            } else {
                badge.className = 'absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold border bg-rose-50 text-rose-800 border-rose-300 shadow-xs animate-pulse';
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
                triangleMath.innerHTML = `<span class="text-emerald-800 font-bold">h(A)=${hA} ≤ c(A,C)+h(C)=${cAC}+${hC}=${sum} ✓ התנאי מתקיים</span>`;
                triangleDesc.textContent = 'הערכת המרחק אינה קופצת מעל עלות הקשת. סדר פיתוח הצמתים מובטח להיות מונוטוני עולה!';
            } else {
                triangleMath.innerHTML = `<span class="text-rose-800 font-bold">h(A)=${hA} > c(A,C)+h(C)=${cAC}+${hC}=${sum} ✗ הפרה!</span>`;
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

// Execute initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap2Sim1);
} else {
    window.initChap2Sim1();
}
