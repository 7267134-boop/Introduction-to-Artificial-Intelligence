/**
 * sim_10_5.js
 * מגרש המשחקים של השייפינג (The Shaping Playground) ו-POMDP
 * פרק 10 - תהליכי החלטה מרקוביים (MDP) | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי להמחשת:
 * 1. בעיית התגמול הדליל (Sparse Rewards): שוטטות אקראית ללא הכוונה.
 * 2. מלכודת ה-Reward Hacking: עיצוב שגוי הגורם לסוכן להיתקע בלולאת מטבעות אינסופית.
 * 3. עיצוב תגמול מבוסס-פוטנציאל (Ng, Harada & Russell 1999): שימור מדיניות אופטימלית והתכנסות מהירה.
 * 4. תצוגת POMDP ומרחב אמונה (Belief State): ניווט בערפל תחת אי-ודאות בתצפיות.
 */

class ShapingPlayground {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.mode = 'sparse'; // 'sparse', 'hacking', 'potential', 'pomdp'
        this.trackLength = 12; // 12 cells
        this.agentX = 0;
        this.goalX = 11;
        this.coins = [3, 6, 8];
        this.collectedCoins = [];

        this.gamma = 0.9;
        this.totalReward = 0;
        this.steps = 0;
        this.isRunning = false;
        this.timer = null;

        // POMDP Belief State
        this.belief = new Array(this.trackLength).fill(1 / this.trackLength);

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
                        <span class="p-2.5 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 text-lg">🎮</span>
                        <div>
                            <h4 class="text-base font-black text-stone-900">מגרש המשחקים של השייפינג (Reward Shaping & POMDP)</h4>
                            <p class="text-xs text-stone-600">המחשת Sparse Reward, כשל Reward Hacking, פוטנציאל Ng-Russell, ומרחב אמונה</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span id="sim10-5-reward-badge" class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            תגמול מצטבר: 0
                        </span>
                        <span id="sim10-5-steps-badge" class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                            צעדים: 0
                        </span>
                    </div>
                </div>

                <!-- Main Viewport Canvas & Mode Switches -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <!-- Left: 2D Platformer Track Canvas (8 cols) -->
                    <div class="lg:col-span-8 flex flex-col items-center justify-center bg-white/90 p-4 rounded-2xl border border-amber-200/80 relative overflow-hidden min-h-[360px]">
                        <canvas id="sim10-5-canvas" width="460" height="320" class="max-w-full block"></canvas>

                        <!-- Live Insight Bar -->
                        <div id="sim10-5-insight" class="absolute bottom-3 left-4 right-4 bg-white/90 backdrop-blur-md border border-amber-200/80 p-2.5 rounded-xl text-center text-xs text-stone-700 shadow-lg">
                            בחר מצב הפעלה כדי לצפות בהתנהגות הלמידה של הסוכן.
                        </div>
                    </div>

                    <!-- Right: Theoretical Modes & Control Panel (4 cols) -->
                    <div class="lg:col-span-4 space-y-4 text-xs">
                        <!-- Mode Selector -->
                        <div class="bg-white/90 shadow-xs p-3.5 rounded-2xl border border-amber-200/80 space-y-2">
                            <div class="font-bold text-stone-800">בחר מנגנון תגמול / תצפית:</div>
                            <div class="space-y-1.5">
                                <button id="sim10-5-btn-sparse" class="w-full text-right p-2 rounded-xl border border-blue-600 bg-blue-600/20 text-blue-200 font-bold cursor-pointer">
                                    1. תגמול דליל (Sparse Rewards)
                                </button>
                                <button id="sim10-5-btn-hack" class="w-full text-right p-2 rounded-xl border border-amber-200/80 bg-stone-100 text-stone-700 hover:text-stone-900 font-bold cursor-pointer">
                                    2. עיצוב שגוי (Reward Hacking)
                                </button>
                                <button id="sim10-5-btn-potential" class="w-full text-right p-2 rounded-xl border border-amber-200/80 bg-stone-100 text-stone-700 hover:text-stone-900 font-bold cursor-pointer">
                                    3. מבוסס פוטנציאל F=γΦ'-Φ
                                </button>
                                <button id="sim10-5-btn-pomdp" class="w-full text-right p-2 rounded-xl border border-amber-200/80 bg-stone-100 text-stone-700 hover:text-stone-900 font-bold cursor-pointer">
                                    4. מצב אמונה בערפל (POMDP)
                                </button>
                            </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="grid grid-cols-2 gap-2 pt-1">
                            <button id="sim10-5-btn-run" class="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-stone-900 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer">
                                <span>▶ הפעל סוכן</span>
                            </button>
                            <button id="sim10-5-btn-reset" class="py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 text-stone-800 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer">
                                <span>🔄 איפוס מסלול</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Pedagogical Explanation Bar -->
                <div id="sim10-5-summary" class="bg-rose-950/30 border border-rose-800/40 p-4 rounded-2xl text-xs text-rose-200 leading-relaxed">
                    <strong class="text-rose-300 font-black">משפט האינווריאנטיות (Ng, Harada, Russell 1999):</strong>
                    כדי להאיץ למידה מבלי לעוות את המטרה, תגמול העזר חייב להיות מהצורה $F(s, a, s') = \\gamma \\Phi(s') - \\Phi(s)$. 
                    מבנה זה מייצר <strong>סכום טלסקופי</strong> המתבטל לחלוטין לאורך כל מסלול מעגלי. 
                    ללא מבנה זה, הסוכן עלול לפתח "האקינג" (כמו במצב 2) ולהסתובב סביב מטבע מקומי לנצח!
                </div>
            </div>
        `;

        this.canvas = document.getElementById('sim10-5-canvas');
        this.ctx = this.canvas.getContext('2d');
    }

    bindEvents() {
        document.getElementById('sim10-5-btn-sparse')?.addEventListener('click', () => this.setMode('sparse'));
        document.getElementById('sim10-5-btn-hack')?.addEventListener('click', () => this.setMode('hacking'));
        document.getElementById('sim10-5-btn-potential')?.addEventListener('click', () => this.setMode('potential'));
        document.getElementById('sim10-5-btn-pomdp')?.addEventListener('click', () => this.setMode('pomdp'));

        document.getElementById('sim10-5-btn-run')?.addEventListener('click', () => this.toggleRun());
        document.getElementById('sim10-5-btn-reset')?.addEventListener('click', () => this.reset());
    }

    setMode(newMode) {
        this.mode = newMode;
        const modes = ['sparse', 'hack', 'potential', 'pomdp'];
        modes.forEach(m => {
            const btn = document.getElementById(`sim10-5-btn-${m}`);
            if (btn) {
                btn.className = 'w-full text-right p-2 rounded-xl border border-amber-200/80 bg-stone-100 text-stone-700 hover:text-stone-900 font-bold cursor-pointer';
            }
        });

        let activeId = 'sim10-5-btn-sparse';
        if (newMode === 'hacking') activeId = 'sim10-5-btn-hack';
        if (newMode === 'potential') activeId = 'sim10-5-btn-potential';
        if (newMode === 'pomdp') activeId = 'sim10-5-btn-pomdp';

        const actBtn = document.getElementById(activeId);
        if (actBtn) {
            actBtn.className = 'w-full text-right p-2 rounded-xl border border-blue-600 bg-blue-600/20 text-blue-200 font-bold cursor-pointer';
        }

        this.reset();
    }

    updateInsight(text) {
        const el = document.getElementById('sim10-5-insight');
        if (el) el.innerHTML = text;
    }

    toggleRun() {
        if (this.isRunning) {
            this.isRunning = false;
            if (this.timer) clearInterval(this.timer);
            const btn = document.getElementById('sim10-5-btn-run');
            if (btn) btn.innerHTML = '<span>▶ הפעל סוכן</span>';
            return;
        }

        this.isRunning = true;
        const btn = document.getElementById('sim10-5-btn-run');
        if (btn) btn.innerHTML = '<span>⏸ עצור סוכן</span>';

        this.timer = setInterval(() => {
            this.step();
        }, 350);
    }

    step() {
        this.steps++;

        if (this.mode === 'sparse') {
            // Random walk
            const dir = Math.random() > 0.5 ? 1 : -1;
            this.agentX = Math.max(0, Math.min(this.trackLength - 1, this.agentX + dir));
            if (this.agentX === this.goalX) {
                this.totalReward += 1000;
                this.updateInsight(`🎉 מדהים! הסוכן הגיע ליעד באקראי לאחר ${this.steps} צעדים!`);
                this.toggleRun();
            } else {
                this.updateInsight(`צעד ${this.steps}: שוטטות אקראית ללא כיוון (מיקום ${this.agentX}). אין תגמול ביניים.`);
            }

        } else if (this.mode === 'hacking') {
            // Reward Hacking: Agent loops around the first coin!
            if (this.agentX < 3) {
                this.agentX++;
            } else if (this.agentX === 3) {
                // Collect coin reward, step back to 2, step forward to 3 in infinite loop!
                this.totalReward += 10;
                this.agentX = 2;
                this.updateInsight(`⚠️ Reward Hacking בפעולה! הסוכן אוסף +10, חוזר אחורה ואוסף שוב. הוא לעולם לא יגיע ליעד!`);
            }

        } else if (this.mode === 'potential') {
            // Potential-Based Reward: Potential Phi(x) = - (goalX - x)
            // Moving forward gives positive shaping, moving backward gives negative shaping!
            // Directly marches to goal
            this.agentX++;
            const phiCurrent = -(this.goalX - this.agentX);
            const phiPrev = -(this.goalX - (this.agentX - 1));
            const shapingF = (this.gamma * phiCurrent) - phiPrev;

            this.totalReward += Math.round(shapingF * 10) / 10;

            if (this.agentX === this.goalX) {
                this.totalReward += 1000;
                this.updateInsight(`🏆 הצלחה מזהירה! הסוכן מונחה פוטנציאל הגיע ישירות למטרה ב-${this.steps} צעדים בלבד!`);
                this.toggleRun();
            } else {
                this.updateInsight(`צעד ${this.steps}: הסוכן מתקדם קדימה מונחה פוטנציאל כבידה (שיפוע טלסקופי).`);
            }

        } else if (this.mode === 'pomdp') {
            // POMDP: Agent moves forward with noise, Belief state spreads
            this.agentX = Math.min(this.trackLength - 1, this.agentX + 1);

            // Update belief distribution
            const newBelief = new Array(this.trackLength).fill(0);
            for (let i = 0; i < this.trackLength; i++) {
                if (this.belief[i] > 0) {
                    const next = Math.min(this.trackLength - 1, i + 1);
                    newBelief[next] += this.belief[i] * 0.7;
                    newBelief[i] += this.belief[i] * 0.3;
                }
            }
            this.belief = newBelief;

            if (this.agentX === this.goalX) {
                this.updateInsight(`הסוכן הגיע ליעד בתוך הערפל. מצב האמונה התכנס ליעד.`);
                this.toggleRun();
            } else {
                this.updateInsight(`צעד ${this.steps}: הסוכן נע בערפל; מצב האמונה מתעדכן בייסיאנית.`);
            }
        }

        // Update Badges
        const rBadge = document.getElementById('sim10-5-reward-badge');
        const sBadge = document.getElementById('sim10-5-steps-badge');
        if (rBadge) rBadge.textContent = `תגמול מצטבר: ${this.totalReward.toFixed(1)}`;
        if (sBadge) sBadge.textContent = `צעדים: ${this.steps}`;

        this.render();
    }

    reset() {
        if (this.timer) clearInterval(this.timer);
        this.isRunning = false;
        const btn = document.getElementById('sim10-5-btn-run');
        if (btn) btn.innerHTML = '<span>▶ הפעל סוכן</span>';

        this.agentX = 0;
        this.totalReward = 0;
        this.steps = 0;
        this.belief = new Array(this.trackLength).fill(0);
        this.belief[0] = 1.0;

        const rBadge = document.getElementById('sim10-5-reward-badge');
        const sBadge = document.getElementById('sim10-5-steps-badge');
        if (rBadge) rBadge.textContent = 'תגמול מצטבר: 0';
        if (sBadge) sBadge.textContent = 'צעדים: 0';

        this.updateInsight('המסלול אופס. לחץ על "הפעל סוכן".');
        this.render();
    }

    render() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        const padX = 20;
        const trackY = 160;
        const cellW = (w - padX * 2) / this.trackLength;
        const cellH = 60;

        // Draw Ground Track
        for (let i = 0; i < this.trackLength; i++) {
            const x = padX + i * cellW;

            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1.5;

            if (i === this.goalX) {
                ctx.fillStyle = '#065f46'; // Goal Cell
            } else if (this.mode === 'hacking' && i === 3) {
                ctx.fillStyle = '#854d0e'; // Coin Cell
            } else if (this.mode === 'potential') {
                // Visual Potential slope gradient
                const slope = i / this.trackLength;
                ctx.fillStyle = `rgba(37, 99, 235, ${0.1 + slope * 0.4})`;
            } else {
                ctx.fillStyle = '#fffefb';
            }

            ctx.fillRect(x + 1, trackY, cellW - 2, cellH);
            ctx.strokeRect(x + 1, trackY, cellW - 2, cellH);

            // Index label
            ctx.fillStyle = '#64748b';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(i, x + cellW / 2, trackY + cellH + 16);

            // Coins
            if ((this.mode === 'hacking' || this.mode === 'sparse') && this.coins.includes(i)) {
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath();
                ctx.arc(x + cellW / 2, trackY + cellH / 2, 7, 0, Math.PI * 2);
                ctx.fill();
            }

            // Goal Flag
            if (i === this.goalX) {
                ctx.fillStyle = '#34d399';
                ctx.font = 'bold 12px Heebo';
                ctx.fillText('🏆 +1000', x + cellW / 2, trackY + cellH / 2 + 4);
            }
        }

        // Draw Potential Energy Curve in Potential Mode
        if (this.mode === 'potential') {
            ctx.strokeStyle = '#60a5fa';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let i = 0; i < this.trackLength; i++) {
                const x = padX + i * cellW + cellW / 2;
                const potY = trackY - 20 - (i / this.trackLength) * 80;
                if (i === 0) ctx.moveTo(x, potY);
                else ctx.lineTo(x, potY);
            }
            ctx.stroke();

            ctx.fillStyle = '#93c5fd';
            ctx.font = '10px monospace';
            ctx.fillText('שיפוע פוטנציאל כבידה Φ(s)', w / 2, trackY - 110);
        }

        // POMDP Fog & Belief Clouds
        if (this.mode === 'pomdp') {
            // Draw Belief clouds
            for (let i = 0; i < this.trackLength; i++) {
                const b = this.belief[i];
                if (b > 0.02) {
                    const x = padX + i * cellW + cellW / 2;
                    ctx.fillStyle = `rgba(168, 85, 247, ${b * 0.8})`;
                    ctx.beginPath();
                    ctx.arc(x, trackY - 25, 12 + b * 20, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = '#f3e8ff';
                    ctx.font = 'bold 9px monospace';
                    ctx.fillText(`${Math.round(b * 100)}%`, x, trackY - 22);
                }
            }
            ctx.fillStyle = '#c084fc';
            ctx.font = '10px Heebo';
            ctx.fillText('ענן מצבי אמונה b(s) - הסתברות מיקום בערפל', w / 2, trackY - 65);
        }

        // Draw Real Agent
        const ax = padX + this.agentX * cellW + cellW / 2;
        const ay = trackY - 18;

        ctx.save();
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#f43f5e'; // Mario red robot
        ctx.beginPath();
        ctx.arc(ax, ay, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ax, ay, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Global initialization function
window.initChap10Sim5 = function () {
    const container = document.getElementById('sim-10-5-container');
    if (container && !container.dataset.initialized) {
        new ShapingPlayground('sim-10-5-container');
        container.dataset.initialized = 'true';
    }
};

// Auto-execute safely
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap10Sim5);
} else {
    window.initChap10Sim5();
}
