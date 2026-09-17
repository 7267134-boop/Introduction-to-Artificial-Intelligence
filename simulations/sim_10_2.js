/**
 * sim_10_2.js
 * רשת המים הרקורסיבית של בלמן (Bellman's Recursive Water Network)
 * פרק 10 - תהליכי החלטה מרקוביים (MDP) | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי להמחשת:
 * 1. זרימת התועלת לאחור במשוואת התוחלת של בלמן (Bellman Expectation - מערכת ליניארית).
 * 2. פעולת שסתומי המקסימום החכמים במשוואת האופטימליות של בלמן (Bellman Optimality - אי-ליניאריות של max).
 * 3. חילוץ המדיניות האופטימלית pi* כבחירת הנתיב שמזרים את כמות הנוזל המוזהב המקסימלית.
 */

class BellmanWaterNetwork {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.mode = 'expectation'; // 'expectation' or 'optimality'
        this.gamma = 0.8;
        this.isAutoRunning = false;
        this.autoStep = 0;
        this.autoTimer = null;
        this.animFrameId = null;

        // 5 States / Tanks in Network
        // S0: Start, S1: Crossroad A, S2: Crossroad B, S3: Hazard (Tar, -80), S4: Goal (Gold, +100)
        this.nodes = [
            { id: 0, label: 'S0 (התחלה)', x: 60, y: 190, r: 24, reward: 0, utility: 0, color: '#38bdf8' },
            { id: 1, label: 'S1 (עליון)', x: 170, y: 100, r: 24, reward: -2, utility: 0, color: '#818cf8' },
            { id: 2, label: 'S2 (תחתון)', x: 170, y: 280, r: 24, reward: -2, utility: 0, color: '#818cf8' },
            { id: 3, label: 'S3 (זפת/בור)', x: 310, y: 280, r: 28, reward: -80, utility: -80, isTerminal: true, color: '#f43f5e' },
            { id: 4, label: 'S4 (זהב/יעד)', x: 310, y: 100, r: 28, reward: 100, utility: 100, isTerminal: true, color: '#10b981' }
        ];

        // Pipes / Transitions
        this.pipes = [
            // From S0: Action 1 (Up to S1), Action 2 (Down to S2)
            { from: 0, to: 1, action: 'a_up', prob: 0.8, open: true, flow: 0 },
            { from: 0, to: 2, action: 'a_down', prob: 0.8, open: false, flow: 0 },
            // From S1: Action Safe (to S4 0.9, to S3 0.1), Action Risky (to S4 0.5, to S3 0.5)
            { from: 1, to: 4, action: 'a_safe', prob: 0.9, open: true, flow: 0 },
            { from: 1, to: 3, action: 'a_safe_slip', prob: 0.1, open: true, flow: 0 },
            // From S2: Action Risky
            { from: 2, to: 4, action: 'a_gamble', prob: 0.4, open: true, flow: 0 },
            { from: 2, to: 3, action: 'a_gamble_fail', prob: 0.6, open: true, flow: 0 }
        ];

        // Animated fluid particles
        this.fluidParticles = [];
        this.initParticles();

        this.initDOM();
        this.bindEvents();
        this.calculateUtilities();
        this.startAnimation();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-900 rounded-3xl p-6 border-2 border-slate-600/80 shadow-2xl space-y-6" dir="rtl">
                <!-- Header / Status Bar -->
                <div class="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div class="flex items-center gap-3">
                        <span class="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-lg">🚰</span>
                        <div>
                            <h4 class="text-base font-black text-slate-950">רשת המים הרקורסיבית של בלמן</h4>
                            <p class="text-xs text-slate-700">השוואת זרימת תוחלת (Expectation) מול שסתומי מקסימום חכמים (Optimality)</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span id="sim10-2-mode-badge" class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                            מצב: Bellman Expectation
                        </span>
                        <span id="sim10-2-u0-badge" class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            U(S0) = 0.00
                        </span>
                    </div>
                </div>

                <!-- Simulation Canvas & Controls Area -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <!-- Left: Fluid Network Canvas (8 cols) -->
                    <div class="lg:col-span-8 flex flex-col items-center justify-center bg-white/90 p-4 rounded-2xl border border-amber-200/80 relative overflow-hidden min-h-[380px]">
                        <canvas id="sim10-2-canvas" width="460" height="360" class="max-w-full block"></canvas>

                        <!-- Live Insight Bar -->
                        <div id="sim10-2-insight" class="absolute bottom-3 left-4 right-4 bg-white/90 backdrop-blur-md border border-amber-200/80 p-2.5 rounded-xl text-center text-xs text-slate-800 shadow-lg">
                            במצב Bellman Expectation: נוזל התועלת מחלחל לאחור ומשוקלל ליניארית לפי הסתברויות המדיניות.
                        </div>
                    </div>

                    <!-- Right: Theoretical Controls & Valves (4 cols) -->
                    <div class="lg:col-span-4 space-y-4 text-xs">
                        <!-- Mode Selector Pill -->
                        <div class="bg-white/90 shadow-xs p-3 rounded-2xl border border-amber-200/80 space-y-2">
                            <div class="font-bold text-slate-900">סוג משוואת בלמן:</div>
                            <div class="grid grid-cols-2 gap-1.5 bg-amber-50/80 p-1 rounded-xl border border-amber-200/80">
                                <button id="sim10-2-btn-expect" class="py-2 px-2 rounded-lg font-bold text-xs bg-blue-600 text-slate-950 transition-all">
                                    Expectation (תוחלת)
                                </button>
                                <button id="sim10-2-btn-optim" class="py-2 px-2 rounded-lg font-bold text-xs text-slate-700 hover:text-slate-950 transition-all">
                                    Optimality (אופטימום)
                                </button>
                            </div>
                        </div>

                        <!-- Gamma Slider (Pipe Attenuation) -->
                        <div class="bg-white/90 shadow-xs p-3.5 rounded-2xl border border-amber-200/80 space-y-2">
                            <div class="font-bold text-slate-900 flex items-center justify-between">
                                <span>פקטור ההיוון ($\\gamma$ - רוחב הצינורות):</span>
                                <span id="sim10-2-gamma-label" class="font-mono text-amber-400 font-bold">0.80</span>
                            </div>
                            <input type="range" id="sim10-2-gamma-slider" min="0.1" max="0.99" step="0.05" value="0.8"
                                class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500">
                            <p class="text-[10px] text-slate-700">
                                ככל ש-$\\gamma$ קטן יותר, הצינורות "צרים" יותר ופחות נוזל מצליח לחלחל לאחור אל S0.
                            </p>
                        </div>

                        <!-- Interactive Valve Switches for S0 -->
                        <div class="bg-white/90 shadow-xs p-3.5 rounded-2xl border border-amber-200/80 space-y-2">
                            <div class="font-bold text-slate-900">שסתום פעולה במצב S0:</div>
                            <div class="flex gap-2">
                                <button id="sim10-2-valve-up" class="flex-1 py-2 px-2 rounded-xl bg-blue-500/20 border border-blue-500 text-blue-300 font-bold text-xs">
                                    צינור עליון (אל S1) [פתוח]
                                </button>
                                <button id="sim10-2-valve-down" class="flex-1 py-2 px-2 rounded-xl bg-slate-700 border border-slate-600 text-slate-800 font-bold text-xs">
                                    צינור תחתון (אל S2) [סגור]
                                </button>
                            </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="grid grid-cols-2 gap-2 pt-1">
                            <button id="sim10-2-btn-autorun" class="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer">
                                <span>▶ הדגמה מודרכת</span>
                            </button>
                            <button id="sim10-2-btn-reset" class="py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-slate-950 text-slate-900 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer">
                                <span>🔄 איפוס רשת</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Pedagogical Explanation Bar -->
                <div class="bg-indigo-950/40 border border-indigo-800/40 p-4 rounded-2xl text-xs text-indigo-200 leading-relaxed">
                    <strong class="text-indigo-300 font-black">התובנה של בלמן:</strong>
                    במשוואת התוחלת, הערך של כל מצב הוא פשוט ממוצע משוקלל של התועלות הבאות בתוספת התגמול המיידי: 
                    $U^\\pi(s) = R(s) + \\gamma \\sum P(s' \\mid s, \\pi(s)) U^\\pi(s')$. 
                    לעומת זאת, כאשר עוברים למשוואת האופטימליות, מופעל שסתום חכם ($\max$) שסוגר אוטומטית את הצינור המוביל לתוחלת נמוכה יותר, ומותיר רק את הצינור הממקסם - מה שמגדיר את $\\pi^*(s)$.
                </div>
            </div>
        `;

        this.canvas = document.getElementById('sim10-2-canvas');
        this.ctx = this.canvas.getContext('2d');
    }

    initParticles() {
        this.fluidParticles = [];
        for (let i = 0; i < 35; i++) {
            this.fluidParticles.push({
                pipeIndex: Math.floor(Math.random() * this.pipes.length),
                progress: Math.random(),
                speed: 0.005 + Math.random() * 0.008,
                isGold: Math.random() > 0.35
            });
        }
    }

    bindEvents() {
        const btnExpect = document.getElementById('sim10-2-btn-expect');
        const btnOptim = document.getElementById('sim10-2-btn-optim');
        const gammaSlider = document.getElementById('sim10-2-gamma-slider');
        const gammaLabel = document.getElementById('sim10-2-gamma-label');

        btnExpect?.addEventListener('click', () => {
            this.setMode('expectation');
        });

        btnOptim?.addEventListener('click', () => {
            this.setMode('optimality');
        });

        gammaSlider?.addEventListener('input', (e) => {
            this.gamma = parseFloat(e.target.value);
            if (gammaLabel) gammaLabel.textContent = this.gamma.toFixed(2);
            this.calculateUtilities();
            this.updateInsight(`מקדם ההיוון שונה ל-${this.gamma.toFixed(2)}. קוטר צינורות החלחול והתועלות המהוונות עודכנו.`);
        });

        document.getElementById('sim10-2-valve-up')?.addEventListener('click', () => {
            if (this.mode === 'optimality') {
                this.updateInsight('במצב Optimality, שסתומי המקסימום מנוהלים אוטומטית על ידי אופרטור ה-max!');
                return;
            }
            this.setS0Valve(true, false);
        });

        document.getElementById('sim10-2-valve-down')?.addEventListener('click', () => {
            if (this.mode === 'optimality') {
                this.updateInsight('במצב Optimality, שסתומי המקסימום מנוהלים אוטומטית על ידי אופרטור ה-max!');
                return;
            }
            this.setS0Valve(false, true);
        });

        document.getElementById('sim10-2-btn-autorun')?.addEventListener('click', () => this.toggleAutoRun());
        document.getElementById('sim10-2-btn-reset')?.addEventListener('click', () => this.reset());
    }

    setMode(newMode) {
        this.mode = newMode;
        const btnExpect = document.getElementById('sim10-2-btn-expect');
        const btnOptim = document.getElementById('sim10-2-btn-optim');
        const modeBadge = document.getElementById('sim10-2-mode-badge');

        if (newMode === 'expectation') {
            btnExpect?.classList.add('bg-blue-600', 'text-slate-950');
            btnExpect?.classList.remove('text-slate-700');
            btnOptim?.classList.remove('bg-blue-600', 'text-slate-950');
            btnOptim?.classList.add('text-slate-700');
            if (modeBadge) {
                modeBadge.textContent = 'מצב: Bellman Expectation';
                modeBadge.className = 'px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30';
            }
            this.updateInsight('עברת למצב Bellman Expectation: זרימה ליניארית לפי מדיניות קבועה.');
        } else {
            btnOptim?.classList.add('bg-blue-600', 'text-slate-950');
            btnOptim?.classList.remove('text-slate-700');
            btnExpect?.classList.remove('bg-blue-600', 'text-slate-950');
            btnExpect?.classList.add('text-slate-700');
            if (modeBadge) {
                modeBadge.textContent = 'מצב: Bellman Optimality (Max)';
                modeBadge.className = 'px-3 py-1 rounded-full text-xs font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30';
            }
            this.updateInsight('עברת למצב Bellman Optimality: שסתום ה-max בוחר אוטומטית את הנתיב המוביל לתועלת מקסימלית!');
        }

        this.calculateUtilities();
    }

    setS0Valve(upOpen, downOpen) {
        this.pipes[0].open = upOpen;
        this.pipes[1].open = downOpen;

        const vUp = document.getElementById('sim10-2-valve-up');
        const vDown = document.getElementById('sim10-2-valve-down');

        if (vUp) {
            vUp.className = upOpen ? 'flex-1 py-2 px-2 rounded-xl bg-blue-500/20 border border-blue-500 text-blue-300 font-bold text-xs' : 'flex-1 py-2 px-2 rounded-xl bg-slate-700 border border-slate-600 text-slate-700 font-bold text-xs';
            vUp.textContent = `צינור עליון (אל S1) [${upOpen ? 'פתוח' : 'סגור'}]`;
        }
        if (vDown) {
            vDown.className = downOpen ? 'flex-1 py-2 px-2 rounded-xl bg-blue-500/20 border border-blue-500 text-blue-300 font-bold text-xs' : 'flex-1 py-2 px-2 rounded-xl bg-slate-700 border border-slate-600 text-slate-700 font-bold text-xs';
            vDown.textContent = `צינור תחתון (אל S2) [${downOpen ? 'פתוח' : 'סגור'}]`;
        }

        this.calculateUtilities();
    }

    calculateUtilities() {
        // Terminal Utilities
        const u4 = 100; // Gold
        const u3 = -80; // Tar

        // S1 Utility: R(S1) = -2, 90% S4, 10% S3
        const expectedS1 = (0.9 * u4) + (0.1 * u3); // 90 - 8 = 82
        const u1 = -2 + (this.gamma * expectedS1);
        this.nodes[1].utility = u1;

        // S2 Utility: R(S2) = -2, 40% S4, 60% S3
        const expectedS2 = (0.4 * u4) + (0.6 * u3); // 40 - 48 = -8
        const u2 = -2 + (this.gamma * expectedS2);
        this.nodes[2].utility = u2;

        let u0 = 0;
        if (this.mode === 'optimality') {
            // Optimality: max between going to S1 or going to S2
            const utilIfUp = this.gamma * u1;
            const utilIfDown = this.gamma * u2;
            const optimalChoiceIsUp = utilIfUp >= utilIfDown;

            this.setS0Valve(optimalChoiceIsUp, !optimalChoiceIsUp);
            u0 = 0 + Math.max(utilIfUp, utilIfDown);
        } else {
            // Expectation: depends on manual valve state
            if (this.pipes[0].open && !this.pipes[1].open) {
                u0 = 0 + (this.gamma * u1);
            } else if (!this.pipes[0].open && this.pipes[1].open) {
                u0 = 0 + (this.gamma * u2);
            } else {
                // If both open in expectation: 50-50 split
                u0 = 0 + this.gamma * (0.5 * u1 + 0.5 * u2);
            }
        }
        this.nodes[0].utility = u0;

        const badge = document.getElementById('sim10-2-u0-badge');
        if (badge) {
            badge.textContent = `U(S0) = ${u0.toFixed(2)}`;
            badge.className = u0 >= 0
                ? 'px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30';
        }
    }

    updateInsight(text) {
        const el = document.getElementById('sim10-2-insight');
        if (el) el.innerHTML = text;
    }

    toggleAutoRun() {
        if (this.isAutoRunning) {
            this.isAutoRunning = false;
            if (this.autoTimer) clearInterval(this.autoTimer);
            const btn = document.getElementById('sim10-2-btn-autorun');
            if (btn) btn.innerHTML = '<span>▶ הדגמה מודרכת</span>';
            this.updateInsight('ההדגמה נעצרה.');
            return;
        }

        this.isAutoRunning = true;
        const btn = document.getElementById('sim10-2-btn-autorun');
        if (btn) btn.innerHTML = '<span>⏸ עצור הדגמה</span>';

        let step = 0;
        this.autoTimer = setInterval(() => {
            step++;
            if (step === 1) {
                this.setMode('expectation');
                this.setS0Valve(false, true); // Open bottom (risky/bad)
                this.updateInsight('שלב 1: במצב Expectation נבחרה מדיניות גרועה (צינור תחתון אל S2). התועלת ב-S0 צונחת!');
            } else if (step === 2) {
                this.setS0Valve(true, false); // Open top (good)
                this.updateInsight('שלב 2: שונו השסתומים לצינור עליון (S1). התועלת מטפסת בזכות הגעה לזהב ב-90%!');
            } else if (step === 3) {
                this.setMode('optimality');
                this.updateInsight('שלב 3: מופעלת משוואת בלמן אופטימליות! אופרטור ה-max נועל את הצינור התחתון ובוחר רק את הטוב ביותר.');
            } else {
                this.toggleAutoRun();
            }
        }, 3000);
    }

    reset() {
        if (this.autoTimer) clearInterval(this.autoTimer);
        this.isAutoRunning = false;
        const btn = document.getElementById('sim10-2-btn-autorun');
        if (btn) btn.innerHTML = '<span>▶ הדגמה מודרכת</span>';
        this.gamma = 0.8;
        const gammaSlider = document.getElementById('sim10-2-gamma-slider');
        const gammaLabel = document.getElementById('sim10-2-gamma-label');
        if (gammaSlider) gammaSlider.value = '0.8';
        if (gammaLabel) gammaLabel.textContent = '0.80';

        this.setMode('expectation');
        this.setS0Valve(true, false);
        this.updateInsight('הרשת אופסה למצב התחלתי.');
    }

    startAnimation() {
        const loop = () => {
            this.updateParticles();
            this.render();
            this.animFrameId = requestAnimationFrame(loop);
        };
        this.animFrameId = requestAnimationFrame(loop);
    }

    updateParticles() {
        this.fluidParticles.forEach(p => {
            p.progress += p.speed;
            if (p.progress > 1) {
                p.progress = 0;
                p.pipeIndex = Math.floor(Math.random() * this.pipes.length);
                p.isGold = Math.random() > 0.35;
            }
        });
    }

    render() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // Draw Pipes (Connections)
        this.pipes.forEach((pipe, idx) => {
            const fromNode = this.nodes[pipe.from];
            const toNode = this.nodes[pipe.to];

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(fromNode.x, fromNode.y);
            ctx.lineTo(toNode.x, toNode.y);

            if (pipe.open) {
                // Open pipe: thickness based on gamma
                ctx.lineWidth = 4 + (this.gamma * 6);
                ctx.strokeStyle = (pipe.to === 3) ? 'rgba(244, 63, 94, 0.4)' : 'rgba(56, 189, 248, 0.4)';
            } else {
                // Closed pipe (Valve closed)
                ctx.lineWidth = 2;
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = 'rgba(71, 85, 105, 0.4)';
            }
            ctx.stroke();
            ctx.restore();

            // Draw Valve status icon on S0 outgoing pipes
            if (pipe.from === 0) {
                const midX = (fromNode.x + toNode.x) / 2;
                const midY = (fromNode.y + toNode.y) / 2;
                ctx.save();
                ctx.fillStyle = pipe.open ? '#10b981' : '#f43f5e';
                ctx.beginPath();
                ctx.arc(midX, midY, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        });

        // Draw Fluid Particles along open pipes
        this.fluidParticles.forEach(p => {
            const pipe = this.pipes[p.pipeIndex];
            if (!pipe.open) return;

            const fromNode = this.nodes[pipe.from];
            const toNode = this.nodes[pipe.to];

            // Backward flow (Bellman flows backward from rewards to S0!)
            const px = toNode.x + (fromNode.x - toNode.x) * p.progress;
            const py = toNode.y + (fromNode.y - toNode.y) * p.progress;

            ctx.save();
            ctx.fillStyle = (pipe.to === 3) ? '#f43f5e' : '#fbbf24'; // Red tar or gold nectar
            ctx.shadowColor = ctx.fillStyle;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(px, py, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // Draw State Tanks (Nodes)
        this.nodes.forEach(node => {
            ctx.save();
            // Glow
            ctx.shadowColor = node.color;
            ctx.shadowBlur = 12;

            // Base Circle
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = node.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            // Inner fill based on utility
            ctx.save();
            ctx.fillStyle = node.utility >= 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.2)';
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.r - 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Labels
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px Heebo';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.label, node.x, node.y - node.r - 10);

            // Utility Value inside Node
            ctx.font = 'bold 10px monospace';
            ctx.fillStyle = node.utility >= 0 ? '#34d399' : '#fb7185';
            ctx.fillText(`U:${node.utility.toFixed(1)}`, node.x, node.y);

            // Reward Tag below Node
            ctx.font = '9px monospace';
            ctx.fillStyle = '#94a3b8';
            ctx.fillText(`R:${node.reward}`, node.x, node.y + node.r + 10);
        });
    }
}

// Global initialization function
window.initChap10Sim2 = function () {
    const container = document.getElementById('sim-10-2-container');
    if (container && !container.dataset.initialized) {
        new BellmanWaterNetwork('sim-10-2-container');
        container.dataset.initialized = 'true';
    }
};

// Auto-execute safely
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap10Sim2);
} else {
    window.initChap10Sim2();
}
