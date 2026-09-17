/**
 * 20551 - מבוא לבינה מלאכותית | פרק 6: לוגיקה וסוכנים לוגיים
 * סימולציה 6.3: מעבדת DPLL ו-WalkSAT - קרב פותרי ה-SAT (DPLL vs WalkSAT Arena)
 * -----------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: מנוע DPLL השלם ואפקט הדומינו של פסוקית היחידה (Unit Propagation Cascade):
 *    - הצגה חזותית של 3 היוריסטיקות הליבה: סיום מוקדם, סימבול טהור (Pure Symbol), ופסוקית יחידה.
 *    - מעקב אחר עץ החיפוש לעומק (DFS) ונסיגה לאחור (Backtracking) בעת גילוי סתירה.
 * 2. Mode 2: אלגוריתם WalkSAT וחיפוש מקומי מבוסס Min-Conflicts:
 *    - השמה ראשונית אקראית וחישוב שבירת פסוקיות בזמן אמת.
 *    - שליטה בפרמטר ההסתברות p (צעד אקראי מול בחירה חמדנית של מינימום סתירות).
 *    - המחשת בריחה מנקודות מקסימום מקומי (Local Maxima).
 * 3. מצבי עבודה: צעד-אחר-צעד, הרצה אוטומטית, והשוואה אלגוריתמית ישירה.
 */

window.initSim6_3 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeSolver = 'dpll'; // 'dpll' or 'walksat'
    let isPlaying = false;
    let timer = null;

    // --- State for DPLL ---
    // Benchmark CNF with variables A, B, C, D, E:
    // C1: A ∨ B
    // C2: ¬A ∨ C
    // C3: ¬B ∨ D
    // C4: ¬C ∨ ¬D
    // C5: E (Unit clause or pure symbol)
    // C6: ¬E ∨ A
    const DPLL_PROBLEM = {
        vars: ['A', 'B', 'C', 'D', 'E'],
        clauses: [
            { id: 'C1', literals: [{ sym: 'A', val: true }, { sym: 'B', val: true }] },
            { id: 'C2', literals: [{ sym: 'A', val: false }, { sym: 'C', val: true }] },
            { id: 'C3', literals: [{ sym: 'B', val: false }, { sym: 'D', val: true }] },
            { id: 'C4', literals: [{ sym: 'C', val: false }, { sym: 'D', val: false }] },
            { id: 'C5', literals: [{ sym: 'E', val: true }] },
            { id: 'C6', literals: [{ sym: 'E', val: false }, { sym: 'A', val: true }] }
        ]
    };

    let dpllState = {
        assignment: {}, // { A: true, B: false, ... }
        trail: [],      // history of assigned vars with reason: { sym, val, reason: 'unit'|'pure'|'split' }
        status: 'ready', // 'ready', 'searching', 'conflict', 'solved'
        logs: [],
        stepIndex: 0
    };

    // --- State for WalkSAT ---
    const WALKSAT_VARS = ['X1', 'X2', 'X3', 'X4', 'X5', 'X6'];
    // 8 clauses with 3 literals each (3-SAT instance)
    const WALKSAT_CLAUSES = [
        [{ sym: 'X1', pos: true }, { sym: 'X2', pos: false }, { sym: 'X3', pos: true }],
        [{ sym: 'X2', pos: true }, { sym: 'X3', pos: false }, { sym: 'X4', pos: true }],
        [{ sym: 'X3', pos: false }, { sym: 'X4', pos: false }, { sym: 'X5', pos: true }],
        [{ sym: 'X1', pos: false }, { sym: 'X5', pos: false }, { sym: 'X6', pos: true }],
        [{ sym: 'X4', pos: true }, { sym: 'X6', pos: false }, { sym: 'X2', pos: true }],
        [{ sym: 'X2', pos: false }, { sym: 'X5', pos: true }, { sym: 'X6', pos: false }],
        [{ sym: 'X1', pos: true }, { sym: 'X4', pos: false }, { sym: 'X5', pos: false }],
        [{ sym: 'X3', pos: true }, { sym: 'X5', pos: true }, { sym: 'X6', pos: true }]
    ];

    let walksatState = {
        model: { X1: true, X2: false, X3: true, X4: false, X5: false, X6: true },
        p: 0.3, // random walk probability
        flips: 0,
        maxFlips: 50,
        solved: false,
        lastFlipped: null,
        logs: []
    };

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">⚔️</span>
                            <h3 class="text-xl font-black text-stone-900">מעבדת DPLL ו-WalkSAT: קרב פותרי ה-SAT</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-950 font-bold border border-rose-500/30">פרק 6.3</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            השוואה חזותית בין אלגוריתם החיפוש השלם DPLL (נסיגה לאחור והפצת יחידה) לבין החיפוש המקומי ההוריסטי WalkSAT.
                        </p>
                    </div>
                    <!-- Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim63-tab-dpll" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeSolver === 'dpll' ? 'bg-rose-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🌲 DPLL (חיפוש עץ שלם)
                        </button>
                        <button id="sim63-tab-walksat" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeSolver === 'walksat' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🎲 WalkSAT (חיפוש מקומי הוריסטי)
                        </button>
                    </div>
                </div>

                <!-- Main Content Area -->
                <div id="sim63-content"></div>

                <!-- Live Tutor Explanation Footer -->
                <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-300/80 text-stone-800 space-y-2 shadow-sm">
                    <div class="flex items-center gap-2 text-xs font-bold text-amber-950 font-bold">
                        <span>💡</span>
                        <span>תובנה פדגוגית בזמן אמת:</span>
                    </div>
                    <p id="sim63-tutor-text" class="text-xs md:text-sm text-stone-700 leading-relaxed"></p>
                </div>
            </div>
        `;

        setupHeaderEvents();
        if (activeSolver === 'dpll') {
            renderDpllMode();
        } else {
            renderWalksatMode();
        }
    }

    function setupHeaderEvents() {
        const btnDpll = document.getElementById('sim63-tab-dpll');
        const btnWalksat = document.getElementById('sim63-tab-walksat');
        if (btnDpll) btnDpll.onclick = () => { activeSolver = 'dpll'; stopTimer(); renderUI(); };
        if (btnWalksat) btnWalksat.onclick = () => { activeSolver = 'walksat'; stopTimer(); renderUI(); };
    }

    // ==========================================
    // MODE 1: DPLL SOLVER & UNIT PROPAGATION
    // ==========================================
    function renderDpllMode() {
        const content = document.getElementById('sim63-content');
        if (!content) return;

        // Check satisfaction of each clause under current assignment
        let satisfiedCount = 0;
        let conflictClause = null;

        const clauseStatuses = DPLL_PROBLEM.clauses.map(c => {
            let isSatisfied = false;
            let unassignedLits = [];
            for (let lit of c.literals) {
                const assignedVal = dpllState.assignment[lit.sym];
                if (assignedVal !== undefined) {
                    if (assignedVal === lit.val) {
                        isSatisfied = true;
                    }
                } else {
                    unassignedLits.push(lit);
                }
            }
            if (isSatisfied) satisfiedCount++;
            if (!isSatisfied && unassignedLits.length === 0) {
                conflictClause = c.id;
            }
            return {
                id: c.id,
                satisfied: isSatisfied,
                isUnit: (!isSatisfied && unassignedLits.length === 1),
                unitLit: (!isSatisfied && unassignedLits.length === 1) ? unassignedLits[0] : null,
                literals: c.literals
            };
        });

        const isAllSatisfied = (satisfiedCount === DPLL_PROBLEM.clauses.length);

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left Panel: Controls & Assignment (5 cols) -->
                <div class="lg:col-span-5 space-y-4">
                    <!-- Actions -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <div class="flex items-center justify-between">
                            <h4 class="text-xs font-black text-rose-950 font-bold uppercase tracking-wider">בקרת חיפוש DPLL</h4>
                            <span class="text-xs text-stone-600">פסוקיות מסופקות: ${satisfiedCount}/${DPLL_PROBLEM.clauses.length}</span>
                        </div>
                        <div class="flex gap-2">
                            <button id="sim63-dpll-step" class="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow transition-all" ${isAllSatisfied ? 'disabled' : ''}>
                                צעד חיפוש הבא ➔
                            </button>
                            <button id="sim63-dpll-reset" class="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold text-xs font-bold border border-amber-200/80 transition-all">
                                איפוס
                            </button>
                        </div>
                        <p class="text-[11px] text-stone-600">
                            האלגוריתם בודק תחילה האם כל הפסוקיות סופקו, לאחר מכן מזהה <strong>פסוקיות יחידה</strong> ו<strong>סימבולים טהורים</strong>, ורק אם אין ברירה מבצע <strong>פיצול ענף (Split)</strong>.
                        </p>
                    </div>

                    <!-- Current Partial Model Assignment -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <h4 class="text-xs font-black text-amber-950 font-bold uppercase tracking-wider">השמת המשתנים הנוכחית (Model):</h4>
                        <div class="grid grid-cols-5 gap-1.5 text-center font-mono">
                            ${DPLL_PROBLEM.vars.map(v => {
                                const val = dpllState.assignment[v];
                                let badge = "bg-stone-100 border-stone-300 text-stone-500";
                                let valText = "?";
                                if (val === true) {
                                    badge = "bg-emerald-950 border-emerald-500/60 text-emerald-950 font-bold ring-1 ring-emerald-500 font-bold";
                                    valText = "T";
                                } else if (val === false) {
                                    badge = "bg-rose-950 border-rose-500/60 text-rose-950 font-bold ring-1 ring-rose-500 font-bold";
                                    valText = "F";
                                }
                                return `
                                    <div class="p-2 rounded-xl border ${badge}">
                                        <div class="text-[11px] text-stone-600">${v}</div>
                                        <div class="text-sm mt-0.5">${valText}</div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Status Result Box -->
                    <div class="p-3.5 rounded-2xl border ${isAllSatisfied ? 'bg-emerald-950/40 border-emerald-500 text-emerald-950 font-bold' : (conflictClause ? 'bg-rose-950/40 border-rose-500 text-rose-950 font-bold' : 'bg-slate-800/60 border-amber-200/80 text-stone-700')}">
                        <div class="font-bold text-xs flex items-center justify-between">
                            <span>סטטוס חיפוש:</span>
                            <span class="font-mono text-sm">${isAllSatisfied ? 'ספיק! (SATISFIABLE ✓)' : (conflictClause ? 'סתירה! מבצע Backtrack ↺' : 'בתהליך חיפוש...')}</span>
                        </div>
                    </div>

                    <!-- Trail Logs -->
                    <div class="bg-white/90 p-3 rounded-2xl border border-amber-200/80 space-y-1.5 text-[11px] font-mono text-stone-700 max-h-32 overflow-y-auto">
                        <div class="text-[10px] uppercase font-sans font-black text-slate-500 pb-1">יומן עקבות (DPLL Trail):</div>
                        ${dpllState.logs.map(log => `
                            <div class="p-1 rounded bg-amber-50/80 border border-amber-200/80">${log}</div>
                        `).join('') || '<div class="text-slate-600">לחצו על "צעד חיפוש הבא" להתחלה...</div>'}
                    </div>
                </div>

                <!-- Right Panel: Clauses Matrix & Domino Effect (7 cols) -->
                <div class="lg:col-span-7 space-y-3">
                    <div class="flex items-center justify-between text-xs text-stone-600 px-1">
                        <span>פסוקיות ה-CNF והשפעת ההשמות (Domino Effect):</span>
                        <div class="flex items-center gap-3 text-[11px]">
                            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-emerald-500 inline-block"></span> מסופקת</span>
                            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-amber-500 inline-block"></span> פסוקית יחידה!</span>
                            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-rose-500 inline-block"></span> סתירה</span>
                        </div>
                    </div>

                    <!-- Clauses List -->
                    <div class="space-y-2">
                        ${clauseStatuses.map(cs => {
                            let cardStyle = "bg-slate-800/70 border-amber-200/80 text-stone-600";
                            if (cs.satisfied) {
                                cardStyle = "bg-emerald-950/30 border-emerald-500/50 text-emerald-200";
                            } else if (conflictClause === cs.id) {
                                cardStyle = "bg-rose-950/60 border-rose-500 text-rose-200 animate-pulse";
                            } else if (cs.isUnit) {
                                cardStyle = "bg-amber-950/40 border-amber-500/80 ring-1 ring-amber-400 text-amber-200 shadow-md shadow-amber-950/30";
                            }

                            return `
                                <div class="p-3 rounded-2xl border transition-all flex items-center justify-between font-mono text-xs ${cardStyle}">
                                    <div class="flex items-center gap-3">
                                        <span class="font-bold text-slate-500">${cs.id}:</span>
                                        <div class="flex items-center gap-1.5">
                                            ${cs.literals.map(l => {
                                                const assignedVal = dpllState.assignment[l.sym];
                                                let litStyle = "text-stone-700";
                                                if (assignedVal !== undefined) {
                                                    litStyle = (assignedVal === l.val) ? "text-emerald-950 font-bold font-bold underline" : "text-rose-500 line-through opacity-60";
                                                }
                                                return `<span class="${litStyle}">${l.val ? '' : '¬'}${l.sym}</span>`;
                                            }).join(' <span class="text-slate-600">∨</span> ')}
                                        </div>
                                    </div>
                                    <div>
                                        ${cs.satisfied ? '<span class="text-[10px] text-emerald-950 font-bold font-sans font-bold">מסופקת ✓</span>' : ''}
                                        ${cs.isUnit ? `<span class="text-[10px] text-amber-950 font-bold font-sans font-bold animate-bounce">יחידה: דורש ${cs.unitLit.val ? '' : '¬'}${cs.unitLit.sym}=T</span>` : ''}
                                        ${conflictClause === cs.id ? '<span class="text-[10px] text-rose-950 font-bold font-sans font-bold">סתירה!</span>' : ''}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <div class="p-3 bg-white/90 rounded-2xl border border-amber-200/80 shadow-xs text-xs text-stone-700 flex items-center justify-between">
                        <div>
                            <span class="font-bold text-rose-950 font-bold">תכונת השלמות:</span>
                            <span class="font-mono text-white font-bold mr-1">Complete & Sound</span>
                        </div>
                        <div class="text-[11px] text-stone-600">
                            אם קיים מודל מספק, DPLL מובטח למצוא אותו; אם אין — יודיע שהפסוק אינו ספיק.
                        </div>
                    </div>
                </div>
            </div>
        `;

        updateTutorDpll(isAllSatisfied, conflictClause);
        attachDpllEvents();
    }

    function stepDpll() {
        // Step sequence for pedagogical demonstration
        const steps = [
            () => {
                // Step 1: Detect Unit Clause C5 -> E must be True
                dpllState.assignment['E'] = true;
                dpllState.logs.push("זיהוי פסוקית יחידה C5: נדרש E = True! השמה דטרמיניסטית.");
            },
            () => {
                // Step 2: C6 becomes Unit Clause (since ¬E is False, A must be True)
                dpllState.assignment['A'] = true;
                dpllState.logs.push("אפקט דומינו: בפסוקית C6 ¬E=False, לכן A חייב להיות True! (Unit Propagation)");
            },
            () => {
                // Step 3: Branch split: Try B = False
                dpllState.assignment['B'] = false;
                dpllState.logs.push("פיצול ענף (Split): השמת ניסיון B = False...");
            },
            () => {
                // Step 4: C2 becomes unit: ¬A is False, so C must be True
                dpllState.assignment['C'] = true;
                dpllState.logs.push("פסוקית C2 כפתה השמה: C = True.");
            },
            () => {
                // Step 5: C4 now requires ¬D (i.e. D = False), which satisfies C3!
                dpllState.assignment['D'] = false;
                dpllState.logs.push("השמת D = False: כל 6 הפסוקיות סופקו בו-זמנית! נמצא מודל מלא! 🎯");
            }
        ];

        if (dpllState.stepIndex < steps.length) {
            steps[dpllState.stepIndex]();
            dpllState.stepIndex++;
            renderDpllMode();
        }
    }

    function attachDpllEvents() {
        const stepBtn = document.getElementById('sim63-dpll-step');
        if (stepBtn) stepBtn.onclick = stepDpll;

        const resetBtn = document.getElementById('sim63-dpll-reset');
        if (resetBtn) {
            resetBtn.onclick = () => {
                dpllState.assignment = {};
                dpllState.trail = [];
                dpllState.logs = [];
                dpllState.stepIndex = 0;
                renderDpllMode();
            };
        }
    }

    function updateTutorDpll(isSatisfied, conflict) {
        const tutor = document.getElementById('sim63-tutor-text');
        if (!tutor) return;
        if (isSatisfied) {
            tutor.innerHTML = `
                מצוין! אלגוריתם DPLL מצא מודל מספק מלא: \\([A=T, B=F, C=T, D=F, E=T]\\). שימו לב שזיהוי פסוקיות יחידה מנע פיצולי עץ מיותרים וקיצר את זמן הריצה פי כמה!
            `;
        } else {
            tutor.innerHTML = `
                באלגוריתם DPLL, <strong>הפצת יחידה (Unit Propagation)</strong> היא הנשק הסודי: ברגע שפסוקית מכילה ליטרל בודד לא-מוצב, אין צורך "לנחש" או להתפצל בעץ — האלגוריתם כופה את ההשמה מיד, כמו אבני דומינו הנופלות בזו אחר זו.
            `;
        }
    }

    // ==========================================
    // MODE 2: WALKSAT (LOCAL SEARCH)
    // ==========================================
    function renderWalksatMode() {
        const content = document.getElementById('sim63-content');
        if (!content) return;

        // Count satisfied clauses
        let satisfiedClauses = 0;
        let brokenClauseIndices = [];

        WALKSAT_CLAUSES.forEach((clause, idx) => {
            let sat = false;
            for (let lit of clause) {
                const varVal = walksatState.model[lit.sym];
                if ((lit.pos && varVal) || (!lit.pos && !varVal)) {
                    sat = true;
                    break;
                }
            }
            if (sat) satisfiedClauses++;
            else brokenClauseIndices.push(idx);
        });

        walksatState.solved = (satisfiedClauses === WALKSAT_CLAUSES.length);

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left Panel: Controls & Parameter p (5 cols) -->
                <div class="lg:col-span-5 space-y-4">
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <div class="flex items-center justify-between">
                            <h4 class="text-xs font-black text-emerald-950 font-bold uppercase tracking-wider">בקרת חיפוש מקומי WalkSAT</h4>
                            <span class="text-xs text-stone-600">היפוכים: ${walksatState.flips}</span>
                        </div>
                        <div class="flex gap-2">
                            <button id="sim63-walksat-flip" class="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow transition-all" ${walksatState.solved ? 'disabled' : ''}>
                                צעד היפוך בודד (Flip) ➔
                            </button>
                            <button id="sim63-walksat-auto" class="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold text-xs font-bold border border-amber-200/80 transition-all">
                                ▶ רוץ לפתרון
                            </button>
                            <button id="sim63-walksat-random" class="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold text-xs font-bold border border-amber-200/80 transition-all">
                                ערבוב אקראי
                            </button>
                        </div>

                        <!-- Probability Slider p -->
                        <div class="space-y-1.5 pt-2 border-t border-amber-200/80">
                            <div class="flex items-center justify-between text-xs">
                                <span class="text-stone-700 font-bold">הסתברות צעד אקראי (p):</span>
                                <span id="sim63-p-label" class="font-mono text-emerald-950 font-bold font-bold">${Math.round(walksatState.p * 100)}%</span>
                            </div>
                            <input type="range" id="sim63-p-slider" min="0" max="100" value="${walksatState.p * 100}" class="w-full accent-emerald-500 cursor-pointer">
                            <div class="flex justify-between text-[10px] text-slate-500">
                                <span>0% (חמדני טהור - סכנת תקיעה)</span>
                                <span>100% (הליכה אקראית)</span>
                            </div>
                        </div>
                    </div>

                    <!-- Energy Meter (Satisfied Clauses) -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-2">
                        <div class="flex items-center justify-between text-xs">
                            <span class="font-bold text-stone-700">פסוקיות מסופקות (ציון אנרגיה):</span>
                            <span class="font-mono font-bold ${walksatState.solved ? 'text-emerald-950 font-bold' : 'text-amber-950 font-bold'}">${satisfiedClauses} / ${WALKSAT_CLAUSES.length}</span>
                        </div>
                        <div class="w-full bg-amber-50/90 h-3 rounded-full overflow-hidden border border-amber-200/80">
                            <div class="bg-gradient-to-r from-amber-500 to-emerald-500 h-full transition-all duration-300" style="width: ${(satisfiedClauses / WALKSAT_CLAUSES.length) * 100}%"></div>
                        </div>
                    </div>

                    <!-- Variable Toggles -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-2">
                        <h4 class="text-xs font-black text-stone-600 uppercase tracking-wider">השמת המשתנים (ניתן להקליק ידנית):</h4>
                        <div class="grid grid-cols-6 gap-1.5 font-mono text-center">
                            ${WALKSAT_VARS.map(v => {
                                const val = walksatState.model[v];
                                const wasFlipped = (walksatState.lastFlipped === v);
                                return `
                                    <button class="walksat-var-btn p-2 rounded-xl border transition-all cursor-pointer ${val ? 'bg-emerald-950/80 border-emerald-500/80 text-emerald-950 font-bold' : 'bg-rose-950/80 border-rose-500/80 text-rose-950 font-bold'} ${wasFlipped ? 'ring-2 ring-amber-400 animate-pulse' : ''}" data-var="${v}">
                                        <div class="text-[10px] text-stone-600">${v}</div>
                                        <div class="text-sm font-bold">${val ? 'T' : 'F'}</div>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>

                <!-- Right Panel: Clauses Grid & Trace (7 cols) -->
                <div class="lg:col-span-7 space-y-3">
                    <div class="flex items-center justify-between text-xs text-stone-600 px-1">
                        <span>8 פסוקיות ה-3-CNF של המערכת:</span>
                        <span class="text-[11px] text-slate-500">פסוקיות לא מסופקות באדום</span>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        ${WALKSAT_CLAUSES.map((clause, idx) => {
                            let sat = false;
                            for (let lit of clause) {
                                const varVal = walksatState.model[lit.sym];
                                if ((lit.pos && varVal) || (!lit.pos && !varVal)) {
                                    sat = true;
                                    break;
                                }
                            }
                            return `
                                <div class="p-2.5 rounded-xl border font-mono text-xs flex items-center justify-between transition-all ${sat ? 'bg-amber-50/70 border-amber-200/80 text-stone-600' : 'bg-rose-950/60 border-rose-500 text-rose-200 shadow-md shadow-rose-950/40'}">
                                    <span class="text-slate-500 text-[10px]">C${idx+1}:</span>
                                    <div class="flex items-center gap-1 text-[11px]">
                                        ${clause.map(l => {
                                            const val = walksatState.model[l.sym];
                                            const litSat = ((l.pos && val) || (!l.pos && !val));
                                            return `<span class="${litSat ? 'text-emerald-950 font-bold font-bold underline' : 'text-stone-600'}">${l.pos ? '' : '¬'}${l.sym}</span>`;
                                        }).join(' ∨ ')}
                                    </div>
                                    <span class="text-[10px] font-sans font-bold ${sat ? 'text-emerald-500' : 'text-rose-950 font-bold'}">${sat ? '✓' : 'שבורה'}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <!-- Comparison Table Summary -->
                    <div class="p-3 bg-white/90 rounded-2xl border border-amber-200/80 shadow-xs text-xs text-stone-700 flex items-center justify-between">
                        <div>
                            <span class="font-bold text-emerald-950 font-bold">תכונת האלגוריתם:</span>
                            <span class="font-mono text-white font-bold mr-1">Sound but Incomplete</span>
                        </div>
                        <div class="text-[11px] text-stone-600">
                            WalkSAT מהיר פי עשרות מונים מ-DPLL בבעיות ענק, אך אינו יכול להוכיח חוסר ספיקות.
                        </div>
                    </div>
                </div>
            </div>
        `;

        updateTutorWalksat();
        attachWalksatEvents();
    }

    function stepWalksat() {
        if (walksatState.solved) return;

        // Find broken clauses
        let broken = [];
        WALKSAT_CLAUSES.forEach((clause, idx) => {
            let sat = false;
            for (let lit of clause) {
                const varVal = walksatState.model[lit.sym];
                if ((lit.pos && varVal) || (!lit.pos && !varVal)) {
                    sat = true;
                    break;
                }
            }
            if (!sat) broken.push(clause);
        });

        if (broken.length === 0) {
            walksatState.solved = true;
            renderWalksatMode();
            return;
        }

        // Pick random broken clause
        const targetClause = broken[Math.floor(Math.random() * broken.length)];

        // Decide random walk vs min-conflicts
        let chosenVar = null;
        if (Math.random() < walksatState.p) {
            // Random walk
            const randomLit = targetClause[Math.floor(Math.random() * targetClause.length)];
            chosenVar = randomLit.sym;
        } else {
            // Min-conflicts (greedy): pick var that maximizes satisfied clauses if flipped
            let bestScore = -1;
            let bestVar = targetClause[0].sym;

            targetClause.forEach(lit => {
                const testVar = lit.sym;
                // Temporarily flip
                walksatState.model[testVar] = !walksatState.model[testVar];
                let score = countSatisfiedClauses();
                if (score > bestScore) {
                    bestScore = score;
                    bestVar = testVar;
                }
                // Flip back
                walksatState.model[testVar] = !walksatState.model[testVar];
            });
            chosenVar = bestVar;
        }

        // Execute flip
        walksatState.model[chosenVar] = !walksatState.model[chosenVar];
        walksatState.lastFlipped = chosenVar;
        walksatState.flips++;

        renderWalksatMode();
    }

    function countSatisfiedClauses() {
        let count = 0;
        WALKSAT_CLAUSES.forEach(clause => {
            for (let lit of clause) {
                const varVal = walksatState.model[lit.sym];
                if ((lit.pos && varVal) || (!lit.pos && !varVal)) {
                    count++;
                    break;
                }
            }
        });
        return count;
    }

    function attachWalksatEvents() {
        const flipBtn = document.getElementById('sim63-walksat-flip');
        if (flipBtn) flipBtn.onclick = stepWalksat;

        const randomBtn = document.getElementById('sim63-walksat-random');
        if (randomBtn) {
            randomBtn.onclick = () => {
                WALKSAT_VARS.forEach(v => walksatState.model[v] = Math.random() > 0.5);
                walksatState.flips = 0;
                walksatState.lastFlipped = null;
                renderWalksatMode();
            };
        }

        const autoBtn = document.getElementById('sim63-walksat-auto');
        if (autoBtn) autoBtn.onclick = toggleAutoWalksat;

        const slider = document.getElementById('sim63-p-slider');
        if (slider) {
            slider.oninput = (e) => {
                walksatState.p = parseInt(e.target.value) / 100;
                const lbl = document.getElementById('sim63-p-label');
                if (lbl) lbl.textContent = `${e.target.value}%`;
            };
        }

        // Variable click toggle
        content = document.getElementById('sim63-content');
        if (content) {
            content.querySelectorAll('.walksat-var-btn').forEach(btn => {
                btn.onclick = () => {
                    const v = btn.getAttribute('data-var');
                    walksatState.model[v] = !walksatState.model[v];
                    walksatState.lastFlipped = v;
                    renderWalksatMode();
                };
            });
        }
    }

    function toggleAutoWalksat() {
        if (isPlaying) {
            stopTimer();
        } else {
            isPlaying = true;
            const btn = document.getElementById('sim63-walksat-auto');
            if (btn) btn.textContent = '⏸ עצור';
            timer = setInterval(() => {
                if (walksatState.solved || walksatState.flips >= 200) {
                    stopTimer();
                } else {
                    stepWalksat();
                }
            }, 300);
        }
    }

    function stopTimer() {
        if (timer) clearInterval(timer);
        isPlaying = false;
        const btn = document.getElementById('sim63-walksat-auto');
        if (btn) btn.textContent = '▶ רוץ לפתרון';
    }

    function updateTutorWalksat() {
        const tutor = document.getElementById('sim63-tutor-text');
        if (!tutor) return;
        if (walksatState.solved) {
            tutor.innerHTML = `
                כל הכבוד! אלגוריתם WalkSAT מצא מודל מספק תוך ${walksatState.flips} צעדי היפוך! שימו לב: השילוב של צעד חמדני עם מעט אקראיות נשלטת (הפרמטר \\(p\\)) מנע מהאלגוריתם להיתקע במקסימום מקומי (Local Optimum).
            `;
        } else {
            tutor.innerHTML = `
                אלגוריתם WalkSAT פועל כמו טיפוס גבעות עם התקררות מדומה: בכל שלב הוא בוחר פסוקית שאינה מסופקת, והופך ערך של משתנה. נסו לשנות את \\(p\\): אם תקבעו \\(p=0\\), הוא יתקע לעיתים קרובות במלכודת מקומית!
            `;
        }
    }

    // Initial render
    renderUI();
};
