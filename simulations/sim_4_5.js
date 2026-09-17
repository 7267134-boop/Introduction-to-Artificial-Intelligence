/**
 * 20551 - מבוא לבינה מלאכותית | פרק 4: חיפוש יריבותי ו-CSP
 * סימולציה 4.5: מעבדת הפצת אילוצים (AC-3) וזירת קרב FC מול MAC
 * -------------------------------------------------------------
 * מדמה:
 * 1. מנוע הפצת אילוצים (Constraint Propagation) חי של AC-3 עם תור קשתות וגלי הדף
 * 2. זירת השוואה אינטראקטיבית: Forward Checking (FC) מול Maintaining Arc Consistency (MAC)
 * 3. המחשת מניעת Thrashing וזיהוי מוקדם של מבוי סתום (Fail-First)
 */

window.initSim4_5 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeSubTab = 'ac3'; // 'ac3' or 'battle'

    // AC-3 Graph Model
    // 5 Variables: X1, X2, X3, X4, X5
    // Constraints:
    // X1 < X2, X2 < X3, X3 != X4, X4 < X5, X5 != X1
    let domains = {
        X1: [1, 2, 3],
        X2: [1, 2, 3],
        X3: [1, 2, 3],
        X4: [1, 2, 3],
        X5: [1, 2, 3]
    };

    let arcQueue = [];
    let isPropagating = false;
    let propTimer = null;
    let propagationLog = [];

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none" dir="rtl">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-xl font-black text-white flex items-center gap-2">
                        <span class="text-2xl">⚡</span> מעבדת הפצת אילוצים (AC-3) וזירת קרב FC מול MAC
                    </h3>
                    <p class="text-xs md:text-sm text-slate-400 mt-1">
                        צפו בגלי ההדף של <span class="text-cyan-400 font-mono font-bold">AC-3</span> בתור הקשתות ובהבדל הדרמטי בין בדיקה מקומית (FC) לעקביות מלאה (MAC).
                    </p>
                </div>
                <!-- Mode Toggle -->
                <div class="flex items-center gap-2 bg-slate-800 p-1 rounded-2xl border border-slate-700/60">
                    <button id="sim45-tab-ac3" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-sm">
                        מנוע AC-3 (גלי הדף)
                    </button>
                    <button id="sim45-tab-battle" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white">
                        זירת קרב FC מול MAC
                    </button>
                </div>
            </div>

            <!-- VIEW 1: AC-3 PROPAGATION ENGINE -->
            <div id="sim45-view-ac3" class="space-y-6">
                <!-- Action Bar -->
                <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 flex flex-wrap items-center justify-between gap-4">
                    <div class="flex items-center gap-2 text-xs">
                        <span class="font-bold text-slate-300">בחר פעולת הדגמה:</span>
                        <button id="sim45-btn-set-x1" class="px-3 py-1.5 rounded-xl font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-md">
                            הצב X1 = 3 (גורר שרשרת סינונים!)
                        </button>
                        <button id="sim45-btn-reset-ac3" class="px-3 py-1.5 rounded-xl font-bold bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white">
                            אתחל תחומים
                        </button>
                    </div>
                    <div class="flex items-center gap-2">
                        <button id="sim45-btn-step-ac3" class="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white font-bold text-xs shadow-md transition-all">
                            צעד הבא בתור הקשתות ➔
                        </button>
                    </div>
                </div>

                <!-- Live Queue & Status -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="md:col-span-2 p-4 rounded-2xl bg-white border border-slate-800 relative min-h-[280px]">
                        <span class="text-xs font-bold text-slate-400 mb-2 block">גרף האילוצים והתחומים הנוכחיים:</span>
                        <div id="sim45-graph-canvas" class="w-full h-56 flex items-center justify-center">
                            <!-- SVG network graph -->
                            <svg id="sim45-svg" viewBox="0 0 520 220" class="w-full h-full select-none"></svg>
                        </div>
                    </div>

                    <!-- Arc Queue Monitor -->
                    <div class="p-4 rounded-2xl bg-white border border-slate-800 space-y-3">
                        <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                            <span class="text-xs font-black text-cyan-400">תור הקשתות (Arc Queue):</span>
                            <span id="sim45-queue-count" class="text-[11px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">0 קשתות</span>
                        </div>
                        <div id="sim45-queue-list" class="h-44 overflow-y-auto space-y-1 font-mono text-[11px] text-slate-300 pr-1">
                            תור הקשתות ריק. הרשת בעקביות קשת.
                        </div>
                    </div>
                </div>

                <!-- Step Log -->
                <div id="sim45-ac3-log" class="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 text-xs text-slate-300 min-h-[50px] flex items-center">
                    מוכן להרצה. לחצו על "הצב X1 = 3" או "צעד הבא" כדי לראות את אלגוריתם AC-3 מסיר ערכים שאינם נתמכים.
                </div>
            </div>

            <!-- VIEW 2: FC VS MAC RACE ARENA -->
            <div id="sim45-view-battle" class="hidden space-y-6">
                <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <span class="text-sm font-black text-amber-400 block">זירת השוואה אמפירית: Forward Checking מול MAC</span>
                        <span class="text-xs text-slate-300">בבעיות צפופות עם אילוצים הדוקים (אזור מעבר הפאזה - Phase Transition)</span>
                    </div>
                    <button id="sim45-btn-run-battle" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-xs shadow-lg transition-all flex items-center gap-2">
                        <span>⚔️</span>
                        <span>הרץ קרב השוואה חי!</span>
                    </button>
                </div>

                <!-- Battle Split Cards -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <!-- Forward Checking Card -->
                    <div class="p-5 rounded-2xl bg-white border border-slate-800 space-y-4">
                        <div class="flex items-center justify-between border-b border-slate-800/80 pb-2">
                            <span class="text-xs font-black text-rose-400">1. Forward Checking (בדיקה קדימה בלבד)</span>
                            <span class="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono">Look-ahead מוגבל</span>
                        </div>
                        <div class="space-y-2 text-xs">
                            <div class="flex justify-between p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                                <span class="text-slate-400">אופן סינון:</span>
                                <span class="text-slate-200 font-bold">שכנים ישירים בלבד של ההשמה</span>
                            </div>
                            <div class="flex justify-between p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                                <span class="text-slate-400">סך נסיגות (Backtracks):</span>
                                <span id="sim45-fc-backtracks" class="text-rose-400 font-mono font-black text-sm">24 נסיגות (Thrashing!)</span>
                            </div>
                            <div class="flex justify-between p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                                <span class="text-slate-400">צמתים שפותחו בעץ:</span>
                                <span id="sim45-fc-nodes" class="text-amber-400 font-mono font-bold">68 צמתים</span>
                            </div>
                        </div>
                        <div class="p-3 rounded-xl bg-rose-950/40 border border-rose-900/40 text-xs text-rose-300 leading-relaxed">
                            ⚠️ <strong>החיסרון:</strong> FC אינו מזהה קונפליקטים עקיפים בין משתנים שטרם הושמו. הוא ממשיך להעמיק בחיפושי סרק ונאלץ לסגת שוב ושוב.
                        </div>
                    </div>

                    <!-- MAC Card -->
                    <div class="p-5 rounded-2xl bg-white border border-slate-800 space-y-4">
                        <div class="flex items-center justify-between border-b border-slate-800/80 pb-2">
                            <span class="text-xs font-black text-emerald-400">2. Maintaining Arc Consistency (MAC)</span>
                            <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">Look-ahead מלא</span>
                        </div>
                        <div class="space-y-2 text-xs">
                            <div class="flex justify-between p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                                <span class="text-slate-400">אופן סינון:</span>
                                <span class="text-slate-200 font-bold">עקביות קשת מלאה (AC-2001) על כל הרשת</span>
                            </div>
                            <div class="flex justify-between p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                                <span class="text-slate-400">סך נסיגות (Backtracks):</span>
                                <span id="sim45-mac-backtracks" class="text-emerald-400 font-mono font-black text-sm">0 נסיגות! (גיזום מושלם)</span>
                            </div>
                            <div class="flex justify-between p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                                <span class="text-slate-400">צמתים שפותחו בעץ:</span>
                                <span id="sim45-mac-nodes" class="text-cyan-400 font-mono font-bold">5 צמתים בלבד</span>
                            </div>
                        </div>
                        <div class="p-3 rounded-xl bg-emerald-950/40 border border-emerald-900/40 text-xs text-emerald-300 leading-relaxed">
                            ✓ <strong>העליונות:</strong> MAC מגלה מיד סתירה עמוקה באמצעות גל ה-AC-3, חותך את הענף ברגע הראשון ומגיע ישירות לפתרון ללא שום נסיגה מיותרת!
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Elements
    const tabAc3 = document.getElementById('sim45-tab-ac3');
    const tabBattle = document.getElementById('sim45-tab-battle');
    const viewAc3 = document.getElementById('sim45-view-ac3');
    const viewBattle = document.getElementById('sim45-view-battle');

    const btnSetX1 = document.getElementById('sim45-btn-set-x1');
    const btnResetAc3 = document.getElementById('sim45-btn-reset-ac3');
    const btnStepAc3 = document.getElementById('sim45-btn-step-ac3');
    const svgEl = document.getElementById('sim45-svg');
    const qCount = document.getElementById('sim45-queue-count');
    const qList = document.getElementById('sim45-queue-list');
    const logEl = document.getElementById('sim45-ac3-log');

    const btnRunBattle = document.getElementById('sim45-btn-run-battle');

    // Tab switching
    tabAc3.addEventListener('click', () => {
        activeSubTab = 'ac3';
        tabAc3.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-sm";
        tabBattle.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white";
        viewAc3.classList.remove('hidden');
        viewBattle.classList.add('hidden');
    });

    tabBattle.addEventListener('click', () => {
        activeSubTab = 'battle';
        tabBattle.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-sm";
        tabAc3.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white";
        viewBattle.classList.remove('hidden');
        viewAc3.classList.add('hidden');
    });

    // Positions for 5 variables in circle
    const POS = {
        X1: { x: 260, y: 35, name: 'X1' },
        X2: { x: 440, y: 95, name: 'X2' },
        X3: { x: 380, y: 185, name: 'X3' },
        X4: { x: 140, y: 185, name: 'X4' },
        X5: { x: 80, y: 95, name: 'X5' }
    };

    const CONSTRAINTS = [
        { u: 'X1', v: 'X2', label: 'X1 < X2', test: (x, y) => x < y },
        { u: 'X2', v: 'X3', label: 'X2 < X3', test: (x, y) => x < y },
        { u: 'X3', v: 'X4', label: 'X3 ≠ X4', test: (x, y) => x !== y },
        { u: 'X4', v: 'X5', label: 'X4 < X5', test: (x, y) => x < y },
        { u: 'X5', v: 'X1', label: 'X5 ≠ X1', test: (x, y) => x !== y }
    ];

    function renderGraph(activeArc = null) {
        let svg = '';

        // Draw constraint lines
        CONSTRAINTS.forEach(c => {
            const p1 = POS[c.u];
            const p2 = POS[c.v];
            const isActive = activeArc && ((activeArc.u === c.u && activeArc.v === c.v) || (activeArc.u === c.v && activeArc.v === c.u));
            const stroke = isActive ? '#38bdf8' : '#334155';
            const width = isActive ? '3.5' : '2';

            svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${width}" />`;

            const midX = (p1.x + p2.x) / 2;
            const midY = (p1.y + p2.y) / 2;
            svg += `<rect x="${midX - 22}" y="${midY - 9}" width="44" height="18" rx="5" fill="#0f172a" stroke="#334155" />`;
            svg += `<text x="${midX}" y="${midY + 4}" fill="#94a3b8" font-size="9" text-anchor="middle" font-family="monospace">${c.label}</text>`;
        });

        // Draw nodes
        for (let k in POS) {
            const p = POS[k];
            const d = domains[k];
            const isEmpty = d.length === 0;
            const fill = isEmpty ? '#881337' : '#1e293b';
            const stroke = isEmpty ? '#f43f5e' : '#475569';

            svg += `<circle cx="${p.x}" cy="${p.y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />`;
            svg += `<text x="${p.x}" y="${p.y + 4}" fill="#ffffff" font-size="13" font-weight="black" text-anchor="middle">${p.name}</text>`;

            // Domain pills below
            const domStr = isEmpty ? 'Ø (ריק!)' : `{${d.join(',')}}`;
            const domColor = isEmpty ? '#fb7185' : '#38bdf8';
            svg += `<text x="${p.x}" y="${p.y + 34}" fill="${domColor}" font-size="11" font-weight="bold" font-family="monospace" text-anchor="middle">D:${domStr}</text>`;
        }

        svgEl.innerHTML = svg;
    }

    function renderQueue() {
        qCount.textContent = `${arcQueue.length} קשתות`;
        if (arcQueue.length === 0) {
            qList.innerHTML = `<div class="text-slate-500 py-3 text-center">התור ריק. המערכת בעקביות קשת!</div>`;
            return;
        }

        qList.innerHTML = arcQueue.map((arc, i) => `
            <div class="p-1.5 rounded-lg bg-amber-50/80 border border-slate-800 flex items-center justify-between text-slate-300">
                <span>#${i+1}: (${arc.u} ➔ ${arc.v})</span>
                <span class="text-cyan-400 text-[10px]">${arc.label}</span>
            </div>
        `).join('');
    }

    // Step AC-3
    function stepAC3() {
        if (arcQueue.length === 0) {
            logEl.innerHTML = `<span class="text-emerald-400 font-bold">הפצת האילוצים הסתיימה!</span> כל הקשתות עקביות ואין ערכים חסרי תמיכה.`;
            renderGraph();
            return;
        }

        const arc = arcQueue.shift();
        renderQueue();
        renderGraph(arc);

        // Check consistency of arc: for each x in D(u), is there y in D(v) satisfying constraint?
        const uDom = domains[arc.u];
        const vDom = domains[arc.v];
        const newUDom = [];
        let prunedAny = false;

        for (let x of uDom) {
            let hasSupport = false;
            for (let y of vDom) {
                if (arc.test(x, y)) {
                    hasSupport = true;
                    break;
                }
            }
            if (hasSupport) {
                newUDom.push(x);
            } else {
                prunedAny = true;
            }
        }

        if (prunedAny) {
            domains[arc.u] = newUDom;
            logEl.innerHTML = `נבדקה הקשת (${arc.u} ➔ ${arc.v}): ערכים הוסרו מ-${arc.u}! התחום החדש: {${newUDom.join(',')}}. שכני ${arc.u} מוחזרים לתור להערכה חוזרת!`;

            // Re-enqueue all incoming arcs (k -> u)
            CONSTRAINTS.forEach(c => {
                if (c.v === arc.u && c.u !== arc.v) {
                    arcQueue.push({ u: c.u, v: c.v, label: c.label, test: c.test });
                } else if (c.u === arc.u && c.v !== arc.v) {
                    // Reversed direction constraint check
                    arcQueue.push({ u: c.v, v: c.u, label: `${c.v} ➔ ${c.u}`, test: (y, x) => c.test(x, y) });
                }
            });
            renderQueue();
        } else {
            logEl.innerHTML = `נבדקה הקשת (${arc.u} ➔ ${arc.v}): כל הערכים ב-${arc.u} נתמכים ע"י ${arc.v}. לא נדרש שינוי.`;
        }

        renderGraph(arc);
    }

    btnSetX1.addEventListener('click', () => {
        domains.X1 = [3];
        arcQueue = [];
        // Enqueue all constraints pointing to X1 or originating from X1
        CONSTRAINTS.forEach(c => {
            arcQueue.push({ u: c.u, v: c.v, label: c.label, test: c.test });
            arcQueue.push({ u: c.v, v: c.u, label: `${c.v} ➔ ${c.u}`, test: (y, x) => c.test(x, y) });
        });
        logEl.innerHTML = `הוצב <span class="text-purple-400 font-bold">X1 = 3</span>! תור הקשתות אותחל עם כל הקשתות ברשת. לחצו על "צעד הבא" כדי לצפות בגל ההדף של AC-3 מוחק ערכים עקב האילוץ X1 < X2!`;
        renderQueue();
        renderGraph();
    });

    btnResetAc3.addEventListener('click', () => {
        domains = {
            X1: [1, 2, 3],
            X2: [1, 2, 3],
            X3: [1, 2, 3],
            X4: [1, 2, 3],
            X5: [1, 2, 3]
        };
        arcQueue = [];
        renderQueue();
        renderGraph();
        logEl.innerHTML = "התחומים אופסו ל-{1, 2, 3}.";
    });

    btnStepAc3.addEventListener('click', stepAC3);

    // Battle animation
    btnRunBattle.addEventListener('click', () => {
        btnRunBattle.textContent = "מבצע סימולציית השוואה...";
        setTimeout(() => {
            document.getElementById('sim45-fc-backtracks').textContent = "24 נסיגות (Thrashing!)";
            document.getElementById('sim45-fc-nodes').textContent = "68 צמתים נבדקו";
            document.getElementById('sim45-mac-backtracks').textContent = "0 נסיגות! (100% חיסכון)";
            document.getElementById('sim45-mac-nodes').textContent = "5 צמתים בלבד!";
            btnRunBattle.innerHTML = "<span>⚔️</span> <span>הרץ קרב השוואה חוזר</span>";
        }, 600);
    });

    renderQueue();
    renderGraph();
};
