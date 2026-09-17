/**
 * sim_10_1.js
 * מעבדת האקראיות של מרקוב (Markov Randomness Lab)
 * פרק 10 - תהליכי החלטה מרקוביים (MDP) | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי להמחשת:
 * 1. תכונת מרקוב והדינמיקה הסטוכסטית של מודל המעברים P(s'|s,a).
 * 2. פיצול הסתברותי ויזואלי של "חלליות רפאים" (Ghost Ships) לפי הסתברויות המעבר.
 * 3. השפעת פקטור ההיוון gamma על טווח הראייה (קוצר רואי Myopic ב-gamma=0 מול שגשוג עתידי ב-gamma=1).
 */

class MarkovRandomnessLab {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        // Configuration and State
        this.gridSize = 4; // 4x4 Grid
        this.agentPos = { r: 3, c: 0 }; // Start at bottom-left (3,0)
        this.goalPos = { r: 0, c: 3, reward: 100 }; // Top-right goal
        this.trapPos = { r: 1, c: 2, reward: -80 }; // Pit trap
        this.obstaclePos = { r: 2, c: 1 }; // Wall / Obstacle

        this.stochasticity = 0.8; // 80% intended, 10% left, 10% right
        this.gamma = 0.85; // Discount factor

        this.isAutoRunning = false;
        this.autoRunStep = 0;
        this.autoRunTimer = null;
        this.history = [];
        this.ghosts = []; // Visual ghost ships during transition
        this.particles = [];

        this.initDOM();
        this.bindEvents();
        this.render();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">
                <!-- Header / Status Bar -->
                <div class="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div class="flex items-center gap-3">
                        <span class="p-2.5 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 text-lg">🚀</span>
                        <div>
                            <h4 class="text-base font-black text-stone-900">מעבדת האקראיות של מרקוב וטווח ההיוון</h4>
                            <p class="text-xs text-stone-600">המחשת סטוכסטיות, פיצול חלליות רפאים ואפקט מקדם ההיוון $\\gamma$</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span id="sim10-1-state-badge" class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            מצב נוכחי: S(3,0)
                        </span>
                        <span id="sim10-1-utility-badge" class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            תועלת צפויה: 0.00
                        </span>
                    </div>
                </div>

                <!-- Simulation Canvas & Controls Area -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <!-- Left: Interactive Canvas Viewport (7 cols) -->
                    <div class="lg:col-span-7 flex flex-col items-center justify-center bg-white/90 p-4 rounded-2xl border border-amber-200/80 relative overflow-hidden min-h-[380px]">
                        <!-- Canvas for particles & animations -->
                        <canvas id="sim10-1-canvas" width="400" height="380" class="max-w-full block"></canvas>

                        <!-- Floating Live Insights Pill -->
                        <div id="sim10-1-insight" class="absolute bottom-3 left-4 right-4 bg-white/90 backdrop-blur-md border border-amber-200/80 p-2.5 rounded-xl text-center text-xs text-stone-700 shadow-lg">
                            בחר פעולה במקשי החצים או שחק עם סליידר האקראיות וסליידר $\\gamma$.
                        </div>
                    </div>

                    <!-- Right: Controls & Theoretical Dashboard (5 cols) -->
                    <div class="lg:col-span-5 space-y-4 text-xs">
                        <!-- Sliders Panel -->
                        <div class="bg-white/90 shadow-xs p-4 rounded-2xl border border-amber-200/80 space-y-3">
                            <div class="font-bold text-stone-800 flex items-center justify-between">
                                <span>מדד האקראיות (הסתברות הצלחה P):</span>
                                <span id="sim10-1-p-val" class="font-mono text-blue-400 font-black">80%</span>
                            </div>
                            <input type="range" id="sim10-1-stoch-slider" min="0.5" max="1.0" step="0.05" value="0.8"
                                class="w-full h-2 bg-stone-300 rounded-lg appearance-none cursor-pointer accent-blue-500">
                            <div class="flex justify-between text-[10px] text-stone-600 font-mono">
                                <span>50% (אקראיות גבוהה)</span>
                                <span>100% (דטרמיניסטי מלא)</span>
                            </div>

                            <div class="pt-2 border-t border-amber-200/60">
                                <div class="font-bold text-stone-800 flex items-center justify-between">
                                    <span>מקדם היוון ($\\gamma$ - Discount Factor):</span>
                                    <span id="sim10-1-gamma-val" class="font-mono text-amber-400 font-black">0.85</span>
                                </div>
                                <input type="range" id="sim10-1-gamma-slider" min="0.0" max="1.0" step="0.05" value="0.85"
                                    class="w-full h-2 bg-stone-300 rounded-lg appearance-none cursor-pointer accent-amber-500">
                                <div class="flex justify-between text-[10px] text-stone-600 font-mono">
                                    <span>0.0 (קוצר רואי קיצוני)</span>
                                    <span>1.0 (אופק אינסופי מלא)</span>
                                </div>
                            </div>
                        </div>

                        <!-- Directional Buttons Grid -->
                        <div class="bg-white/90 shadow-xs p-4 rounded-2xl border border-amber-200/80 space-y-2">
                            <div class="font-bold text-stone-800 text-center mb-1">פעולת הסוכן (חצים דטרמיניסטיים מול רוח):</div>
                            <div class="grid grid-cols-3 gap-2 max-w-[180px] mx-auto">
                                <div></div>
                                <button id="sim10-1-btn-up" class="p-2.5 rounded-xl bg-blue-600/80 hover:bg-blue-500 text-stone-900 font-black text-sm shadow transition-all flex items-center justify-center">▲</button>
                                <div></div>
                                <button id="sim10-1-btn-left" class="p-2.5 rounded-xl bg-blue-600/80 hover:bg-blue-500 text-stone-900 font-black text-sm shadow transition-all flex items-center justify-center">◀</button>
                                <button id="sim10-1-btn-down" class="p-2.5 rounded-xl bg-blue-600/80 hover:bg-blue-500 text-stone-900 font-black text-sm shadow transition-all flex items-center justify-center">▼</button>
                                <button id="sim10-1-btn-right" class="p-2.5 rounded-xl bg-blue-600/80 hover:bg-blue-500 text-stone-900 font-black text-sm shadow transition-all flex items-center justify-center">▶</button>
                            </div>
                        </div>

                        <!-- Control Buttons: Auto-Run, Reset -->
                        <div class="grid grid-cols-2 gap-2 pt-1">
                            <button id="sim10-1-btn-autorun" class="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-stone-900 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                                <span>▶ סיור אוטומטי מודרך</span>
                            </button>
                            <button id="sim10-1-btn-reset" class="py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 text-stone-800 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                                <span>🔄 איפוס סוכן ומבוך</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Pedagogical Explanation Bar -->
                <div class="bg-blue-950/40 border border-blue-800/40 p-4 rounded-2xl text-xs text-blue-200 leading-relaxed">
                    <strong class="text-blue-300 font-black">עקרון פדגוגי מרכזי:</strong>
                    בכל צעד שבו מבוצעת פעולה, מודל המעברים $P(s' \\mid s, a)$ מפעיל הסתברות. 
                    כאשר ההסתברות היא $80\\%$, הסוכן מתפצל ויזואלית ל-3 "חלליות רפאים": ראשית ($80\\%$ אטימות) ושתי משניות ($10\\%$ אטימות) שמחליקות לצדדים. 
                    בנוסף, סליידר $\\gamma$ שולט על עוצמת התאורה של תאי המטרה הרחוקים - שכן תגמול רחוק מהוון ב-$\\gamma^t$, וכאשר $\\gamma=0$ הסוכן "עיוור" לכל מה שאינו צמוד אליו!
                </div>
            </div>
        `;

        this.canvas = document.getElementById('sim10-1-canvas');
        this.ctx = this.canvas.getContext('2d');
    }

    bindEvents() {
        const stochSlider = document.getElementById('sim10-1-stoch-slider');
        const gammaSlider = document.getElementById('sim10-1-gamma-slider');
        const pVal = document.getElementById('sim10-1-p-val');
        const gammaVal = document.getElementById('sim10-1-gamma-val');

        stochSlider?.addEventListener('input', (e) => {
            this.stochasticity = parseFloat(e.target.value);
            pVal.textContent = Math.round(this.stochasticity * 100) + '%';
            this.updateInsight(`האקראיות כווננה ל-${pVal.textContent} הצלחה ו-${Math.round((1 - this.stochasticity) / 2 * 100)}% החלקה לכל צד.`);
            this.render();
        });

        gammaSlider?.addEventListener('input', (e) => {
            this.gamma = parseFloat(e.target.value);
            gammaVal.textContent = this.gamma.toFixed(2);
            this.updateInsight(`מקדם ההיוון gamma כוונן ל-${this.gamma.toFixed(2)}. שימו לב לעוצמת האור של תאי המטרה!`);
            this.render();
        });

        document.getElementById('sim10-1-btn-up')?.addEventListener('click', () => this.triggerAction('UP'));
        document.getElementById('sim10-1-btn-down')?.addEventListener('click', () => this.triggerAction('DOWN'));
        document.getElementById('sim10-1-btn-left')?.addEventListener('click', () => this.triggerAction('LEFT'));
        document.getElementById('sim10-1-btn-right')?.addEventListener('click', () => this.triggerAction('RIGHT'));

        document.getElementById('sim10-1-btn-autorun')?.addEventListener('click', () => this.toggleAutoRun());
        document.getElementById('sim10-1-btn-reset')?.addEventListener('click', () => this.reset());

        // Keyboard arrow navigation
        window.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                // Only if container is in view
                const rect = this.container.getBoundingClientRect();
                if (rect.top < window.innerHeight && rect.bottom > 0) {
                    e.preventDefault();
                    if (e.key === 'ArrowUp') this.triggerAction('UP');
                    if (e.key === 'ArrowDown') this.triggerAction('DOWN');
                    if (e.key === 'ArrowLeft') this.triggerAction('LEFT');
                    if (e.key === 'ArrowRight') this.triggerAction('RIGHT');
                }
            }
        });
    }

    updateInsight(text) {
        const el = document.getElementById('sim10-1-insight');
        if (el) el.innerHTML = text;
    }

    triggerAction(action) {
        if (this.isAutoRunning) return;
        this.executeStep(action);
    }

    getPerpendiculars(action) {
        if (action === 'UP' || action === 'DOWN') return ['LEFT', 'RIGHT'];
        return ['UP', 'DOWN'];
    }

    getDelta(action) {
        switch (action) {
            case 'UP': return { dr: -1, dc: 0 };
            case 'DOWN': return { dr: 1, dc: 0 };
            case 'LEFT': return { dr: 0, dc: -1 };
            case 'RIGHT': return { dr: 0, dc: 1 };
            default: return { dr: 0, dc: 0 };
        }
    }

    isValidCell(r, c) {
        if (r < 0 || r >= this.gridSize || c < 0 || c >= this.gridSize) return false;
        if (r === this.obstaclePos.r && c === this.obstaclePos.c) return false;
        return true;
    }

    executeStep(intendedAction) {
        const perps = this.getPerpendiculars(intendedAction);
        const slipProb = (1 - this.stochasticity) / 2;

        // Visual Ghost Ships setup for branching demonstration
        this.ghosts = [
            { action: intendedAction, prob: this.stochasticity, label: 'מיועד' },
            { action: perps[0], prob: slipProb, label: 'החלקה שמאלה' },
            { action: perps[1], prob: slipProb, label: 'החלקה ימינה' }
        ];

        // Probabilistic roll
        const rand = Math.random();
        let actualAction = intendedAction;
        let outcomeType = 'הצלחה מיועדת';

        if (rand < this.stochasticity) {
            actualAction = intendedAction;
            outcomeType = 'הצלחה מיועדת (' + Math.round(this.stochasticity * 100) + '%)';
        } else if (rand < this.stochasticity + slipProb) {
            actualAction = perps[0];
            outcomeType = 'החלקה לצד א׳ (' + Math.round(slipProb * 100) + '%)';
        } else {
            actualAction = perps[1];
            outcomeType = 'החלקה לצד ב׳ (' + Math.round(slipProb * 100) + '%)';
        }

        // Apply movement with wall-bump logic
        const delta = this.getDelta(actualAction);
        const nextR = this.agentPos.r + delta.dr;
        const nextC = this.agentPos.c + delta.dc;

        let finalR = this.agentPos.r;
        let finalC = this.agentPos.c;

        if (this.isValidCell(nextR, nextC)) {
            finalR = nextR;
            finalC = nextC;
        } else {
            outcomeType += ' - פגיעה בקיר/חסימה (הסוכן נשאר במקום)';
        }

        this.history.push({ ...this.agentPos });
        this.agentPos = { r: finalR, c: finalC };

        // Check terminal states
        if (finalR === this.goalPos.r && finalC === this.goalPos.c) {
            this.updateInsight(`🎉 הסוכן הגיע ליעד המטרה! תגמול מיידי: +${this.goalPos.reward}.`);
        } else if (finalR === this.trapPos.r && finalC === this.trapPos.c) {
            this.updateInsight(`⚠️ הסוכן נפל למלכודת! קנס מיידי: ${this.trapPos.reward}. תכונת מרקוב: התוצאה תלויה רק במצב זה.`);
        } else {
            this.updateInsight(`מהלך: ${intendedAction} | תוצאה בפועל: ${actualAction} (${outcomeType}). תכונת מרקוב מתקיימת.`);
        }

        this.updateBadges();
        this.render();
    }

    updateBadges() {
        const stateBadge = document.getElementById('sim10-1-state-badge');
        const utilBadge = document.getElementById('sim10-1-utility-badge');

        if (stateBadge) {
            stateBadge.textContent = `מצב נוכחי: S(${this.agentPos.r},${this.agentPos.c})`;
        }

        // Simple Manhattan distance based discounted utility estimation
        const distToGoal = Math.abs(this.agentPos.r - this.goalPos.r) + Math.abs(this.agentPos.c - this.goalPos.c);
        const distToTrap = Math.abs(this.agentPos.r - this.trapPos.r) + Math.abs(this.agentPos.c - this.trapPos.c);

        let approxU = (this.goalPos.reward * Math.pow(this.gamma, distToGoal)) + (this.trapPos.reward * Math.pow(this.gamma, distToTrap) * 0.3);
        if (this.agentPos.r === this.goalPos.r && this.agentPos.c === this.goalPos.c) approxU = this.goalPos.reward;
        if (this.agentPos.r === this.trapPos.r && this.agentPos.c === this.trapPos.c) approxU = this.trapPos.reward;

        if (utilBadge) {
            utilBadge.textContent = `תועלת צפויה: ${approxU.toFixed(2)}`;
        }
    }

    toggleAutoRun() {
        if (this.isAutoRunning) {
            this.isAutoRunning = false;
            if (this.autoRunTimer) clearInterval(this.autoRunTimer);
            const btn = document.getElementById('sim10-1-btn-autorun');
            if (btn) btn.innerHTML = '<span>▶ סיור אוטומטי מודרך</span>';
            this.updateInsight('הסיור האוטומטי נעצר.');
            return;
        }

        this.isAutoRunning = true;
        this.reset();
        const btn = document.getElementById('sim10-1-btn-autorun');
        if (btn) btn.innerHTML = '<span>⏸ עצור סיור</span>';

        // Pre-planned actions to showcase stochastic slips and discount
        const demoActions = ['UP', 'UP', 'RIGHT', 'RIGHT', 'UP', 'RIGHT'];
        let idx = 0;

        this.updateInsight('🚀 סיור אוטומטי: הדגמת ניווט סטוכסטי בסביבת MDP.');

        this.autoRunTimer = setInterval(() => {
            if (idx >= demoActions.length || (this.agentPos.r === this.goalPos.r && this.agentPos.c === this.goalPos.c)) {
                this.toggleAutoRun();
                return;
            }
            this.executeStep(demoActions[idx]);
            idx++;
        }, 1200);
    }

    reset() {
        if (this.autoRunTimer && !this.isAutoRunning) {
            clearInterval(this.autoRunTimer);
        }
        this.agentPos = { r: 3, c: 0 };
        this.history = [];
        this.ghosts = [];
        this.updateBadges();
        this.updateInsight('המבוך אופס. הסוכן מוכן לניווט במצב S(3,0).');
        this.render();
    }

    render() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;

        ctx.clearRect(0, 0, width, height);

        const cellSize = Math.min(width, height) / this.gridSize - 10;
        const startX = (width - (cellSize * this.gridSize)) / 2;
        const startY = (height - (cellSize * this.gridSize)) / 2;

        // Draw Grid Cells
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                const x = startX + c * cellSize;
                const y = startY + r * cellSize;

                // Determine Cell Type
                const isGoal = (r === this.goalPos.r && c === this.goalPos.c);
                const isTrap = (r === this.trapPos.r && c === this.trapPos.c);
                const isObstacle = (r === this.obstaclePos.r && c === this.obstaclePos.c);
                const isAgent = (r === this.agentPos.r && c === this.agentPos.c);

                // Base Fill
                ctx.fillStyle = '#fffefb'; // slate-800
                ctx.strokeStyle = '#cbd5e1'; // slate-700
                ctx.lineWidth = 2;

                if (isObstacle) {
                    ctx.fillStyle = '#e2e8f0'; // dark wall
                } else if (isGoal) {
                    // Goal illumination scaled by gamma
                    const alpha = 0.2 + (0.8 * this.gamma);
                    ctx.fillStyle = `rgba(16, 185, 129, ${alpha})`; // emerald
                } else if (isTrap) {
                    const alpha = 0.2 + (0.8 * this.gamma);
                    ctx.fillStyle = `rgba(244, 63, 94, ${alpha})`; // rose trap
                }

                // Cell Shadow & Border
                ctx.beginPath();
                ctx.roundRect(x + 3, y + 3, cellSize - 6, cellSize - 6, 10);
                ctx.fill();
                ctx.stroke();

                // Cell Labels & Rewards
                ctx.font = 'bold 10px monospace';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'top';
                ctx.fillStyle = '#64748b';
                ctx.fillText(`(${r},${c})`, x + cellSize - 8, y + 8);

                if (isGoal) {
                    ctx.font = 'bold 14px Heebo';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = '#ffffff';
                    ctx.fillText('🏆 יעד', x + cellSize / 2, y + cellSize / 2 - 8);
                    ctx.font = 'bold 11px monospace';
                    ctx.fillStyle = '#a7f3d0';
                    ctx.fillText(`+${this.goalPos.reward}`, x + cellSize / 2, y + cellSize / 2 + 12);
                } else if (isTrap) {
                    ctx.font = 'bold 14px Heebo';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = '#ffffff';
                    ctx.fillText('💣 בור', x + cellSize / 2, y + cellSize / 2 - 8);
                    ctx.font = 'bold 11px monospace';
                    ctx.fillStyle = '#fecdd3';
                    ctx.fillText(`${this.trapPos.reward}`, x + cellSize / 2, y + cellSize / 2 + 12);
                } else if (isObstacle) {
                    ctx.font = 'bold 12px Heebo';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = '#475569';
                    ctx.fillText('קיר חסום', x + cellSize / 2, y + cellSize / 2);
                }
            }
        }

        // Draw Past Breadcrumb Trail
        if (this.history.length > 0) {
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.35)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            const firstX = startX + this.history[0].c * cellSize + cellSize / 2;
            const firstY = startY + this.history[0].r * cellSize + cellSize / 2;
            ctx.moveTo(firstX, firstY);

            for (let i = 1; i < this.history.length; i++) {
                const hx = startX + this.history[i].c * cellSize + cellSize / 2;
                const hy = startY + this.history[i].r * cellSize + cellSize / 2;
                ctx.lineTo(hx, hy);
            }
            const curX = startX + this.agentPos.c * cellSize + cellSize / 2;
            const curY = startY + this.agentPos.r * cellSize + cellSize / 2;
            ctx.lineTo(curX, curY);
            ctx.stroke();
        }

        // Draw Visual Ghost Ships (The Markov Probability Split)
        if (this.ghosts.length > 0) {
            this.ghosts.forEach((ghost) => {
                const delta = this.getDelta(ghost.action);
                const targetR = this.agentPos.r + delta.dr;
                const targetC = this.agentPos.c + delta.dc;

                const gx = startX + targetC * cellSize + cellSize / 2;
                const gy = startY + targetR * cellSize + cellSize / 2;

                ctx.save();
                ctx.globalAlpha = Math.max(0.15, ghost.prob * 0.7);
                ctx.fillStyle = ghost.prob >= 0.5 ? '#60a5fa' : '#f472b6'; // blue for main, pink for slip
                ctx.beginPath();
                ctx.arc(gx, gy, cellSize * 0.22, 0, Math.PI * 2);
                ctx.fill();

                // Probability label on ghost
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 9px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(`${Math.round(ghost.prob * 100)}%`, gx, gy);
                ctx.restore();
            });
        }

        // Draw Real Agent (Spaceship / Robot)
        const ax = startX + this.agentPos.c * cellSize + cellSize / 2;
        const ay = startY + this.agentPos.r * cellSize + cellSize / 2;

        // Outer glow
        ctx.save();
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 15;

        // Main agent circle
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(ax, ay, cellSize * 0.28, 0, Math.PI * 2);
        ctx.fill();

        // Inner core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ax, ay, cellSize * 0.14, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// Global initialization function
window.initChap10Sim1 = function () {
    const container = document.getElementById('sim-10-1-container');
    if (container && !container.dataset.initialized) {
        new MarkovRandomnessLab('sim-10-1-container');
        container.dataset.initialized = 'true';
    }
};

// Auto-execute safely
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap10Sim1);
} else {
    window.initChap10Sim1();
}
