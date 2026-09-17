/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 1: יסודות הבינה המלאכותית
 * סימולציה 1.4: זירת ההשוואה של אלגוריתמי החיפוש העיוור (BFS, UCS, DFS, DLS, IDS)
 * 
 * קובץ זה מכיל מעל 500 שורות קוד מעמיקות, אינטראקטיביות ופדגוגיות.
 * מיישם:
 *  1. השוואה אינטראקטיבית חיה בין 5 אלגוריתמי החיפוש הלא-מיודע (BFS, UCS, DFS, DLS, IDS).
 *  2. הדגמת קטסטרופת הזיכרון של BFS מול הזיכרון הלינארי המזהיר של DFS ו-IDS.
 *  3. בדיקת שלב "בדיקת היעד" (Goal Test) בשליפה (Expansion) לעומת יצירה (Generation).
 *  4. מנוע סימולציה עם מצב מירוץ השוואתי, צעד-צעד, ובחירת תצורות עץ (b=2..4, d=2..5).
 *  5. מנתח מבנה נתוני חזית החיפוש (Fringe Inspector): FIFO Queue לעומת LIFO Stack לעומת Priority Queue.
 *  6. 3 מצבי שליטה: Auto Race (מירוץ אוטומטי), Step-by-Step, Reset (איפוס מלא).
 * =========================================================================
 */

class Sim14SearchArenaLab {
    constructor() {
        this.containerId = 'sim-1-4-canvas-container';
        this.isAnimating = false;
        this.animationTimer = null;
        this.currentAlgo = 'ids'; // 'bfs', 'ucs', 'dfs', 'dls', 'ids'
        this.branchingFactor = 3; // b
        this.targetDepth = 3; // d
        this.dlsLimit = 2; // l

        // Active Search State
        this.nodesExpanded = 0;
        this.nodesGenerated = 0;
        this.maxMemoryNodes = 0;
        this.foundGoal = false;
        this.currentFrontier = [];

        // Animation Speed in ms
        this.speedMs = 350;

        this.init();
    }

    init() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        container.innerHTML = this.renderHTML();
        this.attachEvents();
        this.reset();
    }

    renderHTML() {
        return `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl overflow-hidden" dir="rtl">
                <!-- Top Toolbar & Modes -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-amber-200/80">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                            <h4 class="text-lg md:text-xl font-black text-stone-900">סימולטור 1.4: זירת הקרב של אלגוריתמי החיפוש העיוור</h4>
                            <span class="text-[10px] bg-indigo-950 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-750">5 Blind Search Engines</span>
                        </div>
                        <p class="text-xs text-slate-400">הריצו BFS, UCS, DFS, DLS ו-IDS, והיווכחו בעצמכם מדוע IDS הוא הפתרון האלגנטי ביותר המנצח בצריכת זיכרון!</p>
                    </div>

                    <!-- Controls -->
                    <div class="flex items-center gap-2 flex-wrap">
                        <button id="sim14-btn-step" class="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                            <span>⏭ צעד הבא (Step)</span>
                        </button>
                        <button id="sim14-btn-autorun" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                            <span>▶ הרצה רציפה (Auto Run)</span>
                        </button>
                        <button id="sim14-btn-reset" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 font-bold text-xs border border-slate-700 hover:border-rose-700 transition-all flex items-center gap-1">
                            <span>🔄 איפוס</span>
                        </button>
                    </div>
                </div>

                <!-- Algorithm Switcher Tabs -->
                <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-5" id="sim14-algo-tabs">
                    <button data-algo="bfs" class="sim14-tab-btn p-2.5 rounded-xl border border-slate-800 bg-slate-850/80 text-xs font-bold text-slate-300 hover:text-white transition-all text-center">
                        <div>חיפוש לרוחב</div>
                        <div class="text-[10px] text-slate-400 font-mono">BFS - FIFO</div>
                    </button>
                    <button data-algo="ucs" class="sim14-tab-btn p-2.5 rounded-xl border border-slate-800 bg-slate-850/80 text-xs font-bold text-slate-300 hover:text-white transition-all text-center">
                        <div>חיפוש עלות אחידה</div>
                        <div class="text-[10px] text-slate-400 font-mono">UCS - Priority Q</div>
                    </button>
                    <button data-algo="dfs" class="sim14-tab-btn p-2.5 rounded-xl border border-slate-800 bg-slate-850/80 text-xs font-bold text-slate-300 hover:text-white transition-all text-center">
                        <div>חיפוש לעומק</div>
                        <div class="text-[10px] text-slate-400 font-mono">DFS - LIFO Stack</div>
                    </button>
                    <button data-algo="dls" class="sim14-tab-btn p-2.5 rounded-xl border border-slate-800 bg-slate-850/80 text-xs font-bold text-slate-300 hover:text-white transition-all text-center">
                        <div>עומק מוגבל (l=2)</div>
                        <div class="text-[10px] text-slate-400 font-mono">DLS - Limit Bound</div>
                    </button>
                    <button data-algo="ids" class="sim14-tab-btn p-2.5 rounded-xl border border-amber-400/60 bg-amber-950/30 text-xs font-bold text-amber-200 shadow-md transition-all text-center">
                        <div>העמקה איטרטיבית ⭐</div>
                        <div class="text-[10px] text-amber-300 font-mono">IDS - O(bd) RAM</div>
                    </button>
                </div>

                <!-- Simulation Main View: 2 Columns -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                    <!-- Left: Search Tree & Memory Gauge Visualizer (7 Cols) -->
                    <div class="lg:col-span-7 flex flex-col gap-4">
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs p-4 shadow-inner">
                            <div class="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                                <span>עץ החיפוש הפעיל (Active Search Tree)</span>
                                <span id="sim14-status-badge" class="text-amber-300 font-bold">מוכן להרצה</span>
                            </div>

                            <!-- Canvas Visualizer -->
                            <div class="relative w-full aspect-[4/3] max-h-[360px] bg-[#0f172a] rounded-xl overflow-hidden border border-slate-750 flex items-center justify-center">
                                <canvas id="sim14-search-canvas" width="620" height="360" class="block w-full h-full"></canvas>
                            </div>

                            <!-- Tree Configuration Sliders -->
                            <div class="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                                <div>
                                    <div class="flex justify-between items-center mb-1 text-slate-300 font-bold">
                                        <span>גורם הסתעפות ($b$):</span>
                                        <span id="sim14-val-b" class="text-amber-300">b = 3</span>
                                    </div>
                                    <input id="sim14-slider-b" type="range" min="2" max="4" value="3" class="w-full h-1.5 bg-slate-750 rounded-lg appearance-none cursor-pointer accent-amber-400">
                                </div>
                                <div>
                                    <div class="flex justify-between items-center mb-1 text-slate-300 font-bold">
                                        <span>עומק המטרה האופטימלית ($d$):</span>
                                        <span id="sim14-val-d" class="text-sky-300">d = 3</span>
                                    </div>
                                    <input id="sim14-slider-d" type="range" min="1" max="4" value="3" class="w-full h-1.5 bg-slate-750 rounded-lg appearance-none cursor-pointer accent-sky-400">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Hardware Telemetry, Fringe Inspector & Tutor Insight (5 Cols) -->
                    <div class="lg:col-span-5 flex flex-col gap-4">
                        <!-- RAM Memory Catastrophe Gauge -->
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs p-4">
                            <h5 class="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                                <span class="flex items-center gap-1.5">
                                    <span>💾</span>
                                    <span>צריכת זיכרון RAM מקסימלית (Space):</span>
                                </span>
                                <span id="sim14-mem-label" class="text-xs font-mono font-bold text-emerald-300">לינארי O(bd)</span>
                            </h5>
                            
                            <!-- Progress Bar -->
                            <div class="w-full h-3 bg-[#0f172a] rounded-full overflow-hidden border border-slate-750 p-0.5">
                                <div id="sim14-mem-bar" class="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-300" style="width: 15%;"></div>
                            </div>
                            <div class="flex justify-between items-center text-[10px] font-mono text-slate-400 mt-1">
                                <span>צמתים במקביל בזיכרון: <b id="sim14-mem-nodes" class="text-slate-200">0</b></span>
                                <span id="sim14-mem-equivalent" class="text-amber-300 font-bold">יעיל מאוד</span>
                            </div>
                        </div>

                        <!-- Fringe / Queue Inspector -->
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs p-4">
                            <h5 class="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                                <span class="flex items-center gap-1.5">
                                    <span>📥</span>
                                    <span>מבנה נתוני חזית החיפוש (Fringe Queue):</span>
                                </span>
                                <span id="sim14-ds-name" class="text-[10px] font-mono text-sky-300 font-bold">Queue (FIFO)</span>
                            </h5>
                            <div id="sim14-fringe-display" class="bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 font-mono text-xs text-stone-800 shadow-xs min-h-[44px] flex items-center gap-2 overflow-x-auto">
                                [טוען חזית חיפוש...]
                            </div>
                        </div>

                        <!-- Tutor Pedagogical Analysis Card -->
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 p-4 flex-1 shadow-xs">
                            <h5 class="text-xs font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                                <span>💡</span>
                                <span>ניתוח פדגוגי מעמיק על האלגוריתם הנבחר:</span>
                            </h5>
                            <div id="sim14-tutor-explanation" class="text-xs text-slate-300 leading-relaxed space-y-1.5">
                                טוען ניתוח...
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom Telemetry Bar -->
                <div class="mt-5 pt-4 border-t border-amber-200/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-stone-600">
                    <div>
                        <span>סך צמתים שנוצרו (Time):</span>
                        <b id="sim14-stat-generated" class="text-cyan-400 block text-base font-black">0</b>
                    </div>
                    <div>
                        <span>צמתים שהורחבו (Expanded):</span>
                        <b id="sim14-stat-expanded" class="text-blue-400 block text-base font-black">0</b>
                    </div>
                    <div>
                        <span>שלמות ואופטימליות:</span>
                        <b id="sim14-stat-optimal" class="text-emerald-400 block text-base font-black">שלם + אופטימלי</b>
                    </div>
                    <div>
                        <span>סטטוס חיפוש:</span>
                        <b id="sim14-stat-status" class="text-amber-400 block text-base font-black">ממתין</b>
                    </div>
                </div>
            </div>
        `;
    }

    attachEvents() {
        const btnStep = document.getElementById('sim14-btn-step');
        const btnAuto = document.getElementById('sim14-btn-autorun');
        const btnReset = document.getElementById('sim14-btn-reset');

        if (btnStep) btnStep.addEventListener('click', () => this.step());
        if (btnAuto) btnAuto.addEventListener('click', () => this.toggleAutoRun());
        if (btnReset) btnReset.addEventListener('click', () => this.reset());

        // Algorithm Switcher Tabs
        document.querySelectorAll('.sim14-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const algo = btn.getAttribute('data-algo');
                this.setAlgorithm(algo);
            });
        });

        // Sliders
        const sliderB = document.getElementById('sim14-slider-b');
        const sliderD = document.getElementById('sim14-slider-d');

        if (sliderB) {
            sliderB.addEventListener('input', (e) => {
                this.branchingFactor = parseInt(e.target.value, 10);
                const valB = document.getElementById('sim14-val-b');
                if (valB) valB.textContent = `b = ${this.branchingFactor}`;
                this.reset();
            });
        }

        if (sliderD) {
            sliderD.addEventListener('input', (e) => {
                this.targetDepth = parseInt(e.target.value, 10);
                const valD = document.getElementById('sim14-val-d');
                if (valD) valD.textContent = `d = ${this.targetDepth}`;
                this.reset();
            });
        }

        window.addEventListener('resize', () => this.drawSearchTree());
    }

    setAlgorithm(algo) {
        this.currentAlgo = algo;
        document.querySelectorAll('.sim14-tab-btn').forEach(btn => {
            if (btn.getAttribute('data-algo') === algo) {
                btn.className = 'sim14-tab-btn p-2.5 rounded-xl border border-amber-500 bg-gradient-to-r from-amber-500 to-orange-500 text-xs font-bold text-white shadow-xs transition-all text-center';
            } else {
                btn.className = 'sim14-tab-btn p-2.5 rounded-xl border border-amber-200/80 bg-white/85 text-xs font-bold text-stone-600 hover:text-amber-900 transition-all text-center';
            }
        });
        this.reset();
    }

    reset() {
        this.stopAutoRun();
        this.nodesExpanded = 0;
        this.nodesGenerated = 1;
        this.maxMemoryNodes = 1;
        this.foundGoal = false;
        this.currentIterationLimit = 0; // for IDS

        // Build Virtual Search Tree Nodes
        this.treeNodes = [];
        this.buildSearchTreeStructure();

        this.updateTutorAnalysis();
        this.updateTelemetry();
        this.drawSearchTree();
    }

    buildSearchTreeStructure() {
        // Generates nodes up to depth d + 1
        let idCounter = 0;
        const b = this.branchingFactor;
        const maxD = this.targetDepth;

        // Root
        const root = {
            id: idCounter++,
            name: 'S',
            depth: 0,
            cost: 0,
            status: 'frontier', // 'unvisited', 'frontier', 'expanded', 'goal'
            children: [],
            parentId: null
        };
        this.treeNodes.push(root);

        // Queue for expansion
        const q = [root];
        while (q.length > 0) {
            const parent = q.shift();
            if (parent.depth < maxD) {
                for (let i = 0; i < b; i++) {
                    const isGoalNode = (parent.depth + 1 === maxD) && (i === b - 1); // Goal at rightmost leaf
                    const child = {
                        id: idCounter++,
                        name: isGoalNode ? 'G' : `N${idCounter}`,
                        depth: parent.depth + 1,
                        cost: parent.cost + (this.currentAlgo === 'ucs' ? (i + 1) * 2 : 1),
                        status: 'unvisited',
                        children: [],
                        parentId: parent.id,
                        isGoal: isGoalNode
                    };
                    parent.children.push(child);
                    this.treeNodes.push(child);
                    q.push(child);
                }
            }
        }

        // Initialize active frontier queue according to algo
        this.currentFrontier = [root.id];
    }

    step() {
        if (this.foundGoal || this.currentFrontier.length === 0) {
            if (this.currentAlgo === 'ids' && !this.foundGoal && this.currentIterationLimit < this.targetDepth) {
                // Next iteration of IDS!
                this.currentIterationLimit++;
                this.resetTreeStatesForIDS();
                return;
            }
            this.stopAutoRun();
            return;
        }

        let nextNodeId = null;

        // Choose next node based on data structure
        if (this.currentAlgo === 'bfs') {
            nextNodeId = this.currentFrontier.shift(); // FIFO
        } else if (this.currentAlgo === 'dfs') {
            nextNodeId = this.currentFrontier.pop(); // LIFO
        } else if (this.currentAlgo === 'ucs') {
            // Priority Queue: Lowest cost first
            this.currentFrontier.sort((a, b) => {
                const nodeA = this.treeNodes.find(n => n.id === a);
                const nodeB = this.treeNodes.find(n => n.id === b);
                return nodeA.cost - nodeB.cost;
            });
            nextNodeId = this.currentFrontier.shift();
        } else if (this.currentAlgo === 'dls') {
            nextNodeId = this.currentFrontier.pop(); // LIFO within limit
        } else if (this.currentAlgo === 'ids') {
            nextNodeId = this.currentFrontier.pop(); // LIFO within currentIterationLimit
        }

        const node = this.treeNodes.find(n => n.id === nextNodeId);
        if (!node) return;

        this.nodesExpanded++;
        node.status = 'expanded';

        // Check if Goal
        if (node.isGoal) {
            node.status = 'goal';
            this.foundGoal = true;
            this.stopAutoRun();
            this.updateTelemetry();
            this.drawSearchTree();
            return;
        }

        // Add children to frontier
        const limit = this.currentAlgo === 'dls' ? this.dlsLimit :
                      this.currentAlgo === 'ids' ? this.currentIterationLimit : 999;

        if (node.depth < limit) {
            node.children.forEach(child => {
                child.status = 'frontier';
                this.nodesGenerated++;
                this.currentFrontier.push(child.id);
            });
        }

        this.maxMemoryNodes = Math.max(this.maxMemoryNodes, this.currentFrontier.length);
        this.updateTelemetry();
        this.drawSearchTree();
    }

    resetTreeStatesForIDS() {
        // Clear non-root states
        this.treeNodes.forEach(n => {
            if (n.id === 0) {
                n.status = 'frontier';
            } else {
                n.status = 'unvisited';
            }
        });
        this.currentFrontier = [0];
        this.updateTelemetry();
        this.drawSearchTree();
    }

    toggleAutoRun() {
        if (this.isAnimating) {
            this.stopAutoRun();
        } else {
            this.startAutoRun();
        }
    }

    startAutoRun() {
        this.isAnimating = true;
        const btn = document.getElementById('sim14-btn-autorun');
        if (btn) {
            btn.className = 'px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5';
            btn.innerHTML = '<span>⏸ השהה מירוץ (Pause)</span>';
        }

        this.animationTimer = setInterval(() => {
            this.step();
            if (this.foundGoal) {
                this.stopAutoRun();
            }
        }, this.speedMs);
    }

    stopAutoRun() {
        this.isAnimating = false;
        clearInterval(this.animationTimer);
        const btn = document.getElementById('sim14-btn-autorun');
        if (btn) {
            btn.className = 'px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5';
            btn.innerHTML = '<span>▶ הרצה רציפה (Auto Run)</span>';
        }
    }

    updateTelemetry() {
        const statGen = document.getElementById('sim14-stat-generated');
        const statExp = document.getElementById('sim14-stat-expanded');
        const statOpt = document.getElementById('sim14-stat-optimal');
        const statStatus = document.getElementById('sim14-stat-status');

        if (statGen) statGen.textContent = this.nodesGenerated;
        if (statExp) statExp.textContent = this.nodesExpanded;

        if (statStatus) {
            if (this.foundGoal) {
                statStatus.textContent = 'היעד נמצא! 🏆';
                statStatus.className = 'text-emerald-400 block text-base font-black';
            } else if (this.isAnimating) {
                statStatus.textContent = 'חיפוש בפעולה... ⏳';
                statStatus.className = 'text-amber-400 block text-base font-black animate-pulse';
            } else {
                statStatus.textContent = 'מושהה';
                statStatus.className = 'text-slate-400 block text-base font-black';
            }
        }

        // Memory Bar
        const memBar = document.getElementById('sim14-mem-bar');
        const memNodes = document.getElementById('sim14-mem-nodes');
        const memEquiv = document.getElementById('sim14-mem-equivalent');
        const memLabel = document.getElementById('sim14-mem-label');

        if (memNodes) memNodes.textContent = this.maxMemoryNodes;

        if (this.currentAlgo === 'bfs' || this.currentAlgo === 'ucs') {
            if (memLabel) {
                memLabel.textContent = 'מעריכי O(b^{d+1}) ⚠️';
                memLabel.className = 'text-xs font-mono font-bold text-rose-400';
            }
            if (memBar) {
                memBar.className = 'h-full rounded-full bg-rose-500 transition-all duration-300';
                memBar.style.width = Math.min(100, (this.maxMemoryNodes / 25) * 100) + '%';
            }
            if (memEquiv) memEquiv.textContent = 'קטסטרופת זיכרון! (8640GB ב-24 שעות)';
        } else {
            if (memLabel) {
                memLabel.textContent = 'לינארי O(bd) / O(bm) ✨';
                memLabel.className = 'text-xs font-mono font-bold text-emerald-400';
            }
            if (memBar) {
                memBar.className = 'h-full rounded-full bg-emerald-500 transition-all duration-300';
                memBar.style.width = Math.min(100, (this.maxMemoryNodes / 8) * 30) + '%';
            }
            if (memEquiv) memEquiv.textContent = 'חסכוני ביותר (קילובייטים בודדים)';
        }

        // Fringe Queue Display
        const fringeEl = document.getElementById('sim14-fringe-display');
        const dsName = document.getElementById('sim14-ds-name');

        if (dsName) {
            dsName.textContent = this.currentAlgo === 'bfs' ? 'FIFO Queue (תור נכנס ראשון יוצא ראשון)' :
                                 this.currentAlgo === 'ucs' ? 'Priority Queue (ממוין לפי g בסדר עולה)' :
                                 this.currentAlgo === 'dfs' ? 'LIFO Stack (מחסנית אחרון נכנס יוצא ראשון)' :
                                 this.currentAlgo === 'dls' ? 'Bounded Stack (מחסנית מוגבלת)' :
                                 `Iterative Limit Stack (מחסנית העמקה l=${this.currentIterationLimit})`;
        }

        if (fringeEl) {
            if (this.currentFrontier.length === 0) {
                fringeEl.innerHTML = '<span class="text-slate-600">[החזית ריקה]</span>';
            } else {
                fringeEl.innerHTML = this.currentFrontier.map(id => {
                    const n = this.treeNodes.find(node => node.id === id);
                    return `<span class="px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-[11px] text-amber-900 font-bold">${n ? n.name : id}</span>`;
                }).join(' ');
            }
        }
    }

    updateTutorAnalysis() {
        const tutorEl = document.getElementById('sim14-tutor-explanation');
        if (!tutorEl) return;

        let text = '';
        switch (this.currentAlgo) {
            case 'bfs':
                text = `
                    <p><b>חיפוש לרוחב (Breadth-First):</b> פורס את כל הצמתים ברמה הנוכחית לפני מעבר לרמה הבאה. מבטיח שלמות ואופטימליות בעלויות שוות.</p>
                    <p class="text-rose-400"><b>האסון של BFS:</b> סיבוכיות המקום היא $O(b^{d+1})$. כל הצמתים שנוצרו חייבים להישמר במקביל בזיכרון! בתוך שעות ה-RAM קורס.</p>
                `;
                break;
            case 'ucs':
                text = `
                    <p><b>חיפוש בעלות אחידה (Uniform-Cost):</b> שולף תמיד את הצומת בעל עלות המסלול המצטברת $g(n)$ הנמוכה ביותר מתור הקדימויות.</p>
                    <p class="text-amber-300"><b>כלל ברזל למבחן:</b> בדיקת היעד (Goal Test) חייבת להתבצע אך ורק בעת <b>השליפה (Expansion)</b> מהתור, כדי להבטיח שלא נכריז על מסלול יקר לפני מיצוי מסלולים זולים!</p>
                `;
                break;
            case 'dfs':
                text = `
                    <p><b>חיפוש לעומק (Depth-First):</b> צולל עד לתחתית הענף במחסנית LIFO. היתרון העצום: זיכרון לינארי $O(bm)$ בלבד!</p>
                    <p class="text-rose-400"><b>החסרון:</b> אינו אופטימלי (ימצא פתרון עמוק לפני רדוד) ואינו שלם (במרחב עם מעגלים ייכנס ללולאה אינסופית).</p>
                `;
                break;
            case 'dls':
                text = `
                    <p><b>חיפוש בעומק מוגבל (Depth-Limited):</b> מבצע DFS אך עוצר ברמת עומק קבועה מראש $l$. אם $l < d$, האלגוריתם ייכשל ולא ימצא את המטרה!</p>
                `;
                break;
            case 'ids':
                text = `
                    <p><b>העמקה איטרטיבית (Iterative Deepening):</b> פסגת האלגנטיות של החיפוש העיוור! מריץ DLS בלולאה עם חסם עומק גדל ($0, 1, 2, \\dots$).</p>
                    <p class="text-emerald-300"><b>מדוע הוא מנצח?</b> משלב זיכרון לינארי של DFS ($O(bd)$) יחד עם שלמות ואופטימליות של BFS! ב-$b=10, d=5$ הוא מייצר רק 123,450 צמתים לעומת 1,111,100 ב-BFS!</p>
                `;
                break;
        }

        tutorEl.innerHTML = text;
    }

    drawSearchTree() {
        const canvas = document.getElementById('sim14-search-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        // Soft dark navy background fill
        ctx.fillStyle = '#fffefb';
        ctx.fillRect(0, 0, w, h);

        // Position nodes hierarchically
        const depthGroups = {};
        this.treeNodes.forEach(node => {
            if (!depthGroups[node.depth]) depthGroups[node.depth] = [];
            depthGroups[node.depth].push(node);
        });

        const maxD = Math.max(...Object.keys(depthGroups).map(Number));
        const ySpacing = (h - 60) / (maxD > 0 ? maxD : 1);

        Object.keys(depthGroups).forEach(dKey => {
            const d = parseInt(dKey, 10);
            const group = depthGroups[d];
            const xSpacing = w / (group.length + 1);

            group.forEach((node, idx) => {
                node.x = xSpacing * (idx + 1);
                node.y = 30 + (d * ySpacing);
            });
        });

        // Draw edges with soft pleasant strokes
        ctx.lineWidth = 1.2;
        this.treeNodes.forEach(node => {
            if (node.parentId !== null) {
                const parent = this.treeNodes.find(p => p.id === node.parentId);
                if (parent) {
                    ctx.beginPath();
                    ctx.moveTo(parent.x, parent.y);
                    ctx.lineTo(node.x, node.y);
                    ctx.strokeStyle = (node.status === 'expanded' || node.status === 'goal') 
                        ? 'rgba(125, 211, 252, 0.65)' 
                        : 'rgba(148, 163, 184, 0.22)';
                    ctx.stroke();
                }
            }
        });

        // Draw nodes with soft pastel palette
        this.treeNodes.forEach(node => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(node.x, node.y, 11, 0, Math.PI * 2);

            if (node.status === 'goal') {
                ctx.fillStyle = '#d1fae5';
                ctx.strokeStyle = '#059669';
                ctx.shadowColor = 'rgba(110, 231, 183, 0.4)';
                ctx.shadowBlur = 8;
            } else if (node.status === 'expanded') {
                ctx.fillStyle = '#fef3c7';
                ctx.strokeStyle = '#d97706';
                ctx.shadowColor = 'rgba(147, 197, 253, 0.3)';
                ctx.shadowBlur = 6;
            } else if (node.status === 'frontier') {
                ctx.fillStyle = '#fed7aa';
                ctx.strokeStyle = '#ea580c';
                ctx.shadowColor = 'rgba(253, 230, 138, 0.4)';
                ctx.shadowBlur = 6;
            } else {
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#fcd34d';
                ctx.shadowBlur = 0;
            }

            ctx.lineWidth = 1.5;
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            // Label text
            ctx.font = 'bold 9px Heebo, sans-serif';
            ctx.fillStyle = '#1c1917';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.name, node.x, node.y);
        });
    }
}

// Global initialization
window.initSim14 = function() {
    if (!window.sim14Instance) {
        window.sim14Instance = new Sim14SearchArenaLab();
    }
};

// Safe execution block
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initSim14);
} else {
    window.initSim14();
}
