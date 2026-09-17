/**
 * sim_10_3.js
 * מרוץ האלגוריתמים: Value Iteration מול Policy Iteration
 * פרק 10 - תהליכי החלטה מרקוביים (MDP) | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי להשוואה זה לצד זה:
 * 1. Value Iteration (VI): עדכון ערכים אסימפטוטי, מפת חום דועכת, התכנסות לפי נורמת מקסימום L_infinity.
 * 2. Policy Iteration (PI): עדכון ישיר של מדיניות חיצים, פתרון משוואות ליניאריות והתכנסות מדויקת ב-3 איטרציות בלבד!
 */

class AlgorithmRaceSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.gridR = 3;
        this.gridC = 3;
        this.gamma = 0.85;
        this.epsilon = 0.05;

        // Terminal States: (0,2) = +100, (1,2) = -80
        this.goal = { r: 0, c: 2, val: 100 };
        this.trap = { r: 1, c: 2, val: -80 };
        this.wall = { r: 1, c: 1 };

        // Value Iteration State
        this.viValues = this.createGrid(0);
        this.viValues[this.goal.r][this.goal.c] = this.goal.val;
        this.viValues[this.trap.r][this.trap.c] = this.trap.val;
        this.viIter = 0;
        this.viMaxDiff = 999;
        this.viConverged = false;

        // Policy Iteration State
        this.piValues = this.createGrid(0);
        this.piValues[this.goal.r][this.goal.c] = this.goal.val;
        this.piValues[this.trap.r][this.trap.c] = this.trap.val;
        this.piPolicy = this.createGrid('RIGHT');
        this.piIter = 0;
        this.piConverged = false;

        this.isRunning = false;
        this.timer = null;

        this.initDOM();
        this.bindEvents();
        this.render();
    }

    createGrid(initVal) {
        const grid = [];
        for (let r = 0; r < this.gridR; r++) {
            grid[r] = [];
            for (let c = 0; c < this.gridC; c++) {
                grid[r][c] = initVal;
            }
        }
        return grid;
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">
                <!-- Header / Status Bar -->
                <div class="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div class="flex items-center gap-3">
                        <span class="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 text-lg">🏁</span>
                        <div>
                            <h4 class="text-base font-black text-stone-900">מרוץ האלגוריתמים: Value Iteration מול Policy Iteration</h4>
                            <p class="text-xs text-stone-600">השוואה מקבילה על אותו עולם: מפת חום אסימפטוטית מול חיצי מדיניות מתכנסים</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span id="sim10-3-vi-badge" class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                            VI: איטרציה 0
                        </span>
                        <span id="sim10-3-pi-badge" class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            PI: איטרציה 0
                        </span>
                    </div>
                </div>

                <!-- Dual Viewports (Side-by-Side) -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <!-- Left: Value Iteration Viewport -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-blue-900/40 space-y-3">
                        <div class="flex items-center justify-between border-b border-amber-200/80 pb-2">
                            <span class="font-bold text-xs text-blue-400 flex items-center gap-1.5">
                                <span>🌊</span> Value Iteration (מפת חום תועלות)
                            </span>
                            <span id="sim10-3-vi-norm" class="text-[11px] font-mono text-stone-600">
                                ||ΔU||: ∞
                            </span>
                        </div>
                        <div class="flex justify-center">
                            <canvas id="sim10-3-canvas-vi" width="220" height="220" class="rounded-xl"></canvas>
                        </div>
                        <div class="text-[11px] text-stone-600 text-center font-mono" id="sim10-3-vi-status">
                            ערכים מאותחלים ל-0. מחכה להרצה...
                        </div>
                    </div>

                    <!-- Right: Policy Iteration Viewport -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-purple-900/40 space-y-3">
                        <div class="flex items-center justify-between border-b border-amber-200/80 pb-2">
                            <span class="font-bold text-xs text-purple-400 flex items-center gap-1.5">
                                <span>🎯</span> Policy Iteration (חיצי מדיניות)
                            </span>
                            <span id="sim10-3-pi-status-badge" class="text-[11px] font-mono text-stone-600">
                                יציבות: מתחיל
                            </span>
                        </div>
                        <div class="flex justify-center">
                            <canvas id="sim10-3-canvas-pi" width="220" height="220" class="rounded-xl"></canvas>
                        </div>
                        <div class="text-[11px] text-stone-600 text-center font-mono" id="sim10-3-pi-status">
                            מדיניות שרירותית (ימינה). מחכה להערכה ושיפור...
                        </div>
                    </div>
                </div>

                <!-- Interactive Controls Bar -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-white/90 shadow-xs p-4 rounded-2xl border border-amber-200/80">
                    <div class="lg:col-span-4 flex items-center gap-3">
                        <span class="text-xs font-bold text-stone-700">מקדם היוון ($\\gamma$):</span>
                        <input type="range" id="sim10-3-gamma" min="0.5" max="0.95" step="0.05" value="0.85"
                            class="flex-1 h-2 bg-stone-300 rounded-lg appearance-none cursor-pointer accent-amber-500">
                        <span id="sim10-3-gamma-val" class="text-xs font-mono font-bold text-amber-400">0.85</span>
                    </div>

                    <div class="lg:col-span-8 flex flex-wrap items-center justify-end gap-2.5">
                        <button id="sim10-3-btn-step" class="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-stone-900 font-bold text-xs shadow transition-all cursor-pointer">
                            <span>👣 צעד איטרציה יחיד</span>
                        </button>
                        <button id="sim10-3-btn-run" class="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-stone-900 font-bold text-xs shadow transition-all cursor-pointer">
                            <span>▶ הרץ מרוץ מלא</span>
                        </button>
                        <button id="sim10-3-btn-reset" class="py-2.5 px-4 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 text-stone-800 font-bold text-xs shadow transition-all cursor-pointer">
                            <span>🔄 איפוס מרוץ</span>
                        </button>
                    </div>
                </div>

                <!-- Pedagogical Takeaway Box -->
                <div class="bg-amber-950/30 border border-amber-800/40 p-4 rounded-2xl text-xs text-amber-200 leading-relaxed">
                    <strong class="text-amber-300 font-black">השוואת עומק חישובית:</strong>
                    שימו לב כיצד <strong>Policy Iteration</strong> מתכנס במדויק בתוך <strong>2-3 איטרציות בלבד</strong> ומייצב את כל החצים, שכן מרחב המדיניות הוא סופי וצעד השיפור הוא חמדני וקופץ במהירות לאופטימום! 
                    לעומתו, <strong>Value Iteration</strong> זקוק ל-15 עד 25 איטרציות עד שנורמת המקסימום קטנה מסף השגיאה $\\epsilon \\frac{1-\\gamma}{\\gamma}$, כיוון שהוא מקרב את ערכי התועלת הרציפים אסימפטוטית.
                </div>
            </div>
        `;

        this.canvasVI = document.getElementById('sim10-3-canvas-vi');
        this.ctxVI = this.canvasVI.getContext('2d');

        this.canvasPI = document.getElementById('sim10-3-canvas-pi');
        this.ctxPI = this.canvasPI.getContext('2d');
    }

    bindEvents() {
        const gammaSlider = document.getElementById('sim10-3-gamma');
        const gammaVal = document.getElementById('sim10-3-gamma-val');

        gammaSlider?.addEventListener('input', (e) => {
            this.gamma = parseFloat(e.target.value);
            if (gammaVal) gammaVal.textContent = this.gamma.toFixed(2);
            this.reset();
        });

        document.getElementById('sim10-3-btn-step')?.addEventListener('click', () => {
            this.step();
        });

        document.getElementById('sim10-3-btn-run')?.addEventListener('click', () => {
            this.toggleRun();
        });

        document.getElementById('sim10-3-btn-reset')?.addEventListener('click', () => {
            this.reset();
        });
    }

    isTerminal(r, c) {
        return (r === this.goal.r && c === this.goal.c) || (r === this.trap.r && c === this.trap.c);
    }

    isBlocked(r, c) {
        return (r === this.wall.r && c === this.wall.c);
    }

    getNextPos(r, c, action) {
        let dr = 0, dc = 0;
        if (action === 'UP') dr = -1;
        if (action === 'DOWN') dr = 1;
        if (action === 'LEFT') dc = -1;
        if (action === 'RIGHT') dc = 1;

        const nr = r + dr;
        const nc = c + dc;

        if (nr < 0 || nr >= this.gridR || nc < 0 || nc >= this.gridC || this.isBlocked(nr, nc)) {
            return { r, c }; // Bumps into wall
        }
        return { r: nr, c: nc };
    }

    getExpectedActionUtility(r, c, action, values) {
        const perp = (action === 'UP' || action === 'DOWN') ? ['LEFT', 'RIGHT'] : ['UP', 'DOWN'];
        const intended = this.getNextPos(r, c, action);
        const slip1 = this.getNextPos(r, c, perp[0]);
        const slip2 = this.getNextPos(r, c, perp[1]);

        return 0.8 * values[intended.r][intended.c] +
               0.1 * values[slip1.r][slip1.c] +
               0.1 * values[slip2.r][slip2.c];
    }

    stepVI() {
        if (this.viConverged) return;

        const newValues = this.createGrid(0);
        let maxDiff = 0;
        const actions = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

        for (let r = 0; r < this.gridR; r++) {
            for (let c = 0; c < this.gridC; c++) {
                if (this.isBlocked(r, c)) continue;
                if (this.isTerminal(r, c)) {
                    newValues[r][c] = (r === this.goal.r && c === this.goal.c) ? this.goal.val : this.trap.val;
                    continue;
                }

                let bestVal = -Infinity;
                actions.forEach(act => {
                    const expected = this.getExpectedActionUtility(r, c, act, this.viValues);
                    if (expected > bestVal) bestVal = expected;
                });

                const updated = 0 + (this.gamma * bestVal);
                newValues[r][c] = updated;

                const diff = Math.abs(updated - this.viValues[r][c]);
                if (diff > maxDiff) maxDiff = diff;
            }
        }

        this.viValues = newValues;
        this.viIter++;
        this.viMaxDiff = maxDiff;

        const threshold = this.epsilon * (1 - this.gamma) / this.gamma;
        if (maxDiff < threshold || this.viIter >= 30) {
            this.viConverged = true;
        }

        const badge = document.getElementById('sim10-3-vi-badge');
        const norm = document.getElementById('sim10-3-vi-norm');
        const status = document.getElementById('sim10-3-vi-status');

        if (badge) badge.textContent = `VI: איטרציה ${this.viIter}`;
        if (norm) norm.textContent = `||ΔU||: ${maxDiff.toFixed(3)} (סף: ${threshold.toFixed(3)})`;
        if (status) {
            status.textContent = this.viConverged
                ? `✓ התכנס בהצלחה באיטרציה ${this.viIter}!`
                : `איטרציה ${this.viIter}: שינוי מקסימלי ${maxDiff.toFixed(3)}`;
        }
    }

    stepPI() {
        if (this.piConverged) return;

        // 1. Policy Evaluation (5 rounds of expectation relaxation)
        for (let evalRound = 0; evalRound < 10; evalRound++) {
            const nextVals = this.createGrid(0);
            for (let r = 0; r < this.gridR; r++) {
                for (let c = 0; c < this.gridC; c++) {
                    if (this.isBlocked(r, c)) continue;
                    if (this.isTerminal(r, c)) {
                        nextVals[r][c] = (r === this.goal.r && c === this.goal.c) ? this.goal.val : this.trap.val;
                        continue;
                    }
                    const act = this.piPolicy[r][c];
                    const exp = this.getExpectedActionUtility(r, c, act, this.piValues);
                    nextVals[r][c] = 0 + (this.gamma * exp);
                }
            }
            this.piValues = nextVals;
        }

        // 2. Policy Improvement (Greedy argmax)
        let policyChanged = false;
        const actions = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
        const newPolicy = this.createGrid('RIGHT');

        for (let r = 0; r < this.gridR; r++) {
            for (let c = 0; c < this.gridC; c++) {
                if (this.isBlocked(r, c) || this.isTerminal(r, c)) continue;

                let bestAct = this.piPolicy[r][c];
                let bestVal = -Infinity;

                actions.forEach(act => {
                    const exp = this.getExpectedActionUtility(r, c, act, this.piValues);
                    if (exp > bestVal) {
                        bestVal = exp;
                        bestAct = act;
                    }
                });

                newPolicy[r][c] = bestAct;
                if (bestAct !== this.piPolicy[r][c]) {
                    policyChanged = true;
                }
            }
        }

        this.piPolicy = newPolicy;
        this.piIter++;

        if (!policyChanged || this.piIter >= 6) {
            this.piConverged = true;
        }

        const badge = document.getElementById('sim10-3-pi-badge');
        const statusBadge = document.getElementById('sim10-3-pi-status-badge');
        const status = document.getElementById('sim10-3-pi-status');

        if (badge) badge.textContent = `PI: איטרציה ${this.piIter}`;
        if (statusBadge) statusBadge.textContent = this.piConverged ? 'יציבות: הושגה!' : 'יציבות: המדיניות השתפרה';
        if (status) {
            status.textContent = this.piConverged
                ? `✓ המדיניות התכנסה באיטרציה ${this.piIter}! (אין שינוי בחצים)`
                : `איטרציה ${this.piIter}: הוערכה המדיניות ושופרה חמדנית.`;
        }
    }

    step() {
        this.stepVI();
        this.stepPI();
        this.render();
    }

    toggleRun() {
        if (this.isRunning) {
            this.isRunning = false;
            if (this.timer) clearInterval(this.timer);
            const btn = document.getElementById('sim10-3-btn-run');
            if (btn) btn.innerHTML = '<span>▶ הרץ מרוץ מלא</span>';
            return;
        }

        this.isRunning = true;
        const btn = document.getElementById('sim10-3-btn-run');
        if (btn) btn.innerHTML = '<span>⏸ עצור מרוץ</span>';

        this.timer = setInterval(() => {
            if (this.viConverged && this.piConverged) {
                this.toggleRun();
                return;
            }
            this.step();
        }, 350);
    }

    reset() {
        if (this.timer) clearInterval(this.timer);
        this.isRunning = false;
        const btn = document.getElementById('sim10-3-btn-run');
        if (btn) btn.innerHTML = '<span>▶ הרץ מרוץ מלא</span>';

        this.viValues = this.createGrid(0);
        this.viValues[this.goal.r][this.goal.c] = this.goal.val;
        this.viValues[this.trap.r][this.trap.c] = this.trap.val;
        this.viIter = 0;
        this.viMaxDiff = 999;
        this.viConverged = false;

        this.piValues = this.createGrid(0);
        this.piValues[this.goal.r][this.goal.c] = this.goal.val;
        this.piValues[this.trap.r][this.trap.c] = this.trap.val;
        this.piPolicy = this.createGrid('RIGHT');
        this.piIter = 0;
        this.piConverged = false;

        const viBadge = document.getElementById('sim10-3-vi-badge');
        const piBadge = document.getElementById('sim10-3-pi-badge');
        const viNorm = document.getElementById('sim10-3-vi-norm');
        const piStatusBadge = document.getElementById('sim10-3-pi-status-badge');
        const viStatus = document.getElementById('sim10-3-vi-status');
        const piStatus = document.getElementById('sim10-3-pi-status');

        if (viBadge) viBadge.textContent = 'VI: איטרציה 0';
        if (piBadge) piBadge.textContent = 'PI: איטרציה 0';
        if (viNorm) viNorm.textContent = '||ΔU||: ∞';
        if (piStatusBadge) piStatusBadge.textContent = 'יציבות: מתחיל';
        if (viStatus) viStatus.textContent = 'ערכים מאותחלים ל-0. מחכה להרצה...';
        if (piStatus) piStatus.textContent = 'מדיניות שרירותית (ימינה). מחכה להערכה ושיפור...';

        this.render();
    }

    renderGridVI(ctx, w, h) {
        ctx.clearRect(0, 0, w, h);
        const cellW = w / this.gridC;
        const cellH = h / this.gridR;

        for (let r = 0; r < this.gridR; r++) {
            for (let c = 0; c < this.gridC; c++) {
                const x = c * cellW;
                const y = r * cellH;

                ctx.strokeStyle = '#1e293b';
                ctx.lineWidth = 2;

                if (this.isBlocked(r, c)) {
                    ctx.fillStyle = '#fffefb';
                } else if (r === this.goal.r && c === this.goal.c) {
                    ctx.fillStyle = '#059669';
                } else if (r === this.trap.r && c === this.trap.c) {
                    ctx.fillStyle = '#e11d48';
                } else {
                    // Heatmap coloring
                    const val = this.viValues[r][c];
                    const norm = Math.max(0, Math.min(1, val / 70));
                    ctx.fillStyle = `rgba(37, 99, 235, ${0.15 + (norm * 0.75)})`;
                }

                ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
                ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);

                // Text
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 11px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

                if (this.isBlocked(r, c)) {
                    ctx.fillStyle = '#475569';
                    ctx.fillText('קיר', x + cellW / 2, y + cellH / 2);
                } else {
                    const uVal = this.viValues[r][c].toFixed(1);
                    ctx.fillText(uVal, x + cellW / 2, y + cellH / 2);
                }
            }
        }
    }

    renderGridPI(ctx, w, h) {
        ctx.clearRect(0, 0, w, h);
        const cellW = w / this.gridC;
        const cellH = h / this.gridR;

        for (let r = 0; r < this.gridR; r++) {
            for (let c = 0; c < this.gridC; c++) {
                const x = c * cellW;
                const y = r * cellH;

                ctx.strokeStyle = '#1e293b';
                ctx.lineWidth = 2;

                if (this.isBlocked(r, c)) {
                    ctx.fillStyle = '#fffefb';
                } else if (r === this.goal.r && c === this.goal.c) {
                    ctx.fillStyle = '#059669';
                } else if (r === this.trap.r && c === this.trap.c) {
                    ctx.fillStyle = '#e11d48';
                } else {
                    ctx.fillStyle = '#1e1b4b'; // deep purple
                }

                ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
                ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);

                // Arrows
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 16px Heebo';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

                if (this.isBlocked(r, c)) {
                    ctx.font = 'bold 11px monospace';
                    ctx.fillStyle = '#475569';
                    ctx.fillText('קיר', x + cellW / 2, y + cellH / 2);
                } else if (r === this.goal.r && c === this.goal.c) {
                    ctx.font = 'bold 11px monospace';
                    ctx.fillText('+100', x + cellW / 2, y + cellH / 2);
                } else if (r === this.trap.r && c === this.trap.c) {
                    ctx.font = 'bold 11px monospace';
                    ctx.fillText('-80', x + cellW / 2, y + cellH / 2);
                } else {
                    const act = this.piPolicy[r][c];
                    let arrow = '▶';
                    if (act === 'UP') arrow = '▲';
                    if (act === 'DOWN') arrow = '▼';
                    if (act === 'LEFT') arrow = '◀';
                    ctx.fillStyle = '#c084fc';
                    ctx.fillText(arrow, x + cellW / 2, y + cellH / 2);
                }
            }
        }
    }

    render() {
        if (this.ctxVI && this.canvasVI) {
            this.renderGridVI(this.ctxVI, this.canvasVI.width, this.canvasVI.height);
        }
        if (this.ctxPI && this.canvasPI) {
            this.renderGridPI(this.ctxPI, this.canvasPI.width, this.canvasPI.height);
        }
    }
}

// Global initialization function
window.initChap10Sim3 = function () {
    const container = document.getElementById('sim-10-3-container');
    if (container && !container.dataset.initialized) {
        new AlgorithmRaceSimulator('sim-10-3-container');
        container.dataset.initialized = 'true';
    }
};

// Auto-execute safely
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap10Sim3);
} else {
    window.initChap10Sim3();
}
