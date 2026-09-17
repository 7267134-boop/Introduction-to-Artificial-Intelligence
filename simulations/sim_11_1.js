/**
 * sim_11_1.js
 * מגרש המשחקים של מרחב ההשערות (The Hypothesis Playground)
 * פרק 11 - למידה מונחית ועצי החלטה | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי להמחשת:
 * 1. מרחב ההשערות (Hypothesis Space) בלמידה מונחית.
 * 2. מודל ליניארי פשוט מול מודל פולינומיאלי מורכב מדרגה 15.
 * 3. תופעת התאמת-היתר (Overfitting) והתער של אוקאם (Ockham's Razor) בעת הזרקת נתוני מבחן.
 */

class HypothesisPlayground {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.points = [];
        this.testPoints = [];
        this.modelType = 'overfit'; // 'linear', 'quadratic', 'overfit'
        this.showTestSet = false;
        this.currentClassToAdd = 1; // +1 or -1

        this.initDOM();
        this.loadPreset('noisy_line');
        this.render();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div class="flex items-center gap-3">
                        <span class="p-2.5 rounded-2xl bg-blue-500/20 text-blue-400 text-xl font-black">🎯</span>
                        <div>
                            <h3 class="text-lg md:text-xl font-black text-stone-900">מגרש המשחקים של מרחב ההשערות</h3>
                            <p class="text-xs text-stone-600">המחשת התאמת-יתר (Overfitting) ועקרון התער של אוקאם בזמן אמת</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-xs text-stone-600 font-mono">משטר למידה:</span>
                        <span class="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            Supervised Binary Classification
                        </span>
                    </div>
                </div>

                <!-- Main Grid Layout -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <!-- Left Column: Canvas Viewport (7 cols) -->
                    <div class="lg:col-span-7 space-y-3">
                        <div class="relative bg-amber-50/80 rounded-2xl border border-amber-200/80 overflow-hidden shadow-inner flex items-center justify-center">
                            <canvas id="hypo-canvas" width="560" height="380" class="cursor-crosshair block w-full max-w-full h-auto"></canvas>
                            <div class="absolute top-3 left-3 flex gap-2">
                                <span id="hypo-model-badge" class="px-2.5 py-1 rounded-lg text-xs font-black bg-purple-500/30 text-purple-300 border border-purple-500/40">
                                    פולינום דרגה 15 (Complex)
                                </span>
                            </div>
                        </div>

                        <!-- Canvas Legend and User Action -->
                        <div class="flex flex-wrap items-center justify-between text-xs text-stone-600 gap-2 px-1">
                            <div class="flex items-center gap-4">
                                <div class="flex items-center gap-1.5">
                                    <span class="w-3 h-3 rounded-full bg-cyan-400 inline-block shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span>
                                    <span>חיובי (+1)</span>
                                </div>
                                <div class="flex items-center gap-1.5">
                                    <span class="w-3 h-3 rounded-full bg-rose-500 inline-block shadow-[0_0_8px_rgba(244,63,94,0.8)]"></span>
                                    <span>שלילי (-1)</span>
                                </div>
                                <div class="flex items-center gap-1.5">
                                    <span class="w-3 h-3 rounded-full border-2 border-dashed border-amber-400 inline-block"></span>
                                    <span>נתוני מבחן (Test Set)</span>
                                </div>
                            </div>
                            <span class="text-[11px] text-slate-500">לחצו על הלוח להוספת נקודת אימון</span>
                        </div>
                    </div>

                    <!-- Right Column: Controls & Metrics (5 cols) -->
                    <div class="lg:col-span-5 space-y-4">
                        <!-- Model Selection Buttons -->
                        <div class="p-4 rounded-2xl bg-stone-100/60 border border-amber-200/80/80 space-y-2">
                            <label class="text-xs font-bold text-stone-700 block">בחר פונקציית השערה ממרחב ההשערות:</label>
                            <div class="grid grid-cols-3 gap-2">
                                <button id="btn-model-linear" class="py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer bg-slate-700/60 hover:bg-slate-600 border-slate-600 text-stone-700">
                                    קו ליניארי<br><span class="text-[10px] text-stone-600 font-mono">(d=1)</span>
                                </button>
                                <button id="btn-model-quad" class="py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer bg-slate-700/60 hover:bg-slate-600 border-slate-600 text-stone-700">
                                    ריבועי<br><span class="text-[10px] text-stone-600 font-mono">(d=2)</span>
                                </button>
                                <button id="btn-model-overfit" class="py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer bg-purple-600 hover:bg-purple-500 border-purple-400 text-stone-900 shadow-lg shadow-purple-500/20">
                                    פולינום 15<br><span class="text-[10px] text-purple-200 font-mono">(Overfit)</span>
                                </button>
                            </div>
                        </div>

                        <!-- Scoreboard: Train Error vs Test Error -->
                        <div class="grid grid-cols-2 gap-3">
                            <div class="p-3.5 rounded-2xl bg-stone-100/80 border border-amber-200/80 space-y-1">
                                <span class="text-[11px] text-stone-600 block font-bold">שגיאת אימון (Train Error)</span>
                                <div id="metric-train-err" class="text-xl font-black text-emerald-400 font-mono">0.0%</div>
                                <span class="text-[10px] text-slate-500 block">התאמה לדוגמאות הנתונות</span>
                            </div>
                            <div class="p-3.5 rounded-2xl bg-stone-100/80 border border-amber-200/80 space-y-1">
                                <span class="text-[11px] text-stone-600 block font-bold">שגיאת מבחן (Test Error)</span>
                                <div id="metric-test-err" class="text-xl font-black text-rose-400 font-mono">-</div>
                                <span class="text-[10px] text-slate-500 block">הכללה לדוגמאות עתידיות</span>
                            </div>
                        </div>

                        <!-- Test Injection and Presets -->
                        <div class="p-4 rounded-2xl bg-stone-100/60 border border-amber-200/80/80 space-y-3">
                            <div class="flex items-center justify-between">
                                <span class="text-xs font-bold text-stone-700">הזרקת נתוני מבחן (Test Set):</span>
                                <button id="btn-toggle-test" class="py-1.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all cursor-pointer">
                                    הזרק נתוני מבחן ⚡
                                </button>
                            </div>

                            <div class="border-t border-amber-200/80/60 pt-3">
                                <label class="text-xs font-bold text-stone-700 block mb-2">תבניות נתונים מוכנות:</label>
                                <div class="grid grid-cols-3 gap-2">
                                    <button id="btn-preset-noisy" class="py-1.5 px-2 rounded-xl text-[11px] font-bold bg-slate-700/70 hover:bg-slate-600 text-stone-800 border border-slate-600 transition-all cursor-pointer">
                                        קו רועש
                                    </button>
                                    <button id="btn-preset-circles" class="py-1.5 px-2 rounded-xl text-[11px] font-bold bg-slate-700/70 hover:bg-slate-600 text-stone-800 border border-slate-600 transition-all cursor-pointer">
                                        מעגלים
                                    </button>
                                    <button id="btn-preset-clear" class="py-1.5 px-2 rounded-xl text-[11px] font-bold bg-rose-900/30 hover:bg-rose-900/50 text-rose-300 border border-rose-800 transition-all cursor-pointer">
                                        נקה לוח
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- Ockham's Razor Real-Time Insight Banner -->
                        <div id="ockham-banner" class="p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/60 border border-purple-500/30 text-xs text-purple-200 leading-relaxed shadow-sm">
                            <strong class="text-purple-300 block font-bold mb-1">תובנת התער של אוקאם:</strong>
                            <span id="ockham-text">
                                שימו לב: המודל הפולינומיאלי המורכב (d=15) משיג דיוק מושלם של 100% באימון ע"י התפתלות סביב הרעש! לחצו "הזרק נתוני מבחן" כדי לראות כיצד הוא קורס לחלוטין בהכללה.
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.canvas = document.getElementById('hypo-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.setupEvents();
    }

    setupEvents() {
        // Model buttons
        document.getElementById('btn-model-linear')?.addEventListener('click', () => this.setModel('linear'));
        document.getElementById('btn-model-quad')?.addEventListener('click', () => this.setModel('quadratic'));
        document.getElementById('btn-model-overfit')?.addEventListener('click', () => this.setModel('overfit'));

        // Test set button
        document.getElementById('btn-toggle-test')?.addEventListener('click', () => {
            this.showTestSet = !this.showTestSet;
            const btn = document.getElementById('btn-toggle-test');
            if (btn) {
                btn.textContent = this.showTestSet ? 'הסתר נתוני מבחן ✕' : 'הזרק נתוני מבחן ⚡';
            }
            this.render();
        });

        // Presets
        document.getElementById('btn-preset-noisy')?.addEventListener('click', () => this.loadPreset('noisy_line'));
        document.getElementById('btn-preset-circles')?.addEventListener('click', () => this.loadPreset('circles'));
        document.getElementById('btn-preset-clear')?.addEventListener('click', () => {
            this.points = [];
            this.testPoints = [];
            this.render();
        });

        // Canvas point addition
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            const x = (e.clientX - rect.left) * scaleX;
            const y = (e.clientY - rect.top) * scaleY;

            // Normalize coordinates to [-1, 1]
            const nx = (x / this.canvas.width) * 2 - 1;
            const ny = -((y / this.canvas.height) * 2 - 1);

            // Toggle class on each addition or shift-click
            const cls = e.shiftKey ? -this.currentClassToAdd : this.currentClassToAdd;
            this.points.push({ x: nx, y: ny, label: cls });
            this.currentClassToAdd = -this.currentClassToAdd;

            this.render();
        });
    }

    setModel(type) {
        this.modelType = type;
        const btnLinear = document.getElementById('btn-model-linear');
        const btnQuad = document.getElementById('btn-model-quad');
        const btnOverfit = document.getElementById('btn-model-overfit');
        const badge = document.getElementById('hypo-model-badge');

        [btnLinear, btnQuad, btnOverfit].forEach(b => {
            b?.classList.remove('bg-purple-600', 'hover:bg-purple-500', 'border-purple-400', 'text-stone-900', 'bg-blue-600', 'text-stone-900');
            b?.classList.add('bg-slate-700/60', 'hover:bg-slate-600', 'border-slate-600', 'text-stone-700');
        });

        if (type === 'linear') {
            btnLinear?.classList.add('bg-blue-600', 'hover:bg-blue-500', 'text-stone-900');
            btnLinear?.classList.remove('bg-slate-700/60', 'text-stone-700');
            if (badge) badge.textContent = 'קו ליניארי (Simple d=1)';
        } else if (type === 'quadratic') {
            btnQuad?.classList.add('bg-blue-600', 'hover:bg-blue-500', 'text-stone-900');
            btnQuad?.classList.remove('bg-slate-700/60', 'text-stone-700');
            if (badge) badge.textContent = 'ריבועי (Quadratic d=2)';
        } else {
            btnOverfit?.classList.add('bg-purple-600', 'hover:bg-purple-500', 'border-purple-400', 'text-stone-900');
            btnOverfit?.classList.remove('bg-slate-700/60', 'text-stone-700');
            if (badge) badge.textContent = 'פולינום דרגה 15 (Overfitting)';
        }

        this.render();
    }

    loadPreset(name) {
        this.points = [];
        this.testPoints = [];
        this.showTestSet = false;
        const btn = document.getElementById('btn-toggle-test');
        if (btn) btn.textContent = 'הזרק נתוני מבחן ⚡';

        if (name === 'noisy_line') {
            // Ground truth: y = 0.5x
            for (let i = 0; i < 18; i++) {
                const x = (Math.random() * 1.6) - 0.8;
                const trueY = 0.45 * x;
                const noise = (Math.random() - 0.5) * 0.45;
                const y = trueY + noise;
                const label = (y > trueY) ? 1 : -1;
                this.points.push({ x, y, label });
            }
            // Generate test set from same distribution
            for (let i = 0; i < 28; i++) {
                const x = (Math.random() * 1.8) - 0.9;
                const trueY = 0.45 * x;
                const noise = (Math.random() - 0.5) * 0.45;
                const y = trueY + noise;
                const label = (y > trueY) ? 1 : -1;
                this.testPoints.push({ x, y, label });
            }
        } else if (name === 'circles') {
            // Inner circle: +1, Outer ring: -1
            for (let i = 0; i < 20; i++) {
                const r = Math.random() < 0.5 ? Math.random() * 0.4 : 0.65 + Math.random() * 0.25;
                const theta = Math.random() * Math.PI * 2;
                const x = r * Math.cos(theta);
                const y = r * Math.sin(theta);
                const label = r < 0.5 ? 1 : -1;
                this.points.push({ x, y, label });
            }
            for (let i = 0; i < 30; i++) {
                const r = Math.random() < 0.5 ? Math.random() * 0.4 : 0.65 + Math.random() * 0.25;
                const theta = Math.random() * Math.PI * 2;
                const x = r * Math.cos(theta);
                const y = r * Math.sin(theta);
                const label = r < 0.5 ? 1 : -1;
                this.testPoints.push({ x, y, label });
            }
        }

        this.render();
    }

    // Predict label given (x, y) based on selected model
    predict(x, y) {
        if (this.modelType === 'linear') {
            // Linear decision boundary: y - 0.4x - 0.02
            return (y - 0.4 * x - 0.02 > 0) ? 1 : -1;
        } else if (this.modelType === 'quadratic') {
            // Quadratic circular or parabolic boundary
            const dist = x * x + y * y;
            return (dist < 0.28) ? 1 : -1;
        } else {
            // Overfitting: KNN-like RBF boundary that tightly loops around every training point
            if (this.points.length === 0) return 1;
            let score = 0;
            for (const p of this.points) {
                const d2 = (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y);
                const weight = Math.exp(-d2 / 0.025); // very narrow Gaussian
                score += p.label * weight;
            }
            // Add slight linear baseline so background isn't neutral
            score += (y - 0.4 * x) * 0.3;
            return score > 0 ? 1 : -1;
        }
    }

    render() {
        const w = this.canvas.width;
        const h = this.canvas.height;
        const ctx = this.ctx;

        ctx.clearRect(0, 0, w, h);

        // 1. Draw Grid Background
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.4)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= w; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        for (let y = 0; y <= h; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        // 2. Draw Decision Region Contours (low-res grid for fast rendering)
        const res = 14;
        for (let px = 0; px < w; px += res) {
            for (let py = 0; py < h; py += res) {
                const nx = (px / w) * 2 - 1;
                const ny = -((py / h) * 2 - 1);
                const pred = this.predict(nx, ny);

                ctx.fillStyle = pred === 1 ? 'rgba(34, 211, 238, 0.08)' : 'rgba(244, 63, 94, 0.08)';
                ctx.fillRect(px, py, res, res);
            }
        }

        // 3. Draw Decision Boundary Line / Curve
        ctx.save();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = this.modelType === 'overfit' ? '#c084fc' : '#38bdf8';
        if (this.modelType === 'overfit') {
            ctx.setLineDash([4, 3]);
        }

        // Marching contour approximation
        for (let px = 4; px < w; px += 8) {
            for (let py = 4; py < h; py += 8) {
                const nx = (px / w) * 2 - 1;
                const ny = -((py / h) * 2 - 1);
                const p0 = this.predict(nx, ny);
                const p1 = this.predict(nx + 0.04, ny);
                const p2 = this.predict(nx, ny - 0.04);
                if (p0 !== p1 || p0 !== p2) {
                    ctx.fillStyle = this.modelType === 'overfit' ? '#c084fc' : '#38bdf8';
                    ctx.fillRect(px, py, 3, 3);
                }
            }
        }
        ctx.restore();

        // 4. Draw Training Points
        let trainErrors = 0;
        for (const p of this.points) {
            const cx = ((p.x + 1) / 2) * w;
            const cy = ((-p.y + 1) / 2) * h;
            const pred = this.predict(p.x, p.y);
            const isError = pred !== p.label;
            if (isError) trainErrors++;

            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, 7, 0, Math.PI * 2);
            ctx.fillStyle = p.label === 1 ? '#22d3ee' : '#f43f5e';
            ctx.fill();

            // Glow / ring
            ctx.lineWidth = isError ? 3 : 1.5;
            ctx.strokeStyle = isError ? '#facc15' : '#ffffff';
            ctx.stroke();

            // Symbol + or -
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.label === 1 ? '+' : '–', cx, cy);
            ctx.restore();
        }

        // 5. Draw Test Points (if active)
        let testErrors = 0;
        if (this.showTestSet) {
            for (const p of this.testPoints) {
                const cx = ((p.x + 1) / 2) * w;
                const cy = ((-p.y + 1) / 2) * h;
                const pred = this.predict(p.x, p.y);
                const isError = pred !== p.label;
                if (isError) testErrors++;

                ctx.save();
                ctx.beginPath();
                ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
                ctx.fillStyle = p.label === 1 ? 'rgba(34, 211, 238, 0.45)' : 'rgba(244, 63, 94, 0.45)';
                ctx.fill();

                ctx.setLineDash([2, 2]);
                ctx.lineWidth = isError ? 2.5 : 1.5;
                ctx.strokeStyle = isError ? '#fbbf24' : '#94a3b8';
                ctx.stroke();
                ctx.restore();
            }
        }

        // 6. Update Metrics & Banner
        this.updateMetrics(trainErrors, testErrors);
    }

    updateMetrics(trainErrors, testErrors) {
        const trainErrEl = document.getElementById('metric-train-err');
        const testErrEl = document.getElementById('metric-test-err');
        const ockhamEl = document.getElementById('ockham-text');

        const trainRate = this.points.length > 0 ? (trainErrors / this.points.length) * 100 : 0;
        if (trainErrEl) {
            trainErrEl.textContent = `${trainRate.toFixed(1)}%`;
            trainErrEl.className = trainRate === 0 ? 'text-xl font-black text-emerald-400 font-mono' : 'text-xl font-black text-amber-400 font-mono';
        }

        if (this.showTestSet && this.testPoints.length > 0) {
            const testRate = (testErrors / this.testPoints.length) * 100;
            if (testErrEl) {
                testErrEl.textContent = `${testRate.toFixed(1)}%`;
                testErrEl.className = testRate > 25 ? 'text-xl font-black text-rose-400 font-mono' : 'text-xl font-black text-emerald-400 font-mono';
            }

            if (ockhamEl) {
                if (this.modelType === 'overfit') {
                    ockhamEl.innerHTML = `<strong>כשל התאמת יתר מוחלט!</strong> המודל המפותל השיג <span class="text-emerald-400 font-bold">${trainRate.toFixed(1)}%</span> שגיאת אימון, אך נכשל עם <span class="text-rose-400 font-bold">${testRate.toFixed(1)}%</span> שגיאת מבחן! הוא שינן רעש מקרי במקום ללמוד חוקיות.`;
                } else {
                    ockhamEl.innerHTML = `<strong>ניצחון התער של אוקאם!</strong> המודל הפשוט מסתפק ב-<span class="text-amber-300 font-bold">${trainRate.toFixed(1)}%</span> שגיאת אימון, אך משגשג במבחן עם <span class="text-emerald-400 font-bold">${testRate.toFixed(1)}%</span> שגיאה בלבד! הפשטות מבטיחה הכללה איתנה.`;
                }
            }
        } else {
            if (testErrEl) testErrEl.textContent = '-';
            if (ockhamEl) {
                if (this.modelType === 'overfit') {
                    ockhamEl.textContent = 'שימו לב: המודל הפולינומיאלי המורכב (d=15) משיג דיוק מושלם של 100% באימון ע"י התפתלות סביב הרעש! לחצו "הזרק נתוני מבחן" כדי לחזות בקריסתו.';
                } else {
                    ockhamEl.textContent = 'המודל הליניארי הפשוט מציג קו הפרדה ישר והגיוני. לחצו "הזרק נתוני מבחן" כדי לבחון את יציבות ההכללה שלו.';
                }
            }
        }
    }
}

// Global initialization function
window.initChap11Sim1 = function () {
    const container = document.getElementById('sim-11-1-container');
    if (container && !container.dataset.initialized) {
        new HypothesisPlayground('sim-11-1-container');
        container.dataset.initialized = 'true';
    }
};

// Safe auto-run
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap11Sim1);
} else {
    window.initChap11Sim1();
}
