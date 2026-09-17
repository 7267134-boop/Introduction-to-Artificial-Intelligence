/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 2: חיפוש מיודע, עקביות וחיפוש מקומי
 * סימולציה 2.5: זירת האופטימיזציה המקומית והחישול המדומה (Local Search Arena)
 * (Steepest Ascent, Sideways Moves + Limit, Simulated Annealing & Beam Search)
 * 
 * עיצוב יוקרתי חם בגווני זהב-ענבר התואם לסיידבר (Golden-Amber Theme)
 * =========================================================================
 */

class Sim25LocalSearchArena {
    constructor() {
        this.containerId = 'sim-2-5-canvas-container';
        this.container = null;
        this.canvas = null;
        this.ctx = null;
        this.isAnimating = false;
        this.animTimer = null;
        this.selectedAgent = 'sa'; // 'sahc', 'sideways', 'sa', 'beam'

        // Simulated Annealing Parameters
        this.temp = 100;
        this.initialTemp = 100;
        this.coolingRate = 0.95;
        this.currentSaPos = 80;

        // Beam Search Particles (k = 5)
        this.kParticles = [50, 120, 240, 380, 520];
        this.beamMode = 'deterministic'; // 'deterministic' or 'stochastic'

        // Landscape Function parameters (1D slice across width 650)
        // High peak at x=520 (Global Max), local peak at x=140, flat plateau around x=260-330
        this.width = 650;
        this.height = 320;

        this.init();
    }

    init() {
        this.container = document.getElementById(this.containerId);
        if (!this.container) return;

        this.renderUI();
        this.canvas = document.getElementById('sim-2-5-canvas');
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
            this.drawLandscape();
        }
        this.updateMetrics();
    }

    // Topographical evaluation function: higher is better (Maximization)
    elevationAt(x) {
        // Multi-modal landscape
        const g1 = 85 * Math.exp(-Math.pow(x - 140, 2) / (2 * 45 * 45)); // Local max 1 (height ~85)
        const g2 = 180 * Math.exp(-Math.pow(x - 520, 2) / (2 * 55 * 55)); // Global max (height ~180)
        // Plateau between 260 and 340
        let plateau = 0;
        if (x >= 250 && x <= 340) {
            plateau = 50;
        } else {
            plateau = 50 * Math.exp(-Math.pow(x < 250 ? x - 250 : x - 340, 2) / 800);
        }
        const ripple = 8 * Math.sin(x / 14);
        return 40 + g1 + g2 + plateau + ripple;
    }

    renderUI() {
        this.container.innerHTML = `
            <div class="p-4 md:p-6 rounded-3xl bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-900 shadow-2xl border-2 border-stone-700/80" dir="rtl">
                <!-- Header & Strategy Selector -->
                <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/70">
                    <div>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100/90 text-amber-900 border border-amber-300/80">זירת אופטימיזציה מקומית</span>
                        <h3 class="text-lg md:text-xl font-black text-stone-900 mt-1">טיפוס גבעה, חישול מדומה וחיפוש אלומה (Beam)</h3>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5 bg-amber-100/70 p-1.5 rounded-xl border border-amber-200/80 text-xs font-bold">
                        <button id="sim-2-5-btn-sa" class="sim-2-5-tab px-3 py-1.5 rounded-lg transition-all bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow">
                            חישול מדומה (Simulated Annealing)
                        </button>
                        <button id="sim-2-5-btn-beam" class="sim-2-5-tab px-3 py-1.5 rounded-lg transition-all text-stone-700 hover:text-stone-950">
                            חיפוש אלומה (Beam k=5)
                        </button>
                        <button id="sim-2-5-btn-sahc" class="sim-2-5-tab px-3 py-1.5 rounded-lg transition-all text-stone-700 hover:text-stone-950">
                            טיפוס תלול (Steepest)
                        </button>
                        <button id="sim-2-5-btn-sideways" class="sim-2-5-tab px-3 py-1.5 rounded-lg transition-all text-stone-700 hover:text-stone-950">
                            מהלכי צד (Sideways)
                        </button>
                    </div>
                </div>

                <!-- Main Layout: Canvas + Parameter Control -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 my-4">
                    <!-- Left: 2D Elevation Canvas (7 cols) -->
                    <div class="lg:col-span-7 flex flex-col">
                        <div class="relative rounded-2xl overflow-hidden bg-[#fffefb] border border-amber-200/90 min-h-[320px] flex items-center justify-center shadow-inner">
                            <canvas id="sim-2-5-canvas" width="650" height="320" class="w-full h-auto block"></canvas>
                            <!-- Global / Local Peak Markers -->
                            <div class="absolute top-2.5 left-3 text-[10px] sm:text-[11px] font-bold text-amber-900 font-mono bg-amber-100/90 px-2 py-0.5 rounded-lg border border-amber-300/80 shadow-sm">
                                פסגה מקומית (Local Max)
                            </div>
                            <div class="absolute top-2.5 right-3 text-[10px] sm:text-[11px] font-bold text-emerald-900 font-mono bg-emerald-100/90 px-2 py-0.5 rounded-lg border border-emerald-300/80 shadow-sm">
                                פסגה גלובלית (Global Max) 👑
                            </div>
                        </div>

                        <!-- Live Formula Ribbon -->
                        <div class="mt-2.5 p-2.5 rounded-xl bg-amber-50/90 border border-amber-200/80 text-xs flex items-center justify-between font-mono">
                            <span class="text-stone-700 font-semibold">נוסחת בולצמן לקבלת צעד נחות (הרעה ΔE &lt; 0):</span>
                            <span class="text-amber-800 font-bold text-sm">P = e^(ΔE / T)</span>
                        </div>
                    </div>

                    <!-- Right: Parameters, Gauges & Physics (5 cols) -->
                    <div class="lg:col-span-5 flex flex-col gap-3">
                        <!-- Annealing Controls (Temperature Gauge) -->
                        <div id="sim-2-5-sa-controls" class="p-3.5 rounded-2xl bg-[#fffdfa] border border-amber-200/90 shadow-sm">
                            <div class="flex items-center justify-between mb-2">
                                <h4 class="text-xs font-bold text-stone-800">בקרת טמפרטורה (Cooling Schedule):</h4>
                                <span id="sim-2-5-temp-display" class="font-mono text-amber-800 font-bold text-xs">T = 100°</span>
                            </div>
                            <input type="range" id="sim-2-5-slider-temp" min="1" max="150" value="100" class="w-full accent-amber-600 cursor-pointer">
                            <div class="flex justify-between text-[10px] text-stone-600 mt-1">
                                <span>T שואף ל-0 (הופך לחמדן)</span>
                                <span>T גבוה (הילוך אקראי חופשי)</span>
                            </div>
                        </div>

                        <!-- Probability / Acceptance Meter -->
                        <div class="p-3.5 rounded-2xl bg-[#fffdfa] border border-amber-200/90 shadow-sm">
                            <div class="flex justify-between items-center text-xs mb-1.5">
                                <span class="text-stone-600 font-semibold">הסתברות קבלת צעדים גרועים (P):</span>
                                <span id="sim-2-5-prob-val" class="font-mono text-amber-800 font-bold">100%</span>
                            </div>
                            <div class="w-full h-3 bg-amber-100 rounded-full overflow-hidden border border-amber-200">
                                <div id="sim-2-5-prob-bar" class="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300" style="width: 100%;"></div>
                            </div>
                        </div>

                        <!-- Pedagogical Narrative Box -->
                        <div class="p-3.5 rounded-2xl bg-[#fffdfa] border border-amber-200/90 shadow-sm flex-1 flex flex-col justify-between">
                            <div>
                                <h4 class="text-xs font-bold text-stone-900 mb-1.5 flex items-center gap-1.5">
                                    <span>💡</span>
                                    <span id="sim-2-5-status-title">חישול מדומה (Simulated Annealing)</span>
                                </h4>
                                <p id="sim-2-5-status-desc" class="text-xs text-stone-700 leading-relaxed">
                                    בתחילת התהליך כאשר הטמפרטורה T גבוהה, המערכת מוכנה לקבל כמעט כל ירידה (P ≈ 1) במטרה לברוח ממלכודות מקומיות. ככל ש-T יורד, היא מתמקדת בפסגה הגבוהה ביותר.
                                </p>
                            </div>
                            <div class="mt-2 pt-2 border-t border-amber-200/70 flex items-center justify-between text-[11px] text-stone-600">
                                <span>גובה נוכחי: <b id="sim-2-5-curr-elev" class="text-amber-800 font-mono">120m</b></span>
                                <span>סטטוס: <b id="sim-2-5-curr-state" class="text-emerald-700 font-bold">חוקר מרחב</b></span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Controls Bar -->
                <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-amber-200/70">
                    <div class="flex items-center gap-2">
                        <button id="sim-2-5-btn-autorun" class="px-4 py-2 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer">
                            <span>▶</span>
                            <span>הפעל חישול / טיפוס</span>
                        </button>
                        <button id="sim-2-5-btn-step" class="px-3.5 py-2 rounded-xl font-bold text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 transition-colors cursor-pointer font-bold">
                            <span>צעד יחיד</span>
                        </button>
                    </div>
                    <button id="sim-2-5-btn-reset" class="px-4 py-2 rounded-xl font-bold text-xs bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 font-bold transition-colors cursor-pointer shadow-sm">
                        <span>אתחול (Reset)</span>
                    </button>
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        const btnSa = document.getElementById('sim-2-5-btn-sa');
        const btnBeam = document.getElementById('sim-2-5-btn-beam');
        const btnSahc = document.getElementById('sim-2-5-btn-sahc');
        const btnSideways = document.getElementById('sim-2-5-btn-sideways');
        const btnAuto = document.getElementById('sim-2-5-btn-autorun');
        const btnStep = document.getElementById('sim-2-5-btn-step');
        const btnReset = document.getElementById('sim-2-5-btn-reset');
        const sliderTemp = document.getElementById('sim-2-5-slider-temp');

        const tabs = [btnSa, btnBeam, btnSahc, btnSideways];
        const switchAgent = (targetBtn, agent) => {
            tabs.forEach(b => {
                if (b) b.className = 'sim-2-5-tab px-3 py-1.5 rounded-lg transition-all text-stone-700 hover:text-stone-950';
            });
            if (targetBtn) targetBtn.className = 'sim-2-5-tab px-3 py-1.5 rounded-lg transition-all bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow font-bold';
            this.selectedAgent = agent;
            this.stopAutoRun();

            // Toggle SA controls visibility
            const saControls = document.getElementById('sim-2-5-sa-controls');
            if (saControls) {
                if (agent === 'sa') saControls.classList.remove('opacity-40', 'pointer-events-none');
                else saControls.classList.add('opacity-40', 'pointer-events-none');
            }

            this.drawLandscape();
            this.updateMetrics();
        };

        btnSa?.addEventListener('click', () => switchAgent(btnSa, 'sa'));
        btnBeam?.addEventListener('click', () => switchAgent(btnBeam, 'beam'));
        btnSahc?.addEventListener('click', () => switchAgent(btnSahc, 'sahc'));
        btnSideways?.addEventListener('click', () => switchAgent(btnSideways, 'sideways'));

        btnAuto?.addEventListener('click', () => this.toggleAutoRun());
        btnStep?.addEventListener('click', () => {
            this.stopAutoRun();
            this.takeSingleStep();
        });
        btnReset?.addEventListener('click', () => this.resetSimulation());

        sliderTemp?.addEventListener('input', (e) => {
            this.temp = parseFloat(e.target.value);
            const tempDisp = document.getElementById('sim-2-5-temp-display');
            if (tempDisp) tempDisp.textContent = `T = ${Math.round(this.temp)}°`;
            this.updateMetrics();
        });
    }

    resetSimulation() {
        this.stopAutoRun();
        this.temp = 100;
        this.currentSaPos = 80;
        this.kParticles = [50, 120, 240, 380, 520];
        const sliderTemp = document.getElementById('sim-2-5-slider-temp');
        if (sliderTemp) sliderTemp.value = 100;
        const tempDisp = document.getElementById('sim-2-5-temp-display');
        if (tempDisp) tempDisp.textContent = `T = 100°`;
        const btnAuto = document.getElementById('sim-2-5-btn-autorun');
        if (btnAuto) btnAuto.innerHTML = '<span>▶</span><span>הפעל חישול / טיפוס</span>';
        this.drawLandscape();
        this.updateMetrics();
    }

    drawLandscape() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Background
        ctx.fillStyle = '#fffefb';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 1. Draw Subtle Grid
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.08)';
        ctx.lineWidth = 1;
        for (let x = 0; x < this.canvas.width; x += 35) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y < this.canvas.height; y += 35) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.canvas.width, y);
            ctx.stroke();
        }

        // 2. Draw Mountain Surface with Golden-Amber Gradient
        ctx.beginPath();
        ctx.moveTo(0, this.canvas.height);
        for (let x = 0; x <= this.width; x += 3) {
            const elev = this.elevationAt(x);
            const y = this.canvas.height - elev;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(this.width, this.canvas.height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        grad.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
        grad.addColorStop(1, 'rgba(254, 243, 199, 0.85)');
        ctx.fillStyle = grad;
        ctx.fill();

        // Stroke line
        ctx.beginPath();
        for (let x = 0; x <= this.width; x += 3) {
            const elev = this.elevationAt(x);
            const y = this.canvas.height - elev;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 3;
        ctx.stroke();

        // 3. Draw Agents
        if (this.selectedAgent === 'beam') {
            // Draw k particles
            this.kParticles.forEach((px, idx) => {
                const py = this.canvas.height - this.elevationAt(px);
                ctx.beginPath();
                ctx.arc(px, py, 9, 0, Math.PI * 2);
                ctx.fillStyle = '#ea580c';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2.5;
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = '#7c2d12';
                ctx.font = 'bold 9px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(`k${idx+1}`, px, py - 13);
            });
        } else {
            // Draw Single Agent (Ball)
            const px = this.currentSaPos;
            const py = this.canvas.height - this.elevationAt(px);

            // Glow
            ctx.beginPath();
            ctx.arc(px, py, 14, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(245, 158, 11, 0.4)';
            ctx.fill();

            // Core
            ctx.beginPath();
            ctx.arc(px, py, 8, 0, Math.PI * 2);
            ctx.fillStyle = this.selectedAgent === 'sa' ? '#ea580c' : (this.selectedAgent === 'sideways' ? '#059669' : '#dc2626');
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.fill();
            ctx.stroke();
        }
    }

    takeSingleStep() {
        if (this.selectedAgent === 'sahc') {
            // Steepest ascent: looks left and right by 6px, moves to highest
            const currE = this.elevationAt(this.currentSaPos);
            const leftE = this.elevationAt(Math.max(10, this.currentSaPos - 6));
            const rightE = this.elevationAt(Math.min(this.width - 10, this.currentSaPos + 6));

            if (leftE > currE && leftE >= rightE) {
                this.currentSaPos = Math.max(10, this.currentSaPos - 6);
            } else if (rightE > currE && rightE > leftE) {
                this.currentSaPos = Math.min(this.width - 10, this.currentSaPos + 6);
            }
            // If neither is better, stuck in local max!
        } else if (this.selectedAgent === 'sideways') {
            // Sideways: can move sideways if delta == 0 up to limit
            const currE = this.elevationAt(this.currentSaPos);
            const rightE = this.elevationAt(this.currentSaPos + 7);
            if (rightE >= currE) {
                this.currentSaPos = Math.min(this.width - 10, this.currentSaPos + 7);
            }
        } else if (this.selectedAgent === 'sa') {
            // Simulated Annealing
            const deltaX = (Math.random() - 0.5) * 32;
            const nextPos = Math.max(15, Math.min(this.width - 15, this.currentSaPos + deltaX));
            const currE = this.elevationAt(this.currentSaPos);
            const nextE = this.elevationAt(nextPos);
            const dE = nextE - currE;

            if (dE >= 0) {
                // Better: accept always
                this.currentSaPos = nextPos;
            } else {
                // Worse: accept with probability P = e^(dE / T)
                const P = Math.exp(dE / Math.max(0.5, this.temp));
                if (Math.random() < P) {
                    this.currentSaPos = nextPos;
                }
            }
            // Cool down
            this.temp = Math.max(0.5, this.temp * this.coolingRate);
            const sliderTemp = document.getElementById('sim-2-5-slider-temp');
            if (sliderTemp) sliderTemp.value = Math.round(this.temp);
            const tempDisp = document.getElementById('sim-2-5-temp-display');
            if (tempDisp) tempDisp.textContent = `T = ${Math.round(this.temp)}°`;
        } else if (this.selectedAgent === 'beam') {
            // Beam search: each particle spawns 2 neighbors
            let candidates = [];
            this.kParticles.forEach(px => {
                candidates.push(Math.max(10, px - 12));
                candidates.push(px);
                candidates.push(Math.min(this.width - 10, px + 12));
            });
            // Sort by elevation descending
            candidates.sort((a, b) => this.elevationAt(b) - this.elevationAt(a));
            // Keep top 5
            this.kParticles = candidates.slice(0, 5);
        }

        this.drawLandscape();
        this.updateMetrics();
    }

    updateMetrics() {
        const currElev = document.getElementById('sim-2-5-curr-elev');
        const currState = document.getElementById('sim-2-5-curr-state');
        const probVal = document.getElementById('sim-2-5-prob-val');
        const probBar = document.getElementById('sim-2-5-prob-bar');
        const titleEl = document.getElementById('sim-2-5-status-title');
        const descEl = document.getElementById('sim-2-5-status-desc');

        const e = Math.round(this.elevationAt(this.currentSaPos));
        if (currElev) currElev.textContent = `${e}m`;

        if (this.selectedAgent === 'sa') {
            if (titleEl) titleEl.textContent = 'חישול מדומה (Simulated Annealing)';
            const sampleDe = -15;
            const prob = Math.min(100, Math.max(0, Math.round(Math.exp(sampleDe / Math.max(0.5, this.temp)) * 100)));
            if (probVal) probVal.textContent = `${prob}% (עבור ΔE = -15)`;
            if (probBar) probBar.style.width = `${prob}%`;

            if (this.temp > 40) {
                if (currState) {
                    currState.textContent = 'חוקר חופשי (High T)';
                    currState.className = 'text-amber-800 font-bold';
                }
                if (descEl) descEl.textContent = 'טמפרטורה גבוהה: הסוכן קופץ חופשית מעל רכסים ואינו חושש מצעדים נחותים, מה שמבטיח יציאה מקיצון מקומי.';
            } else if (this.temp > 5) {
                if (currState) {
                    currState.textContent = 'מתכנס ומתקרר (Cooling)';
                    currState.className = 'text-amber-700 font-bold';
                }
                if (descEl) descEl.textContent = 'טמפרטורה בינונית: הסיכוי לירידות פוחת בצורה חדה. הסוכן מתביית על האזור המבטיח ביותר במרחב.';
            } else {
                if (currState) {
                    currState.textContent = 'חמדן מלא (T ≈ 0)';
                    currState.className = 'text-emerald-700 font-bold';
                }
                if (descEl) descEl.textContent = 'קירור סופי: ההסתברות לנסיגה שואפת לאפס. האלגוריתם הופך לטיפוס הרים חמדן ומגיע לפסגה הגלובלית המושלמת!';
            }
        } else if (this.selectedAgent === 'sahc') {
            if (titleEl) titleEl.textContent = 'טיפוס גבעה תלול (Steepest Ascent)';
            if (probVal) probVal.textContent = '0% (דחייה מוחלטת של ירידות)';
            if (probBar) probBar.style.width = '0%';
            if (this.currentSaPos > 130 && this.currentSaPos < 155) {
                if (currState) {
                    currState.textContent = 'תקוע במקסימום מקומי!';
                    currState.className = 'text-rose-700 font-bold animate-pulse';
                }
                if (descEl) descEl.textContent = 'חמדנות קצרת-רואי: הסוכן טיפס לפסגה המקומית הראשונה שפגש (גובה 125m) ונלכד לחלוטין, מבלי לראות את הפסגה הגלובלית האדירה (230m)!';
            }
        } else if (this.selectedAgent === 'sideways') {
            if (titleEl) titleEl.textContent = 'טיפוס עם מהלכי צד (Sideways Moves)';
            if (descEl) descEl.textContent = 'הסוכן מורשה לחצות את המישור (גובה 90m) עד חסם צעדים מוגדר. הדבר מאפשר לו לצלוח שטחים ללא שיפוע!';
        } else if (this.selectedAgent === 'beam') {
            if (titleEl) titleEl.textContent = 'חיפוש אלומה מקומי (Local Beam k=5)';
            if (descEl) descEl.textContent = 'בחיפוש אלומה k הסוכנים משתפים מידע ומגייסים משאבים. אך בגרסה הדטרמיניסטית כולם עלולים לקרוס לאותה הגבעה (Loss of Diversity).';
        }
    }

    toggleAutoRun() {
        const btnAuto = document.getElementById('sim-2-5-btn-autorun');
        if (this.isAnimating) {
            this.stopAutoRun();
            if (btnAuto) btnAuto.innerHTML = '<span>▶</span><span>המשך ריצה</span>';
        } else {
            this.isAnimating = true;
            if (btnAuto) btnAuto.innerHTML = '<span>⏸</span><span>השהה סימולציה</span>';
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
        this.takeSingleStep();
        this.animTimer = setTimeout(() => this.runAutoLoop(), 120);
    }
}

// Global initialization function
window.initChap2Sim5 = function () {
    if (document.getElementById('sim-2-5-canvas-container')) {
        new Sim25LocalSearchArena();
    }
};

// CRITICAL: Execute initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap2Sim5);
} else {
    window.initChap2Sim5();
}
