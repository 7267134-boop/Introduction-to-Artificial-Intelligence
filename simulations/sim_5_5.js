/**
 * 20551 - מבוא לבינה מלאכותית | פרק 5: בעיות סיפוק אילוצים (CSPs)
 * סימולציה 5.5: מעבדת התשבץ והמספרים הזרים (Interactive Crossword & Coprime Solver Lab)
 * ---------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. מקרה בוחן 1: תשבץ 3x3 מילים:
 *    - מאגר של 40 מילים בנות 3 אותיות.
 *    - סינון AC-3 חי המצמצם את המאגר בדיוק ל-2 מילים לכל משתנה!
 *    - מעקב צעד-אחר-צעד אחר אלגוריתם Backtracking עם יוריסטיקות MRV, Degree, LCV ו-Forward Checking
 *      עד לקבלת הפתרון המלא: A1=boa, A2=ear, A3=eft מול D1=bee, D2=oaf, D3=art.
 * 2. מקרה בוחן 2: תת-קבוצת מספרים זרים (Coprime Boolean CSP):
 *    - 8 מתגי משתנים בוליאניים {4, 6, 10, 12, 25, 32, 40, 57} עם יעד קיבולת p=3.
 *    - תצוגת דרגות קונפליקט בגרף (המספרים 6, 10, 12, 40 בדרגה 6!).
 *    - הפעלת Forward Checking אוטומטית שנועלת את השכנים הלא-זרים ל-False.
 *    - המחשת ההוכחה המתמטית מדוע AC אינו תורם דבר לאחר FC (בשל התקיימות ריקה - Vacuously True).
 */

window.initSim5_5 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'crossword'; // 'crossword' or 'coprime'
    let isPlaying = false;
    let playTimer = null;
    let stepIdx = 0;
    let speed = 900; // ms

    // --- Crossword 3x3 State ---
    const FULL_WORD_BANK = [
        'add', 'ado', 'age', 'ago', 'aid', 'ail', 'aim', 'air', 'and', 'any',
        'ape', 'apt', 'arc', 'are', 'ark', 'arm', 'art', 'ash', 'ask', 'auk',
        'awe', 'awl', 'aye', 'bad', 'bag', 'ban', 'bat', 'bee', 'boa', 'ear',
        'eel', 'eft', 'far', 'fat', 'fit', 'lee', 'oaf', 'rat', 'tar', 'tie'
    ];

    let cwGrid = [
        ['', '', ''],
        ['', '', ''],
        ['', '', '']
    ];

    let cwVars = {
        A1: { word: null, domain: [...FULL_WORD_BANK] },
        A2: { word: null, domain: [...FULL_WORD_BANK] },
        A3: { word: null, domain: [...FULL_WORD_BANK] },
        D1: { word: null, domain: [...FULL_WORD_BANK] },
        D2: { word: null, domain: [...FULL_WORD_BANK] },
        D3: { word: null, domain: [...FULL_WORD_BANK] }
    };

    let cwFiltered = false; // Whether AC-3 was run

    // --- Coprime State ---
    const NUMBERS = [4, 6, 10, 12, 25, 32, 40, 57];
    const GCD_MATRIX = {};
    NUMBERS.forEach(n1 => {
        GCD_MATRIX[n1] = {};
        NUMBERS.forEach(n2 => {
            GCD_MATRIX[n1][n2] = gcd(n1, n2);
        });
    });

    function gcd(a, b) {
        while (b) { let t = b; b = a % b; a = t; }
        return a;
    }

    let coprimeState = {
        vars: { 4: null, 6: null, 10: null, 12: null, 25: null, 32: null, 40: null, 57: null },
        fcActive: true,
        targetP: 3
    };

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">🧩</span>
                            <h3 class="text-xl font-black text-stone-900">סדנת פתרון מקרים מעשיים: תשבץ 3x3 ומספרים זרים</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">פרק 5.5</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            פתרון מודרך של שני תרגילי העוגן מהמבחנים: תשבץ מילים עם AC-3 ו-FC, ומודל בוליאני למספרים זרים.
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-white/85 p-1.5 rounded-2xl border border-amber-200/80 shadow-xs">
                        <button id="sim55-tab-cw" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'crossword' ? 'bg-purple-600 text-stone-900 shadow' : 'text-stone-600 hover:text-stone-900'}">
                            📝 תשבץ מילים 3x3
                        </button>
                        <button id="sim55-tab-cp" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'coprime' ? 'bg-purple-600 text-stone-900 shadow' : 'text-stone-600 hover:text-stone-900'}">
                            🔢 מספרים זרים (Boolean CSP)
                        </button>
                    </div>
                </div>

                <!-- Main View Workspace -->
                <div id="sim55-view-container"></div>

                <!-- Tutor Explanation Box -->
                <div class="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/70 space-y-1.5">
                    <div class="flex items-center gap-2 text-xs font-bold text-amber-400">
                        <span>💡</span>
                        <span>תובנה פדגוגית מרכזית:</span>
                    </div>
                    <p id="sim55-tutor-text" class="text-xs md:text-sm text-stone-700 leading-relaxed">
                        בתרגילים אלו נבחנת ההבנה העמוקה של בחירת הייצוג: משתני מילים מול משתני אותיות, והתנהגות היוריסטיקות בשורש לעומת המשך החיפוש.
                    </p>
                </div>
            </div>
        `;

        setupHeaderEvents();
        if (activeTab === 'crossword') {
            renderCrosswordView();
        } else {
            renderCoprimeView();
        }
    }

    function setupHeaderEvents() {
        const btnCW = document.getElementById('sim55-tab-cw');
        const btnCP = document.getElementById('sim55-tab-cp');
        if (btnCW) btnCW.onclick = () => { activeTab = 'crossword'; stopPlay(); renderUI(); };
        if (btnCP) btnCP.onclick = () => { activeTab = 'coprime'; stopPlay(); renderUI(); };
    }

    // ===============================================
    // VIEW 1: CROSSWORD 3x3 SOLVER
    // ===============================================
    function renderCrosswordView() {
        const view = document.getElementById('sim55-view-container');
        if (!view) return;

        view.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Board & Visual Grid (Col 6) -->
                <div class="lg:col-span-6 bg-[#fffefb] p-5 rounded-2xl border border-amber-200/80 flex flex-col items-center">
                    <div class="w-full flex items-center justify-between text-xs text-stone-600 font-medium mb-4 px-1">
                        <span class="font-bold">לוח תשבץ 3x3 (A1..A3 אופקי, D1..D3 אנכי)</span>
                        <span class="px-2 py-0.5 rounded-full text-xs font-bold ${cwFiltered ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-stone-600'}">
                            ${cwFiltered ? 'עקביות קשת AC-3: פעילה (2 מילים למשתנה)' : 'מאגר מלא: 40 מילים'}
                        </span>
                    </div>

                    <!-- 3x3 Grid with Slot Labels -->
                    <div class="relative p-6 bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs">
                        <!-- Top Column Headers (D1, D2, D3) -->
                        <div class="flex justify-between w-[210px] mb-2 px-3 text-xs font-mono font-bold text-blue-400">
                            <span>D1 ↓</span>
                            <span>D2 ↓</span>
                            <span>D3 ↓</span>
                        </div>

                        <div class="flex items-center">
                            <!-- Right Row Headers (A1, A2, A3) -->
                            <div class="flex flex-col justify-between h-[210px] mr-2 py-3 text-xs font-mono font-bold text-amber-400 text-right">
                                <span>A1 →</span>
                                <span>A2 →</span>
                                <span>A3 →</span>
                            </div>

                            <!-- 3x3 Letters Grid -->
                            <div class="grid grid-cols-3 gap-2 w-[210px] h-[210px]">
                                ${[0, 1, 2].map(r => [0, 1, 2].map(c => `
                                    <div class="flex items-center justify-center rounded-xl font-mono text-2xl font-black transition-all ${cwGrid[r][c] ? 'bg-blue-600/30 text-stone-900 border-2 border-blue-400 shadow-lg scale-105' : 'bg-slate-800/80 text-slate-600 border border-slate-700/60'}">
                                        ${cwGrid[r][c] ? cwGrid[r][c].toUpperCase() : '·'}
                                    </div>
                                `).join('')).join('')}
                            </div>
                        </div>
                    </div>

                    <!-- Active Placements Badges -->
                    <div class="grid grid-cols-2 gap-3 w-full mt-5 text-xs font-mono">
                        <div class="p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs space-y-1">
                            <span class="text-amber-400 font-bold">שורות (Horizontal):</span>
                            <div class="text-[11px] text-stone-700">A1: <span class="font-bold text-stone-900">${cwVars.A1.word || '-'}</span> | A2: <span class="font-bold text-stone-900">${cwVars.A2.word || '-'}</span> | A3: <span class="font-bold text-stone-900">${cwVars.A3.word || '-'}</span></div>
                        </div>
                        <div class="p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs space-y-1">
                            <span class="text-blue-400 font-bold">עמודות (Vertical):</span>
                            <div class="text-[11px] text-stone-700">D1: <span class="font-bold text-stone-900">${cwVars.D1.word || '-'}</span> | D2: <span class="font-bold text-stone-900">${cwVars.D2.word || '-'}</span> | D3: <span class="font-bold text-stone-900">${cwVars.D3.word || '-'}</span></div>
                        </div>
                    </div>
                </div>

                <!-- Controls & Step Tracer (Col 6) -->
                <div class="lg:col-span-6 space-y-4">
                    <!-- Controls -->
                    <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-3">
                        <h4 class="text-xs font-black text-slate-200 uppercase tracking-wider">שלבי פתרון מודרכים</h4>
                        <div class="grid grid-cols-2 gap-2">
                            <button id="sim55-cw-ac3" class="py-2.5 px-3 rounded-xl text-xs font-black transition-all bg-emerald-600 hover:bg-emerald-500 text-stone-900 shadow flex items-center justify-center gap-1.5">
                                <span>⚡ הפעל סינון AC-3</span>
                            </button>
                            <button id="sim55-cw-step" class="py-2.5 px-3 rounded-xl text-xs font-black transition-all bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-stone-900 shadow flex items-center justify-center gap-1.5">
                                <span>⏭️ צעד Backtracking</span>
                            </button>
                        </div>
                        <div class="grid grid-cols-2 gap-2 pt-1">
                            <button id="sim55-cw-autorun" class="py-2 px-3 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-stone-900 transition-all flex items-center justify-center gap-1">
                                <span>▶️ פתרון אוטומטי מלא</span>
                            </button>
                            <button id="sim55-cw-reset" class="py-2 px-3 rounded-xl text-xs font-bold bg-slate-700 hover:bg-slate-600 text-stone-700 hover:text-stone-900 transition-all">
                                🔄 איפוס לוח
                            </button>
                        </div>
                    </div>

                    <!-- Filtered Domains Inspector -->
                    <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-2 text-xs">
                        <h4 class="font-bold text-slate-200 flex items-center justify-between">
                            <span>תחומי מילים (Domains):</span>
                            <span class="text-[10px] text-stone-600 font-mono">הגודל הנוכחי: ${cwVars.A1.domain.length} מילים</span>
                        </h4>
                        <div class="grid grid-cols-2 gap-2 font-mono text-[11px] max-h-[140px] overflow-y-auto pr-1">
                            ${['A1', 'A2', 'A3', 'D1', 'D2', 'D3'].map(v => `
                                <div class="p-2 rounded-lg bg-white/85 border border-amber-200/80 shadow-xs">
                                    <span class="font-bold text-indigo-400">${v}:</span>
                                    <span class="text-stone-700">{${cwVars[v].domain.slice(0, 3).join(', ')}${cwVars[v].domain.length > 3 ? '...' : ''}}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;

        setupCrosswordEvents();
    }

    const CW_STEPS = [
        {
            desc: "שלב 1: שוויון ב-MRV (כולם בגודל 2) ושוויון בדרגה (כולם 3). שבירת שוויון אלפביתית בוחרת ב-A1. יוריסטיקת LCV בוחרת במילה 'boa' שמשאירה מקסימום אפשרויות!",
            action: () => {
                cwVars.A1.word = 'boa';
                cwGrid[0] = ['b', 'o', 'a'];
                // Forward Checking
                cwVars.D1.domain = ['bee'];
                cwVars.D2.domain = ['oaf'];
                cwVars.D3.domain = ['art'];
            }
        },
        {
            desc: "שלב 2: יוריסטיקת MRV מזהה של-D2 נותרה מילה אחת בלבד: 'oaf' (|D|=1)! השמה מיידית D2 = 'oaf'. Forward Checking קובע את האותיות האמצעיות ב-A2 ('a') וב-A3 ('f').",
            action: () => {
                cwVars.D2.word = 'oaf';
                cwGrid[1][1] = 'a';
                cwGrid[2][1] = 'f';
                cwVars.A2.domain = ['ear'];
                cwVars.A3.domain = ['eft'];
            }
        },
        {
            desc: "שלב 3: MRV בוחר ב-A3 (מילה יחידה: 'eft'). הצבה A3 = 'eft'. כעת D3 חייב להסתיים ב-'t' (art), ו-D1 חייב להסתיים ב-'e' (bee).",
            action: () => {
                cwVars.A3.word = 'eft';
                cwGrid[2] = ['e', 'f', 't'];
                cwVars.D1.domain = ['bee'];
                cwVars.D3.domain = ['art'];
            }
        },
        {
            desc: "שלב 4: השלמת השמות: A2='ear', D1='bee', D3='art'. הפתרון הסופי מושלם! כל 6 המילים שונות וכל ההצטלבויות מדויקות להפליא.",
            action: () => {
                cwVars.A2.word = 'ear';
                cwVars.D1.word = 'bee';
                cwVars.D3.word = 'art';
                cwGrid[1] = ['e', 'a', 'r'];
            }
        }
    ];

    function stepCrossword() {
        if (!cwFiltered) {
            runAC3Crossword();
            return;
        }

        if (stepIdx < CW_STEPS.length) {
            CW_STEPS[stepIdx].action();
            updateTutor(CW_STEPS[stepIdx].desc);
            stepIdx++;
            renderCrosswordView();
        } else {
            updateTutor("🎉 פתרון התשבץ הושלם בהצלחה מלאה!");
            stopPlay();
        }
    }

    function runAC3Crossword() {
        cwFiltered = true;
        // Exact AC-3 result from exam problem:
        cwVars.A1.domain = ['bee', 'boa'];
        cwVars.A2.domain = ['ear', 'oaf'];
        cwVars.A3.domain = ['art', 'eft'];
        cwVars.D1.domain = ['bee', 'boa'];
        cwVars.D2.domain = ['ear', 'oaf'];
        cwVars.D3.domain = ['art', 'eft'];

        updateTutor("אלגוריתם AC-3 רץ על 40 המילים: כל המילים שלא נמצאה להן התאמה בהצטלבויות נמחקו! התחומים הצטמצמו ל-2 מילים בדיוק לכל משתנה!");
        renderCrosswordView();
    }

    function resetCrossword() {
        stopPlay();
        stepIdx = 0;
        cwFiltered = false;
        cwGrid = [
            ['', '', ''],
            ['', '', ''],
            ['', '', '']
        ];
        cwVars = {
            A1: { word: null, domain: [...FULL_WORD_BANK] },
            A2: { word: null, domain: [...FULL_WORD_BANK] },
            A3: { word: null, domain: [...FULL_WORD_BANK] },
            D1: { word: null, domain: [...FULL_WORD_BANK] },
            D2: { word: null, domain: [...FULL_WORD_BANK] },
            D3: { word: null, domain: [...FULL_WORD_BANK] }
        };
        updateTutor("לוח התשבץ אופס למצב מלא עם 40 מילים.");
        renderCrosswordView();
    }

    function setupCrosswordEvents() {
        const btnAC3 = document.getElementById('sim55-cw-ac3');
        const btnStep = document.getElementById('sim55-cw-step');
        const btnAuto = document.getElementById('sim55-cw-autorun');
        const btnReset = document.getElementById('sim55-cw-reset');

        if (btnAC3) btnAC3.onclick = runAC3Crossword;
        if (btnStep) btnStep.onclick = () => { stopPlay(); stepCrossword(); };
        if (btnAuto) {
            btnAuto.onclick = () => {
                if (!cwFiltered) runAC3Crossword();
                isPlaying = true;
                playTimer = setInterval(() => {
                    if (stepIdx < CW_STEPS.length) {
                        stepCrossword();
                    } else {
                        stopPlay();
                    }
                }, speed);
            };
        }
        if (btnReset) btnReset.onclick = resetCrossword;
    }

    // ===============================================
    // VIEW 2: COPRIME SUBSET (BOOLEAN CSP)
    // ===============================================
    function renderCoprimeView() {
        const view = document.getElementById('sim55-view-container');
        if (!view) return;

        // Degrees calculation
        const degrees = {
            4: 5,  // conflicts with 6, 10, 12, 32, 40
            6: 6,  // conflicts with 4, 10, 12, 32, 40, 57
            10: 6, // conflicts with 4, 6, 12, 25, 32, 40
            12: 6, // conflicts with 4, 6, 10, 32, 40, 57
            25: 2, // conflicts with 10, 40
            32: 5, // conflicts with 4, 6, 10, 12, 40
            40: 6, // conflicts with 4, 6, 10, 12, 25, 32
            57: 2  // conflicts with 6, 12
        };

        const trueCount = Object.values(coprimeState.vars).filter(v => v === true).length;

        view.innerHTML = `
            <div class="space-y-6">
                <!-- Overview Header Box -->
                <div class="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                    <div>
                        <h4 class="text-sm font-black text-indigo-200 flex items-center gap-2">
                            <span>🔢</span> מודל CSP בוליאני למספרים זרים: S = {4, 6, 10, 12, 25, 32, 40, 57}, p = 3
                        </h4>
                        <p class="text-xs text-stone-700 mt-1">
                            אילוץ קיבולת גלובלי: בדיוק 3 מספרים מקבלים True. אילוצי זרות בינאריים: לכל שני מספרים שאינם זרים (gcd &gt; 1), אסור ששניהם יהיו True!
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="px-3 py-1 rounded-xl text-xs font-mono font-bold ${trueCount === 3 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-800 text-stone-600'}">
                            נבחרו (True): ${trueCount} / 3
                        </span>
                        <button id="sim55-cp-reset" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 border border-slate-700">
                            🔄 איפוס
                        </button>
                    </div>
                </div>

                <!-- Interactive 8 Number Switches Grid -->
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    ${NUMBERS.map(num => {
                        const val = coprimeState.vars[num];
                        const deg = degrees[num];
                        const isHighDeg = deg === 6;

                        return `
                            <div class="p-4 rounded-2xl bg-[#fffefb] border ${val === true ? 'border-emerald-500 ring-2 ring-emerald-500/40' : (val === false ? 'border-amber-200/80 opacity-60' : 'border-amber-200/80')} flex flex-col justify-between transition-all">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-2xl font-black font-mono text-stone-900">${num}</span>
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${isHighDeg ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-slate-800 text-stone-600'}">
                                        דרגה: ${deg}
                                    </span>
                                </div>

                                <div class="text-[11px] text-stone-600 mb-3">
                                    ${num === 25 ? 'מתחלק ב-5 (קונפליקט עם 10, 40)' : (num === 57 ? 'מתחלק ב-3 (קונפליקט עם 6, 12)' : 'מספר זוגי עתיר מחלקים')}
                                </div>

                                <!-- Toggle True/False Buttons -->
                                <div class="grid grid-cols-2 gap-1.5 pt-2 border-t border-amber-200/80">
                                    <button class="sim55-btn-set-true py-1 px-2 rounded-lg text-xs font-bold font-mono transition-all ${val === true ? 'bg-emerald-600 text-stone-900' : 'bg-slate-800 text-stone-600 hover:text-stone-900'}" data-num="${num}">
                                        True
                                    </button>
                                    <button class="sim55-btn-set-false py-1 px-2 rounded-lg text-xs font-bold font-mono transition-all ${val === false ? 'bg-rose-600/80 text-stone-900' : 'bg-slate-800 text-stone-600 hover:text-stone-900'}" data-num="${num}">
                                        False
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- Mathematical Proof Accordion Box: Why AC is Vacuous after FC -->
                <div class="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2 text-xs">
                    <div class="flex items-center gap-2 text-amber-400 font-bold text-sm">
                        <span>🔬</span>
                        <span>הוכחה מתמטית: מדוע Arc Consistency מיותרת לחלוטין לאחר Forward Checking?</span>
                    </div>
                    <p class="text-stone-700 leading-relaxed">
                        האילוץ הבינארי בין שני מספרים שאינם זרים הוא: $\neg(x_i \land x_j)$, שמשמעותו: "לא ייתכן ששניהם מקבלים True".
                        ברגע שמשתנה $x_i$ קיבל ערך <strong>False</strong> כתוצאה מ-Forward Checking, נבחן את הקשת $(x_j \to x_i)$:
                        לכל ערך ש-$x_j$ יבחר (בין אם True ובין אם False), קיים בתחום של $x_i$ הערך False, והאילוץ מתקיים באופן ריק:
                        $$\text{False} \land \text{True} = \text{False} \quad \checkmark \qquad \text{False} \land \text{False} = \text{False} \quad \checkmark$$
                        מכיוון שהאילוץ מסופק עבור כל ערך אפשרי, שום ערך לא ייפסל לעולם ע"י Arc Consistency. לכן <strong>AC מספקת בדיוק 0 כוח סינון נוסף מעבר ל-FC!</strong>
                    </p>
                </div>
            </div>
        `;

        setupCoprimeEvents();
    }

    function setupCoprimeEvents() {
        const btnReset = document.getElementById('sim55-cp-reset');
        if (btnReset) {
            btnReset.onclick = () => {
                coprimeState.vars = { 4: null, 6: null, 10: null, 12: null, 25: null, 32: null, 40: null, 57: null };
                updateTutor("המשתנים הבוליאניים אופסו. בחרו מספר להשמה כ-True וצפו ב-Forward Checking.");
                renderCoprimeView();
            };
        }

        // True buttons
        document.querySelectorAll('.sim55-btn-set-true').forEach(btn => {
            btn.onclick = () => {
                const num = parseInt(btn.getAttribute('data-num'));
                coprimeState.vars[num] = true;

                // Forward Checking: lock all non-coprime neighbors to False!
                const lockedNeighbors = [];
                NUMBERS.forEach(n2 => {
                    if (n2 !== num && GCD_MATRIX[num][n2] > 1) {
                        coprimeState.vars[n2] = false;
                        lockedNeighbors.push(n2);
                    }
                });

                updateTutor(`קבעת את המספר ${num} כ-True! מנגנון Forward Checking זיהה מיד את המספרים שאינם זרים לו: {${lockedNeighbors.join(', ')}} ופסל את ערך ה-True מתחומם (ננעלו ל-False)!`);
                renderCoprimeView();
            };
        });

        // False buttons
        document.querySelectorAll('.sim55-btn-set-false').forEach(btn => {
            btn.onclick = () => {
                const num = parseInt(btn.getAttribute('data-num'));
                coprimeState.vars[num] = false;
                updateTutor(`קבעת את המספר ${num} כ-False (לא נבחר לתת-הקבוצה).`);
                renderCoprimeView();
            };
        });
    }

    function stopPlay() {
        isPlaying = false;
        if (playTimer) {
            clearInterval(playTimer);
            playTimer = null;
        }
    }

    function updateTutor(msg) {
        const t = document.getElementById('sim55-tutor-text');
        if (t) t.innerHTML = msg;
    }

    // Initial render
    renderUI();
};
