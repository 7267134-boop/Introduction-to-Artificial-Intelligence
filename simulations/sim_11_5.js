/**
 * sim_11_5.js
 * מחשבון הפיצולים ובונה העצים האינטראקטיבי (The Interactive Split & Tree Builder)
 * פרק 11 - למידה מונחית ועצי החלטה | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי הממחיש 4 מקרי בוחן קלאסיים:
 * 1. העדפת קפה (Coffee Preference) - חשיפת IG זניח של 0.014.
 * 2. התאמת ספורט (Sport Activity) - בחירת זמן (IG=0.454) מול אנרגיה (IG=0.347).
 * 3. בחירת סרט (Movie Selection) - התרת שוויון בין אקדחים לליצנים ובניית עץ מלא.
 * 4. פונקציית XOR / זוגיות - השוואה מוחשית בין עץ מלא (8 עלים) לגרף החלטה דחוס (4 צמתים).
 */

class SplitCalculatorLab {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.currentCase = 'coffee'; // 'coffee', 'sport', 'movie', 'xor'
        this.xorView = 'tree'; // 'tree' or 'bdd'

        this.initDOM();
        this.render();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-800 rounded-3xl p-6 border-2 border-slate-700/80 shadow-2xl space-y-6 font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div class="flex items-center gap-3">
                        <span class="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 text-xl font-black">🧪</span>
                        <div>
                            <h3 class="text-lg md:text-xl font-black text-slate-900">זירת מקרי הבוחן: מחשבון פיצולים ו-BDD</h3>
                            <p class="text-xs text-slate-600">ניתוח חישובי מעמיק של תרגילי המפתח מתוך החומר האקדמי</p>
                        </div>
                    </div>

                    <!-- Case Study Switcher Pills -->
                    <div class="flex flex-wrap gap-1.5 bg-amber-50/80 p-1.5 rounded-2xl border border-amber-200/80">
                        <button id="btn-case-coffee" class="py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer bg-cyan-600 text-slate-900 shadow-md">
                            1. העדפת קפה ☕
                        </button>
                        <button id="btn-case-sport" class="py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-slate-600 hover:text-slate-900">
                            2. התאמת ספורט 🏃
                        </button>
                        <button id="btn-case-movie" class="py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-slate-600 hover:text-slate-900">
                            3. בחירת סרט 🎬
                        </button>
                        <button id="btn-case-xor" class="py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-slate-600 hover:text-slate-900">
                            4. עץ מול גרף XOR 💎
                        </button>
                    </div>
                </div>

                <!-- Dynamic Viewport Area -->
                <div id="split-dynamic-viewport" class="space-y-4">
                    <!-- Populated dynamically based on currentCase -->
                </div>
            </div>
        `;

        this.setupEvents();
    }

    setupEvents() {
        const setCase = (c) => {
            this.currentCase = c;
            ['coffee', 'sport', 'movie', 'xor'].forEach(name => {
                const btn = document.getElementById(`btn-case-${name}`);
                if (btn) {
                    if (name === c) {
                        btn.className = 'py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer bg-cyan-600 text-slate-900 shadow-md';
                    } else {
                        btn.className = 'py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-slate-600 hover:text-slate-900';
                    }
                }
            });
            this.render();
        };

        document.getElementById('btn-case-coffee')?.addEventListener('click', () => setCase('coffee'));
        document.getElementById('btn-case-sport')?.addEventListener('click', () => setCase('sport'));
        document.getElementById('btn-case-movie')?.addEventListener('click', () => setCase('movie'));
        document.getElementById('btn-case-xor')?.addEventListener('click', () => setCase('xor'));
    }

    render() {
        const vp = document.getElementById('split-dynamic-viewport');
        if (!vp) return;

        if (this.currentCase === 'coffee') {
            this.renderCoffeeCase(vp);
        } else if (this.currentCase === 'sport') {
            this.renderSportCase(vp);
        } else if (this.currentCase === 'movie') {
            this.renderMovieCase(vp);
        } else {
            this.renderXorCase(vp);
        }
    }

    renderCoffeeCase(vp) {
        vp.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div class="lg:col-span-7 bg-amber-50/80 p-5 rounded-2xl border border-amber-200/80 space-y-3">
                    <span class="text-xs font-black text-amber-300 block">טבלת 10 דוגמאות אימון: העדפת קפה (6 אוהב, 4 לא)</span>
                    <div class="overflow-x-auto text-xs">
                        <table class="w-full text-right font-mono text-[11px]">
                            <thead>
                                <tr class="text-slate-600 border-b border-amber-200/80">
                                    <th class="p-1.5">#</th>
                                    <th class="p-1.5">מים</th>
                                    <th class="p-1.5">קפה</th>
                                    <th class="p-1.5">ממתיק</th>
                                    <th class="p-1.5 text-center">אוהב (מטרה)</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-900 text-slate-700">
                                <tr><td class="p-1.5">1-4</td><td>ארוך</td><td>רגיל</td><td>בלי / סוכר / מלאכותי</td><td class="text-emerald-400 text-center font-bold">כן (4)</td></tr>
                                <tr><td class="p-1.5">5-6</td><td>קצר</td><td>רגיל</td><td>סוכר / מלאכותי</td><td class="text-rose-400 text-center font-bold">לא (2)</td></tr>
                                <tr><td class="p-1.5">7</td><td>קצר</td><td>כפול</td><td>בלי</td><td class="text-rose-400 text-center font-bold">לא (1)</td></tr>
                                <tr><td class="p-1.5">8</td><td>ארוך</td><td>כפול</td><td>סוכר</td><td class="text-rose-400 text-center font-bold">לא (1)</td></tr>
                                <tr><td class="p-1.5">9-10</td><td>קצר</td><td>כפול</td><td>מלאכותי / בלי</td><td class="text-emerald-400 text-center font-bold">כן (2)</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="lg:col-span-5 space-y-3">
                    <div class="p-4 rounded-2xl bg-slate-100/80 border border-amber-200/80 space-y-2 text-xs">
                        <span class="font-black text-cyan-300 block text-sm">חישוב רווח המידע של "כמות הקפה":</span>
                        <div class="space-y-1 font-mono text-slate-700">
                            <div>• אנטרופיית שורש: <span class="text-amber-300 font-bold">H(Likes) = 0.972 bit</span></div>
                            <div>• קפה רגיל (4+, 2-): <span class="text-slate-600">H = 0.918 bit (משקל 0.6)</span></div>
                            <div>• קפה כפול (2+, 2-): <span class="text-slate-600">H = 1.000 bit (משקל 0.4)</span></div>
                            <div class="pt-1 text-purple-300">• Remainder = 0.6×0.918 + 0.4×1.0 = <span class="font-bold">0.958 bit</span></div>
                            <div class="pt-1 text-emerald-400 text-sm font-black">• IG(Coffee) = 0.972 - 0.958 = <span class="text-base text-rose-400">0.014 bit</span></div>
                        </div>
                    </div>

                    <div class="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-200 leading-relaxed">
                        <strong class="text-rose-300 block font-bold mb-1">תובנה פדגוגית מכרעת:</strong>
                        התכונה "כמות הקפה" מספקת רווח מידע זעום של 0.014 ביט בלבד! היא מותירה את חוסר הוודאות כמעט שלם ולכן אלגוריתם ה-DTL ידחה אותה ולא יבחר בה לשורש העץ.
                    </div>
                </div>
            </div>
        `;
    }

    renderSportCase(vp) {
        vp.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div class="lg:col-span-6 bg-amber-50/80 p-5 rounded-2xl border border-amber-200/80 space-y-3">
                    <span class="text-xs font-black text-amber-300 block">קרב התכונות על שורש העץ: זמן מול אנרגיה (8 דוגמאות)</span>
                    <div class="p-3 rounded-xl bg-white/90 border border-amber-200/80 text-xs space-y-2">
                        <span class="font-mono text-slate-600">אנטרופיה התחלתית (5 פילאטיס, 3 ריצה):</span>
                        <div class="text-base font-black text-amber-400 font-mono">H(Sport) = 0.9544 bit</div>
                    </div>

                    <div class="space-y-2 text-xs">
                        <div class="p-3 rounded-xl bg-blue-950/40 border border-blue-500/30 flex justify-between items-center">
                            <div>
                                <strong class="text-blue-300 block">תכונה א': זמן (בוקר, צהריים, ערב)</strong>
                                <span class="text-slate-600 font-mono">בוקר(2,2 H=1), צהריים(3,0 H=0), ערב(0,1 H=0)</span>
                            </div>
                            <span class="text-sm font-black text-emerald-400 font-mono">IG = 0.4544</span>
                        </div>

                        <div class="p-3 rounded-xl bg-purple-950/40 border border-purple-500/30 flex justify-between items-center">
                            <div>
                                <strong class="text-purple-300 block">תכונה ב': אנרגיה (עייף, ערני)</strong>
                                <span class="text-slate-600 font-mono">עייף(3,0 H=0), ערני(2,3 H=0.971)</span>
                            </div>
                            <span class="text-sm font-black text-amber-400 font-mono">IG = 0.3476</span>
                        </div>
                    </div>
                </div>

                <div class="lg:col-span-6 space-y-4">
                    <div class="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-slate-800 leading-relaxed space-y-2">
                        <div class="flex items-center gap-2">
                            <span class="text-base">🏆</span>
                            <strong class="text-emerald-300 text-sm font-black">הכרעת ה-ID3: תכונת הזמן מנצחת!</strong>
                        </div>
                        <p>
                            מאחר ש-<span class="font-mono text-emerald-300 font-bold">IG(Time) = 0.4544 > IG(Energy) = 0.3476</span>, התכונה <strong>זמן (Time)</strong> נבחרת לראשות עץ ההחלטה.
                        </p>
                    </div>

                    <div class="p-4 rounded-2xl bg-slate-100/80 border border-amber-200/80 text-xs text-slate-700 leading-relaxed space-y-2">
                        <strong class="text-amber-300 block font-bold">שאלת עומק: האם IG של תכונה בינארית יכול להיות 0?</strong>
                        <p>
                            <strong>כן בהחלט!</strong> אם תכונה בינארית מפצלת את הנתונים לשני חצאים שבכל אחד מהם נשמר בדיוק יחס האב (למשל חצי חיובי וחצי שלילי בכל ענף), האנטרופיה המותנית שווה בדיוק לאנטרופיית האב, ולכן תוספת המידע היא אפס מוחלט ($IG = 0$).
                        </p>
                    </div>
                </div>
            </div>
        `;
    }

    renderMovieCase(vp) {
        vp.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div class="lg:col-span-6 bg-amber-50/80 p-5 rounded-2xl border border-amber-200/80 space-y-3">
                    <span class="text-xs font-black text-amber-300 block">התרת שוויון בבחירת סרט (9 דוגמאות: 4 אוהב, 5 לא)</span>
                    <div class="p-3 rounded-xl bg-white/90 border border-amber-200/80 text-xs font-mono space-y-1 text-slate-700">
                        <div>• H(S) = B(4/9) = 0.991 bit</div>
                        <div>• Guns (אקדחים): Remainder = 4/9 B(3/4) + 5/9 B(2/5)</div>
                        <div>• Clowns (ליצנים): Remainder = 4/9 B(1/4) + 5/9 B(3/5)</div>
                        <div class="text-amber-300 pt-1 font-bold">זהות מתמטית: B(1/4)=B(3/4) וכן B(2/5)=B(3/5) !</div>
                        <div class="text-emerald-400 font-bold">IG(Guns) = IG(Clowns) = 0.552 bit (תיקו מושלם!)</div>
                    </div>

                    <div class="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-xs text-cyan-200">
                        <strong>שבירת השוויון:</strong> על פי כלל העדיפות האפריורי בשאלה, נבחרה התכונה <strong>אקדחים (Guns)</strong> לשורש העץ.
                    </div>
                </div>

                <div class="lg:col-span-6 bg-amber-50/80 p-5 rounded-2xl border border-amber-200/80 space-y-3">
                    <span class="text-xs font-black text-emerald-400 block">עץ ההחלטה הסופי שנבנה:</span>
                    <div class="font-mono text-xs text-slate-800 space-y-1.5 bg-white/90 p-3.5 rounded-xl border border-amber-200/80">
                        <div class="text-blue-400 font-bold">אקדחים? (Root)</div>
                        <div class="pr-3">├── כן: ליצנים?</div>
                        <div class="pr-6">│   ├── כן ──> <span class="text-rose-400 font-bold">לא אוהב</span> (עלה טהור)</div>
                        <div class="pr-6">│   └── לא: קומדיה?</div>
                        <div class="pr-9">│       ├── כן ──> <span class="text-rose-400 font-bold">לא אוהב</span></div>
                        <div class="pr-9">│       └── לא ──> <span class="text-emerald-400 font-bold">אוהב</span></div>
                        <div class="pr-3">└── לא: קומדיה?</div>
                        <div class="pr-6">    ├── כן ──> <span class="text-emerald-400 font-bold">אוהב</span> (עלה טהור)</div>
                        <div class="pr-6">    └── לא: ליצנים?</div>
                        <div class="pr-9">        ├── כן ──> <span class="text-rose-400 font-bold">לא אוהב</span></div>
                        <div class="pr-9">        └── לא ──> <span class="text-amber-400 font-bold">לא אוהב</span> (הצבעת רוב/סיום תכונות)</div>
                    </div>
                </div>
            </div>
        `;
    }

    renderXorCase(vp) {
        vp.innerHTML = `
            <div class="space-y-4">
                <div class="flex items-center justify-between bg-amber-50/80 p-4 rounded-2xl border border-amber-200/80">
                    <div class="flex items-center gap-2">
                        <span class="text-xs font-bold text-slate-700">בחר ייצוג לפונקציית הזוגיות תלת-משתנית:</span>
                    </div>
                    <div class="flex gap-2">
                        <button id="btn-xor-tree" class="py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${this.xorView === 'tree' ? 'bg-purple-600 text-slate-900 shadow-md' : 'bg-slate-100 text-slate-600'}">
                            עץ החלטה מלא (Tree)
                        </button>
                        <button id="btn-xor-bdd" class="py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${this.xorView === 'bdd' ? 'bg-cyan-600 text-slate-900 shadow-md' : 'bg-slate-100 text-slate-600'}">
                            גרף החלטה דחוס (BDD / DAG) 💎
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div class="lg:col-span-7 bg-amber-50/80 p-4 rounded-2xl border border-amber-200/80 flex justify-center">
                        <canvas id="xor-canvas" width="500" height="280" class="block max-w-full h-auto"></canvas>
                    </div>

                    <div class="lg:col-span-5 space-y-3">
                        <div class="p-4 rounded-2xl bg-slate-100/80 border border-amber-200/80 space-y-2 text-xs">
                            <span class="font-black text-amber-300 block text-sm">השוואת סיבוכיות מבנה:</span>
                            <div class="space-y-1.5 text-slate-700">
                                <div class="flex justify-between border-b border-amber-200/80 pb-1">
                                    <span>מדד השוואה</span>
                                    <span class="font-bold">עץ החלטה מול גרף החלטה</span>
                                </div>
                                <div class="flex justify-between">
                                    <span>צמתים פנימיים:</span>
                                    <span class="font-mono text-purple-300 font-bold">7 בעץ מול 4 בגרף!</span>
                                </div>
                                <div class="flex justify-between">
                                    <span>עלי קצה:</span>
                                    <span class="font-mono text-cyan-300 font-bold">8 בעץ מול 2 בלבד בגרף!</span>
                                </div>
                                <div class="flex justify-between">
                                    <span>גדילה ל-n משתנים:</span>
                                    <span class="font-mono text-rose-400 font-bold">O(2ⁿ) מול O(n) ליניארי!</span>
                                </div>
                            </div>
                        </div>

                        <div class="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 text-xs text-cyan-200 leading-relaxed">
                            <strong class="text-cyan-300 block font-bold mb-1">מדוע BDD מנצח את העץ?</strong>
                            גרף ההחלטה מאפשר לצמתים להחזיק <strong>מספר הורים שונים</strong> (Multiple Parents). הודות לכך, תתי-עצים זהים מתמזגים למבנה יהלום יחיד החוסך שכפול של בדיקות!
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btn-xor-tree')?.addEventListener('click', () => {
            this.xorView = 'tree';
            this.render();
        });

        document.getElementById('btn-xor-bdd')?.addEventListener('click', () => {
            this.xorView = 'bdd';
            this.render();
        });

        this.drawXorCanvas();
    }

    drawXorCanvas() {
        const canvas = document.getElementById('xor-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        ctx.clearRect(0, 0, w, h);
        ctx.textAlign = 'center';

        if (this.xorView === 'tree') {
            // Full binary tree (depth 3, 7 internal, 8 leaves)
            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('עץ החלטה מלא לפונקציית XOR (8 עלים משוכפלים)', w / 2, 20);

            // Draw full binary tree
            const rx = w / 2;
            const ry = 45;
            this.drawNode(ctx, rx, ry, 'X₁', '#38bdf8');

            // Level 2
            const l2y = 105;
            const l2x1 = rx - 100;
            const l2x2 = rx + 100;
            this.drawLine(ctx, rx, ry, l2x1, l2y);
            this.drawLine(ctx, rx, ry, l2x2, l2y);
            this.drawNode(ctx, l2x1, l2y, 'X₂', '#818cf8');
            this.drawNode(ctx, l2x2, l2y, 'X₂', '#818cf8');

            // Level 3
            const l3y = 175;
            const l3xs = [l2x1 - 50, l2x1 + 50, l2x2 - 50, l2x2 + 50];
            l3xs.forEach((x, i) => {
                const parentX = i < 2 ? l2x1 : l2x2;
                this.drawLine(ctx, parentX, l2y, x, l3y);
                this.drawNode(ctx, x, l3y, 'X₃', '#c084fc');
            });

            // Leaves (8 leaves)
            const ly = 245;
            l3xs.forEach((x, i) => {
                [-15, 15].forEach((off, j) => {
                    const lx = x + off;
                    this.drawLine(ctx, x, l3y, lx, ly);
                    const val = (i * 2 + j) % 2 === 0 ? '0' : '1';
                    ctx.fillStyle = val === '1' ? '#10b981' : '#f43f5e';
                    ctx.beginPath();
                    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
                    ctx.fill();
                });
            });
        } else {
            // Decision Graph (BDD): Diamond shape with 4 internal nodes and 2 terminal sinks (0 and 1)
            ctx.fillStyle = '#22d3ee';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('גרף החלטה דחוס (BDD) עם שיתוף צמתים ומספר הורים', w / 2, 20);

            const rx = w / 2;
            const ry = 45;
            this.drawNode(ctx, rx, ry, 'X₁', '#22d3ee');

            const l2y = 110;
            const l2x1 = rx - 60;
            const l2x2 = rx + 60;
            this.drawLine(ctx, rx, ry, l2x1, l2y);
            this.drawLine(ctx, rx, ry, l2x2, l2y);
            this.drawNode(ctx, l2x1, l2y, 'X₂ (זוגי)', '#818cf8');
            this.drawNode(ctx, l2x2, l2y, 'X₂ (אי-זוגי)', '#818cf8');

            const l3y = 180;
            const l3x = rx; // merged shared node!
            this.drawLine(ctx, l2x1, l2y, l3x, l3y);
            this.drawLine(ctx, l2x2, l2y, l3x, l3y);
            this.drawNode(ctx, l3x, l3y, 'X₃ (משותף!)', '#f59e0b');

            // 2 Sinks only: 0 and 1
            const sy = 245;
            const s0x = rx - 50;
            const s1x = rx + 50;

            this.drawLine(ctx, l3x, l3y, s0x, sy);
            this.drawLine(ctx, l3x, l3y, s1x, sy);

            ctx.fillStyle = '#f43f5e';
            ctx.beginPath();
            ctx.arc(s0x, sy, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('0', s0x, sy + 4);

            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(s1x, sy, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('1', s1x, sy + 4);
        }
    }

    drawNode(ctx, x, y, label, color) {
        ctx.save();
        ctx.fillStyle = '#fffefb';
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(label, x, y + 3.5);
        ctx.restore();
    }

    drawLine(ctx, x1, y1, x2, y2) {
        ctx.save();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1 + 14);
        ctx.lineTo(x2, y2 - 14);
        ctx.stroke();
        ctx.restore();
    }
}

// Global initialization function
window.initChap11Sim5 = function () {
    const container = document.getElementById('sim-11-5-container');
    if (container && !container.dataset.initialized) {
        new SplitCalculatorLab('sim-11-5-container');
        container.dataset.initialized = 'true';
    }
};

// Safe auto-run
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap11Sim5);
} else {
    window.initChap11Sim5();
}
