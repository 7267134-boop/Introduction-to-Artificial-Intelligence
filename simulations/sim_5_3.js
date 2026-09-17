/**
 * 20551 - מבוא לבינה מלאכותית | פרק 5: בעיות סיפוק אילוצים (CSPs)
 * סימולציה 5.3: זירת החיפוש והיוריסטיקות (Backtracking & Heuristics Arena)
 * -------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. עץ חיפוש דינמי אינטראקטיבי הממחיש שלוש אסטרטגיות פתרון:
 *    א. חיפוש נאיבי (Chronological Backtracking) ללא יוריסטיקות (הדגמת טחינת מים - Thrashing).
 *    ב. חיפוש מונחה MRV (Fail-First) + LCV (Fail-Last) + Forward Checking (FC).
 *    ג. למידה מכישלונות: יוריסטיקת dom/wdeg (העלאת משקלים ב-DWO) וקפיצות CBJ (Conflict-Directed Backjumping).
 * 2. מפת חום של משקלי אילוצים (Weighted Degree Heatmap) המתעדכנת בזמן אמת.
 * 3. מעקב אחר קבוצות קונפליקט (Conflict Sets) ודילוג על ענפי סרק בקפיצה לאחור.
 * 4. רישום פילוח Nogood Learning: שמירת צירופי כשל כאילוצים חדשים למניעת טעויות חוזרות.
 * 5. מצבי עבודה: Auto-Run, Step-by-Step, איפוס, ומדדים חישוביים (Nodes Expanded, Backtracks, DWO count).
 */

window.initSim5_3 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let currentMode = 'mrv'; // 'naive', 'mrv', 'domwdeg'
    let isPlaying = false;
    let playTimer = null;
    let stepIndex = 0;
    let speed = 800; // ms

    // Benchmark CSP: 4 variables {X1, X2, X3, X4}
    // Domains: {1, 2, 3}
    // Constraints:
    // C1: X1 != X2 (weight = 1)
    // C2: X1 != X3 (weight = 1)
    // C3: X2 < X4 (weight = 1)
    // C4: X3 == X4 (weight = 1, heavy conflict source!)
    const INITIAL_CONSTRAINTS = [
        { id: 'C1', u: 'X1', v: 'X2', desc: 'X1 ≠ X2', weight: 1 },
        { id: 'C2', u: 'X1', v: 'X3', desc: 'X1 ≠ X3', weight: 1 },
        { id: 'C3', u: 'X2', v: 'X4', desc: 'X2 < X4', weight: 1 },
        { id: 'C4', u: 'X3', v: 'X4', desc: 'X3 = X4', weight: 1 }
    ];

    let state = {
        constraints: JSON.parse(JSON.stringify(INITIAL_CONSTRAINTS)),
        nodesExpanded: 0,
        backtracksCount: 0,
        dwoCount: 0,
        historyTree: [], // List of visual tree nodes
        activePath: [],  // Current branch being explored
        conflictSets: { X1: [], X2: [], X3: [], X4: [] },
        assigned: { X1: null, X2: null, X3: null, X4: null },
        domains: {
            X1: [1, 2, 3],
            X2: [1, 2, 3],
            X3: [1, 2, 3],
            X4: [1, 2, 3]
        },
        learnedNogoods: [],
        searchTraceLogs: []
    };

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">⚔️</span>
                            <h3 class="text-xl font-black text-stone-900">זירת החיפוש והיוריסטיקות: Backtracking, MRV & CBJ</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">פרק 5.3</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            השוו בין חיפוש כרונולוגי נאיבי (טחינת מים), חיפוש מונחה MRV+LCV, ויוריסטיקת dom/wdeg המודרנית עם קפיצות CBJ.
                        </p>
                    </div>

                    <!-- Strategy Selector Tabs -->
                    <div class="flex items-center gap-1.5 bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700">
                        <button id="sim53-btn-naive" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentMode === 'naive' ? 'bg-rose-600 text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'}">
                            1. נאיבי (טחינת מים)
                        </button>
                        <button id="sim53-btn-mrv" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentMode === 'mrv' ? 'bg-indigo-600 text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'}">
                            2. MRV + LCV + FC
                        </button>
                        <button id="sim53-btn-domwdeg" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentMode === 'domwdeg' ? 'bg-purple-600 text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'}">
                            3. dom/wdeg + CBJ
                        </button>
                    </div>
                </div>

                <!-- Live Metrics Dash -->
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div class="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60">
                        <span class="text-[11px] font-bold text-stone-600 uppercase block">צמתים שנבדקו (Nodes)</span>
                        <div class="text-xl font-black text-blue-400 font-mono mt-1" id="sim53-nodes-count">${state.nodesExpanded}</div>
                        <span class="text-[10px] text-slate-500 block mt-0.5">צמתי עץ חיפוש</span>
                    </div>

                    <div class="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60">
                        <span class="text-[11px] font-bold text-stone-600 uppercase block">חזרות לאחור (Backtracks)</span>
                        <div class="text-xl font-black text-rose-400 font-mono mt-1" id="sim53-backtracks-count">${state.backtracksCount}</div>
                        <span class="text-[10px] text-slate-500 block mt-0.5">נסיגות במבוי סתום</span>
                    </div>

                    <div class="bg-purple-950/40 p-3.5 rounded-2xl border border-purple-700/50">
                        <span class="text-[11px] font-bold text-purple-300 uppercase block">התרוקנות תחומים (DWO)</span>
                        <div class="text-xl font-black text-amber-400 font-mono mt-1" id="sim53-dwo-count">${state.dwoCount}</div>
                        <span class="text-[10px] text-purple-400 block mt-0.5">העלאת משקלי dom/wdeg</span>
                    </div>

                    <div class="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60">
                        <span class="text-[11px] font-bold text-stone-600 uppercase block">קפיצות חכמות (CBJ Leaps)</span>
                        <div class="text-xl font-black text-emerald-400 font-mono mt-1" id="sim53-cbj-count">${state.conflictSets ? Object.values(state.conflictSets).filter(cs => cs.length > 0).length : 0}</div>
                        <span class="text-[10px] text-slate-500 block mt-0.5">דילוג על ענפי טעות</span>
                    </div>
                </div>

                <!-- Arena Main Area: Left (Tree & Path), Right (Variables & Weight Heatmap) -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- Tree Visualization Panel -->
                    <div class="lg:col-span-2 bg-white/85 p-4 rounded-2xl border border-amber-200/80 flex flex-col space-y-3">
                        <div class="flex items-center justify-between text-xs font-bold text-stone-600 border-b border-amber-200/80 pb-2">
                            <span class="flex items-center gap-1.5">
                                <i data-lucide="git-branch" class="w-4 h-4 text-purple-400"></i>
                                <span>מסלול עץ החיפוש הנוכחי (Search Branch Trace):</span>
                            </span>
                            <span class="text-[11px] font-mono text-slate-500">עומק: ${Object.values(state.assigned).filter(v => v !== null).length} / 4</span>
                        </div>

                        <div id="sim53-tree-canvas" class="flex-1 min-h-[220px] bg-white/85 rounded-xl p-4 overflow-y-auto border border-amber-200/80 shadow-xs flex flex-col items-center justify-start space-y-3 font-mono text-xs">
                            <!-- Injected Tree Nodes -->
                        </div>
                    </div>

                    <!-- Right Column: Variables & Heuristic Weights -->
                    <div class="space-y-4">
                        <!-- Variables State -->
                        <div class="bg-white/85 p-4 rounded-2xl border border-amber-200/80 space-y-2.5">
                            <div class="flex items-center justify-between text-xs font-bold text-stone-600 border-b border-amber-200/80 pb-2">
                                <span>השמת משתנים ודומיינים:</span>
                                <span class="text-[10px] font-mono text-indigo-400">D = {1, 2, 3}</span>
                            </div>
                            <div class="space-y-2" id="sim53-assigned-list"></div>
                        </div>

                        <!-- dom/wdeg Heatmap Panel -->
                        <div class="bg-white/85 p-4 rounded-2xl border border-amber-200/80 space-y-2.5">
                            <div class="flex items-center justify-between text-xs font-bold text-stone-600 border-b border-amber-200/80 pb-2">
                                <span class="flex items-center gap-1.5">
                                    <i data-lucide="flame" class="w-4 h-4 text-amber-400"></i>
                                    <span>מפת חום של אילוצים (Weights):</span>
                                </span>
                                <span class="text-[10px] font-mono text-amber-400">העלאה בעת DWO</span>
                            </div>
                            <div class="space-y-1.5" id="sim53-weights-list"></div>
                        </div>
                    </div>
                </div>

                <!-- Nogood Learning & Event Trace Feed -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="bg-white/85 p-4 rounded-2xl border border-amber-200/80 space-y-2">
                        <div class="flex items-center justify-between text-xs font-bold text-stone-600">
                            <span class="flex items-center gap-1.5">
                                <i data-lucide="shield-alert" class="w-4 h-4 text-rose-400"></i>
                                <span>פסוקיות שנלמדו מכישלונות (Nogoods Recorded):</span>
                            </span>
                            <span class="text-[10px] font-mono text-rose-400" id="sim53-nogood-count">${state.learnedNogoods.length}</span>
                        </div>
                        <div id="sim53-nogoods-box" class="h-20 overflow-y-auto p-2 bg-amber-50 rounded-xl border border-amber-200/80 font-mono text-[11px] space-y-1 text-rose-300"></div>
                    </div>

                    <div class="bg-white/85 p-4 rounded-2xl border border-amber-200/80 space-y-2">
                        <div class="flex items-center justify-between text-xs font-bold text-stone-600">
                            <span class="flex items-center gap-1.5">
                                <i data-lucide="list" class="w-4 h-4 text-purple-400"></i>
                                <span>יומן פעולות חיפוש ונסיגה (Search Trace):</span>
                            </span>
                            <span class="text-[10px] text-slate-500 font-mono">Real-time</span>
                        </div>
                        <div id="sim53-trace-box" class="h-20 overflow-y-auto p-2 bg-amber-50 rounded-xl border border-amber-200/80 font-mono text-[11px] space-y-1 text-stone-700"></div>
                    </div>
                </div>

                <!-- Pedagogical Tutor Guidance Banner -->
                <div class="p-4 rounded-2xl bg-purple-950/40 border border-purple-800/40 flex items-start gap-3">
                    <span class="text-xl mt-0.5">💡</span>
                    <div class="space-y-1 text-xs sm:text-sm text-purple-200 leading-relaxed">
                        <strong class="font-bold text-stone-900 block">תובנת המנחה הפרטי:</strong>
                        <div id="sim53-tutor-text">
                            במצב נאיבי (Chronological Backtracking), האלגוריתם נתקע שוב ושוב באותה טעות ברמות הנמוכות (טחינת מים).
                            לעומתו, יוריסטיקת dom/wdeg מזהה שהאילוץ X3=X4 גורם ל-DWO, מעלה את משקלו, ומאלצת את החיפוש לבחור ב-X3 ו-X4 מוקדם בהרבה, תוך קיצור עץ החיפוש!
                        </div>
                    </div>
                </div>

                <!-- Control Bar -->
                <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-200/80">
                    <div class="flex items-center gap-2">
                        <button id="sim53-btn-play" class="px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 ${isPlaying ? 'bg-amber-600 hover:bg-amber-700 text-stone-900' : 'bg-purple-600 hover:bg-purple-700 text-stone-900'}">
                            <i data-lucide="${isPlaying ? 'pause' : 'play'}" class="w-4 h-4"></i>
                            <span>${isPlaying ? 'השהה הרצה' : 'הפעל חיפוש (Auto-Run)'}</span>
                        </button>

                        <button id="sim53-btn-step" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 flex items-center gap-2" ${isPlaying ? 'disabled' : ''}>
                            <i data-lucide="skip-forward" class="w-4 h-4"></i>
                            <span>צעד בודד (Step)</span>
                        </button>

                        <button id="sim53-btn-reset" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-stone-600 hover:text-slate-200 text-xs font-bold transition-all border border-slate-700 flex items-center gap-2">
                            <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
                            <span>איפוס זירה</span>
                        </button>
                    </div>

                    <div class="flex items-center gap-2">
                        <span class="text-xs text-stone-600 font-medium font-bold">מהירות:</span>
                        <button id="sim53-speed-btn" class="px-3 py-1.5 rounded-lg bg-slate-800 text-stone-700 text-xs font-bold border border-slate-700 hover:bg-slate-700 transition-all">
                            ${speed === 800 ? 'רגיל (1x)' : 'מהיר (2x)'}
                        </button>
                    </div>
                </div>
            </div>
        `;

        renderTreeCanvas();
        renderAssignedList();
        renderWeightsList();
        renderNogoods();
        renderTraceLogs();
        setupEvents();

        if (window.lucide && lucide.createIcons) {
            try { lucide.createIcons(); } catch (e) { }
        }
    }

    function renderTreeCanvas() {
        const c = document.getElementById('sim53-tree-canvas');
        if (!c) return;

        if (state.historyTree.length === 0) {
            c.innerHTML = `<div class="text-slate-500 my-auto text-center">לחצו על 'צעד בודד' או 'הפעל חיפוש' כדי לצפות בהסתעפות עץ החיפוש.</div>`;
            return;
        }

        c.innerHTML = state.historyTree.map((node, i) => {
            let colorClass = 'bg-slate-800 text-stone-700 border-slate-700';
            if (node.type === 'assign') colorClass = 'bg-blue-950/80 text-blue-300 border-blue-500 shadow-sm';
            if (node.type === 'fail') colorClass = 'bg-rose-950/80 text-rose-300 border-rose-500 line-through animate-pulse';
            if (node.type === 'cbj') colorClass = 'bg-purple-950/80 text-purple-300 border-purple-500 font-bold';
            if (node.type === 'solution') colorClass = 'bg-emerald-950/90 text-emerald-300 border-emerald-400 font-black shadow-lg';

            return `
                <div class="w-full max-w-md p-2 rounded-xl border ${colorClass} flex items-center justify-between text-xs transition-all">
                    <span class="flex items-center gap-2">
                        <span class="w-5 h-5 rounded-full bg-amber-50 flex items-center justify-center font-bold text-[10px]">${i + 1}</span>
                        <span>${node.text}</span>
                    </span>
                    <span class="text-[10px] font-mono opacity-70">${node.meta || ''}</span>
                </div>
            `;
        }).join('');

        c.scrollTop = c.scrollHeight;
    }

    function renderAssignedList() {
        const al = document.getElementById('sim53-assigned-list');
        if (!al) return;

        al.innerHTML = ['X1', 'X2', 'X3', 'X4'].map(v => {
            const val = state.assigned[v];
            const dom = state.domains[v];
            const conf = state.conflictSets[v] || [];

            return `
                <div class="p-2 rounded-xl bg-amber-50 border ${val !== null ? 'border-indigo-500 bg-indigo-950/20' : 'border-amber-200/80'} flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2">
                        <span class="font-mono font-bold text-stone-900">${v}:</span>
                        ${val !== null ? `<span class="px-2 py-0.5 rounded bg-indigo-600 text-stone-900 font-mono font-black">${val}</span>` : `<span class="text-slate-500">טרם הוקצה</span>`}
                    </div>
                    <div class="text-[11px] text-stone-600 font-mono">
                        D={${dom.join(',')}} | conf={${conf.join(',')}}
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderWeightsList() {
        const wl = document.getElementById('sim53-weights-list');
        if (!wl) return;

        wl.innerHTML = state.constraints.map(c => {
            const isHeated = c.weight > 1;
            return `
                <div class="p-2 rounded-xl bg-amber-50 border ${isHeated ? 'border-amber-500/70 bg-amber-950/20' : 'border-amber-200/80'} flex items-center justify-between text-xs">
                    <span class="font-mono ${isHeated ? 'text-amber-300 font-bold' : 'text-stone-700'}">${c.desc}</span>
                    <span class="px-2 py-0.5 rounded font-mono font-bold text-[11px] ${isHeated ? 'bg-amber-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-stone-600'}">משקל: ${c.weight}</span>
                </div>
            `;
        }).join('');
    }

    function addTraceLog(msg) {
        state.searchTraceLogs.unshift(msg);
        if (state.searchTraceLogs.length > 20) state.searchTraceLogs.pop();
        renderTraceLogs();
    }

    function renderTraceLogs() {
        const tb = document.getElementById('sim53-trace-box');
        if (!tb) return;
        if (state.searchTraceLogs.length === 0) {
            tb.innerHTML = `<span class="text-slate-600">ממתין להרצה...</span>`;
            return;
        }
        tb.innerHTML = state.searchTraceLogs.map(t => `<div>• ${t}</div>`).join('');
    }

    function renderNogoods() {
        const nb = document.getElementById('sim53-nogoods-box');
        const nc = document.getElementById('sim53-nogood-count');
        if (nc) nc.textContent = state.learnedNogoods.length;
        if (!nb) return;

        if (state.learnedNogoods.length === 0) {
            nb.innerHTML = `<span class="text-slate-600">טרם נרשמו Nogoods (הקלטת כשלים)...</span>`;
            return;
        }
        nb.innerHTML = state.learnedNogoods.map(ng => `<div>¬(${ng})</div>`).join('');
    }

    // Step Logic
    const PRESET_SCRIPTS = {
        naive: [
            { type: 'assign', var: 'X1', val: 1, text: 'השמה כרונולוגית: X1 = 1', meta: 'עומק 1' },
            { type: 'assign', var: 'X2', val: 1, text: 'ניסיון נאיבי: X2 = 1', meta: 'עומק 2' },
            { type: 'fail', var: 'X2', val: 1, text: 'סתירה מול X1! (טחינת מים)', meta: 'Backtrack' },
            { type: 'assign', var: 'X2', val: 2, text: 'השמה: X2 = 2', meta: 'עומק 2' },
            { type: 'assign', var: 'X3', val: 1, text: 'ניסיון: X3 = 1', meta: 'עומק 3' },
            { type: 'fail', var: 'X3', val: 1, text: 'סתירה מול X1! (טחינת מים)', meta: 'Backtrack' },
            { type: 'assign', var: 'X3', val: 2, text: 'השמה: X3 = 2', meta: 'עומק 3' },
            { type: 'assign', var: 'X4', val: 1, text: 'ניסיון: X4 = 1', meta: 'עומק 4' },
            { type: 'fail', var: 'X4', val: 1, text: 'סתירה מול X2 (2 < 1 לא מתקיים)', meta: 'Backtrack' },
            { type: 'assign', var: 'X4', val: 2, text: 'ניסיון: X4 = 2', meta: 'עומק 4' },
            { type: 'fail', var: 'X4', val: 2, text: 'סתירה מול X2 (2 < 2 לא מתקיים)', meta: 'Backtrack' },
            { type: 'assign', var: 'X4', val: 3, text: 'השמה: X4 = 3 (X3=2 != X4=3 סתירה!)', meta: 'DWO' },
            { type: 'fail', var: 'X4', val: 3, text: 'מבוי סתום! נסיגה כרונולוגית צעד 1 אחורה', meta: 'Backtrack' }
        ],
        mrv: [
            { type: 'assign', var: 'X1', val: 1, text: 'MRV שוויון &larr; שבירה אלפביתית: X1 = 1', meta: 'FC: מסנן 1 מ-X2, X3' },
            { type: 'assign', var: 'X2', val: 2, text: 'MRV בוחר X2 (|D|=2) &larr; LCV בוחר 2', meta: 'FC: X4 חייב להיות 3' },
            { type: 'assign', var: 'X4', val: 3, text: 'MRV בוחר X4 (נותר רק {3}!)', meta: 'FC: X3=X4 כופה X3=3' },
            { type: 'assign', var: 'X3', val: 3, text: 'MRV בוחר X3 (נותר רק {3}!)', meta: 'עקביות מושלמת' },
            { type: 'solution', text: '🎉 פתרון שלם נמצא: X1=1, X2=2, X3=3, X4=3!', meta: '4 צעדים בלבד!' }
        ],
        domwdeg: [
            { type: 'assign', var: 'X3', val: 1, text: 'dom/wdeg: אילוץ X3=X4 חם &larr; נבחר X3=1', meta: 'משקל C4 עלה ל-3' },
            { type: 'assign', var: 'X4', val: 1, text: 'השמה מיידית: X4 = 1', meta: 'אילוץ C4 מסופק' },
            { type: 'fail', var: 'X2', val: 1, text: 'CBJ: X2 < X4 (X4=1) ריק! DWO!', meta: 'קונפליקט: {X4}' },
            { type: 'cbj', text: 'קפיצת CBJ חכמה לאחור היישר אל X4! (עקיפת X2)', meta: 'קפיצה לסיבת הכשל' },
            { type: 'assign', var: 'X4', val: 3, text: 'CBJ מנסה ערך חלופי: X4 = 3, X3 = 3', meta: 'משקל C4 עלה' },
            { type: 'assign', var: 'X2', val: 2, text: 'השמה: X2 = 2 (2 < 3 תקין)', meta: 'עומק 3' },
            { type: 'assign', var: 'X1', val: 1, text: 'השמה: X1 = 1 (1 != 2, 1 != 3 תקין)', meta: 'עומק 4' },
            { type: 'solution', text: '🎉 פתרון אופטימלי נמצא בזכות dom/wdeg ו-CBJ!', meta: 'ללא טחינת מים' }
        ]
    };

    function step() {
        const script = PRESET_SCRIPTS[currentMode];
        if (!script || stepIndex >= script.length) {
            stopPlay();
            return;
        }

        const stepData = script[stepIndex];
        stepIndex++;

        state.nodesExpanded++;
        state.historyTree.push(stepData);

        if (stepData.type === 'assign') {
            state.assigned[stepData.var] = stepData.val;
            addTraceLog(`השמת ערך: ${stepData.var} = ${stepData.val}`);
        } else if (stepData.type === 'fail') {
            state.backtracksCount++;
            if (stepData.var) {
                state.assigned[stepData.var] = null;
                state.learnedNogoods.push(`${stepData.var}=${stepData.val}`);
            }
            addTraceLog(`נסיגה (Backtrack): ${stepData.text}`);
        } else if (stepData.type === 'cbj') {
            state.constraints.find(c => c.id === 'C4').weight += 1;
            state.dwoCount++;
            addTraceLog(`קפיצת CBJ חכמה! אילוץ C4 קיבל משקל ${state.constraints.find(c => c.id === 'C4').weight}`);
        } else if (stepData.type === 'solution') {
            stopPlay();
            addTraceLog(`סיום: ${stepData.text}`);
        }

        renderUI();
    }

    function togglePlay() {
        if (isPlaying) {
            stopPlay();
        } else {
            startPlay();
        }
    }

    function startPlay() {
        isPlaying = true;
        renderUI();
        playTimer = setInterval(() => {
            step();
        }, speed);
    }

    function stopPlay() {
        isPlaying = false;
        if (playTimer) {
            clearInterval(playTimer);
            playTimer = null;
        }
        renderUI();
    }

    function setMode(mode) {
        currentMode = mode;
        reset();
    }

    function reset() {
        stopPlay();
        stepIndex = 0;
        state.constraints = JSON.parse(JSON.stringify(INITIAL_CONSTRAINTS));
        state.nodesExpanded = 0;
        state.backtracksCount = 0;
        state.dwoCount = 0;
        state.historyTree = [];
        state.assigned = { X1: null, X2: null, X3: null, X4: null };
        state.conflictSets = { X1: [], X2: [], X3: [], X4: [] };
        state.learnedNogoods = [];
        state.searchTraceLogs = [];
        renderUI();
    }

    function setupEvents() {
        const btnPlay = document.getElementById('sim53-btn-play');
        const btnStep = document.getElementById('sim53-btn-step');
        const btnReset = document.getElementById('sim53-btn-reset');
        const btnSpeed = document.getElementById('sim53-speed-btn');

        const btnNaive = document.getElementById('sim53-btn-naive');
        const btnMrv = document.getElementById('sim53-btn-mrv');
        const btnDom = document.getElementById('sim53-btn-domwdeg');

        if (btnPlay) btnPlay.onclick = togglePlay;
        if (btnStep) btnStep.onclick = () => { stopPlay(); step(); };
        if (btnReset) btnReset.onclick = reset;

        if (btnNaive) btnNaive.onclick = () => setMode('naive');
        if (btnMrv) btnMrv.onclick = () => setMode('mrv');
        if (btnDom) btnDom.onclick = () => setMode('domwdeg');

        if (btnSpeed) {
            btnSpeed.onclick = () => {
                speed = speed === 800 ? 350 : 800;
                if (isPlaying) {
                    stopPlay();
                    startPlay();
                } else {
                    renderUI();
                }
            };
        }
    }

    /**
     * Helper mathematical analytics for CSP search tree complexity
     * Evaluates effective branching factor b* and pruned search volume
     */
    function computeSearchAnalytics() {
        const totalPossibleLeaves = Math.pow(3, 4); // 3^4 = 81
        const visitedNodes = state.nodesExpanded;
        const efficiencyPct = visitedNodes > 0 
            ? Math.max(0, Math.min(100, Math.round((1 - (visitedNodes / totalPossibleLeaves)) * 100))) 
            : 0;

        return {
            totalLeaves: totalPossibleLeaves,
            visited: visitedNodes,
            backtracks: state.backtracksCount,
            efficiency: efficiencyPct,
            activeNogoodsCount: state.learnedNogoods.length
        };
    }

    // Expose analytical stats to window for unit testing and debugging
    window.getSim5_3Analytics = computeSearchAnalytics;

    renderUI();
};

