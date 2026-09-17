/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 2: חיפוש מיודע, עקביות וחיפוש מקומי
 * סימולציה 2.3: מעבדת היוריסטיקות - לוח 8x8 ובעיית 6 החצים
 * (ניתוח קבילות, אפקט האדווה ודוגמאות נגדיות להערכת יתר)
 * 
 * עיצוב יוקרתי חם בגווני זהב-ענבר התואם לסיידבר (Golden-Amber Theme)
 * =========================================================================
 */

class Sim23HeuristicsLab {
    constructor() {
        this.containerId = 'sim-2-3-canvas-container';
        this.container = null;
        this.activeMode = 'board'; // 'board' or 'arrows'
        this.isAnimating = false;
        this.animTimer = null;

        // Board 8x8 State (0 = White, 1 = Black)
        this.boardSize = 8;
        this.board = [];
        this.initBoard();

        // 6 Arrows State (1 = Right, 0 = Left)
        this.arrows = [1, 1, 1, 0, 0, 0]; // 111000
        this.arrowsTarget = [1, 0, 1, 0, 1, 0]; // 101010

        // Board metrics
        this.totalCostSpent = 0;
        this.flipHistory = [];

        this.init();
    }

    init() {
        this.container = document.getElementById(this.containerId);
        if (!this.container) return;

        this.renderUI();
        this.renderBoard();
        this.renderArrows();
        this.updateBoardMetrics();
    }

    initBoard() {
        this.board = [];
        for (let r = 0; r < this.boardSize; r++) {
            const row = [];
            for (let c = 0; c < this.boardSize; c++) {
                // Alternating pattern with some clusters
                row.push((r + c) % 2 === 0 ? 1 : 0);
            }
            this.board.push(row);
        }
        this.totalCostSpent = 0;
        this.flipHistory = [];
    }

    renderUI() {
        this.container.innerHTML = `
            <div class="p-4 md:p-6 rounded-3xl bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-900 shadow-2xl border-2 border-stone-700/80" dir="rtl">
                <!-- Header & Mode Tabs -->
                <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/70">
                    <div>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100/90 text-amber-900 border border-amber-300/80">מעבדת חקר יוריסטיקות</span>
                        <h3 class="text-lg md:text-xl font-black text-stone-900 mt-1">בחינת קבילות: לוח 8x8 ובעיית החצים</h3>
                    </div>

                    <div class="flex items-center gap-2 bg-amber-100/70 p-1.5 rounded-xl border border-amber-200/80 text-xs">
                        <button id="sim-2-3-btn-mode-board" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow">
                            משחק לוח 8x8 (2⁶⁴ מצבים)
                        </button>
                        <button id="sim-2-3-btn-mode-arrows" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-transparent text-stone-700 hover:text-stone-950">
                            בעיית 6 החצים (111000)
                        </button>
                    </div>
                </div>

                <!-- BOARD MODE WRAPPER -->
                <div id="sim-2-3-board-section" class="my-4">
                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <!-- Left: 8x8 Interactive Grid (7 cols) -->
                        <div class="lg:col-span-7 flex flex-col items-center">
                            <!-- Board Wrapper -->
                            <div class="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200/90 shadow-sm flex flex-col items-center">
                                <div class="flex justify-between w-full text-[11px] text-stone-600 px-6 mb-1 font-mono font-medium">
                                    <span>עמודה 1</span>
                                    <span>עמודות 2-7</span>
                                    <span>עמודה 8 (עלות 8 ללבן)</span>
                                </div>
                                <div id="sim-2-3-grid-container" class="grid grid-cols-8 gap-1 p-1.5 bg-[#fefaf0] rounded-xl border border-amber-200/80 shadow-inner">
                                    <!-- 64 cells dynamically rendered -->
                                </div>
                                <div class="flex justify-between w-full text-[11px] text-stone-600 px-6 mt-1 font-mono font-medium">
                                    <span>שורה 1 (עלות 1 לשחור)</span>
                                    <span>שורה 8 (עלות 8 לשחור)</span>
                                </div>
                            </div>

                            <!-- Quick Preset Actions -->
                            <div class="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs">
                                <button id="sim-2-3-btn-counterexample" class="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 font-bold transition-all shadow-sm cursor-pointer">
                                    🎯 טען דוגמה נגדית (אי מבודד)
                                </button>
                                <button id="sim-2-3-btn-minority" class="px-3 py-1.5 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-900 border border-blue-300 font-bold transition-all shadow-sm cursor-pointer">
                                    ♟️ סמן משבצות מיעוט (הוכחת עומק ≤ 32)
                                </button>
                                <button id="sim-2-3-btn-mono-goal" class="px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300 font-bold transition-all shadow-sm cursor-pointer">
                                    ✨ פתור ללוח שחור אחיד
                                </button>
                            </div>
                        </div>

                        <!-- Right: Pedagogical Metrics & Heuristics Breakdown (5 cols) -->
                        <div class="lg:col-span-5 flex flex-col gap-3">
                            <!-- Live Heuristic Breakdown Card -->
                            <div class="p-4 rounded-2xl bg-[#fffdfa] border border-amber-200/90 shadow-sm">
                                <h4 class="text-xs font-bold text-stone-800 mb-2 flex items-center justify-between">
                                    <span>חישוב היוריסטיקת השכנות המוצעת:</span>
                                    <span id="sim-2-3-h-badge" class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-100 text-rose-800 border border-rose-300">
                                        אינה קבילה!
                                    </span>
                                </h4>
                                <div class="p-2.5 bg-amber-50/90 rounded-xl font-mono text-xs text-center border border-amber-200/80 text-amber-900 font-bold">
                                    h(n) = Σ (2 - x_ij) עבור x_ij &lt; 2
                                </div>
                                <div class="grid grid-cols-2 gap-2 my-2 text-center text-xs">
                                    <div class="p-2 rounded-xl bg-amber-50/60 border border-amber-200/70">
                                        <span class="text-stone-600 text-[10px] block">ציון היוריסטי h(n)</span>
                                        <span id="sim-2-3-val-h" class="text-base font-black text-amber-800 font-mono">0</span>
                                    </div>
                                    <div class="p-2 rounded-xl bg-amber-50/60 border border-amber-200/70">
                                        <span class="text-stone-600 text-[10px] block">עלות אמיתית משוערת h*(n)</span>
                                        <span id="sim-2-3-val-hstar" class="text-base font-black text-emerald-700 font-mono">0</span>
                                    </div>
                                </div>
                                <p id="sim-2-3-admissibility-feedback" class="text-[11px] text-stone-700 leading-relaxed">
                                    טוען ניתוח קבילות...
                                </p>
                            </div>

                            <!-- Game Rules & Cost Model -->
                            <div class="p-4 rounded-2xl bg-[#fffdfa] border border-amber-200/90 shadow-sm text-xs space-y-2">
                                <span class="font-bold text-amber-900 block">מודל העלויות בלוח:</span>
                                <div class="p-2.5 rounded-xl bg-amber-50/70 font-mono text-[11px] space-y-1 text-stone-800 border border-amber-200/70">
                                    <div>• לבן ← שחור: <b class="text-blue-700">עלות = מספר שורה (i)</b></div>
                                    <div>• שחור ← לבן: <b class="text-amber-800">עלות = מספר עמודה (j)</b></div>
                                    <div>• סך עלות מצטברת שהושקעה: <b class="text-emerald-700 font-bold" id="sim-2-3-spent-cost">0</b></div>
                                </div>
                                <div class="p-2.5 rounded-xl bg-blue-50/80 border border-blue-200 text-[11px] text-blue-950 leading-relaxed">
                                    <b>מבחן המטרה:</b> כל משבצת חייבת להחזיק לפחות 2 שכנות באותו הצבע שלה (משבצות שאינן עומדות בתנאי מסומנות באדום).
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- ARROWS MODE WRAPPER (Hidden by default) -->
                <div id="sim-2-3-arrows-section" class="my-4 hidden">
                    <div class="p-6 bg-[#fffdfa] rounded-2xl border border-amber-200/90 shadow-sm text-center">
                        <span class="text-xs text-amber-800 font-mono font-bold block mb-2">בעיית ששת החצים: 111000 ← 101010</span>
                        <h4 class="text-base font-black text-stone-900 mb-4">הפיכת זוגות סמוכים (b=5) מול היוריסטיקת שגיאות</h4>

                        <!-- Arrows Render Strip -->
                        <div class="flex items-center justify-center gap-3 my-6">
                            <div id="sim-2-3-arrows-display" class="flex gap-2 p-3 bg-amber-50/70 rounded-2xl border border-amber-200/80 shadow-inner">
                                <!-- 6 arrows -->
                            </div>
                        </div>

                        <!-- Target Comparison Strip -->
                        <div class="flex items-center justify-center gap-4 text-xs font-mono mb-6">
                            <span class="text-stone-600 font-semibold">מצב יעד רצוי:</span>
                            <span class="text-emerald-700 font-bold tracking-widest text-sm">[ ▶ ◀ ▶ ◀ ▶ ◀ ] (101010)</span>
                        </div>

                        <!-- 5 Pair Flip Buttons -->
                        <div class="flex flex-wrap items-center justify-center gap-2 mb-4">
                            <span class="text-xs text-stone-600 font-semibold w-full block mb-1">בחר זוג סמוך להיפוך כיוון (עלות 1):</span>
                            <button class="sim-2-3-flip-arrow-btn px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300/80 text-xs font-mono font-bold transition-all shadow-sm cursor-pointer" data-pair="0">הפוך זוג 1-2</button>
                            <button class="sim-2-3-flip-arrow-btn px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300/80 text-xs font-mono font-bold transition-all shadow-sm cursor-pointer" data-pair="1">הפוך זוג 2-3</button>
                            <button class="sim-2-3-flip-arrow-btn px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300/80 text-xs font-mono font-bold transition-all shadow-sm cursor-pointer" data-pair="2">הפוך זוג 3-4</button>
                            <button class="sim-2-3-flip-arrow-btn px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300/80 text-xs font-mono font-bold transition-all shadow-sm cursor-pointer" data-pair="3">הפוך זוג 4-5</button>
                            <button class="sim-2-3-flip-arrow-btn px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300/80 text-xs font-mono font-bold transition-all shadow-sm cursor-pointer" data-pair="4">הפוך זוג 5-6</button>
                        </div>

                        <!-- Arrows Insight Box -->
                        <div class="max-w-xl mx-auto p-3.5 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-stone-800 text-right leading-relaxed">
                            <b class="text-amber-900 block mb-1">למה ספירת חצים שגויים אינה קבילה?</b>
                            אם יש 2 חצים שגויים הסמוכים זה לזה (למשל במקומות 3-4), היוריסטיקת שגיאות סופרת <span class="font-mono text-rose-700 font-bold">h = 2</span>.
                            אבל בפעולה אחת בודדת (היפוך זוג 3-4) שעלותה 1 אנו מתקנים את שניהם יחד! כלומר העלות האמיתית היא <span class="font-mono text-emerald-700 font-bold">C* = 1</span>.
                            מכיוון ש-h(n) &gt; C*(n), ההיוריסטיקה מעריכה הערכת יתר ולכן <b>פסולה לחלוטין משימוש ב-A*</b>!
                        </div>
                    </div>
                </div>

                <!-- Footer Bar -->
                <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-amber-200/70">
                    <button id="sim-2-3-btn-autorun" class="px-4 py-2 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer">
                        <span>▶</span>
                        <span>הרצה אוטומטית (סיור פדגוגי)</span>
                    </button>
                    <button id="sim-2-3-btn-reset" class="px-4 py-2 rounded-xl font-bold text-xs bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 font-bold transition-colors cursor-pointer shadow-sm">
                        <span>איפוס לוח ומדדים</span>
                    </button>
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        const btnBoard = document.getElementById('sim-2-3-btn-mode-board');
        const btnArrows = document.getElementById('sim-2-3-btn-mode-arrows');
        const boardSec = document.getElementById('sim-2-3-board-section');
        const arrowsSec = document.getElementById('sim-2-3-arrows-section');

        btnBoard?.addEventListener('click', () => {
            this.activeMode = 'board';
            btnBoard.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow';
            btnArrows.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-transparent text-stone-700 hover:text-stone-950';
            boardSec?.classList.remove('hidden');
            arrowsSec?.classList.add('hidden');
        });

        btnArrows?.addEventListener('click', () => {
            this.activeMode = 'arrows';
            btnArrows.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow';
            btnBoard.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-transparent text-stone-700 hover:text-stone-950';
            arrowsSec?.classList.remove('hidden');
            boardSec?.classList.add('hidden');
            this.renderArrows();
        });

        document.getElementById('sim-2-3-btn-counterexample')?.addEventListener('click', () => {
            this.setupCounterexample();
        });

        document.getElementById('sim-2-3-btn-minority')?.addEventListener('click', () => {
            this.highlightMinorityCells();
        });

        document.getElementById('sim-2-3-btn-mono-goal')?.addEventListener('click', () => {
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    this.board[r][c] = 1;
                }
            }
            this.renderBoard();
            this.updateBoardMetrics();
        });

        document.querySelectorAll('.sim-2-3-flip-arrow-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pairIdx = parseInt(e.target.dataset.pair);
                this.flipArrowPair(pairIdx);
            });
        });

        document.getElementById('sim-2-3-btn-autorun')?.addEventListener('click', () => this.runAutoTour());
        document.getElementById('sim-2-3-btn-reset')?.addEventListener('click', () => {
            this.initBoard();
            this.arrows = [1, 1, 1, 0, 0, 0];
            this.renderBoard();
            this.renderArrows();
            this.updateBoardMetrics();
        });
    }

    renderBoard() {
        const grid = document.getElementById('sim-2-3-grid-container');
        if (!grid) return;
        grid.innerHTML = '';

        for (let r = 0; r < this.boardSize; r++) {
            for (let c = 0; c < this.boardSize; c++) {
                const val = this.board[r][c]; // 0 = white, 1 = black
                const sameNeighbors = this.countSameNeighbors(r, c);
                const isViolating = sameNeighbors < 2;

                const cell = document.createElement('div');
                cell.className = `w-7 h-7 sm:w-8 sm:h-8 rounded flex items-center justify-center font-mono text-[10px] font-bold cursor-pointer transition-all duration-200 select-none shadow-sm ${
                    val === 1 ? 'bg-stone-900 text-amber-200 border border-stone-700' : 'bg-white text-stone-900 border border-amber-200'
                } ${isViolating ? 'ring-2 ring-rose-500 ring-offset-1 ring-offset-amber-50' : ''}`;

                cell.title = `משבצת (${r+1},${c+1}) | צבע: ${val ? 'שחור' : 'לבן'} | שכנות זהות: ${sameNeighbors}/4 | עלות היפוך: ${val ? c+1 : r+1}`;
                cell.textContent = sameNeighbors;

                cell.addEventListener('click', () => this.flipCell(r, c));
                grid.appendChild(cell);
            }
        }
    }

    countSameNeighbors(r, c) {
        const val = this.board[r][c];
        let count = 0;
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        dirs.forEach(([dr, dc]) => {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < this.boardSize && nc >= 0 && nc < this.boardSize) {
                if (this.board[nr][nc] === val) count++;
            }
        });
        return count;
    }

    flipCell(r, c) {
        const oldVal = this.board[r][c];
        const cost = oldVal === 1 ? (c + 1) : (r + 1); // 1->0 costs col (j), 0->1 costs row (i)
        this.board[r][c] = oldVal === 1 ? 0 : 1;
        this.totalCostSpent += cost;
        this.renderBoard();
        this.updateBoardMetrics();
    }

    updateBoardMetrics() {
        // Calculate proposed heuristic: sum of (2 - x_ij) for all x_ij < 2
        let hValue = 0;
        let violatingCount = 0;
        let whiteCount = 0;
        let blackCount = 0;

        for (let r = 0; r < this.boardSize; r++) {
            for (let c = 0; c < this.boardSize; c++) {
                if (this.board[r][c] === 1) blackCount++;
                else whiteCount++;

                const count = this.countSameNeighbors(r, c);
                if (count < 2) {
                    violatingCount++;
                    hValue += (2 - count);
                }
            }
        }

        const valH = document.getElementById('sim-2-3-val-h');
        const valHStar = document.getElementById('sim-2-3-val-hstar');
        const feedback = document.getElementById('sim-2-3-admissibility-feedback');
        const spentEl = document.getElementById('sim-2-3-spent-cost');
        const badge = document.getElementById('sim-2-3-h-badge');

        if (valH) valH.textContent = hValue;
        if (spentEl) spentEl.textContent = this.totalCostSpent;

        // In monochromatic board, violatingCount === 0 (goal reached)
        if (violatingCount === 0) {
            if (valHStar) valHStar.textContent = '0 (הגענו למטרה!)';
            if (badge) {
                badge.className = 'px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-300';
                badge.textContent = 'מצב מטרה חוקי! ✓';
            }
            if (feedback) feedback.innerHTML = '<span class="text-emerald-700 font-bold">כל משבצת מחזיקה לפחות 2 שכנות באותו צבע! הושג מצב מטרה חוקי.</span>';
        } else {
            // Check counterexample conditions
            if (whiteCount === 1 && this.board[0][3] === 0) {
                // Isolated white island in row 1
                if (valHStar) valHStar.textContent = '1 (היפוך בודד בשורה 1)';
                if (badge) {
                    badge.className = 'px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-100 text-rose-800 border border-rose-300 animate-pulse';
                    badge.textContent = 'כשל קבילות ודאי! h > h*';
                }
                if (feedback) {
                    feedback.innerHTML = `<span class="text-rose-700 font-bold">הוכחה מתמטית לאי-קבילות:</span> היוריסטיקה מעריכה <span class="font-mono text-amber-800 font-bold">h = ${hValue}</span>, אך היפוך המשבצת הלבנה לשחורה דורש פעולה אחת בעלות <span class="font-mono text-emerald-700 font-bold">1</span> בלבד (שורה 1)! מכיוון ש-${hValue} > 1, היוריסטיקה מעריכה הערכת יתר ואינה קבילה.`;
                }
            } else {
                if (valHStar) valHStar.textContent = `≤ ${Math.min(whiteCount, blackCount)}`;
                if (badge) {
                    badge.className = 'px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-100 text-rose-800 border border-rose-300';
                    badge.textContent = 'אינה קבילה!';
                }
                if (feedback) {
                    feedback.innerHTML = `נמצאו ${violatingCount} משבצות ללא 2 שכנות זהות. לבנות: ${whiteCount}, שחורות: ${blackCount}. משבצות המיעוט (${Math.min(whiteCount, blackCount)}) מבטיחות הגעה למטרה בעומק של לכל היותר 32 היפוכים!`;
                }
            }
        }
    }

    setupCounterexample() {
        // Create an isolated white cell at row 0, col 3 surrounded entirely by blacks
        for (let r = 0; r < this.boardSize; r++) {
            for (let c = 0; c < this.boardSize; c++) {
                this.board[r][c] = 1; // all black
            }
        }
        this.board[0][3] = 0; // single white cell at row 1, col 4
        this.totalCostSpent = 0;
        this.renderBoard();
        this.updateBoardMetrics();
    }

    highlightMinorityCells() {
        let whiteCount = 0;
        let blackCount = 0;
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.board[r][c] === 1) blackCount++;
                else whiteCount++;
            }
        }
        const minorityVal = whiteCount <= blackCount ? 0 : 1;
        const minorityCount = Math.min(whiteCount, blackCount);

        const cells = document.querySelectorAll('#sim-2-3-grid-container > div');
        cells.forEach((cell, idx) => {
            const r = Math.floor(idx / 8);
            const c = idx % 8;
            if (this.board[r][c] === minorityVal) {
                cell.classList.add('scale-110', 'bg-amber-400', 'text-stone-950', 'ring-2', 'ring-amber-600', 'z-10');
            }
        });

        const feedback = document.getElementById('sim-2-3-admissibility-feedback');
        if (feedback) {
            feedback.innerHTML = `<span class="text-amber-800 font-bold">סומנו ${minorityCount} משבצות מיעוט (צהוב):</span> היפוך כל המשבצות המסומנות ייקח לכל היותר ${minorityCount} צעדים ויביא את הלוח כולו לצבע אחיד (מצב מטרה מובטח בעומק ≤ 32)!`;
        }
    }

    // -------------------------------------------------------------
    // ARROWS LOGIC
    // -------------------------------------------------------------
    renderArrows() {
        const display = document.getElementById('sim-2-3-arrows-display');
        if (!display) return;
        display.innerHTML = '';

        this.arrows.forEach((dir, idx) => {
            const isMatch = (dir === this.arrowsTarget[idx]);
            const el = document.createElement('div');
            el.className = `w-10 h-12 rounded-xl flex items-center justify-center text-xl font-bold border transition-all ${
                isMatch ? 'bg-emerald-100 border-emerald-400 text-emerald-800 shadow-sm' : 'bg-rose-100 border-rose-400 text-rose-800 animate-pulse shadow-sm'
            }`;
            el.textContent = dir === 1 ? '▶' : '◀';
            el.title = `חץ ${idx + 1}: ${dir === 1 ? 'ימינה (1)' : 'שמאלה (0)'} | יעד: ${this.arrowsTarget[idx] === 1 ? 'ימינה' : 'שמאלה'}`;
            display.appendChild(el);
        });
    }

    flipArrowPair(startIdx) {
        if (startIdx >= 0 && startIdx < 5) {
            this.arrows[startIdx] = this.arrows[startIdx] === 1 ? 0 : 1;
            this.arrows[startIdx + 1] = this.arrows[startIdx + 1] === 1 ? 0 : 1;
            this.renderArrows();
        }
    }

    runAutoTour() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        const btnAuto = document.getElementById('sim-2-3-btn-autorun');
        if (btnAuto) btnAuto.innerHTML = '<span>⏸</span><span>מריץ סיור מודרך...</span>';

        // Step 1: Switch to board, setup counterexample
        this.setupCounterexample();

        this.animTimer = setTimeout(() => {
            // Step 2: Highlight ripple effect & minority
            this.highlightMinorityCells();

            this.animTimer = setTimeout(() => {
                // Step 3: Switch to arrows
                const btnArrows = document.getElementById('sim-2-3-btn-mode-arrows');
                btnArrows?.click();

                this.animTimer = setTimeout(() => {
                    this.isAnimating = false;
                    if (btnAuto) btnAuto.innerHTML = '<span>▶</span><span>הרצה אוטומטית</span>';
                }, 3000);
            }, 3000);
        }, 3000);
    }
}

// Global initialization function
window.initChap2Sim3 = function () {
    if (document.getElementById('sim-2-3-canvas-container')) {
        new Sim23HeuristicsLab();
    }
};

// CRITICAL: Execute initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap2Sim3);
} else {
    window.initChap2Sim3();
}
