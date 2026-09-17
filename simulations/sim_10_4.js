/**
 * sim_10_4.js
 * זירת המעבדה המפוצלת (The Case-Study Arena)
 * פרק 10 - תהליכי החלטה מרקוביים (MDP) | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי מבוסס 4 לשוניות המדגים את תרגילי המפתח:
 * 1. עולם ה-101x3: גרף תועלות רציף והכרעה בסף ההיוון הקריטי gamma = 0.9844.
 * 2. פקמן רצפת קרח: כיצד אקראיות של 10% החלקה מסיטה את פקמן מנתיב מסוכן סמוך לבור (-100).
 * 3. גרף 4 המצבים: חישוב איטרציות 1 ו-2 מול התכנסות אנליטית ל-85.45 ו-100.
 * 4. סוכן הביטים: פעולות Flip ו-Swap והתייצבות במצב 11 על תועלת 10.0.
 */

class CaseStudyArena {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.currentTab = 'world101'; // 'world101', 'pacman', 'fourstates', 'bitflipper'
        this.gamma101 = 0.98;
        this.pacmanSlip = 0.1;
        this.fourStateStep = 1;
        this.bitState = '00';

        this.initDOM();
        this.bindEvents();
        this.render();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">
                <!-- Header / Sub-Nav Tabs -->
                <div class="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div class="flex items-center gap-3">
                        <span class="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-lg">🧪</span>
                        <div>
                            <h4 class="text-base font-black text-stone-900">זירת מקרי הבוחן: מעבדת תרגילי מפתח</h4>
                            <p class="text-xs text-stone-600">ניתוח אינטראקטיבי של 4 בעיות הדגל הפורמליות</p>
                        </div>
                    </div>
                    <!-- Tab Pills -->
                    <div class="flex flex-wrap gap-1 bg-white/90 p-1 rounded-2xl border border-amber-200/80">
                        <button id="sim10-4-tab-101" class="py-1.5 px-3 rounded-xl text-xs font-bold bg-blue-600 text-stone-900 transition-all cursor-pointer">
                            עולם ה-101
                        </button>
                        <button id="sim10-4-tab-pacman" class="py-1.5 px-3 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 transition-all cursor-pointer">
                            פקמן קרח
                        </button>
                        <button id="sim10-4-tab-4state" class="py-1.5 px-3 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 transition-all cursor-pointer">
                            4 המצבים
                        </button>
                        <button id="sim10-4-tab-bits" class="py-1.5 px-3 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 transition-all cursor-pointer">
                            סוכן הביטים
                        </button>
                    </div>
                </div>

                <!-- Main Viewport Canvas & Context Panel -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <!-- Left: Interactive Canvas Viewport (8 cols) -->
                    <div class="lg:col-span-8 flex flex-col items-center justify-center bg-white/90 p-4 rounded-2xl border border-amber-200/80 relative overflow-hidden min-h-[360px]">
                        <canvas id="sim10-4-canvas" width="460" height="340" class="max-w-full block"></canvas>
                        
                        <!-- Floating Live Insight -->
                        <div id="sim10-4-insight" class="absolute bottom-3 left-4 right-4 bg-white/90 backdrop-blur-md border border-amber-200/80 p-2.5 rounded-xl text-center text-xs text-stone-700 shadow-lg">
                            גרר את סליידר מקדם ההיוון gamma וחפש את נקודת השוויון 0.9844!
                        </div>
                    </div>

                    <!-- Right: Dynamic Controls & Formulas (4 cols) -->
                    <div id="sim10-4-controls" class="lg:col-span-4 space-y-4 text-xs">
                        <!-- Dynamic content injected according to selected tab -->
                    </div>
                </div>

                <!-- Pedagogical Summary Footer -->
                <div id="sim10-4-summary" class="bg-cyan-950/30 border border-cyan-800/40 p-4 rounded-2xl text-xs text-cyan-200 leading-relaxed">
                    <!-- Dynamic summary text -->
                </div>
            </div>
        `;

        this.canvas = document.getElementById('sim10-4-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.renderControls();
    }

    bindEvents() {
        document.getElementById('sim10-4-tab-101')?.addEventListener('click', () => this.switchTab('world101'));
        document.getElementById('sim10-4-tab-pacman')?.addEventListener('click', () => this.switchTab('pacman'));
        document.getElementById('sim10-4-tab-4state')?.addEventListener('click', () => this.switchTab('fourstates'));
        document.getElementById('sim10-4-tab-bits')?.addEventListener('click', () => this.switchTab('bitflipper'));
    }

    switchTab(tab) {
        this.currentTab = tab;

        const tabs = ['101', 'pacman', '4state', 'bits'];
        tabs.forEach(t => {
            const btn = document.getElementById(`sim10-4-tab-${t}`);
            if (btn) {
                btn.className = 'py-1.5 px-3 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 transition-all cursor-pointer';
            }
        });

        let activeBtnId = 'sim10-4-tab-101';
        if (tab === 'pacman') activeBtnId = 'sim10-4-tab-pacman';
        if (tab === 'fourstates') activeBtnId = 'sim10-4-tab-4state';
        if (tab === 'bitflipper') activeBtnId = 'sim10-4-tab-bits';

        const activeBtn = document.getElementById(activeBtnId);
        if (activeBtn) {
            activeBtn.className = 'py-1.5 px-3 rounded-xl text-xs font-bold bg-blue-600 text-stone-900 transition-all cursor-pointer';
        }

        this.renderControls();
        this.render();
    }

    renderControls() {
        const ctrl = document.getElementById('sim10-4-controls');
        const sum = document.getElementById('sim10-4-summary');
        if (!ctrl) return;

        if (this.currentTab === 'world101') {
            ctrl.innerHTML = `
                <div class="bg-white/90 shadow-xs p-4 rounded-2xl border border-amber-200/80 space-y-3">
                    <div class="font-bold text-stone-800 flex justify-between">
                        <span>מקדם היוון ($\\gamma$):</span>
                        <span id="sim10-4-g101-label" class="font-mono text-blue-400 font-bold">${this.gamma101.toFixed(4)}</span>
                    </div>
                    <input type="range" id="sim10-4-g101-slider" min="0.90" max="0.999" step="0.001" value="${this.gamma101}"
                        class="w-full h-2 bg-stone-300 rounded-lg appearance-none cursor-pointer accent-blue-500">
                    <div class="flex justify-between text-[10px] text-stone-600 font-mono">
                        <span>0.90 (הווה שולט)</span>
                        <span>0.9844 (שוויון)</span>
                        <span>0.999 (עתיד שולט)</span>
                    </div>

                    <div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-1 font-mono text-[11px]">
                        <div class="text-blue-300">U(UP) = 50γ - γ²(1-γ¹⁰⁰)/(1-γ)</div>
                        <div class="text-emerald-300">U(DOWN) = -50γ + γ²(1-γ¹⁰⁰)/(1-γ)</div>
                    </div>

                    <div id="sim10-4-decision-box" class="p-3 rounded-xl text-center font-bold text-xs"></div>
                </div>
            `;
            if (sum) {
                sum.innerHTML = `
                    <strong class="text-cyan-300 font-black">תובנת עולם ה-101:</strong>
                    ב-$\\gamma < 0.9844$ הסוכן מעדיף <strong>UP</strong> כי הרווח המיידי $+50$ חזק מספיק ביחס לעונשי העתיד המהוונים. 
                    ב-$\\gamma > 0.9844$ הסוכן "רואה רחוק" ומעדיף לספוג עונש מיידי $-50$ כדי לגרוף 100 פעמים $+1$, שמצטבר לרווח ענק המכסה את ההפסד!
                `;
            }

            document.getElementById('sim10-4-g101-slider')?.addEventListener('input', (e) => {
                this.gamma101 = parseFloat(e.target.value);
                const lbl = document.getElementById('sim10-4-g101-label');
                if (lbl) lbl.textContent = this.gamma101.toFixed(4);
                this.updateInsight(this.gamma101 < 0.9844
                    ? `γ = ${this.gamma101.toFixed(4)}: נבחרה פעולה UP! הרווח המיידי עדיף.`
                    : `γ = ${this.gamma101.toFixed(4)}: נבחרה פעולה DOWN! רווחי העתיד גוברים על עונש ההווה.`
                );
                this.render();
            });

        } else if (this.currentTab === 'pacman') {
            ctrl.innerHTML = `
                <div class="bg-white/90 shadow-xs p-4 rounded-2xl border border-amber-200/80 space-y-3">
                    <div class="font-bold text-stone-800 flex justify-between">
                        <span>הסתברות החלקה לאלכסונים:</span>
                        <span id="sim10-4-slip-label" class="font-mono text-amber-400 font-bold">${Math.round(this.pacmanSlip * 100)}%</span>
                    </div>
                    <input type="range" id="sim10-4-slip-slider" min="0.0" max="0.25" step="0.01" value="${this.pacmanSlip}"
                        class="w-full h-2 bg-stone-300 rounded-lg appearance-none cursor-pointer accent-amber-500">
                    <div class="flex justify-between text-[10px] text-stone-600 font-mono">
                        <span>0% (דטרמיניסטי)</span>
                        <span>10% (שיעור)</span>
                        <span>25% (סערה)</span>
                    </div>

                    <div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] space-y-1">
                        <div><strong>מטרות:</strong> (+25, +100, +80)</div>
                        <div><strong>בורות מסוכנים:</strong> (-100, -80)</div>
                        <div class="text-amber-300 font-mono">דיסקאונט קבוע: γ = 0.5</div>
                    </div>
                </div>
            `;
            if (sum) {
                sum.innerHTML = `
                    <strong class="text-cyan-300 font-black">תובנת פקמן ב-Grid:</strong>
                    בסביבה דטרמיניסטית פקמן צועד ישירות בצמוד לבור של $-100$. ברגע שמכניסים החלקה של $10\\%$ לכל אלכסון, 
                    התועלת המהוונת של התאים הסמוכים צונחת מ-$6.25$ ומטה, ופקמן מתכנן עקיפה רחבה כדי להתרחק מהסכנה.
                `;
            }

            document.getElementById('sim10-4-slip-slider')?.addEventListener('input', (e) => {
                this.pacmanSlip = parseFloat(e.target.value);
                const lbl = document.getElementById('sim10-4-slip-label');
                if (lbl) lbl.textContent = Math.round(this.pacmanSlip * 100) + '%';
                this.render();
            });

        } else if (this.currentTab === 'fourstates') {
            ctrl.innerHTML = `
                <div class="bg-white/90 shadow-xs p-4 rounded-2xl border border-amber-200/80 space-y-3">
                    <div class="font-bold text-stone-800">איטרציות Value Iteration:</div>
                    <div class="grid grid-cols-3 gap-1.5">
                        <button id="sim10-4-btn-4s-1" class="py-2 px-1 rounded-xl font-bold text-xs bg-blue-600 text-stone-900 cursor-pointer">איטרציה 1</button>
                        <button id="sim10-4-btn-4s-2" class="py-2 px-1 rounded-xl font-bold text-xs bg-slate-700 text-stone-700 cursor-pointer">איטרציה 2</button>
                        <button id="sim10-4-btn-4s-inf" class="py-2 px-1 rounded-xl font-bold text-xs bg-slate-700 text-stone-700 cursor-pointer">גבול U*</button>
                    </div>

                    <div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 font-mono text-[11px] space-y-1">
                        <div>R(S0)=1, R(S1)=2, R(S2)=3, R(S3)=10</div>
                        <div class="text-emerald-400">U*(S3) = 10 / (1-0.9) = 100.0</div>
                        <div class="text-blue-400">U*(S1) = 47 / 0.55 ≈ 85.45</div>
                    </div>
                </div>
            `;
            if (sum) {
                sum.innerHTML = `
                    <strong class="text-cyan-300 font-black">הערה פדגוגית חשובה לחישובים:</strong>
                    באיטרציה 1 התועלות שוות לתגמול המיידי ($1, 2, 3, 10$). באיטרציה 2 מתקבלים הערכים $3.25, 7.40, 3.90, 19.00$. 
                    בחישוב האנליטי הסופי, $U^*(S_1) = 85.45$ (תיקון שגיאת כתיב ידנית שהופיעה לעיתים כ-87.45).
                `;
            }

            document.getElementById('sim10-4-btn-4s-1')?.addEventListener('click', () => { this.fourStateStep = 1; this.updateFourStateBtns(); this.render(); });
            document.getElementById('sim10-4-btn-4s-2')?.addEventListener('click', () => { this.fourStateStep = 2; this.updateFourStateBtns(); this.render(); });
            document.getElementById('sim10-4-btn-4s-inf')?.addEventListener('click', () => { this.fourStateStep = 99; this.updateFourStateBtns(); this.render(); });

        } else if (this.currentTab === 'bitflipper') {
            ctrl.innerHTML = `
                <div class="bg-white/90 shadow-xs p-4 rounded-2xl border border-amber-200/80 space-y-3">
                    <div class="font-bold text-stone-800">בחירת מצב ביטים נוכחי:</div>
                    <div class="grid grid-cols-4 gap-1">
                        <button id="sim10-4-b00" class="py-2 rounded-xl font-mono font-bold text-xs bg-slate-700 text-stone-800">00</button>
                        <button id="sim10-4-b01" class="py-2 rounded-xl font-mono font-bold text-xs bg-slate-700 text-stone-800">01</button>
                        <button id="sim10-4-b10" class="py-2 rounded-xl font-mono font-bold text-xs bg-slate-700 text-stone-800">10</button>
                        <button id="sim10-4-b11" class="py-2 rounded-xl font-mono font-bold text-xs bg-blue-600 text-stone-900">11</button>
                    </div>

                    <div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 font-mono text-[11px] space-y-1">
                        <div>פעולות: Flip (הסתברותי 0.9) | Swap (דטרמיניסטי)</div>
                        <div class="text-amber-400">במצב 11: פעולת Swap משאירה ב-11 ב-100%</div>
                        <div class="text-emerald-400">U*(11) = 2 + 0.8·U*(11) => U*(11)=10.0</div>
                    </div>
                </div>
            `;
            if (sum) {
                sum.innerHTML = `
                    <strong class="text-cyan-300 font-black">תובנת סוכן הביטים:</strong>
                    במצב 11 אין טעם לבצע Flip שעלול להרוס ביט בהסתברות $0.9$, אלא Swap ששומר אותנו ב-11 ומייצר תגמול קבוע $R=2$ לנצח: $U(11) = \\frac{2}{1-0.8} = 10$.
                `;
            }

            ['00', '01', '10', '11'].forEach(b => {
                document.getElementById(`sim10-4-b${b}`)?.addEventListener('click', () => {
                    this.bitState = b;
                    ['00', '01', '10', '11'].forEach(other => {
                        const btn = document.getElementById(`sim10-4-b${other}`);
                        if (btn) btn.className = (other === b)
                            ? 'py-2 rounded-xl font-mono font-bold text-xs bg-blue-600 text-stone-900'
                            : 'py-2 rounded-xl font-mono font-bold text-xs bg-slate-700 text-stone-800';
                    });
                    this.render();
                });
            });
        }
    }

    updateFourStateBtns() {
        const b1 = document.getElementById('sim10-4-btn-4s-1');
        const b2 = document.getElementById('sim10-4-btn-4s-2');
        const binf = document.getElementById('sim10-4-btn-4s-inf');

        if (b1) b1.className = (this.fourStateStep === 1) ? 'py-2 px-1 rounded-xl font-bold text-xs bg-blue-600 text-stone-900 cursor-pointer' : 'py-2 px-1 rounded-xl font-bold text-xs bg-slate-700 text-stone-700 cursor-pointer';
        if (b2) b2.className = (this.fourStateStep === 2) ? 'py-2 px-1 rounded-xl font-bold text-xs bg-blue-600 text-stone-900 cursor-pointer' : 'py-2 px-1 rounded-xl font-bold text-xs bg-slate-700 text-stone-700 cursor-pointer';
        if (binf) binf.className = (this.fourStateStep === 99) ? 'py-2 px-1 rounded-xl font-bold text-xs bg-blue-600 text-stone-900 cursor-pointer' : 'py-2 px-1 rounded-xl font-bold text-xs bg-slate-700 text-stone-700 cursor-pointer';
    }

    updateInsight(text) {
        const el = document.getElementById('sim10-4-insight');
        if (el) el.innerHTML = text;
    }

    calc101Utility(g) {
        // U(UP) = 50g - sum_{t=2}^{101} g^t = 50g - g^2 (1 - g^100)/(1 - g)
        const term = Math.pow(g, 2) * (1 - Math.pow(g, 100)) / (1 - g);
        const uUp = 50 * g - term;
        const uDown = -50 * g + term;
        return { uUp, uDown };
    }

    renderWorld101(ctx, w, h) {
        ctx.clearRect(0, 0, w, h);

        // Draw Coordinate Axes for gamma vs Utility
        const padL = 45, padR = 25, padT = 30, padB = 40;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(padL, padT);
        ctx.lineTo(padL, h - padB);
        ctx.lineTo(w - padR, h - padB);
        ctx.stroke();

        // Labels
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText('γ=0.90', padL - 5, h - padB + 18);
        ctx.fillText('γ=0.9844', padL + plotW * 0.84 - 20, h - padB + 18);
        ctx.fillText('γ=1.0', w - padR - 25, h - padB + 18);

        // Curve U(UP) (Blue) and U(DOWN) (Emerald)
        const minG = 0.90, maxG = 0.999;
        const minY = -45, maxY = 55;

        const getYPixel = (val) => {
            const norm = (val - minY) / (maxY - minY);
            return (h - padB) - norm * plotH;
        };

        const getXPixel = (g) => {
            const norm = (g - minG) / (maxG - minG);
            return padL + norm * plotW;
        };

        // Draw zero baseline
        ctx.strokeStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(padL, getYPixel(0));
        ctx.lineTo(w - padR, getYPixel(0));
        ctx.stroke();

        // UP Curve
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let g = minG; g <= maxG; g += 0.001) {
            const { uUp } = this.calc101Utility(g);
            const x = getXPixel(g);
            const y = getYPixel(uUp);
            if (g === minG) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // DOWN Curve
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let g = minG; g <= maxG; g += 0.001) {
            const { uDown } = this.calc101Utility(g);
            const x = getXPixel(g);
            const y = getYPixel(uDown);
            if (g === minG) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Critical Point Marker (0.9844)
        const critX = getXPixel(0.9844);
        const { uUp: critYVal } = this.calc101Utility(0.9844);
        const critY = getYPixel(critYVal);

        ctx.strokeStyle = '#fbbf24';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(critX, padT);
        ctx.lineTo(critX, h - padB);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(critX, critY, 5, 0, Math.PI * 2);
        ctx.fill();

        // Current Slider Indicator
        const curX = getXPixel(this.gamma101);
        const { uUp: curUp, uDown: curDown } = this.calc101Utility(this.gamma101);
        const curYUp = getYPixel(curUp);
        const curYDown = getYPixel(curDown);

        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(curX, padT);
        ctx.lineTo(curX, h - padB);
        ctx.stroke();

        // Highlights on dots
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(curX, curYUp, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(curX, curYDown, 5, 0, Math.PI * 2);
        ctx.fill();

        // Update HTML decision box
        const decBox = document.getElementById('sim10-4-decision-box');
        if (decBox) {
            if (this.gamma101 < 0.9844) {
                decBox.className = 'p-3 rounded-xl text-center font-bold text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30';
                decBox.innerHTML = `מדיניות נבחרת: <strong>למעלה (UP)</strong> | U=${curUp.toFixed(2)} > ${curDown.toFixed(2)}`;
            } else {
                decBox.className = 'p-3 rounded-xl text-center font-bold text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
                decBox.innerHTML = `מדיניות נבחרת: <strong>למטה (DOWN)</strong> | U=${curDown.toFixed(2)} > ${curUp.toFixed(2)}`;
            }
        }
    }

    renderPacman(ctx, w, h) {
        ctx.clearRect(0, 0, w, h);
        const cell = 75;
        const startX = (w - cell * 3) / 2;
        const startY = (h - cell * 3) / 2;

        const cells = [
            [{ text: 'Start (1,3)', r: 0 }, { text: '', r: 0 }, { text: '+100 (3,3)', r: 100, isGoal: true }],
            [{ text: '', r: 0 }, { text: '', r: 0 }, { text: '-80 (3,2)', r: -80, isTrap: true }],
            [{ text: '+25 (1,1)', r: 25, isGoal: true }, { text: '-100 (2,1)', r: -100, isTrap: true }, { text: '+80 (3,1)', r: 80, isGoal: true }]
        ];

        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                const x = startX + c * cell;
                const y = startY + r * cell;
                const item = cells[r][c];

                ctx.fillStyle = '#fffefb';
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 2;

                if (item.isGoal) ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
                if (item.isTrap) ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';

                ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
                ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);

                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 11px Heebo';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                if (item.text) ctx.fillText(item.text, x + cell / 2, y + cell / 2);
            }
        }

        // Arrow indicating Pacman optimal path depending on slip probability
        ctx.strokeStyle = this.pacmanSlip > 0.08 ? '#38bdf8' : '#fbbf24';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        const pStartX = startX + cell / 2;
        const pStartY = startY + cell / 2;
        ctx.moveTo(pStartX, pStartY);

        if (this.pacmanSlip <= 0.08) {
            // Low slip: straight down adjacent to -100
            ctx.lineTo(pStartX, pStartY + cell * 2);
        } else {
            // High slip: detour to avoid slip into -100!
            ctx.lineTo(pStartX + cell, pStartY);
            ctx.lineTo(pStartX + cell * 2, pStartY);
        }
        ctx.stroke();

        ctx.fillStyle = ctx.strokeStyle;
        ctx.font = 'bold 12px Heebo';
        ctx.fillText(this.pacmanSlip <= 0.08 ? 'נתיב מהיר צמוד לבור' : 'נתיב עוקף בטיחותי!', w / 2, h - 15);
    }

    renderFourStates(ctx, w, h) {
        ctx.clearRect(0, 0, w, h);
        const nodes = [
            { id: 0, label: 'S0 (R=1)', x: 90, y: 170, u: (this.fourStateStep === 1 ? 1.0 : (this.fourStateStep === 2 ? 3.25 : 38.45)) },
            { id: 1, label: 'S1 (R=2)', x: 230, y: 90, u: (this.fourStateStep === 1 ? 2.0 : (this.fourStateStep === 2 ? 7.40 : 85.45)) },
            { id: 2, label: 'S2 (R=3)', x: 230, y: 250, u: (this.fourStateStep === 1 ? 3.0 : (this.fourStateStep === 2 ? 3.90 : 37.60)) },
            { id: 3, label: 'S3 (R=10)', x: 370, y: 90, u: (this.fourStateStep === 1 ? 10.0 : (this.fourStateStep === 2 ? 19.00 : 100.0)) }
        ];

        // Draw connections
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;

        const drawArrow = (from, to) => {
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
            ctx.stroke();
        };

        drawArrow(nodes[0], nodes[1]);
        drawArrow(nodes[0], nodes[2]);
        drawArrow(nodes[1], nodes[3]);
        drawArrow(nodes[2], nodes[0]);

        // Draw Nodes
        nodes.forEach(n => {
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(n.x, n.y, 28, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px Heebo';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(n.label, n.x, n.y - 8);

            ctx.fillStyle = '#34d399';
            ctx.font = 'bold 11px monospace';
            ctx.fillText(`U=${n.u.toFixed(2)}`, n.x, n.y + 10);
        });
    }

    renderBits(ctx, w, h) {
        ctx.clearRect(0, 0, w, h);
        const states = [
            { code: '00', r: 0, u: 1.35, x: 120, y: 100 },
            { code: '01', r: 1, u: 3.79, x: 340, y: 100 },
            { code: '10', r: 1, u: 3.02, x: 120, y: 240 },
            { code: '11', r: 2, u: 10.0, x: 340, y: 240 }
        ];

        states.forEach(s => {
            const isSelected = (s.code === this.bitState);
            ctx.fillStyle = isSelected ? '#1e3a8a' : '#0f172a';
            ctx.strokeStyle = isSelected ? '#38bdf8' : '#334155';
            ctx.lineWidth = isSelected ? 4 : 2;

            ctx.beginPath();
            ctx.arc(s.x, s.y, 38, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(s.code, s.x, s.y - 10);

            ctx.font = 'bold 11px monospace';
            ctx.fillStyle = isSelected ? '#fbbf24' : '#94a3b8';
            ctx.fillText(`U*=${s.u.toFixed(1)} (R=${s.r})`, s.x, s.y + 12);
        });

        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px Heebo';
        ctx.textAlign = 'center';
        ctx.fillText('פעולת Swap מחליפה בין 01 ל-10, ושומרת על 00 ו-11 במקומן לנצח.', w / 2, h - 15);
    }

    render() {
        if (!this.ctx) return;
        const w = this.canvas.width;
        const h = this.canvas.height;

        if (this.currentTab === 'world101') this.renderWorld101(this.ctx, w, h);
        if (this.currentTab === 'pacman') this.renderPacman(this.ctx, w, h);
        if (this.currentTab === 'fourstates') this.renderFourStates(this.ctx, w, h);
        if (this.currentTab === 'bitflipper') this.renderBits(this.ctx, w, h);
    }
}

// Global initialization function
window.initChap10Sim4 = function () {
    const container = document.getElementById('sim-10-4-container');
    if (container && !container.dataset.initialized) {
        new CaseStudyArena('sim-10-4-container');
        container.dataset.initialized = 'true';
    }
};

// Auto-execute safely
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap10Sim4);
} else {
    window.initChap10Sim4();
}
