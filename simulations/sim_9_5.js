/**
 * Simulation 9.5: מעבדת הנדסה לאחור וזרימת כדורי Bayes-Ball
 * Reverse Engineering & Bayes-Ball Active Simulation
 */
window.initSim9_5 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
    <div class="sim-wrapper flex flex-col h-full bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl overflow-hidden font-sans border-2 border-stone-700/80 shadow-2xl select-none" dir="rtl">
        <!-- Header Bar -->
        <div class="flex flex-wrap items-center justify-between p-4 border-b border-amber-200/80 bg-amber-50/90 gap-3">
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-400 flex items-center justify-center font-bold text-sm">
                    9.5
                </div>
                <div>
                    <h4 class="font-black text-sm text-stone-900 flex items-center gap-2">
                        <span>מעבדת הנדסה לאחור וזרימת כדורי Bayes-Ball</span>
                        <span class="text-[10px] px-2 py-0.5 rounded-md bg-purple-900/60 text-purple-300 font-mono">Reverse Engineering & Bayes-Ball</span>
                    </h4>
                    <p class="text-[11px] text-stone-600">חילוץ מבנה רשת מטבלת 8 שורות וסימולציית כדורי בייס לבדיקת אי-תלות מותנית</p>
                </div>
            </div>
            <!-- Sub-Mode Switcher -->
            <div class="flex items-center gap-1.5 bg-stone-200/70 p-1 rounded-xl border border-stone-300 text-xs">
                <button id="btn-sub-reverse" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-purple-600 text-stone-900 shadow-sm cursor-pointer">
                    חלק 1: הנדסה לאחור (6 רשתות)
                </button>
                <button id="btn-sub-ball" class="px-3 py-1.5 rounded-lg font-bold transition-all text-stone-600 hover:text-stone-900 cursor-pointer">
                    חלק 2: סימולטור Bayes-Ball
                </button>
            </div>
        </div>

        <!-- Main Content Area -->
        <div class="flex-1 overflow-y-auto p-4">
            <!-- SECTION 1: REVERSE ENGINEERING -->
            <div id="section-reverse" class="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <!-- 8-Row Joint Table & Candidate Buttons (6 cols) -->
                <div class="lg:col-span-6 flex flex-col gap-3">
                    <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 space-y-3">
                        <span class="text-xs font-bold text-slate-200 block">טבלת ההתפלגות המשותפת P(A, B, C) הנתונה בבחינה</span>
                        <div class="overflow-x-auto rounded-lg border border-amber-200/80 text-[11px] font-mono">
                            <table class="w-full text-center border-collapse">
                                <thead class="bg-amber-50/80 text-stone-600 border-b border-amber-200/80">
                                    <tr><th class="p-1.5">A</th><th class="p-1.5">B</th><th class="p-1.5">C</th><th class="p-1.5 text-cyan-300">P(A,B,C)</th></tr>
                                </thead>
                                <tbody class="divide-y divide-slate-800/60 text-stone-700">
                                    <tr><td>0</td><td>0</td><td>0</td><td>0.15</td></tr>
                                    <tr><td>0</td><td>0</td><td>1</td><td>0.10</td></tr>
                                    <tr class="bg-rose-950/20 text-rose-300"><td>0</td><td>1</td><td>0</td><td>0.00</td></tr>
                                    <tr><td>0</td><td>1</td><td>1</td><td>0.25</td></tr>
                                    <tr><td>1</td><td>0</td><td>0</td><td>0.15</td></tr>
                                    <tr><td>1</td><td>0</td><td>1</td><td>0.10</td></tr>
                                    <tr class="bg-rose-950/20 text-rose-300"><td>1</td><td>1</td><td>0</td><td>0.00</td></tr>
                                    <tr><td>1</td><td>1</td><td>1</td><td>0.25</td></tr>
                                </tbody>
                            </table>
                        </div>
                        <div class="text-[11px] font-mono text-stone-600">
                            Marginals: P(A=0)=0.5, P(B=0)=0.5, P(C=0)=0.3 | <strong>A ⊥ {B, C}</strong>
                        </div>
                    </div>

                    <!-- 6 Candidate Graph Selector -->
                    <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3 flex flex-col gap-2">
                        <span class="text-xs font-bold text-purple-300 block">בחרו רשת מועמדת לבדיקה:</span>
                        <div class="grid grid-cols-3 gap-1.5 text-xs">
                            <button class="btn-cand p-2 rounded-lg bg-amber-50/80 hover:bg-stone-100 border border-amber-200/80 font-bold transition-all text-stone-700 cursor-pointer" data-cand="1">רשת 1: ללא קשתות</button>
                            <button class="btn-cand p-2 rounded-lg bg-amber-50/80 hover:bg-stone-100 border border-amber-200/80 font-bold transition-all text-stone-700 cursor-pointer" data-cand="2">רשת 2: A-B קשר</button>
                            <button class="btn-cand p-2 rounded-lg bg-emerald-950 border border-emerald-600 font-black transition-all text-emerald-300 cursor-pointer shadow-sm" data-cand="3">רשת 3: A מבודד, C→B ★</button>
                            <button class="btn-cand p-2 rounded-lg bg-amber-50/80 hover:bg-stone-100 border border-amber-200/80 font-bold transition-all text-stone-700 cursor-pointer" data-cand="4">רשת 4: מזלג A</button>
                            <button class="btn-cand p-2 rounded-lg bg-amber-50/80 hover:bg-stone-100 border border-amber-200/80 font-bold transition-all text-stone-700 cursor-pointer" data-cand="5">רשת 5: שרשרת A</button>
                            <button class="btn-cand p-2 rounded-lg bg-amber-50/80 hover:bg-stone-100 border border-amber-200/80 font-bold transition-all text-stone-700 cursor-pointer" data-cand="6">רשת 6: B→A←C</button>
                        </div>
                    </div>
                </div>

                <!-- Analysis & Verdict (6 cols) -->
                <div class="lg:col-span-6 flex flex-col gap-3">
                    <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-3">
                        <div class="flex items-center justify-between border-b border-amber-200/80 pb-2">
                            <span id="title-cand-name" class="text-xs font-bold text-emerald-950 font-bold">רשת 3: A מבודד לחלוטין וקשת C → B</span>
                            <span id="badge-cand-status" class="text-xs px-2.5 py-0.5 rounded-full bg-emerald-900/80 text-emerald-300 font-bold">
                                הרשת הנכונה והיחידה!
                            </span>
                        </div>

                        <!-- Graph Visual Canvas -->
                        <div class="w-full h-36 bg-amber-50/80 rounded-xl border border-amber-200/80 flex items-center justify-center p-2">
                            <svg id="svg-reverse-cand" class="w-full h-full" viewBox="0 0 320 120">
                                <!-- Drawn by JS -->
                            </svg>
                        </div>

                        <!-- Verdict Text -->
                        <div id="text-cand-verdict" class="p-3 bg-amber-50/80 rounded-xl border border-amber-200/80 text-xs text-stone-700 leading-relaxed font-sans space-y-1">
                            <!-- Populated by JS -->
                        </div>
                    </div>
                </div>
            </div>

            <!-- SECTION 2: BAYES-BALL SIMULATION -->
            <div id="section-ball" class="hidden grid grid-cols-1 lg:grid-cols-12 gap-4">
                <!-- SVG Ball Court & Controls (8 cols) -->
                <div class="lg:col-span-8 flex flex-col gap-3">
                    <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-3">
                        <div class="flex items-center justify-between border-b border-amber-200/80 pb-2">
                            <span class="text-xs font-bold text-slate-200">מגרש זרימת הכדורים של Bayes (רשת סדום עם מחקר S)</span>
                            <div class="flex items-center gap-2">
                                <button id="btn-fire-ball" class="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-stone-900 font-black text-xs transition-all shadow-md cursor-pointer flex items-center gap-1.5">
                                    <span>🎾 שגר כדור מ-S ל-G!</span>
                                </button>
                            </div>
                        </div>

                        <!-- Bayes Ball SVG Court -->
                        <div class="relative w-full h-64 bg-amber-50/80 rounded-xl border border-amber-200/80 flex items-center justify-center overflow-hidden">
                            <svg id="svg-bayes-court" class="w-full h-full" viewBox="0 0 460 220">
                                <defs>
                                    <marker id="ball-arrow" viewBox="0 0 10 10" refX="17" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                                    </marker>
                                </defs>
                                <!-- Connections -->
                                <line x1="80" y1="50" x2="230" y2="110" stroke="#64748b" stroke-width="2.5" marker-end="url(#ball-arrow)" />
                                <line x1="380" y1="50" x2="230" y2="110" stroke="#64748b" stroke-width="2.5" marker-end="url(#ball-arrow)" />
                                <line x1="230" y1="110" x2="150" y2="175" stroke="#64748b" stroke-width="2" marker-end="url(#ball-arrow)" />
                                <line x1="230" y1="110" x2="310" y2="175" stroke="#64748b" stroke-width="2" marker-end="url(#ball-arrow)" />

                                <!-- Node S -->
                                <g id="court-node-s" class="cursor-pointer" transform="translate(80, 50)">
                                    <circle r="22" fill="#0f172a" stroke="#3b82f6" stroke-width="2.5" />
                                    <text y="5" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">S (מקור)</text>
                                </g>

                                <!-- Node G -->
                                <g id="court-node-g" class="cursor-pointer" transform="translate(380, 50)">
                                    <circle r="22" fill="#0f172a" stroke="#10b981" stroke-width="2.5" />
                                    <text y="5" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">G (יעד)</text>
                                </g>

                                <!-- Node M (Collider) -->
                                <g id="court-node-m" class="cursor-pointer" transform="translate(230, 110)">
                                    <circle id="court-m-circle" r="26" fill="#1e293b" stroke="#f59e0b" stroke-width="3" />
                                    <text y="5" fill="#ffffff" font-size="13" font-weight="black" text-anchor="middle">M</text>
                                    <text id="court-m-obs" y="38" fill="#f59e0b" font-size="9" text-anchor="middle">לחץ לצפייה</text>
                                </g>

                                <!-- Node B -->
                                <g id="court-node-b" class="cursor-pointer" transform="translate(150, 175)">
                                    <circle id="court-b-circle" r="20" fill="#0f172a" stroke="#64748b" stroke-width="2" />
                                    <text y="4" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">B</text>
                                </g>

                                <!-- Node C -->
                                <g id="court-node-c" class="cursor-pointer" transform="translate(310, 175)">
                                    <circle id="court-c-circle" r="20" fill="#0f172a" stroke="#64748b" stroke-width="2" />
                                    <text y="4" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">C</text>
                                </g>

                                <!-- Virtual Tennis Ball -->
                                <circle id="tennis-ball" cx="80" cy="50" r="9" fill="#eab308" stroke="#ffffff" stroke-width="2" style="display: none;" />
                            </svg>
                        </div>
                    </div>
                </div>

                <!-- Ball Flow Log & Rule Card (4 cols) -->
                <div class="lg:col-span-4 flex flex-col gap-3">
                    <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-2.5">
                        <span class="text-xs font-bold text-amber-950 font-bold border-b border-amber-200/80 pb-1.5">חוקי ניתוב כדור ב-Collider</span>
                        <p class="text-xs text-stone-700 leading-relaxed">
                            מבנה $S \to M \leftarrow G$ הוא <strong>מסעף התכנסות (V-Structure)</strong>.
                        </p>
                        <div class="p-2.5 bg-amber-50/80 rounded-lg text-[11px] space-y-1 text-stone-700 font-mono">
                            <div>• <strong>אם M נסתר:</strong> הכדור נופל לבור ונחסם! ($S \perp G$).</div>
                            <div>• <strong>אם M נצפה (Observed):</strong> הגשר נפתח והכדור עובר! ($S \not\perp G \mid M$).</div>
                        </div>
                        <div id="ball-run-log" class="p-2.5 bg-amber-50/80 border border-amber-200/80 rounded-lg text-xs font-bold text-cyan-300 min-h-[50px] flex items-center justify-center text-center">
                            לחצו על "שגר כדור!" לצפייה במסלול.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;

    // Mode Switcher Elements
    const btnSubReverse = document.getElementById('btn-sub-reverse');
    const btnSubBall = document.getElementById('btn-sub-ball');
    const secReverse = document.getElementById('section-reverse');
    const secBall = document.getElementById('section-ball');

    btnSubReverse.addEventListener('click', () => {
        btnSubReverse.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-purple-600 text-stone-900 shadow-sm cursor-pointer';
        btnSubBall.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-stone-600 hover:text-stone-900 cursor-pointer';
        secReverse.classList.remove('hidden');
        secBall.classList.add('hidden');
    });

    btnSubBall.addEventListener('click', () => {
        btnSubBall.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-purple-600 text-stone-900 shadow-sm cursor-pointer';
        btnSubReverse.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-stone-600 hover:text-stone-900 cursor-pointer';
        secBall.classList.remove('hidden');
        secReverse.classList.add('hidden');
    });

    // Part 1: Candidate Graphs Details
    const candButtons = document.querySelectorAll('.btn-cand');
    const candTitle = document.getElementById('title-cand-name');
    const candBadge = document.getElementById('badge-cand-status');
    const candSvg = document.getElementById('svg-reverse-cand');
    const candVerdict = document.getElementById('text-cand-verdict');

    const candData = {
        '1': {
            title: 'רשת 1: שלושה צמתים מנותקים לחלוטין (ללא קשתות)',
            status: 'נפסלת לחלוטין ✗',
            badgeClass: 'bg-rose-900/80 text-rose-300',
            svg: `
                <g transform="translate(60, 60)"><circle r="20" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" font-weight="bold" text-anchor="middle">A</text></g>
                <g transform="translate(160, 60)"><circle r="20" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" font-weight="bold" text-anchor="middle">B</text></g>
                <g transform="translate(260, 60)"><circle r="20" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" font-weight="bold" text-anchor="middle">C</text></g>
            `,
            verdict: '<strong class="text-rose-400">סיבת הפסילה:</strong> הרשת מניחה ש-$B$ ו-$C$ בלתי תלויים לחלוטין ($B \\perp C$). אולם מהטבלה: $P(B=1, C=0) = 0$, בעוד שהמכפלה היא $0.5 \\times 0.3 = 0.15 \\neq 0$. קיימת תלות חזקה ביניהם!'
        },
        '2': {
            title: 'רשת 2: קשר בין A ל-B (למשל A → B)',
            status: 'נפסלת ✗',
            badgeClass: 'bg-rose-900/80 text-rose-300',
            svg: `
                <g transform="translate(80, 60)"><circle r="20" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" font-weight="bold" text-anchor="middle">A</text></g>
                <line x1="102" y1="60" x2="178" y2="60" stroke="#f43f5e" stroke-width="2" />
                <g transform="translate(200, 60)"><circle r="20" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" font-weight="bold" text-anchor="middle">B</text></g>
                <g transform="translate(260, 60)"><circle r="18" fill="#0f172a" stroke="#64748b" stroke-width="1.5" /><text y="4" fill="#fff" font-size="10" text-anchor="middle">C</text></g>
            `,
            verdict: '<strong class="text-rose-400">סיבת הפסילה:</strong> מניחה תלות בין $A$ ל-$B$, אך הוכחנו שבטבלה מתקיים $P(A=0, B=0) = 0.25 = P(A=0)P(B=0)$ — כלומר $A$ ו-$B$ בלתי תלויים שולית!'
        },
        '3': {
            title: 'רשת 3: A מבודד לחלוטין, וקשת מכוונת C → B (או B → C)',
            status: 'הרשת הנכונה והיחידה! ✓',
            badgeClass: 'bg-emerald-900/80 text-emerald-300',
            svg: `
                <g transform="translate(60, 60)"><circle r="22" fill="#0f172a" stroke="#10b981" stroke-width="2.5" /><text y="4" fill="#fff" font-weight="bold" text-anchor="middle">A</text></g>
                <g transform="translate(180, 60)"><circle r="22" fill="#0f172a" stroke="#10b981" stroke-width="2.5" /><text y="4" fill="#fff" font-weight="bold" text-anchor="middle">C</text></g>
                <line x1="204" y1="60" x2="256" y2="60" stroke="#10b981" stroke-width="2.5" marker-end="url(#arrow-cyan)" />
                <g transform="translate(280, 60)"><circle r="22" fill="#0f172a" stroke="#10b981" stroke-width="2.5" /><text y="4" fill="#fff" font-weight="bold" text-anchor="middle">B</text></g>
            `,
            verdict: '<strong class="text-emerald-950 font-bold">הוכחת נכונות:</strong> $P(A, B, C) = P(A) \\cdot P(B \\mid C) \\cdot P(C) = P(A) \\cdot P(B, C)$. זהו הפירוק המדויק והמינימלי ביותר המשקף ש-$A$ מנותק לחלוטין בעוד ש-$B$ ו-$C$ תלויים זה בזה!'
        },
        '4': {
            title: 'רשת 4: מבנה מזלג B ← A → C',
            status: 'נפסלת ✗',
            badgeClass: 'bg-rose-900/80 text-rose-300',
            svg: `
                <g transform="translate(160, 30)"><circle r="18" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" text-anchor="middle">A</text></g>
                <line x1="145" y1="45" x2="95" y2="85" stroke="#f43f5e" stroke-width="2" />
                <line x1="175" y1="45" x2="225" y2="85" stroke="#f43f5e" stroke-width="2" />
                <g transform="translate(80, 95)"><circle r="18" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" text-anchor="middle">B</text></g>
                <g transform="translate(240, 95)"><circle r="18" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" text-anchor="middle">C</text></g>
            `,
            verdict: '<strong class="text-rose-400">סיבת הפסילה:</strong> מניחה אי-תלות מותנית $B \\perp C \\mid A$. אולם בפועל $P(B=1, C=0 \\mid A=0) = 0$, בעוד שהמכפלה המותנית היא $0.5 \\times 0.3 = 0.15 \\neq 0$.'
        },
        '5': {
            title: 'רשת 5: שרשרת סדרתית A → B → C',
            status: 'נפסלת ✗',
            badgeClass: 'bg-rose-900/80 text-rose-300',
            svg: `
                <g transform="translate(60, 60)"><circle r="18" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" text-anchor="middle">A</text></g>
                <line x1="80" y1="60" x2="140" y2="60" stroke="#f43f5e" stroke-width="2" />
                <g transform="translate(160, 60)"><circle r="18" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" text-anchor="middle">B</text></g>
                <line x1="180" y1="60" x2="240" y2="60" stroke="#f43f5e" stroke-width="2" />
                <g transform="translate(260, 60)"><circle r="18" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" text-anchor="middle">C</text></g>
            `,
            verdict: '<strong class="text-rose-400">סיבת הפסילה:</strong> מניחה קשר ישיר בין $A$ ל-$B$, ומניחה ש-$A$ משפיע על $C$ דרך $B$. שני הדברים סותרים את אי-התלות המוחלטת של $A$.'
        },
        '6': {
            title: 'רשת 6: מבנה התנגשות B → A ← C',
            status: 'נפסלת ✗',
            badgeClass: 'bg-rose-900/80 text-rose-300',
            svg: `
                <g transform="translate(80, 95)"><circle r="18" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" text-anchor="middle">B</text></g>
                <line x1="95" y1="85" x2="145" y2="45" stroke="#f43f5e" stroke-width="2" />
                <line x1="225" y1="85" x2="175" y2="45" stroke="#f43f5e" stroke-width="2" />
                <g transform="translate(160, 30)"><circle r="18" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" text-anchor="middle">A</text></g>
                <g transform="translate(240, 95)"><circle r="18" fill="#0f172a" stroke="#f43f5e" stroke-width="2" /><text y="4" fill="#fff" text-anchor="middle">C</text></g>
            `,
            verdict: '<strong class="text-rose-400">סיבת הפסילה:</strong> כפי שהודגם בפתרון הבחינה, פירוק זה נכשל בשחזור ערכי הטבלה (למשל עבור המצב $0,0,0$ חישוב הפירוק אינו מניב $0.15$).'
        }
    };

    candButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            candButtons.forEach(b => {
                b.className = 'btn-cand p-2 rounded-lg bg-amber-50/80 hover:bg-stone-100 border border-amber-200/80 font-bold transition-all text-stone-700 cursor-pointer';
            });
            btn.className = 'btn-cand p-2 rounded-lg bg-purple-900/60 border border-purple-500 font-bold transition-all text-stone-900 cursor-pointer';

            const c = candData[btn.dataset.cand];
            candTitle.textContent = c.title;
            candBadge.textContent = c.status;
            candBadge.className = `text-xs px-2.5 py-0.5 rounded-full font-bold ${c.badgeClass}`;
            candSvg.innerHTML = c.svg;
            candVerdict.innerHTML = c.verdict;
        });
    });

    // Trigger initial
    document.querySelector('.btn-cand[data-cand="3"]').click();

    // Part 2: Bayes Ball Active Logic
    let isMObserved = false;
    const courtMCircle = document.getElementById('court-m-circle');
    const courtMObs = document.getElementById('court-m-obs');
    const nodeMCourt = document.getElementById('court-node-m');
    const btnFireBall = document.getElementById('btn-fire-ball');
    const tennisBall = document.getElementById('tennis-ball');
    const ballLog = document.getElementById('ball-run-log');

    nodeMCourt.addEventListener('click', () => {
        isMObserved = !isMObserved;
        if (isMObserved) {
            courtMCircle.setAttribute('fill', '#854d0e');
            courtMCircle.setAttribute('stroke', '#fbbf24');
            courtMObs.textContent = 'נצפה (Observed)';
            courtMObs.setAttribute('fill', '#fde047');
        } else {
            courtMCircle.setAttribute('fill', '#1e293b');
            courtMCircle.setAttribute('stroke', '#f59e0b');
            courtMObs.textContent = 'לחץ לצפייה';
            courtMObs.setAttribute('fill', '#f59e0b');
        }
    });

    btnFireBall.addEventListener('click', () => {
        tennisBall.style.display = 'block';
        tennisBall.setAttribute('cx', '80');
        tennisBall.setAttribute('cy', '50');
        ballLog.textContent = 'הכדור יוצא מ-S לעבר M...';

        let progress = 0;
        const interval = setInterval(() => {
            progress += 0.05;
            if (progress <= 0.5) {
                // Move from S(80,50) to M(230,110)
                const t = progress / 0.5;
                tennisBall.setAttribute('cx', 80 + (230 - 80) * t);
                tennisBall.setAttribute('cy', 50 + (110 - 50) * t);
            } else if (!isMObserved) {
                // Ball blocked at M!
                clearInterval(interval);
                ballLog.innerHTML = '<span class="text-rose-400">✗ הכדור נחסם ב-M! (M נסתר ב-Collider). S ו-G בלתי תלויים שולית! P(G) = P(G|S) מתקיים!</span>';
                setTimeout(() => { tennisBall.style.display = 'none'; }, 2000);
            } else {
                // M is observed, ball crosses to G(380,50)!
                const t = (progress - 0.5) / 0.5;
                tennisBall.setAttribute('cx', 230 + (380 - 230) * t);
                tennisBall.setAttribute('cy', 110 + (50 - 110) * t);

                if (progress >= 1.0) {
                    clearInterval(interval);
                    ballLog.innerHTML = '<span class="text-emerald-950 font-bold">✓ הכדור עבר דרך M ל-G! (M נצפה פותח את ה-Collider). תופעת Explaining Away: S ו-G תלויים מותנית בהינתן M!</span>';
                    setTimeout(() => { tennisBall.style.display = 'none'; }, 2500);
                }
            }
        }, 30);
    });
};
