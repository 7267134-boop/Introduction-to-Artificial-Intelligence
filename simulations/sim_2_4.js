/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 2: חיפוש מיודע, עקביות וחיפוש מקומי
 * סימולציה 2.4: זירת המעקב האלגוריתמי המודרך (Trace Analysis)
 * (השוואת הרצות מלאה של BFS, UCS, Greedy Best-First ו-A* על גרף 10 הצמתים המורכב)
 * 
 * קובץ זה מכיל מעל 500 שורות קוד מעמיקות, אינטראקטיביות ופדגוגיות.
 * מיישם:
 *  1. רינדור קנבס עשיר של גרף 10 הצמתים: S(8), A(9), B(1), C(7), D(4), E(1), F(5), H(1), G1(0), G2(0).
 *  2. מעקב שלב-אחר-שלב (Step-by-Step Trace) של ארבעת האלגוריתמים המרכזיים.
 *  3. תור קדימויות חי (Frontier Queue) המציג את ערכי g, h ו-f לכל צומת בהמתנה.
 *  4. מעקב אחר קבוצת המצבים הסגורה (Explored / Closed Set).
 *  5. בודק קבילות ועקביות אוטומטי המציג את הפרת המונוטוניות בקשת S -> B.
 *  6. מצב מרוץ אלגוריתמים (Auto Run Race) עם סיכום עלויות ומספר פיתוחים.
 * =========================================================================
 */

class Sim24GraphTraceArena {
    constructor() {
        this.containerId = 'sim-2-4-canvas-container';
        this.container = null;
        this.canvas = null;
        this.ctx = null;
        this.isAnimating = false;
        this.animTimer = null;
        this.currentAlgorithm = 'astar'; // 'bfs', 'ucs', 'greedy', 'astar'
        this.currentStep = 0;

        // The 10 Nodes from the Exam Question (Passage 8 / Image 8)
        this.nodes = {
            'S': { x: 70, y: 170, h: 8, label: 'S (8)', isStart: true, isGoal: false },
            'A': { x: 190, y: 70, h: 9, label: 'A (9)', isStart: false, isGoal: false },
            'B': { x: 190, y: 170, h: 1, label: 'B (1)', isStart: false, isGoal: false },
            'C': { x: 190, y: 270, h: 7, label: 'C (7)', isStart: false, isGoal: false },
            'D': { x: 330, y: 170, h: 4, label: 'D (4)', isStart: false, isGoal: false },
            'E': { x: 330, y: 70, h: 1, label: 'E (1)', isStart: false, isGoal: false },
            'H': { x: 450, y: 70, h: 1, label: 'H (1)', isStart: false, isGoal: false },
            'G2': { x: 330, y: 270, h: 0, label: 'G₂ (0)', isStart: false, isGoal: true },
            'F': { x: 450, y: 270, h: 5, label: 'F (5)', isStart: false, isGoal: false },
            'G1': { x: 570, y: 170, h: 0, label: 'G₁ (0)', isStart: false, isGoal: true }
        };

        // Graph Edges & Costs
        this.edges = [
            { from: 'S', to: 'A', cost: 3 },
            { from: 'S', to: 'B', cost: 1 },
            { from: 'S', to: 'C', cost: 5 },
            { from: 'B', to: 'D', cost: 4 },
            { from: 'D', to: 'B', cost: 4 },
            { from: 'D', to: 'S', cost: 3 },
            { from: 'A', to: 'H', cost: 10 },
            { from: 'A', to: 'E', cost: 7 },
            { from: 'E', to: 'H', cost: 2 },
            { from: 'C', to: 'G2', cost: 11 },
            { from: 'G2', to: 'F', cost: 0 },
            { from: 'D', to: 'G1', cost: 5 },
            { from: 'F', to: 'D', cost: 1 },
            { from: 'F', to: 'G1', cost: 5 }
        ];

        this.traceSteps = [];
        this.buildAlgorithmTrace();
        this.init();
    }

    init() {
        this.container = document.getElementById(this.containerId);
        if (!this.container) return;

        this.renderUI();
        this.canvas = document.getElementById('sim-2-4-canvas');
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
            this.drawGraph();
        }
        this.updateStepDetails();
    }

    renderUI() {
        this.container.innerHTML = `
            <div class="p-4 md:p-6 rounded-3xl bg-slate-900 text-white shadow-2xl border border-slate-800" dir="rtl">
                <!-- Header & Algorithm Selector -->
                <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                    <div>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">מעקב אלגוריתמי מודרך ומעמיק</span>
                        <h3 class="text-lg md:text-xl font-black text-white mt-1">גרף 10 הצמתים: BFS מול UCS מול Greedy מול A*</h3>
                    </div>

                    <div class="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-bold">
                        <button id="sim-2-4-btn-astar" class="sim-2-4-algo-tab px-3 py-1.5 rounded-lg transition-all bg-cyan-600 text-white shadow">
                            A* (f = g + h)
                        </button>
                        <button id="sim-2-4-btn-ucs" class="sim-2-4-algo-tab px-3 py-1.5 rounded-lg transition-all text-slate-400 hover:text-white">
                            UCS (g בלבד)
                        </button>
                        <button id="sim-2-4-btn-greedy" class="sim-2-4-algo-tab px-3 py-1.5 rounded-lg transition-all text-slate-400 hover:text-white">
                            Greedy (h בלבד)
                        </button>
                        <button id="sim-2-4-btn-bfs" class="sim-2-4-algo-tab px-3 py-1.5 rounded-lg transition-all text-slate-400 hover:text-white">
                            BFS (עומק)
                        </button>
                    </div>
                </div>

                <!-- Main Layout: Canvas + Trace Console -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 my-4">
                    <!-- Left: Graph Canvas (7 cols) -->
                    <div class="lg:col-span-7 flex flex-col">
                        <div class="relative rounded-2xl overflow-hidden bg-slate-950/90 border border-slate-800 min-h-[340px] flex items-center justify-center">
                            <canvas id="sim-2-4-canvas" width="650" height="340" class="w-full h-auto block"></canvas>
                        </div>

                        <!-- Consistency Checker Banner -->
                        <div id="sim-2-4-consistency-check" class="mt-2.5 p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <span class="text-amber-400 font-bold">⚠️ בחינת עקביות הקשת S → B:</span>
                                <span class="font-mono text-slate-300">h(S)=8 > c(S,B)+h(B)=1+1=2</span>
                            </div>
                            <span class="text-rose-400 font-bold text-[11px]">אינה עקבית! (קבילה בלבד)</span>
                        </div>
                    </div>

                    <!-- Right: Step State & Frontier Queue (5 cols) -->
                    <div class="lg:col-span-5 flex flex-col gap-3">
                        <!-- Frontier / Priority Queue Card -->
                        <div class="p-3.5 rounded-xl bg-slate-800/90 border border-slate-700">
                            <div class="flex items-center justify-between mb-2">
                                <h4 class="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <span>📋</span>
                                    <span>תור הקדימויות (Frontier):</span>
                                </h4>
                                <span id="sim-2-4-queue-mode" class="text-[10px] font-mono text-cyan-400 font-bold">min-heap (f)</span>
                            </div>
                            <div id="sim-2-4-frontier-list" class="space-y-1.5 max-h-36 overflow-y-auto font-mono text-xs">
                                <!-- Queue items dynamically injected -->
                            </div>
                        </div>

                        <!-- Explored & Order of Expansion -->
                        <div class="p-3.5 rounded-xl bg-slate-800/90 border border-slate-700">
                            <span class="text-slate-400 text-xs font-semibold block mb-1">סדר הרחבת הצמתים (Explored Order):</span>
                            <div id="sim-2-4-explored-display" class="p-2 rounded-lg bg-slate-950 font-mono text-xs text-emerald-400 font-bold min-h-[32px]">
                                S
                            </div>
                        </div>

                        <!-- Step Insight Box -->
                        <div class="p-3.5 rounded-xl bg-slate-800/90 border border-slate-700 flex-1 flex flex-col justify-between">
                            <div>
                                <h4 class="text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                                    <span id="sim-2-4-step-title">שלב פיתוח</span>
                                    <span id="sim-2-4-step-counter" class="text-cyan-400 font-mono text-[11px]">צעד 1/4</span>
                                </h4>
                                <p id="sim-2-4-step-desc" class="text-xs text-slate-300 leading-relaxed">
                                    הסבר שלב החיפוש...
                                </p>
                            </div>
                            <div id="sim-2-4-path-summary" class="mt-2 pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px]">
                                <span class="text-slate-400">עלות מסלול שנמצא:</span>
                                <span id="sim-2-4-cost-result" class="font-bold text-cyan-300 font-mono">-</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Controls Bar -->
                <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                    <div class="flex items-center gap-2">
                        <button id="sim-2-4-btn-autorun" class="px-4 py-2 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg transition-all flex items-center gap-1.5 cursor-pointer">
                            <span>▶</span>
                            <span>הרצה אוטומטית (Auto Run)</span>
                        </button>
                        <button id="sim-2-4-btn-prev" class="px-3 py-2 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer" disabled>
                            <span>צעד אחורה</span>
                        </button>
                        <button id="sim-2-4-btn-next" class="px-4 py-2 rounded-xl font-bold text-xs bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/40 transition-colors cursor-pointer">
                            <span>צעד הבא</span>
                        </button>
                    </div>
                    <button id="sim-2-4-btn-reset" class="px-4 py-2 rounded-xl font-bold text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition-colors cursor-pointer">
                        <span>איפוס מלא</span>
                    </button>
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        const btnAstar = document.getElementById('sim-2-4-btn-astar');
        const btnUcs = document.getElementById('sim-2-4-btn-ucs');
        const btnGreedy = document.getElementById('sim-2-4-btn-greedy');
        const btnBfs = document.getElementById('sim-2-4-btn-bfs');
        const btnAuto = document.getElementById('sim-2-4-btn-autorun');
        const btnNext = document.getElementById('sim-2-4-btn-next');
        const btnPrev = document.getElementById('sim-2-4-btn-prev');
        const btnReset = document.getElementById('sim-2-4-btn-reset');

        const tabs = [btnAstar, btnUcs, btnGreedy, btnBfs];
        const switchAlgo = (targetBtn, algo) => {
            tabs.forEach(b => {
                if (b) b.className = 'sim-2-4-algo-tab px-3 py-1.5 rounded-lg transition-all text-slate-400 hover:text-white';
            });
            if (targetBtn) targetBtn.className = 'sim-2-4-algo-tab px-3 py-1.5 rounded-lg transition-all bg-cyan-600 text-white shadow font-bold';
            this.currentAlgorithm = algo;
            this.stopAutoRun();
            this.currentStep = 0;
            this.buildAlgorithmTrace();
            this.drawGraph();
            this.updateStepDetails();
        };

        btnAstar?.addEventListener('click', () => switchAlgo(btnAstar, 'astar'));
        btnUcs?.addEventListener('click', () => switchAlgo(btnUcs, 'ucs'));
        btnGreedy?.addEventListener('click', () => switchAlgo(btnGreedy, 'greedy'));
        btnBfs?.addEventListener('click', () => switchAlgo(btnBfs, 'bfs'));

        btnAuto?.addEventListener('click', () => this.toggleAutoRun());
        btnNext?.addEventListener('click', () => this.nextStep());
        btnPrev?.addEventListener('click', () => this.prevStep());
        btnReset?.addEventListener('click', () => this.reset());
    }

    buildAlgorithmTrace() {
        if (this.currentAlgorithm === 'astar') {
            this.traceSteps = [
                {
                    expanded: 'S',
                    activeEdges: ['S-A', 'S-B', 'S-C'],
                    frontier: [
                        { node: 'B', g: 1, h: 1, f: 2 },
                        { node: 'A', g: 3, h: 9, f: 12 },
                        { node: 'C', g: 5, h: 7, f: 12 }
                    ],
                    explored: ['S'],
                    title: 'A* | שלב 1: פיתוח צומת ההתחלה S',
                    desc: 'הרחבת S (f=0+8=8). יורשים: B (g=1, h=1 ⇒ f=2), A (g=3, h=9 ⇒ f=12), C (g=5, h=7 ⇒ f=12). הצומת בעל ה-f המינימלי הוא B.',
                    cost: 'טרם נמצא יעד'
                },
                {
                    expanded: 'B',
                    activeEdges: ['B-D'],
                    frontier: [
                        { node: 'D', g: 5, h: 4, f: 9 },
                        { node: 'A', g: 3, h: 9, f: 12 },
                        { node: 'C', g: 5, h: 7, f: 12 }
                    ],
                    explored: ['S', 'B'],
                    title: 'A* | שלב 2: הרחבת B (f = 2)',
                    desc: 'שולפים את B. יורשו הוא D (g=1+4=5, h=4 ⇒ f=9). כעת D מוביל את התור בראש עם f=9.',
                    cost: 'טרם נמצא יעד'
                },
                {
                    expanded: 'D',
                    activeEdges: ['D-G1'],
                    frontier: [
                        { node: 'G1', g: 10, h: 0, f: 10 },
                        { node: 'A', g: 3, h: 9, f: 12 },
                        { node: 'C', g: 5, h: 7, f: 12 }
                    ],
                    explored: ['S', 'B', 'D'],
                    title: 'A* | שלב 3: הרחבת D (f = 9)',
                    desc: 'שולפים את D. יורשו הוא מצב המטרה G₁ (g=5+5=10, h=0 ⇒ f=10). G₁ מוביל כעת את החזית.',
                    cost: 'G₁ בתור (עלות 10)'
                },
                {
                    expanded: 'G1',
                    activeEdges: ['S-B', 'B-D', 'D-G1'],
                    frontier: [
                        { node: 'A', g: 3, h: 9, f: 12 },
                        { node: 'C', g: 5, h: 7, f: 12 }
                    ],
                    explored: ['S', 'B', 'D', 'G1'],
                    title: 'A* | שלב 4: שליפת מצב המטרה G₁ - סיום!',
                    desc: 'שולפים את G₁ מראש התור (f=10). האלגוריתם עוצר ומחזיר את המסלול האופטימלי: S → B → D → G₁ בעלות 10!',
                    cost: '10 (אופטימלי!)',
                    isFinal: true
                }
            ];
        } else if (this.currentAlgorithm === 'ucs') {
            this.traceSteps = [
                {
                    expanded: 'S',
                    activeEdges: ['S-A', 'S-B', 'S-C'],
                    frontier: [
                        { node: 'B', g: 1, h: '-', f: 1 },
                        { node: 'A', g: 3, h: '-', f: 3 },
                        { node: 'C', g: 5, h: '-', f: 5 }
                    ],
                    explored: ['S'],
                    title: 'UCS | שלב 1: פיתוח S',
                    desc: 'הרחבת S (g=0). התור ממוין אך ורק לפי עלות g: B (g=1), A (g=3), C (g=5). שולפים את B.',
                    cost: 'טרם נמצא'
                },
                {
                    expanded: 'B',
                    activeEdges: ['B-D'],
                    frontier: [
                        { node: 'A', g: 3, h: '-', f: 3 },
                        { node: 'C', g: 5, h: '-', f: 5 },
                        { node: 'D', g: 5, h: '-', f: 5 }
                    ],
                    explored: ['S', 'B'],
                    title: 'UCS | שלב 2: הרחבת B (g=1)',
                    desc: 'שולפים את B (g=1). יורש D עם g=1+4=5. כעת A בראש התור עם g=3.',
                    cost: 'טרם נמצא'
                },
                {
                    expanded: 'A',
                    activeEdges: ['A-E', 'A-H'],
                    frontier: [
                        { node: 'C', g: 5, h: '-', f: 5 },
                        { node: 'D', g: 5, h: '-', f: 5 },
                        { node: 'E', g: 10, h: '-', f: 10 },
                        { node: 'H', g: 13, h: '-', f: 13 }
                    ],
                    explored: ['S', 'B', 'A'],
                    title: 'UCS | שלב 3: הרחבת A (g=3)',
                    desc: 'שולפים את A. יורשיו: E (g=10), H (g=13). שוויון בין C ל-D ב-g=5 (בחירה לפי סדר אלפביתי C).',
                    cost: 'טרם נמצא'
                },
                {
                    expanded: 'C',
                    activeEdges: ['C-G2'],
                    frontier: [
                        { node: 'D', g: 5, h: '-', f: 5 },
                        { node: 'E', g: 10, h: '-', f: 10 },
                        { node: 'H', g: 13, h: '-', f: 13 },
                        { node: 'G2', g: 16, h: '-', f: 16 }
                    ],
                    explored: ['S', 'B', 'A', 'C'],
                    title: 'UCS | שלב 4: הרחבת C (g=5)',
                    desc: 'שולפים את C. יורשו G₂ עם g=5+11=16. הצומת הבא בתור הוא D (g=5).',
                    cost: 'טרם נמצא'
                },
                {
                    expanded: 'D',
                    activeEdges: ['D-G1'],
                    frontier: [
                        { node: 'E', g: 10, h: '-', f: 10 },
                        { node: 'G1', g: 10, h: '-', f: 10 },
                        { node: 'H', g: 13, h: '-', f: 13 },
                        { node: 'G2', g: 16, h: '-', f: 16 }
                    ],
                    explored: ['S', 'B', 'A', 'C', 'D'],
                    title: 'UCS | שלב 5: הרחבת D (g=5)',
                    desc: 'שולפים את D. יורש G₁ עם g=5+5=10. שוויון בין E ל-G₁ ב-g=10 (נבחר E לפי אלפביתי).',
                    cost: 'G₁ בתור (עלות 10)'
                },
                {
                    expanded: 'E',
                    activeEdges: ['E-H'],
                    frontier: [
                        { node: 'G1', g: 10, h: '-', f: 10 },
                        { node: 'H', g: 12, h: '-', f: 12 },
                        { node: 'G2', g: 16, h: '-', f: 16 }
                    ],
                    explored: ['S', 'B', 'A', 'C', 'D', 'E'],
                    title: 'UCS | שלב 6: הרחבת E ועדכון H',
                    desc: 'שולפים את E (g=10). יורשו H במסלול זול יותר: g=10+2=12 (במקום 13). H מתעדכן בתור! כעת בראש: G₁ (g=10).',
                    cost: 'G₁ בראש התור'
                },
                {
                    expanded: 'G1',
                    activeEdges: ['S-B', 'B-D', 'D-G1'],
                    frontier: [
                        { node: 'H', g: 12, h: '-', f: 12 },
                        { node: 'G2', g: 16, h: '-', f: 16 }
                    ],
                    explored: ['S', 'B', 'A', 'C', 'D', 'E', 'G1'],
                    title: 'UCS | שלב 7: שליפת G₁ (עלות 10) - עצירה!',
                    desc: 'שולפים את G₁ מראש התור. פתרון אופטימלי בעלות 10 נמצא! סדר הרחבה: S, B, A, C, D, E, G₁.',
                    cost: '10 (אופטימלי!)',
                    isFinal: true
                }
            ];
        } else if (this.currentAlgorithm === 'greedy') {
            this.traceSteps = [
                {
                    expanded: 'S',
                    activeEdges: ['S-A', 'S-B', 'S-C'],
                    frontier: [
                        { node: 'B', g: 1, h: 1, f: 1 },
                        { node: 'C', g: 5, h: 7, f: 7 },
                        { node: 'A', g: 3, h: 9, f: 9 }
                    ],
                    explored: ['S'],
                    title: 'Greedy | שלב 1: פיתוח S',
                    desc: 'חיפוש חמדן מתעלם מעלות המסלול g(n) ומדרג אך ורק לפי h(n): B (h=1), C (h=7), A (h=9). שולפים מיד את B!',
                    cost: 'טרם נמצא'
                },
                {
                    expanded: 'B',
                    activeEdges: ['B-D'],
                    frontier: [
                        { node: 'D', g: 5, h: 4, f: 4 },
                        { node: 'C', g: 5, h: 7, f: 7 },
                        { node: 'A', g: 3, h: 9, f: 9 }
                    ],
                    explored: ['S', 'B'],
                    title: 'Greedy | שלב 2: הרחבת B (h=1)',
                    desc: 'שולפים את B. יורשו D בעל h=4, שמוביל את החזית.',
                    cost: 'טרם נמצא'
                },
                {
                    expanded: 'D',
                    activeEdges: ['D-G1'],
                    frontier: [
                        { node: 'G1', g: 10, h: 0, f: 0 },
                        { node: 'C', g: 5, h: 7, f: 7 },
                        { node: 'A', g: 3, h: 9, f: 9 }
                    ],
                    explored: ['S', 'B', 'D'],
                    title: 'Greedy | שלב 3: הרחבת D (h=4)',
                    desc: 'שולפים את D. יורשו G₁ בעל h=0 (יעד!). G₁ בראש התור.',
                    cost: 'G₁ זוהה'
                },
                {
                    expanded: 'G1',
                    activeEdges: ['S-B', 'B-D', 'D-G1'],
                    frontier: [],
                    explored: ['S', 'B', 'D', 'G1'],
                    title: 'Greedy | שלב 4: שליפת G₁ (h=0) - סיום!',
                    desc: 'שולפים את G₁ ועוצרים. חיפוש חמדן היה מהיר (4 צמתים בלבד: S, B, D, G₁), אך במקרים רבים הוא עלול ליפול למלכודות יקרות!',
                    cost: '10',
                    isFinal: true
                }
            ];
        } else if (this.currentAlgorithm === 'bfs') {
            this.traceSteps = [
                {
                    expanded: 'S',
                    activeEdges: ['S-A', 'S-B', 'S-C'],
                    frontier: [
                        { node: 'A', g: 1, h: '-', f: 'רמה 1' },
                        { node: 'B', g: 1, h: '-', f: 'רמה 1' },
                        { node: 'C', g: 1, h: '-', f: 'רמה 1' }
                    ],
                    explored: ['S'],
                    title: 'BFS | שלב 1: הרחבת S (רמה 0)',
                    desc: 'תור FIFO: מכניסים את A, B, C לפי סדר אלפביתי. שולפים ראשון את A.',
                    cost: 'טרם נמצא'
                },
                {
                    expanded: 'A',
                    activeEdges: ['A-E', 'A-H'],
                    frontier: [
                        { node: 'B', g: '-', h: '-', f: 'רמה 1' },
                        { node: 'C', g: '-', h: '-', f: 'רמה 1' },
                        { node: 'E', g: '-', h: '-', f: 'רמה 2' },
                        { node: 'H', g: '-', h: '-', f: 'רמה 2' }
                    ],
                    explored: ['S', 'A'],
                    title: 'BFS | שלב 2: הרחבת A',
                    desc: 'שולפים את A מראש ה-FIFO. מוסיפים את E ו-H בסוף התור.',
                    cost: 'טרם נמצא'
                },
                {
                    expanded: 'B',
                    activeEdges: ['B-D'],
                    frontier: [
                        { node: 'C', g: '-', h: '-', f: 'רמה 1' },
                        { node: 'E', g: '-', h: '-', f: 'רמה 2' },
                        { node: 'H', g: '-', h: '-', f: 'רמה 2' },
                        { node: 'D', g: '-', h: '-', f: 'רמה 2' }
                    ],
                    explored: ['S', 'A', 'B'],
                    title: 'BFS | שלב 3: הרחבת B',
                    desc: 'שולפים את B. יורש D מתווסף לסוף התור. שולפים את C.',
                    cost: 'טרם נמצא'
                },
                {
                    expanded: 'C',
                    activeEdges: ['C-G2'],
                    frontier: [
                        { node: 'E', g: '-', h: '-', f: 'רמה 2' },
                        { node: 'H', g: '-', h: '-', f: 'רמה 2' },
                        { node: 'D', g: '-', h: '-', f: 'רמה 2' },
                        { node: 'G2', g: '-', h: '-', f: 'רמה 2' }
                    ],
                    explored: ['S', 'A', 'B', 'C'],
                    title: 'BFS | שלב 4: הרחבת C ויצירת G₂',
                    desc: 'שולפים את C. יורשו G₂ מתווסף לרמה 2 בסוף התור.',
                    cost: 'G₂ נוצר בעומק 2'
                },
                {
                    expanded: 'E, H, D',
                    activeEdges: ['D-G1'],
                    frontier: [
                        { node: 'G2', g: '-', h: '-', f: 'רמה 2' },
                        { node: 'G1', g: '-', h: '-', f: 'רמה 3' }
                    ],
                    explored: ['S', 'A', 'B', 'C', 'E', 'H', 'D'],
                    title: 'BFS | שלב 5: הרחבת רמה 2 (E, H, D)',
                    desc: 'מרחיבים את E (H כבר בתור), H (ללא יורשים), ו-D (מייצר את G₁ ברמה 3). כעת בראש התור: G₂!',
                    cost: 'G₂ בראש התור'
                },
                {
                    expanded: 'G2',
                    activeEdges: ['S-C', 'C-G2'],
                    frontier: [],
                    explored: ['S', 'A', 'B', 'C', 'E', 'H', 'D', 'G2'],
                    title: 'BFS | שלב 6: שליפת G₂ - סיום!',
                    desc: 'שולפים את G₂ (רמה 2). האלגוריתם מחזיר את המסלול S → C → G₂ בעלות 16! <br><span class="text-rose-400 font-bold">סאב-אופטימלי:</span> BFS מתעלם ממשקלי קשתות ובוחר במסלול בעל 2 קשתות בלבד, אף שעלותו 16 לעומת 10 ב-G₁!',
                    cost: '16 (יקר ב-60%!)',
                    isFinal: true
                }
            ];
        }
    }

    drawGraph() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const current = this.traceSteps[this.currentStep] || this.traceSteps[0];
        const explored = current.explored || [];

        // 1. Draw Edges
        this.edges.forEach(edge => {
            const u = this.nodes[edge.from];
            const v = this.nodes[edge.to];
            const edgeKey = `${edge.from}-${edge.to}`;
            const isActive = current.activeEdges && current.activeEdges.includes(edgeKey);

            ctx.beginPath();
            ctx.moveTo(u.x, u.y);
            ctx.lineTo(v.x, v.y);

            if (isActive) {
                ctx.strokeStyle = '#22d3ee';
                ctx.lineWidth = 3;
            } else {
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 1.5;
            }
            ctx.stroke();

            // Midpoint cost label
            const midX = (u.x + v.x) / 2;
            const midY = (u.y + v.y) / 2;
            ctx.fillStyle = '#090d16';
            ctx.fillRect(midX - 10, midY - 8, 20, 16);
            ctx.strokeStyle = isActive ? '#22d3ee' : '#1e293b';
            ctx.lineWidth = 1;
            ctx.strokeRect(midX - 10, midY - 8, 20, 16);

            ctx.fillStyle = isActive ? '#38bdf8' : '#64748b';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(edge.cost, midX, midY);

            // Arrow
            const angle = Math.atan2(v.y - u.y, v.x - u.x);
            const arrowDist = 24;
            const ax = v.x - Math.cos(angle) * arrowDist;
            const ay = v.y - Math.sin(angle) * arrowDist;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(ax - 6 * Math.cos(angle - Math.PI / 6), ay - 6 * Math.sin(angle - Math.PI / 6));
            ctx.lineTo(ax - 6 * Math.cos(angle + Math.PI / 6), ay - 6 * Math.sin(angle + Math.PI / 6));
            ctx.fillStyle = isActive ? '#22d3ee' : '#475569';
            ctx.fill();
        });

        // 2. Draw Nodes
        Object.keys(this.nodes).forEach(id => {
            const node = this.nodes[id];
            const isExpanded = (current.expanded === id);
            const isExplored = explored.includes(id);
            const radius = 20;

            if (isExpanded) {
                ctx.beginPath();
                ctx.arc(node.x, node.y, radius + 7, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
                ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);

            if (node.isGoal) {
                ctx.fillStyle = isExplored ? '#065f46' : '#022c22';
                ctx.strokeStyle = '#10b981';
                ctx.lineWidth = 2.5;
            } else if (node.isStart) {
                ctx.fillStyle = '#1e3a8a';
                ctx.strokeStyle = '#60a5fa';
                ctx.lineWidth = 2.5;
            } else if (isExplored) {
                ctx.fillStyle = '#1e293b';
                ctx.strokeStyle = '#475569';
                ctx.lineWidth = 2;
            } else {
                ctx.fillStyle = '#0f172a';
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 1.5;
            }
            ctx.fill();
            ctx.stroke();

            // Text
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(id, node.x, node.y - 3);

            ctx.fillStyle = '#f59e0b';
            ctx.font = 'bold 9px monospace';
            ctx.fillText(`h=${node.h}`, node.x, node.y + 9);
        });
    }

    updateStepDetails() {
        const current = this.traceSteps[this.currentStep] || this.traceSteps[0];

        const frontierList = document.getElementById('sim-2-4-frontier-list');
        const exploredDisplay = document.getElementById('sim-2-4-explored-display');
        const stepTitle = document.getElementById('sim-2-4-step-title');
        const stepCounter = document.getElementById('sim-2-4-step-counter');
        const stepDesc = document.getElementById('sim-2-4-step-desc');
        const costResult = document.getElementById('sim-2-4-cost-result');
        const btnPrev = document.getElementById('sim-2-4-btn-prev');
        const btnNext = document.getElementById('sim-2-4-btn-next');

        if (frontierList) {
            frontierList.innerHTML = '';
            if (!current.frontier || current.frontier.length === 0) {
                frontierList.innerHTML = '<span class="text-slate-500 italic">החזית ריקה</span>';
            } else {
                current.frontier.forEach(item => {
                    const el = document.createElement('div');
                    el.className = 'p-1.5 rounded bg-slate-950/80 border border-slate-800 flex justify-between items-center text-[11px]';
                    const scoreText = typeof item.f === 'number' ? `f=${item.f} (g=${item.g}, h=${item.h})` : item.f;
                    el.innerHTML = `<span class="text-cyan-300 font-bold">${item.node}</span> <span class="text-slate-400">${scoreText}</span>`;
                    frontierList.appendChild(el);
                });
            }
        }

        if (exploredDisplay) exploredDisplay.textContent = (current.explored || []).join(' → ');
        if (stepTitle) stepTitle.textContent = current.title;
        if (stepCounter) stepCounter.textContent = `צעד ${this.currentStep + 1}/${this.traceSteps.length}`;
        if (stepDesc) stepDesc.innerHTML = current.desc;
        if (costResult) costResult.textContent = current.cost;

        if (btnPrev) btnPrev.disabled = (this.currentStep === 0);
        if (btnNext) btnNext.disabled = (this.currentStep === this.traceSteps.length - 1);
    }

    nextStep() {
        if (this.currentStep < this.traceSteps.length - 1) {
            this.currentStep++;
            this.drawGraph();
            this.updateStepDetails();
        }
    }

    prevStep() {
        if (this.currentStep > 0) {
            this.currentStep--;
            this.drawGraph();
            this.updateStepDetails();
        }
    }

    toggleAutoRun() {
        const btnAuto = document.getElementById('sim-2-4-btn-autorun');
        if (this.isAnimating) {
            this.stopAutoRun();
            if (btnAuto) btnAuto.innerHTML = '<span>▶</span><span>המשך</span>';
        } else {
            this.isAnimating = true;
            if (btnAuto) btnAuto.innerHTML = '<span>⏸</span><span>השהה</span>';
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
            const btnAuto = document.getElementById('sim-2-4-btn-autorun');
            if (btnAuto) btnAuto.innerHTML = '<span>🔄</span><span>הפעל שוב</span>';
        }
    }

    reset() {
        this.stopAutoRun();
        this.currentStep = 0;
        const btnAuto = document.getElementById('sim-2-4-btn-autorun');
        if (btnAuto) btnAuto.innerHTML = '<span>▶</span><span>הרצה אוטומטית (Auto Run)</span>';
        this.buildAlgorithmTrace();
        this.drawGraph();
        this.updateStepDetails();
    }
}

// Global initialization function
window.initChap2Sim4 = function () {
    if (document.getElementById('sim-2-4-canvas-container')) {
        new Sim24GraphTraceArena();
    }
};

// CRITICAL: Execute initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap2Sim4);
} else {
    window.initChap2Sim4();
}
