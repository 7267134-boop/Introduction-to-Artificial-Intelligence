/**
 * 20551 - מבוא לבינה מלאכותית | פרק 5: בעיות סיפוק אילוצים (CSPs)
 * סימולציה 5.2: מפלי ההסקה (Propagation Cascades Lab - AC-3 מול AC-2001)
 * ----------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. ויזואליזציה של אפקט הדומינו: מחיקת ערך יחיד מתפשטת ומפילה ערכים חסרי תמיכה ברשת כולה.
 * 2. השוואה חיה של אלגוריתמי עקביות קשת:
 *    - AC-3: סורק את התחום מחדש מראשיתו בכל פעם שקשת מוחזרת לתור (סיבוכיות O(ed^3)).
 *    - AC-2001 (AC-3.1): שומר מצביע "תומך אחרון" (Last Support) וממשיך בדיוק מהנקודה שבה עצר (O(ed^2)).
 *    - AC-4: חישוב תיאורטי של רשימות תמיכה ומערכי מונים מול זיכרון O(ed^2).
 * 3. מונה בדיקות אילוצים (Constraint Checks Counter) ומעקב אחר תור הקשתות בזמן אמת.
 * 4. יומן אירועים (Event Trace Log) מפורט המתעד כל בדיקת תמיכה, מחיקה והחזרה לתור.
 * 5. מצבי עבודה: Auto-Run מודרך, מחיקה ידנית (Interactive Cascade), ושליטה בקצב.
 */

window.initSim5_2 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let isPlaying = false;
    let playTimer = null;
    let speed = 900; // ms

    // Benchmark CSP with 4 Variables: A, B, C, D
    let state = {
        vars: ['A', 'B', 'C', 'D'],
        domains: {
            A: [1, 2, 3, 4],
            B: [1, 2, 3, 4],
            C: [1, 2, 3, 4],
            D: [1, 2, 3, 4]
        },
        constraints: [
            { from: 'A', to: 'B', op: '<', name: "A < B" },
            { from: 'B', to: 'C', op: '<', name: "B < C" },
            { from: 'C', to: 'D', op: '<', name: "C < D" }
        ],
        // Metrics
        checksAC3: 0,
        checksAC2001: 0,
        requeuedArcs: 0,
        deletedValues: [],
        queue: [],
        lastSupport: {}, // { "A-1-B": 2, ... }
        currentInspectedArc: null,
        eventLogs: [],
        currentTopology: 'chain' // 'chain', 'ring', 'alldiff'
    };

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">🌊</span>
                            <h3 class="text-xl font-black text-stone-900">מפלי ההסקה: הדמיית AC-3 מול AC-2001</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">פרק 5.2</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            צפו ב"אפקט הדומינו" של הפצת עקביות קשת, והשוו בזמן אמת בין AC-3 הקלאסי לבין AC-2001 (Last Support).
                        </p>
                    </div>

                    <!-- Topology Presets -->
                    <div class="flex items-center gap-2 bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700">
                        <span class="text-[11px] text-stone-600 font-bold px-2">טופולוגיה:</span>
                        <button id="sim52-topo-chain" class="px-3 py-1 rounded-xl text-xs font-bold transition-all ${state.currentTopology === 'chain' ? 'bg-indigo-600 text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'}">שרשרת (A&lt;B&lt;C&lt;D)</button>
                        <button id="sim52-topo-ring" class="px-3 py-1 rounded-xl text-xs font-bold transition-all ${state.currentTopology === 'ring' ? 'bg-indigo-600 text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'}">טבעת מעגלית</button>
                    </div>
                </div>

                <!-- Live Metrics & Comparison -->
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div class="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60">
                        <span class="text-[11px] font-bold text-stone-600 uppercase block">בדיקות AC-3 (סריקה מחדש)</span>
                        <div class="text-xl font-black text-blue-400 font-mono mt-1" id="sim52-checks-ac3">${state.checksAC3}</div>
                        <span class="text-[10px] text-slate-500 block mt-0.5 font-mono">סיבוכיות O(e·d³)</span>
                    </div>

                    <div class="bg-indigo-950/40 p-3.5 rounded-2xl border border-indigo-700/50">
                        <span class="text-[11px] font-bold text-indigo-300 uppercase block">בדיקות AC-2001 (מצביע תומך)</span>
                        <div class="text-xl font-black text-emerald-400 font-mono mt-1" id="sim52-checks-ac2001">${state.checksAC2001}</div>
                        <span class="text-[10px] text-indigo-400 block mt-0.5 font-mono">סיבוכיות אופטימלית O(e·d²)</span>
                    </div>

                    <div class="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60">
                        <span class="text-[11px] font-bold text-stone-600 uppercase block">קשתות שהוחזרו לתור</span>
                        <div class="text-xl font-black text-amber-400 font-mono mt-1" id="sim52-requeued">${state.requeuedArcs}</div>
                        <span class="text-[10px] text-slate-500 block mt-0.5">אפקט דומינו</span>
                    </div>

                    <div class="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60">
                        <span class="text-[11px] font-bold text-stone-600 uppercase block">ערכים שנפסלו מהדומיין</span>
                        <div class="text-xl font-black text-rose-400 font-mono mt-1" id="sim52-deleted-count">${state.deletedValues.length}</div>
                        <span class="text-[10px] text-slate-500 block mt-0.5">סינון אקטיבי</span>
                    </div>
                </div>

                <!-- Arc Queue Monitor -->
                <div class="bg-white/85 p-4 rounded-2xl border border-amber-200/80 space-y-2">
                    <div class="flex items-center justify-between text-xs font-bold text-stone-600">
                        <div class="flex items-center gap-1.5">
                            <i data-lucide="list-ordered" class="w-4 h-4 text-indigo-400"></i>
                            <span>תור הקשתות לבדיקה (Queue / Agenda):</span>
                        </div>
                        <span class="font-mono text-indigo-400" id="sim52-queue-len">${state.queue.length} קשתות בתור</span>
                    </div>
                    <div id="sim52-queue-container" class="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto p-2 bg-white/85 rounded-xl border border-amber-200/80 shadow-xs text-xs"></div>
                </div>

                <!-- Domino Cascade Arena (Interactive Variables & Domains) -->
                <div class="space-y-3">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-stone-700">משתני הרשת וערכי הדומיין (לחצו על ערך למחיקה יזומה והצתת מפלי הסקה):</span>
                        <span class="text-[11px] text-slate-500">A &lt; B &lt; C &lt; D</span>
                    </div>

                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4" id="sim52-vars-container"></div>
                </div>

                <!-- Theory Comparison & AC-4 Footprint -->
                <div class="p-4 rounded-2xl bg-white/85 border border-amber-200/80 space-y-3">
                    <div class="flex items-center justify-between text-xs font-bold text-stone-700">
                        <span class="flex items-center gap-1.5">
                            <i data-lucide="database" class="w-4 h-4 text-indigo-400"></i>
                            <span>מדוע AC-4 נזנח לטובת AC-2001? (השוואת צריכת זיכרון תיאורטית)</span>
                        </span>
                        <span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-stone-600 font-mono">e = ${state.constraints.length * 2}, d = 4</span>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div class="p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                            <span class="font-bold text-blue-400 block">AC-3: פשוט וקליל</span>
                            <p class="text-stone-600 text-[11px] mt-1">זיכרון $O(e + nd) = ${state.constraints.length * 2 + 16}$ יחידות. חסרון: בדיקות חוזרות כפולות.</p>
                        </div>
                        <div class="p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                            <span class="font-bold text-rose-400 block">AC-4: זיכרון כבד</span>
                            <p class="text-stone-600 text-[11px] mt-1">זיכרון $O(ed^2) = ${(state.constraints.length * 2) * 16}$ יחידות לרשימות תמיכה ומונים. בזבזני במערכות ענק.</p>
                        </div>
                        <div class="p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-700/50">
                            <span class="font-bold text-emerald-400 block">AC-2001: שילוב מושלם</span>
                            <p class="text-indigo-300 text-[11px] mt-1">זיכרון $O(ed) = ${(state.constraints.length * 2) * 4}$ מצביעי LastSupport בלבד, עם זמן אופטימלי!</p>
                        </div>
                    </div>
                </div>

                <!-- Event Log Feed -->
                <div class="bg-white/85 p-4 rounded-2xl border border-amber-200/80 space-y-2">
                    <div class="flex items-center justify-between text-xs font-bold text-stone-600">
                        <div class="flex items-center gap-1.5">
                            <i data-lucide="terminal" class="w-4 h-4 text-emerald-400"></i>
                            <span>יומן אירועי הפצה (Propagation Trace Log):</span>
                        </div>
                        <button id="sim52-clear-logs" class="text-[10px] text-slate-500 hover:text-stone-700">נקה יומן</button>
                    </div>
                    <div id="sim52-log-box" class="h-24 overflow-y-auto p-2.5 bg-amber-50 rounded-xl border border-amber-200/80 font-mono text-[11px] space-y-1 text-stone-700"></div>
                </div>

                <!-- Pedagogical Tutor Guidance Banner -->
                <div class="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/40 flex items-start gap-3">
                    <span class="text-xl mt-0.5">💡</span>
                    <div class="space-y-1 text-xs sm:text-sm text-indigo-200 leading-relaxed">
                        <strong class="font-bold text-stone-900 block">תובנה פדגוגית מרכזית:</strong>
                        <div id="sim52-tutor-text">
                            באלגוריתם AC-3, בכל פעם שקשת נבדקת מחדש (עקב מחיקה אצל שכן), החיפוש מתחיל שוב מערך 1 ומבזבז בדיקות. ב-AC-2001, המערכת זוכרת את המצביע הירוק (Last Support) וממשיכה ישירות ממנו הלאה, מה שחוסך בדיקות חוזרות יקרות!
                        </div>
                    </div>
                </div>

                <!-- Control Bar -->
                <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-200/80">
                    <div class="flex items-center gap-2">
                        <button id="sim52-btn-play" class="px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 ${isPlaying ? 'bg-amber-600 hover:bg-amber-700 text-stone-900' : 'bg-indigo-600 hover:bg-indigo-700 text-stone-900'}">
                            <i data-lucide="${isPlaying ? 'pause' : 'play'}" class="w-4 h-4"></i>
                            <span>${isPlaying ? 'השהה הרצה' : 'הפעל הפצה (Auto-Run)'}</span>
                        </button>

                        <button id="sim52-btn-step" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 flex items-center gap-2" ${isPlaying ? 'disabled' : ''}>
                            <i data-lucide="skip-forward" class="w-4 h-4"></i>
                            <span>צעד בודד (Step)</span>
                        </button>

                        <button id="sim52-btn-reset" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-stone-600 hover:text-slate-200 text-xs font-bold transition-all border border-slate-700 flex items-center gap-2">
                            <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
                            <span>איפוס</span>
                        </button>
                    </div>

                    <div class="flex items-center gap-2">
                        <span class="text-xs text-stone-600 font-medium font-bold">מהירות:</span>
                        <button id="sim52-speed-btn" class="px-3 py-1.5 rounded-lg bg-slate-800 text-stone-700 text-xs font-bold border border-slate-700 hover:bg-slate-700 transition-all">
                            ${speed === 900 ? 'רגיל (1x)' : 'מהיר (2x)'}
                        </button>
                    </div>
                </div>
            </div>
        `;

        renderVariables();
        updateQueueDisplay();
        updateCounters();
        renderLogs();
        setupEvents();

        if (window.lucide && lucide.createIcons) {
            try { lucide.createIcons(); } catch (e) { }
        }
    }

    function renderVariables() {
        const vContainer = document.getElementById('sim52-vars-container');
        if (!vContainer) return;

        let fullHtml = '';
        for (let i = 0; i < state.vars.length; i++) {
            const v = state.vars[i];
            const dom = state.domains[v];
            const isWipeout = dom.length === 0;

            let buttonsHtml = '';
            for (let val = 1; val <= 4; val++) {
                const isPresent = dom.includes(val);
                const lastSupKey = v + '-' + val;
                const hasLastSup = Object.keys(state.lastSupport).some(k => k.startsWith(lastSupKey));

                if (isPresent) {
                    const supBadge = hasLastSup 
                        ? '<span class="text-[9px] text-emerald-400 block font-mono">✓ תומך</span>' 
                        : '<span class="text-[9px] text-stone-600 block">פעיל</span>';
                    buttonsHtml += '<button class="sim52-val-btn p-2 rounded-xl text-xs font-bold text-center border transition-all cursor-pointer bg-slate-700/80 hover:bg-rose-500/20 hover:border-rose-400 text-stone-900 border-slate-600 hover:scale-105" data-var="' + v + '" data-val="' + val + '" title="לחץ לפסילת ערך זה">' +
                        '<div class="text-sm font-black font-mono">' + val + '</div>' +
                        supBadge +
                        '</button>';
                } else {
                    buttonsHtml += '<div class="p-2 rounded-xl text-xs font-bold text-center border border-amber-200/80 bg-amber-50/50 text-slate-600 line-through select-none">' +
                        '<div class="text-sm font-mono">' + val + '</div>' +
                        '<span class="text-[9px] text-rose-500/70 block">נפסל</span>' +
                        '</div>';
                }
            }

            const borderClass = isWipeout ? 'border-rose-500 bg-rose-950/30 animate-pulse' : 'border-slate-700';
            const badgeClass = isWipeout ? 'bg-rose-500 text-stone-900' : 'bg-slate-700 text-stone-700';
            const badgeText = isWipeout ? 'Domain Wipeout!' : ('גודל תחום: ' + dom.length);

            fullHtml += '<div class="p-4 rounded-2xl bg-slate-800/80 border ' + borderClass + ' space-y-3">' +
                '<div class="flex items-center justify-between">' +
                '<span class="font-black text-stone-900 text-base font-mono">משתנה ' + v + '</span>' +
                '<span class="text-[10px] font-bold px-2 py-0.5 rounded-md ' + badgeClass + '">' + badgeText + '</span>' +
                '</div>' +
                '<div class="grid grid-cols-2 gap-2">' + buttonsHtml + '</div>' +
                '</div>';
        }

        vContainer.innerHTML = fullHtml;

        document.querySelectorAll('.sim52-val-btn').forEach(btn => {
            btn.onclick = () => {
                const v = btn.getAttribute('data-var');
                const val = parseInt(btn.getAttribute('data-val'));
                manualDeleteValue(v, val);
            };
        });
    }

    function updateQueueDisplay() {
        const qContainer = document.getElementById('sim52-queue-container');
        const qLenEl = document.getElementById('sim52-queue-len');
        if (!qContainer) return;

        if (qLenEl) qLenEl.textContent = `${state.queue.length} קשתות בתור`;

        if (state.queue.length === 0) {
            qContainer.innerHTML = `<span class="text-emerald-400 font-mono text-xs font-bold">✓ התור ריק – הרשת נמצאת בעקביות קשת מלאה (Arc Consistent)!</span>`;
            return;
        }

        qContainer.innerHTML = state.queue.map((arc, idx) => `
            <span class="px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold ${idx === 0 ? 'bg-indigo-600 text-stone-900 animate-pulse' : 'bg-slate-800 text-stone-700 border border-slate-700'}">
                (${arc.from} → ${arc.to})
            </span>
        `).join('');
    }

    function updateCounters() {
        const elAC3 = document.getElementById('sim52-checks-ac3');
        const elAC2001 = document.getElementById('sim52-checks-ac2001');
        const elRequeued = document.getElementById('sim52-requeued');
        const elDel = document.getElementById('sim52-deleted-count');

        if (elAC3) elAC3.textContent = state.checksAC3;
        if (elAC2001) elAC2001.textContent = state.checksAC2001;
        if (elRequeued) elRequeued.textContent = state.requeuedArcs;
        if (elDel) elDel.textContent = state.deletedValues.length;
    }

    function addLog(text) {
        state.eventLogs.unshift(text);
        if (state.eventLogs.length > 25) state.eventLogs.pop();
        renderLogs();
    }

    function renderLogs() {
        const box = document.getElementById('sim52-log-box');
        if (!box) return;
        if (state.eventLogs.length === 0) {
            box.innerHTML = `<span class="text-slate-600 font-mono">ממתין לפעולות סינון...</span>`;
            return;
        }
        box.innerHTML = state.eventLogs.map(l => `<div>• ${l}</div>`).join('');
    }

    function initQueue() {
        state.queue = [];
        state.constraints.forEach(c => {
            state.queue.push({ from: c.from, to: c.to, op: c.op });
            const revOp = c.op === '<' ? '>' : (c.op === '>' ? '<' : '!=');
            state.queue.push({ from: c.to, to: c.from, op: revOp });
        });
        updateQueueDisplay();
    }

    function manualDeleteValue(v, val) {
        state.domains[v] = state.domains[v].filter(x => x !== val);
        state.deletedValues.push({ var: v, val: val });
        addLog(`מחיקה ידנית: הערך ${val} הוסר מ-$D(${v})$. קשתות השכנים מוחזרות לתור!`);

        // Requeue arcs pointing to v
        state.constraints.forEach(c => {
            if (c.to === v) {
                if (!state.queue.some(q => q.from === c.from && q.to === c.to)) {
                    state.queue.push({ from: c.from, to: c.to, op: c.op });
                    state.requeuedArcs++;
                }
            }
            if (c.from === v) {
                const revOp = c.op === '<' ? '>' : (c.op === '>' ? '<' : '!=');
                if (!state.queue.some(q => q.from === c.to && q.to === c.from)) {
                    state.queue.push({ from: c.to, to: c.from, op: revOp });
                    state.requeuedArcs++;
                }
            }
        });

        renderVariables();
        updateQueueDisplay();
        updateCounters();
        updateTutor(`מחיקת הערך ${val} מ-${v} יצרה גל הפצה חדש! הקשתות הנכנסות הוחזרו לתור הבדיקה.`);
    }

    function satisfies(x, op, y) {
        if (op === '<') return x < y;
        if (op === '>') return x > y;
        if (op === '!=') return x !== y;
        if (op === '==') return x === y;
        return true;
    }

    function stepAC() {
        if (state.queue.length === 0) {
            stopPlay();
            updateTutor("הפצת האילוצים הסתיימה בהצלחה! הרשת הגיעה למצב יציב של עקביות קשת מלאה.");
            return;
        }

        const arc = state.queue.shift();
        state.currentInspectedArc = arc;
        const fromVar = arc.from;
        const toVar = arc.to;
        const op = arc.op;

        let prunedValues = [];
        const currentDomFrom = [...state.domains[fromVar]];
        const currentDomTo = state.domains[toVar];

        currentDomFrom.forEach(xVal => {
            // AC-3 checks: always scans from scratch (1 to currentDomTo.length)
            state.checksAC3 += currentDomTo.length;

            // AC-2001 checks: checks last support first!
            const supKey = `${fromVar}-${xVal}-${toVar}`;
            let lastSup = state.lastSupport[supKey];

            if (lastSup !== undefined && currentDomTo.includes(lastSup) && satisfies(xVal, op, lastSup)) {
                // Verified in O(1)!
                state.checksAC2001 += 1;
            } else {
                // Resume search starting from lastSup + 1
                let foundSupport = false;
                let startSearchVal = (lastSup !== undefined) ? lastSup + 1 : 1;

                for (let yVal = startSearchVal; yVal <= 4; yVal++) {
                    if (currentDomTo.includes(yVal)) {
                        state.checksAC2001++;
                        if (satisfies(xVal, op, yVal)) {
                            state.lastSupport[supKey] = yVal;
                            foundSupport = true;
                            break;
                        }
                    }
                }

                if (!foundSupport) {
                    prunedValues.push(xVal);
                }
            }
        });

        if (prunedValues.length > 0) {
            state.domains[fromVar] = state.domains[fromVar].filter(v => !prunedValues.includes(v));
            prunedValues.forEach(pv => state.deletedValues.push({ var: fromVar, val: pv }));

            addLog(`בקשת (${fromVar} → ${toVar}): נמחקו הערכים [${prunedValues.join(', ')}] מ-$D(${fromVar})$ כי איבדו תמיכה!`);

            // Requeue neighbors of fromVar (except toVar)
            state.constraints.forEach(c => {
                let neighbor = null;
                let directionOp = null;
                if (c.to === fromVar && c.from !== toVar) {
                    neighbor = c.from;
                    directionOp = c.op;
                } else if (c.from === fromVar && c.to !== toVar) {
                    neighbor = c.to;
                    directionOp = c.op === '<' ? '>' : (c.op === '>' ? '<' : '!=');
                }

                if (neighbor) {
                    if (!state.queue.some(q => q.from === neighbor && q.to === fromVar)) {
                        state.queue.push({ from: neighbor, to: fromVar, op: directionOp });
                        state.requeuedArcs++;
                    }
                }
            });

            updateTutor(`נמצא חוסר תמיכה בקשת (${fromVar} → ${toVar})! הערכים [${prunedValues.join(', ')}] נמחקו. הקשתות מוחזרות לתור.`);
        } else {
            addLog(`קשת (${fromVar} → ${toVar}) נבדקה: כל הערכים נתמכים ✓`);
        }

        renderVariables();
        updateQueueDisplay();
        updateCounters();
    }

    function togglePlay() {
        if (isPlaying) {
            stopPlay();
        } else {
            if (state.queue.length === 0) initQueue();
            startPlay();
        }
    }

    function startPlay() {
        isPlaying = true;
        renderUI();
        playTimer = setInterval(() => {
            stepAC();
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

    function setTopology(topo) {
        state.currentTopology = topo;
        if (topo === 'chain') {
            state.constraints = [
                { from: 'A', to: 'B', op: '<', name: "A < B" },
                { from: 'B', to: 'C', op: '<', name: "B < C" },
                { from: 'C', to: 'D', op: '<', name: "C < D" }
            ];
        } else if (topo === 'ring') {
            state.constraints = [
                { from: 'A', to: 'B', op: '!=', name: "A ≠ B" },
                { from: 'B', to: 'C', op: '!=', name: "B ≠ C" },
                { from: 'C', to: 'D', op: '!=', name: "C ≠ D" },
                { from: 'D', to: 'A', op: '!=', name: "D ≠ A" }
            ];
        }
        resetAll();
    }

    function resetAll() {
        stopPlay();
        state.domains = {
            A: [1, 2, 3, 4],
            B: [1, 2, 3, 4],
            C: [1, 2, 3, 4],
            D: [1, 2, 3, 4]
        };
        state.checksAC3 = 0;
        state.checksAC2001 = 0;
        state.requeuedArcs = 0;
        state.deletedValues = [];
        state.lastSupport = {};
        state.currentInspectedArc = null;
        state.eventLogs = [];
        initQueue();
        updateTutor("הרשת אופסה לחלוטין. תור הקשתות נטען מחדש.");
        renderUI();
    }

    function setupEvents() {
        const btnPlay = document.getElementById('sim52-btn-play');
        const btnStep = document.getElementById('sim52-btn-step');
        const btnReset = document.getElementById('sim52-btn-reset');
        const btnSpeed = document.getElementById('sim52-speed-btn');
        const btnClear = document.getElementById('sim52-clear-logs');

        const btnChain = document.getElementById('sim52-topo-chain');
        const btnRing = document.getElementById('sim52-topo-ring');

        if (btnPlay) btnPlay.onclick = togglePlay;
        if (btnStep) btnStep.onclick = () => { stopPlay(); if (state.queue.length === 0) initQueue(); stepAC(); };
        if (btnReset) btnReset.onclick = resetAll;

        if (btnChain) btnChain.onclick = () => setTopology('chain');
        if (btnRing) btnRing.onclick = () => setTopology('ring');

        if (btnClear) {
            btnClear.onclick = () => {
                state.eventLogs = [];
                renderLogs();
            };
        }

        if (btnSpeed) {
            btnSpeed.onclick = () => {
                speed = speed === 900 ? 400 : 900;
                if (isPlaying) {
                    stopPlay();
                    startPlay();
                } else {
                    renderUI();
                }
            };
        }
    }

    function updateTutor(msg) {
        const t = document.getElementById('sim52-tutor-text');
        if (t) t.innerHTML = msg;
    }

    // Initial load
    initQueue();
    renderUI();
};
