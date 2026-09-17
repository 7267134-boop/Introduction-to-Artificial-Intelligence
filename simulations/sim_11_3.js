/**
 * sim_11_3.js
 * שולחן המיון והאנטרופיה הדינמי (Entropy & IG Interactive Scale)
 * פרק 11 - למידה מונחית ועצי החלטה | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי להמחשת:
 * 1. עקומת האנטרופיה הבוליאנית B(q) ומחוג כאוס אנלוגי מואר.
 * 2. אנטרופיה מותנית (Remainder) כסכום משוקלל של ענפי הפיצול.
 * 3. תוספת אינפורמציה (Information Gain) והשוואה בין תכונה איכותית לחסרת ערך.
 */

class EntropyScaleLab {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        // Parent state: positive (p) and negative (n)
        this.p = 6;
        this.n = 6;

        // Split branches: default Patrons split:
        // Branch 1 (None): 0+, 2-
        // Branch 2 (Some): 4+, 0-
        // Branch 3 (Full): 2+, 4-
        this.branches = [
            { name: 'ענף 1 (None)', p: 0, n: 2 },
            { name: 'ענף 2 (Some)', p: 4, n: 0 },
            { name: 'ענף 3 (Full)', p: 2, n: 4 }
        ];

        this.initDOM();
        this.render();
    }

    // Binary entropy B(q) = -q log2(q) - (1-q) log2(1-q)
    calcB(q) {
        if (q <= 0 || q >= 1) return 0;
        return -(q * Math.log2(q) + (1 - q) * Math.log2(1 - q));
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div class="flex items-center gap-3">
                        <span class="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 text-xl font-black">📊</span>
                        <div>
                            <h3 class="text-lg md:text-xl font-black text-stone-900">מעבדת האנטרופיה ומדד רווח המידע (IG)</h3>
                            <p class="text-xs text-stone-600">חקר מתמטי וחזותי של אנטרופיית שאנון, שארית האנטרופיה ורווח המידע</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <button id="btn-entropy-preset-restaurant" class="py-1.5 px-3 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-xs font-bold transition-all cursor-pointer">
                            דוגמת המסעדה (Patrons)
                        </button>
                        <button id="btn-entropy-preset-useless" class="py-1.5 px-3 rounded-xl bg-stone-100 hover:bg-slate-700 text-stone-700 border border-amber-200/80 text-xs font-bold transition-all cursor-pointer">
                            פיצול חסר תועלת (IG=0)
                        </button>
                    </div>
                </div>

                <!-- Main Layout: Gauge + Curve on Left (5 cols), Split Controls & Math on Right (7 cols) -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <!-- Left: Gauges & Visual Canvas (5 cols) -->
                    <div class="lg:col-span-5 space-y-4">
                        <!-- Analog Chaos Gauge & Curve Canvas -->
                        <div class="bg-amber-50/80 p-4 rounded-2xl border border-amber-200/80 shadow-inner flex flex-col items-center">
                            <canvas id="entropy-canvas" width="360" height="270" class="block max-w-full h-auto"></canvas>
                        </div>

                        <!-- Parent Ratio Slider -->
                        <div class="p-4 rounded-2xl bg-stone-100/60 border border-amber-200/80 space-y-3">
                            <div class="flex justify-between items-center text-xs">
                                <span class="font-bold text-stone-700">דוגמאות בצומת האב:</span>
                                <span id="label-parent-counts" class="font-mono font-bold text-amber-300">6 חיוביות (+), 6 שליליות (–)</span>
                            </div>
                            <input id="slider-parent-p" type="range" min="0" max="12" value="6" class="w-full accent-amber-400 cursor-pointer">
                            <div class="flex justify-between text-[10px] text-slate-500 font-mono">
                                <span>0+ (טהור שכולו שלילי)</span>
                                <span>6+ (50/50 כאוס מירבי)</span>
                                <span>12+ (טהור שכולו חיובי)</span>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Branches Configuration & Step-by-Step Math (7 cols) -->
                    <div class="lg:col-span-7 space-y-4">
                        <!-- Step-by-Step Math Breakdown Card -->
                        <div class="p-5 rounded-2xl bg-gradient-to-r from-slate-950 to-blue-950/40 border border-blue-500/30 space-y-3">
                            <span class="font-black text-blue-400 block text-xs md:text-sm">פירוט חישוב מתמטי בזמן אמת:</span>
                            
                            <div class="grid grid-cols-3 gap-3 text-center">
                                <div class="p-2.5 rounded-xl bg-stone-100/80 border border-amber-200/80">
                                    <span class="text-[10px] text-stone-600 block">אנטרופיית שורש H(Y)</span>
                                    <span id="math-h-parent" class="text-base font-black text-amber-400 font-mono">1.000 bit</span>
                                </div>
                                <div class="p-2.5 rounded-xl bg-stone-100/80 border border-amber-200/80">
                                    <span class="text-[10px] text-stone-600 block">שארית (Remainder)</span>
                                    <span id="math-remainder" class="text-base font-black text-purple-400 font-mono">0.459 bit</span>
                                </div>
                                <div class="p-2.5 rounded-xl bg-stone-100/80 border border-amber-200/80">
                                    <span class="text-[10px] text-stone-600 block">רווח מידע (IG)</span>
                                    <span id="math-ig" class="text-base font-black text-emerald-400 font-mono">+0.541 bit</span>
                                </div>
                            </div>

                            <div class="p-3 rounded-xl bg-amber-50/80 text-xs text-stone-700 font-mono space-y-1 border border-amber-200/80">
                                <div id="math-formula-detail">
                                    $$IG(X) = H(Y) - \sum \frac{|S_i|}{|S|} H(S_i) = 1.000 - 0.459 = 0.541$$
                                </div>
                            </div>
                        </div>

                        <!-- Branches Controls -->
                        <div class="p-4 rounded-2xl bg-stone-100/60 border border-amber-200/80 space-y-3">
                            <span class="text-xs font-bold text-stone-700 block">הגדרת ענפי הפיצול (תתי-הקבוצות):</span>
                            
                            <div class="space-y-2.5" id="branches-container">
                                <!-- Generated dynamically -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.canvas = document.getElementById('entropy-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.setupEvents();
    }

    setupEvents() {
        const sliderParent = document.getElementById('slider-parent-p');
        sliderParent?.addEventListener('input', (e) => {
            this.p = parseInt(e.target.value, 10);
            this.n = 12 - this.p;
            this.render();
        });

        document.getElementById('btn-entropy-preset-restaurant')?.addEventListener('click', () => {
            this.p = 6;
            this.n = 6;
            this.branches = [
                { name: 'ענף None (ללא סועדים)', p: 0, n: 2 },
                { name: 'ענף Some (כמה סועדים)', p: 4, n: 0 },
                { name: 'ענף Full (מסעדה מלאה)', p: 2, n: 4 }
            ];
            const slider = document.getElementById('slider-parent-p');
            if (slider) slider.value = 6;
            this.render();
        });

        document.getElementById('btn-entropy-preset-useless')?.addEventListener('click', () => {
            this.p = 6;
            this.n = 6;
            // Type attribute split where each restaurant type preserves 50/50 ratio
            this.branches = [
                { name: 'French (צרפתית)', p: 1, n: 1 },
                { name: 'Italian (איטלקית)', p: 1, n: 1 },
                { name: 'Thai (תאילנדית)', p: 2, n: 2 },
                { name: 'Burger (המבורגר)', p: 2, n: 2 }
            ];
            const slider = document.getElementById('slider-parent-p');
            if (slider) slider.value = 6;
            this.render();
        });
    }

    render() {
        // 1. Calculate Math
        const total = this.p + this.n;
        const qParent = total > 0 ? this.p / total : 0.5;
        const hParent = this.calcB(qParent);

        let remainder = 0;
        let branchTotal = 0;
        this.branches.forEach(b => branchTotal += (b.p + b.n));

        const branchCalculations = this.branches.map(b => {
            const bTot = b.p + b.n;
            const q = bTot > 0 ? b.p / bTot : 0;
            const h = this.calcB(q);
            const weight = branchTotal > 0 ? bTot / branchTotal : 0;
            remainder += weight * h;
            return { ...b, q, h, weight };
        });

        const ig = Math.max(0, hParent - remainder);

        // 2. Update Text and DOM elements
        const labelCounts = document.getElementById('label-parent-counts');
        if (labelCounts) labelCounts.textContent = `${this.p} חיוביות (+), ${this.n} שליליות (–)`;

        const hParentEl = document.getElementById('math-h-parent');
        const remEl = document.getElementById('math-remainder');
        const igEl = document.getElementById('math-ig');
        if (hParentEl) hParentEl.textContent = `${hParent.toFixed(3)} bit`;
        if (remEl) remEl.textContent = `${remainder.toFixed(3)} bit`;
        if (igEl) igEl.textContent = `${ig > 0 ? '+' : ''}${ig.toFixed(3)} bit`;

        // Update detail string
        const formulaEl = document.getElementById('math-formula-detail');
        if (formulaEl) {
            formulaEl.innerHTML = `IG = H(Y) - Remainder = ${hParent.toFixed(3)} - ${remainder.toFixed(3)} = <span class="text-emerald-400 font-bold">${ig.toFixed(3)} bit</span>`;
        }

        // Render Branch List Controls
        const branchesContainer = document.getElementById('branches-container');
        if (branchesContainer) {
            branchesContainer.innerHTML = branchCalculations.map((b, idx) => `
                <div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2">
                        <span class="w-2.5 h-2.5 rounded-full ${b.h === 0 ? 'bg-emerald-400' : 'bg-amber-400'}"></span>
                        <span class="font-bold text-stone-800">${b.name}</span>
                        <span class="text-[10px] text-stone-600 font-mono">(${b.p}+, ${b.n}–)</span>
                    </div>
                    <div class="flex items-center gap-3 font-mono text-[11px]">
                        <span class="text-stone-600">משקל: ${(b.weight * 100).toFixed(0)}%</span>
                        <span class="text-amber-300 font-bold">H = ${b.h.toFixed(3)}</span>
                    </div>
                </div>
            `).join('');
        }

        // 3. Render Visual Canvas: Entropy Curve and Analog Meter
        this.drawCanvas(qParent, hParent, ig);
    }

    drawCanvas(qParent, hParent, ig) {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // --- Top Half: Analog Chaos Gauge ---
        const cx = w / 2;
        const cy = 100;
        const radius = 65;

        ctx.save();
        ctx.lineWidth = 10;
        // Arc from Math.PI to 2*Math.PI
        // Emerald zone (0.0 - 0.4)
        ctx.strokeStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(cx, cy, radius, Math.PI, Math.PI * 1.35);
        ctx.stroke();

        // Yellow zone (0.4 - 0.75)
        ctx.strokeStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(cx, cy, radius, Math.PI * 1.35, Math.PI * 1.7);
        ctx.stroke();

        // Red zone (0.75 - 1.0)
        ctx.strokeStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(cx, cy, radius, Math.PI * 1.7, Math.PI * 2);
        ctx.stroke();

        // Needle angle based on hParent (0 to 1)
        const needleAngle = Math.PI + hParent * Math.PI;
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(needleAngle) * (radius - 8), cy + Math.sin(needleAngle) * (radius - 8));
        ctx.stroke();

        // Center needle hub
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();

        // Needle label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('מד אנטרופיה וכאוס', cx, cy - radius - 12);
        ctx.font = '10px font-mono';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('0.0 (טהור)', cx - radius - 8, cy + 16);
        ctx.fillText('1.0 (כאוס)', cx + radius + 8, cy + 16);
        ctx.restore();

        // --- Bottom Half: B(q) Curve ---
        const ox = 40;
        const oy = 240;
        const gw = w - 80;
        const gh = 90;

        // Axes
        ctx.save();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + gw, oy);
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox, oy - gh);
        ctx.stroke();

        // Plot B(q) curve
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
            const q = i / 100;
            const bVal = this.calcB(q);
            const px = ox + q * gw;
            const py = oy - bVal * gh;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Draw current operating point on curve
        const curX = ox + qParent * gw;
        const curY = oy - hParent * gh;

        ctx.beginPath();
        ctx.arc(curX, curY, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Axis labels
        ctx.fillStyle = '#94a3b8';
        ctx.font = '9px font-mono';
        ctx.textAlign = 'center';
        ctx.fillText('q=0.0', ox, oy + 12);
        ctx.fillText('q=0.5', ox + gw / 2, oy + 12);
        ctx.fillText('q=1.0', ox + gw, oy + 12);

        ctx.textAlign = 'right';
        ctx.fillText('H=1', ox - 5, oy - gh + 5);
        ctx.fillText('H=0', ox - 5, oy + 3);

        ctx.restore();
    }
}

// Global initialization function
window.initChap11Sim3 = function () {
    const container = document.getElementById('sim-11-3-container');
    if (container && !container.dataset.initialized) {
        new EntropyScaleLab('sim-11-3-container');
        container.dataset.initialized = 'true';
    }
};

// Safe auto-run
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap11Sim3);
} else {
    window.initChap11Sim3();
}
