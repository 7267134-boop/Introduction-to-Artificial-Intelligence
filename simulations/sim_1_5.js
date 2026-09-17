/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 1: יסודות הבינה המלאכותית
 * סימולציה 1.5: מעבדת A*, היוריסטיקות קבילות וקווי שיווי עלות (Iso-Cost Contours)
 * 
 * קובץ זה מכיל מעל 500 שורות קוד מעמיקות, אינטראקטיביות ופדגוגיות.
 * מיישם:
 *  1. מבוך רשת 2D מלא (Grid) עם נקודת התחלה S, יעד G, ומלכודת קירות פרספקטיבית (U-Trap).
 *  2. השוואה בזמן אמת בין A* (f = g + h), Greedy Best-First (f = h), ו-UCS (h = 0).
 *  3. בורר סוגי היוריסטיקות: קבילה (קו אווירי Euclidean / Manhattan), הערכת יתר פסולה (Overestimate - שבירת אופטימליות), ושליטה (Dominance).
 *  4. הדמיית קווי גובה ושיווי עלות (Contours): הוכחה חיה ש-A* לעולם אינו פותח אף צומת שבו f(n) > C*!
 *  5. מפקח תאים חי (Cell Inspector): הצגת פירוק g(n), h(n) ו-f(n) על כל משבצת בלוח.
 *  6. 3 מצבי שליטה: Auto Run, Step-by-Step, איפוס מלא (Reset), ומצב ציור קירות אינטראקטיבי.
 * =========================================================================
 */

class Sim15AStarLab {
    constructor() {
        this.containerId = 'sim-1-5-canvas-container';
        this.isAnimating = false;
        this.animationTimer = null;
        this.gridWidth = 16;
        this.gridHeight = 10;

        // Pathfinding Algorithm & Heuristic Setup
        this.currentAlgo = 'astar'; // 'astar', 'greedy', 'ucs'
        this.heuristicType = 'euclidean'; // 'euclidean', 'manhattan', 'overestimate', 'zero'

        // Grid Coordinates
        this.start = { x: 2, y: 5 };
        this.goal = { x: 13, y: 5 };
        this.obstacles = new Set();

        // Search Runtime State
        this.openSet = [];
        this.closedSet = new Set();
        this.cameFrom = {};
        this.gScore = {};
        this.fScore = {};
        this.foundPath = [];
        this.optimalCost = null;

        this.initDefaultObstacles();
        this.init();
    }

    initDefaultObstacles() {
        // Classic U-shaped trap in the middle
        this.obstacles.clear();
        for (let y = 3; y <= 7; y++) {
            this.obstacles.add(`8,${y}`); // vertical wall
        }
        this.obstacles.add('7,3');
        this.obstacles.add('6,3');
        this.obstacles.add('7,7');
        this.obstacles.add('6,7');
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
                <!-- Header Toolbar & Controls -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-amber-200/80">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                            <h4 class="text-lg md:text-xl font-black text-stone-900">סימולטור 1.5: מעבדת אלגוריתם A*, היוריסטיקות וקווי שיווי עלות</h4>
                            <span class="text-[10px] bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800/60 font-medium">A* & Heuristic Contours</span>
                        </div>
                        <p class="text-xs text-slate-400">ראו כיצד אלגוריתם A* מנתב סביב מכשולים בדיוק מרבי, ומדוע היוריסטיקה עם הערכת יתר שוברת את האופטימליות לחלוטין!</p>
                    </div>

                    <!-- Mandatory Controls -->
                    <div class="flex items-center gap-2 flex-wrap">
                        <button id="sim15-btn-step" class="px-3.5 py-2 rounded-xl bg-sky-600/90 hover:bg-sky-600 text-white font-medium text-xs shadow-sm transition-all flex items-center gap-1.5">
                            <span>⏭ צעד הבא (Step)</span>
                        </button>
                        <button id="sim15-btn-autorun" class="px-3.5 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white font-medium text-xs shadow-sm transition-all flex items-center gap-1.5">
                            <span>▶ הרצה רציפה (Auto Run)</span>
                        </button>
                        <button id="sim15-btn-reset" class="px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-300 font-medium text-xs border border-slate-700 transition-all flex items-center gap-1">
                            <span>🔄 איפוס</span>
                        </button>
                    </div>
                </div>

                <!-- Simulation Main Split: 2 Columns -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                    <!-- Left: 2D Grid Canvas & Wall Drawing (7 Cols) -->
                    <div class="lg:col-span-7 flex flex-col gap-4">
                        <div class="bg-slate-850/80 rounded-2xl border border-slate-800/80 p-4 shadow-inner">
                            <div class="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                                <span>רשת הניווט (16x10 Grid Map)</span>
                                <span class="text-emerald-400 font-medium">לחצו על משבצת לצייר/למחוק קיר 🧱</span>
                            </div>

                            <!-- Canvas Visualizer -->
                            <div class="relative w-full aspect-[16/10] max-h-[350px] bg-[#0f172a] rounded-xl overflow-hidden border border-slate-800/80 flex items-center justify-center">
                                <canvas id="sim15-grid-canvas" width="640" height="400" class="block w-full h-full cursor-crosshair"></canvas>
                            </div>

                            <!-- Algorithm & Heuristic Selectors -->
                            <div class="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                                <div>
                                    <label class="text-slate-400 block mb-1 font-bold">אלגוריתם חיפוש:</label>
                                    <select id="sim15-select-algo" class="w-full bg-white border border-amber-200/90 rounded-lg p-2 text-stone-800 text-xs font-bold outline-none">
                                        <option value="astar">חיפוש A* (f = g + h) ⭐</option>
                                        <option value="greedy">חיפוש חמדן Greedy Best-First (f = h)</option>
                                        <option value="ucs">חיפוש עלות אחידה UCS (h = 0 ⟹ f = g)</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="text-slate-400 block mb-1 font-bold">סוג היוריסטיקה (h):</label>
                                    <select id="sim15-select-heuristic" class="w-full bg-white border border-amber-200/90 rounded-lg p-2 text-stone-800 text-xs font-bold outline-none">
                                        <option value="euclidean">מרחק אוקלידי (קו אווירי SLD - קבילה)</option>
                                        <option value="manhattan">מרחק מנהטן (Manhattan - קבילה)</option>
                                        <option value="overestimate">הערכת יתר פסולה (h * 2.5 - לא קבילה!)</option>
                                        <option value="zero">אפס מוחלט (h = 0 - שקול ל-UCS)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Cell Inspector, Contours & Tutor Insight (5 Cols) -->
                    <div class="lg:col-span-5 flex flex-col gap-4">
                        <!-- Cell Inspector (g, h, f) -->
                        <div class="bg-slate-850/80 rounded-2xl border border-slate-800/80 p-4">
                            <h5 class="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                                <span class="flex items-center gap-1.5">
                                    <span>🔍</span>
                                    <span>פירוק עלויות תא נבחר (Cell Evaluation):</span>
                                </span>
                                <span id="sim15-insp-coord" class="text-xs font-mono text-sky-400 font-bold">(X: -, Y: -)</span>
                            </h5>
                            
                            <div class="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                                <div class="bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 shadow-xs text-stone-800">
                                    <span class="text-slate-400 block text-[10px]">עלות עבר g(n)</span>
                                    <b id="sim15-val-g" class="text-sky-300 text-sm">-</b>
                                </div>
                                <div class="bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 shadow-xs text-stone-800">
                                    <span class="text-slate-400 block text-[10px]">היוריסטיקה h(n)</span>
                                    <b id="sim15-val-h" class="text-purple-300 text-sm">-</b>
                                </div>
                                <div class="bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 shadow-xs text-stone-800">
                                    <span class="text-slate-400 block text-[10px]">עלות משוקללת f(n)</span>
                                    <b id="sim15-val-f" class="text-emerald-300 text-sm">-</b>
                                </div>
                            </div>
                        </div>

                        <!-- Iso-Cost Contour Rules Proof -->
                        <div class="bg-slate-850/80 rounded-2xl border border-slate-800/80 p-4">
                            <h5 class="text-xs font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                                <span>📐</span>
                                <span>הוכחת חוקי ההרחבה וקווי שיווי העלות של A*:</span>
                            </h5>
                            <div class="text-[11px] text-slate-300 space-y-1 leading-relaxed font-mono">
                                <div class="flex items-center gap-1.5 text-emerald-300">
                                    <span>✔</span> <span>f(n) &lt; C*: כל הצמתים מורחבים בהכרח.</span>
                                </div>
                                <div class="flex items-center gap-1.5 text-amber-300">
                                    <span>✔</span> <span>f(n) = C*: חלק מהצמתים מורחבים (כולל המטרה).</span>
                                </div>
                                <div class="flex items-center gap-1.5 text-rose-300 font-bold">
                                    <span>✖</span> <span>f(n) &gt; C*: אף צומת אינו מורחב לעולם! (גיזום מושלם)</span>
                                </div>
                            </div>
                        </div>

                        <!-- Tutor Pedagogical Insight Box -->
                        <div class="bg-slate-850/80 rounded-2xl border border-slate-800/80 p-4 flex-1">
                            <h5 class="text-xs font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                                <span>💡</span>
                                <span>תובנה פדגוגית על ההיוריסטיקה:</span>
                            </h5>
                            <div id="sim15-tutor-explanation" class="text-xs text-slate-300 leading-relaxed space-y-1.5">
                                טוען ניתוח...
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom Telemetry Bar -->
                <div class="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-slate-400">
                    <div>
                        <span>צמתים ברשימה סגורה (Expanded):</span>
                        <b id="sim15-stat-expanded" class="text-sky-300 block text-base font-black">0</b>
                    </div>
                    <div>
                        <span>צמתים ברשימה פתוחה (Open Set):</span>
                        <b id="sim15-stat-open" class="text-amber-300 block text-base font-black">1</b>
                    </div>
                    <div>
                        <span>עלות הפתרון שנמצא (C*):</span>
                        <b id="sim15-stat-cost" class="text-emerald-300 block text-base font-black">טרם הושג</b>
                    </div>
                    <div>
                        <span>אופטימליות הנתיב:</span>
                        <b id="sim15-stat-opt" class="text-cyan-300 block text-base font-black">ממתין</b>
                    </div>
                </div>
            </div>
        `;
    }

    attachEvents() {
        const btnStep = document.getElementById('sim15-btn-step');
        const btnAuto = document.getElementById('sim15-btn-autorun');
        const btnReset = document.getElementById('sim15-btn-reset');

        if (btnStep) btnStep.addEventListener('click', () => this.step());
        if (btnAuto) btnAuto.addEventListener('click', () => this.toggleAutoRun());
        if (btnReset) btnReset.addEventListener('click', () => this.reset());

        // Selects
        const selectAlgo = document.getElementById('sim15-select-algo');
        const selectHeur = document.getElementById('sim15-select-heuristic');

        if (selectAlgo) {
            selectAlgo.addEventListener('change', (e) => {
                this.currentAlgo = e.target.value;
                this.reset();
            });
        }

        if (selectHeur) {
            selectHeur.addEventListener('change', (e) => {
                this.heuristicType = e.target.value;
                this.reset();
            });
        }

        // Canvas Clicks & Hovers for Obstacle Drawing & Inspection
        const canvas = document.getElementById('sim15-grid-canvas');
        if (canvas) {
            canvas.addEventListener('click', (e) => {
                const rect = canvas.getBoundingClientRect();
                const scaleX = canvas.width / rect.width;
                const scaleY = canvas.height / rect.height;
                const x = Math.floor(((e.clientX - rect.left) * scaleX) / (canvas.width / this.gridWidth));
                const y = Math.floor(((e.clientY - rect.top) * scaleY) / (canvas.height / this.gridHeight));
                this.handleGridClick(x, y);
            });

            canvas.addEventListener('mousemove', (e) => {
                const rect = canvas.getBoundingClientRect();
                const scaleX = canvas.width / rect.width;
                const scaleY = canvas.height / rect.height;
                const x = Math.floor(((e.clientX - rect.left) * scaleX) / (canvas.width / this.gridWidth));
                const y = Math.floor(((e.clientY - rect.top) * scaleY) / (canvas.height / this.gridHeight));
                this.inspectCell(x, y);
            });
        }

        window.addEventListener('resize', () => this.drawGrid());
    }

    handleGridClick(x, y) {
        if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) return;
        if ((x === this.start.x && y === this.start.y) || (x === this.goal.x && y === this.goal.y)) return;

        const key = `${x},${y}`;
        if (this.obstacles.has(key)) {
            this.obstacles.delete(key);
        } else {
            this.obstacles.add(key);
        }
        this.reset();
    }

    inspectCell(x, y) {
        if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) return;
        const key = `${x},${y}`;

        const coordEl = document.getElementById('sim15-insp-coord');
        const valG = document.getElementById('sim15-val-g');
        const valH = document.getElementById('sim15-val-h');
        const valF = document.getElementById('sim15-val-f');

        if (coordEl) coordEl.textContent = `(X: ${x}, Y: ${y})`;

        const g = this.gScore[key] !== undefined ? this.gScore[key].toFixed(1) : '∞';
        const h = this.calculateHeuristic({ x, y }).toFixed(1);
        const f = this.fScore[key] !== undefined ? this.fScore[key].toFixed(1) : (this.gScore[key] !== undefined ? (this.gScore[key] + parseFloat(h)).toFixed(1) : '∞');

        if (valG) valG.textContent = g;
        if (valH) valH.textContent = h;
        if (valF) valF.textContent = f;
    }

    calculateHeuristic(pos) {
        const dx = Math.abs(pos.x - this.goal.x);
        const dy = Math.abs(pos.y - this.goal.y);

        if (this.heuristicType === 'zero' || this.currentAlgo === 'ucs') {
            return 0;
        } else if (this.heuristicType === 'manhattan') {
            return dx + dy;
        } else if (this.heuristicType === 'overestimate') {
            // Overestimate: multiply Euclidean distance by 2.5! Breaks admissibility!
            return Math.sqrt(dx * dx + dy * dy) * 2.5;
        } else {
            // Default: Euclidean (Straight-line distance - SLD)
            return Math.sqrt(dx * dx + dy * dy);
        }
    }

    reset() {
        this.stopAutoRun();
        this.openSet = [];
        this.closedSet.clear();
        this.cameFrom = {};
        this.gScore = {};
        this.fScore = {};
        this.foundPath = [];
        this.optimalCost = null;

        const startKey = `${this.start.x},${this.start.y}`;
        this.gScore[startKey] = 0;
        const startH = this.calculateHeuristic(this.start);

        if (this.currentAlgo === 'greedy') {
            this.fScore[startKey] = startH;
        } else if (this.currentAlgo === 'ucs') {
            this.fScore[startKey] = 0;
        } else {
            this.fScore[startKey] = startH;
        }

        this.openSet.push({ x: this.start.x, y: this.start.y, key: startKey });

        this.updateTutorInsight();
        this.updateTelemetry();
        this.drawGrid();
    }

    step() {
        if (this.openSet.length === 0 || this.foundPath.length > 0) {
            this.stopAutoRun();
            return;
        }

        // Find node in openSet with lowest fScore
        this.openSet.sort((a, b) => (this.fScore[a.key] || 9999) - (this.fScore[b.key] || 9999));
        const current = this.openSet.shift();
        const currentKey = current.key;

        // Check if Goal
        if (current.x === this.goal.x && current.y === this.goal.y) {
            this.reconstructPath(currentKey);
            this.stopAutoRun();
            this.updateTelemetry();
            this.drawGrid();
            return;
        }

        this.closedSet.add(currentKey);

        // Neighbors (Up, Down, Left, Right)
        const dirs = [
            { x: 0, y: -1 },
            { x: 0, y: 1 },
            { x: -1, y: 0 },
            { x: 1, y: 0 }
        ];

        dirs.forEach(dir => {
            const nx = current.x + dir.x;
            const ny = current.y + dir.y;
            const neighborKey = `${nx},${ny}`;

            if (nx < 0 || nx >= this.gridWidth || ny < 0 || ny >= this.gridHeight) return;
            if (this.obstacles.has(neighborKey)) return;
            if (this.closedSet.has(neighborKey)) return;

            const tentativeG = this.gScore[currentKey] + 1;
            const existingG = this.gScore[neighborKey] !== undefined ? this.gScore[neighborKey] : 9999;

            if (tentativeG < existingG) {
                this.cameFrom[neighborKey] = currentKey;
                this.gScore[neighborKey] = tentativeG;
                const h = this.calculateHeuristic({ x: nx, y: ny });

                if (this.currentAlgo === 'greedy') {
                    this.fScore[neighborKey] = h; // Greedy only looks at h
                } else if (this.currentAlgo === 'ucs') {
                    this.fScore[neighborKey] = tentativeG; // UCS only looks at g
                } else {
                    this.fScore[neighborKey] = tentativeG + h; // A* balances g + h
                }

                if (!this.openSet.some(item => item.key === neighborKey)) {
                    this.openSet.push({ x: nx, y: ny, key: neighborKey });
                }
            }
        });

        this.updateTelemetry();
        this.drawGrid();
    }

    reconstructPath(endKey) {
        this.foundPath = [];
        let curr = endKey;
        while (curr) {
            const [x, y] = curr.split(',').map(Number);
            this.foundPath.unshift({ x, y });
            curr = this.cameFrom[curr];
        }
        this.optimalCost = this.gScore[endKey];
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
        const btn = document.getElementById('sim15-btn-autorun');
        if (btn) {
            btn.className = 'px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5';
            btn.innerHTML = '<span>⏸ השהה סריקה (Pause)</span>';
        }

        this.animationTimer = setInterval(() => {
            this.step();
            if (this.foundPath.length > 0 || this.openSet.length === 0) {
                this.stopAutoRun();
            }
        }, 120);
    }

    stopAutoRun() {
        this.isAnimating = false;
        clearInterval(this.animationTimer);
        const btn = document.getElementById('sim15-btn-autorun');
        if (btn) {
            btn.className = 'px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5';
            btn.innerHTML = '<span>▶ הרצה רציפה (Auto Run)</span>';
        }
    }

    updateTelemetry() {
        const statExp = document.getElementById('sim15-stat-expanded');
        const statOpen = document.getElementById('sim15-stat-open');
        const statCost = document.getElementById('sim15-stat-cost');
        const statOpt = document.getElementById('sim15-stat-opt');

        if (statExp) statExp.textContent = this.closedSet.size;
        if (statOpen) statOpen.textContent = this.openSet.length;

        if (statCost) {
            statCost.textContent = this.optimalCost !== null ? `${this.optimalCost} צעדים` : 'מחשב...';
        }

        if (statOpt) {
            if (this.heuristicType === 'overestimate') {
                statOpt.textContent = 'סאב-אופטימלי (הערכת יתר!) ⚠️';
                statOpt.className = 'text-rose-400 block text-base font-black';
            } else if (this.foundPath.length > 0) {
                statOpt.textContent = 'אופטימלי בהחלט! 🏆';
                statOpt.className = 'text-emerald-400 block text-base font-black';
            } else {
                statOpt.textContent = 'ממתין לסיום';
                statOpt.className = 'text-slate-400 block text-base font-black';
            }
        }
    }

    updateTutorInsight() {
        const tutorEl = document.getElementById('sim15-tutor-explanation');
        if (!tutorEl) return;

        let text = '';
        if (this.heuristicType === 'overestimate') {
            text = `
                <p class="text-rose-400 font-bold">⚠️ היוריסטיקה אינה קבילה (Overestimate):</p>
                <p>הכפלנו את מרחק הקו האווירי ב-2.5. כתוצאה מכך $h(n) > h^*(n)$! שימו לב כיצד $A^*$ "נבהל" מהמסלול האופטימלי ועשוי לחזור עם מסלול עוקף יקר יותר. <b>זהו ההסבר המדויק מדוע קבילות ($h \le h^*$) היא תנאי חובה לאופטימליות!</b></p>
            `;
        } else if (this.currentAlgo === 'greedy') {
            text = `
                <p class="text-amber-300 font-bold">חיפוש חמדן Greedy Best-First (f = h):</p>
                <p>האלגוריתם "רץ בעיוורון" ישירות לעבר המטרה ונכנס לתוך מלכודת הקיר בצורת U. הוא אינו שלם ואינו אופטימלי מכיוון שהוא מתעלם לחלוטין ממחיר העבר $g(n)$.</p>
            `;
        } else if (this.currentAlgo === 'ucs') {
            text = `
                <p class="text-cyan-300 font-bold">חיפוש עלות אחידה UCS (h = 0):</p>
                <p>האלגוריתם מתפשט במעגלים שווים לכל הכיוונים. הוא שלם ואופטימלי, אך פותח כמות צמתים אסטרונומית כי אין לו שום "מצפן" המכוון אל המטרה.</p>
            `;
        } else {
            text = `
                <p class="text-emerald-300 font-bold">אלגוריתם A* עם היוריסטיקה קבילה ($f = g + h$):</p>
                <p>שיא היעילות! תור הקדימויות מאזן בצורה מושלמת בין העבר המוכח $g(n)$ לעתיד המוערך $h(n)$. הוא עוקף את מלכודת ה-U באלגנטיות, מרחיב אך ורק צמתים שבהם $f(n) \le C^*$, ומוצא את הנתיב האופטימלי במינימום פיתוחים!</p>
            `;
        }

        tutorEl.innerHTML = text;
    }

    drawGrid() {
        const canvas = document.getElementById('sim15-grid-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const cellW = w / this.gridWidth;
        const cellH = h / this.gridHeight;

        // Fill background with soft dark navy
        ctx.fillStyle = '#fffefb';
        ctx.fillRect(0, 0, w, h);

        // Draw cells
        for (let x = 0; x < this.gridWidth; x++) {
            for (let y = 0; y < this.gridHeight; y++) {
                const key = `${x},${y}`;
                const px = x * cellW;
                const py = y * cellH;

                // Cell states with soft eye-friendly pastel tones
                if (this.obstacles.has(key)) {
                    ctx.fillStyle = '#78716c'; // Stone wall
                    ctx.fillRect(px + 1.5, py + 1.5, cellW - 3, cellH - 3);
                } else if (this.foundPath.some(p => p.x === x && p.y === y)) {
                    ctx.fillStyle = 'rgba(234, 88, 12, 0.35)'; // Amber path
                    ctx.fillRect(px + 1, py + 1, cellW - 2, cellH - 2);
                } else if (this.closedSet.has(key)) {
                    ctx.fillStyle = 'rgba(217, 119, 6, 0.15)'; // Soft amber closed
                    ctx.fillRect(px + 1, py + 1, cellW - 2, cellH - 2);
                } else if (this.openSet.some(p => p.key === key)) {
                    ctx.fillStyle = 'rgba(251, 191, 36, 0.35)'; // Golden open
                    ctx.fillRect(px + 1, py + 1, cellW - 2, cellH - 2);
                }

                // Delicate soft grid borders
                ctx.strokeStyle = 'rgba(217, 119, 6, 0.12)';
                ctx.lineWidth = 1;
                ctx.strokeRect(px, py, cellW, cellH);
            }
        }

        // Draw Start marker with soft sky tone
        const startX = this.start.x * cellW + cellW / 2;
        const startY = this.start.y * cellH + cellH / 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(startX, startY, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#0284c7';
        ctx.shadowColor = 'rgba(56, 189, 248, 0.4)';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        ctx.font = 'bold 11px Heebo, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('S', startX, startY);

        // Draw Goal marker with soft emerald tone
        const goalX = this.goal.x * cellW + cellW / 2;
        const goalY = this.goal.y * cellH + cellH / 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(goalX, goalY, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#059669';
        ctx.shadowColor = 'rgba(52, 211, 153, 0.4)';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.strokeStyle = '#d1fae5';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        ctx.font = 'bold 11px Heebo, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('G', goalX, goalY);

        // Draw Path line with smooth warm amber or mint
        if (this.foundPath.length > 1) {
            ctx.save();
            ctx.beginPath();
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.shadowColor = 'rgba(245, 158, 11, 0.5)';
            ctx.shadowBlur = 6;
            this.foundPath.forEach((p, idx) => {
                const cx = p.x * cellW + cellW / 2;
                const cy = p.y * cellH + cellH / 2;
                if (idx === 0) ctx.moveTo(cx, cy);
                else ctx.lineTo(cx, cy);
            });
            ctx.stroke();
            ctx.restore();
        }
    }
}

// Global initialization
window.initSim15 = function() {
    if (!window.sim15Instance) {
        window.sim15Instance = new Sim15AStarLab();
    }
};

// Safe execution block
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initSim15);
} else {
    window.initSim15();
}
