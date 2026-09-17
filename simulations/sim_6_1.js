/**
 * 20551 - מבוא לבינה מלאכותית | פרק 6: לוגיקה וסוכנים לוגיים
 * סימולציה 6.1: מעבדת מרחב המודלים ועולם הוומפוס (Model Space & Wumpus World Visualizer)
 * ---------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: דיאגרמת ון ומרחב המודלים (Venn Diagram of Model Space):
 *    - הדמיה של כל 2^n העולמות האפשריים (עבור n=4 משתנים: P, Q, R, S -> 16 מודלים).
 *    - הוספת פסוקי בסיס ידע (TELL): כל עובדה מחשיכה מודלים לא-מספקים ומצמצמת את M(KB).
 *    - שאילתת ASK(α): סימון קבוצת המודלים M(α) בעיגול זוהר.
 *    - בדיקת נביעה לוגית בזמן אמת: וידוא האם M(KB) מוכל ב-M(α), כולל איתור דוגמה נגדית.
 * 2. Mode 2: עולם הוומפוס האינטראקטיבי (Interactive Wumpus World 4x4):
 *    - מערה בגודל 4x4 עם בורות (Pits), וומפוס, סירחון (Stench), רוח (Breeze) וזהב.
 *    - הסקת משבצות בטוחות (Safe Cells) על ידי נביעה לוגית מתוך תחושות קודמות.
 * 3. מצבי עבודה: סיור מודרך (Auto-Guided Tour), חקירה חופשית (Sandbox), ואיפוס.
 * 4. תובנה פדגוגית בזמן אמת עם הסברים מעמיקים.
 */

window.initSim6_1 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeMode = 'model_space'; // 'model_space' or 'wumpus'
    let isPlaying = false;
    let playTimer = null;
    let tourStep = 0;

    // --- State for Mode 1: Model Space ---
    const SYMBOLS = ['P', 'Q', 'R', 'S'];
    // 16 models: array of { id, P, Q, R, S, inKB: true, inQuery: false }
    let models = [];
    function initModels() {
        models = [];
        for (let i = 0; i < 16; i++) {
            models.push({
                id: i,
                P: Boolean((i >> 3) & 1),
                Q: Boolean((i >> 2) & 1),
                R: Boolean((i >> 1) & 1),
                S: Boolean(i & 1)
            });
        }
    }
    initModels();

    // Preset KB rules for Mode 1
    let kbRules = [
        { id: 'rule1', text: 'P ⇒ Q', active: true, fn: m => (!m.P || m.Q) },
        { id: 'rule2', text: 'Q ⇒ R', active: true, fn: m => (!m.Q || m.R) },
        { id: 'rule3', text: 'P', active: false, fn: m => m.P }
    ];

    let currentQuery = 'R'; // options: 'R', 'P', 'Q', 'P ∧ R', '¬P', 'S'
    const QUERIES = {
        'R': { text: 'R', fn: m => m.R },
        'P': { text: 'P', fn: m => m.P },
        'Q': { text: 'Q', fn: m => m.Q },
        'P ∧ R': { text: 'P ∧ R', fn: m => (m.P && m.R) },
        '¬P': { text: '¬P', fn: m => !m.P },
        'S': { text: 'S', fn: m => m.S }
    };

    // --- State for Mode 2: Wumpus World ---
    const WUMPUS_SIZE = 4;
    // Known grid layout for pedagogical clarity
    let wumpusGrid = {
        agent: { r: 3, c: 0 }, // [1,1] in 1-based logic (bottom-left)
        wumpus: { r: 2, c: 0 }, // [1,2]
        gold: { r: 1, c: 1 },   // [2,3]
        pits: [{ r: 3, c: 2 }, { r: 1, c: 2 }, { r: 0, c: 3 }],
        visited: [{ r: 3, c: 0 }],
        kbFacts: ["Visited(1,1)", "¬Breeze(1,1)", "¬Stench(1,1)"]
    };

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">🌌</span>
                            <h3 class="text-xl font-black text-stone-900">מעבדת מרחב המודלים ועולם הוומפוס</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/20 text-sky-950 font-bold border border-cyan-500/30">פרק 6.1</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            המחשה אינטראקטיבית של נביעה לוגית (M(KB) ⊆ M(α)), צמצום מרחב המודלים, וקבלת החלטות בטוחות בעולם הוומפוס.
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim61-tab-models" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeMode === 'model_space' ? 'bg-cyan-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🪐 דיאגרמת מרחב המודלים M(α)
                        </button>
                        <button id="sim61-tab-wumpus" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeMode === 'wumpus' ? 'bg-amber-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🏹 עולם הוומפוס וחיפוש בטוח
                        </button>
                    </div>
                </div>

                <!-- Main Content Area -->
                <div id="sim61-content"></div>

                <!-- Live Tutor Explanation Footer -->
                <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-300/80 text-stone-800 space-y-2 shadow-sm">
                    <div class="flex items-center gap-2 text-xs font-bold text-amber-950 font-bold">
                        <span>💡</span>
                        <span>תובנה פדגוגית בזמן אמת:</span>
                    </div>
                    <p id="sim61-tutor-text" class="text-xs md:text-sm text-stone-700 leading-relaxed"></p>
                </div>
            </div>
        `;

        setupHeaderEvents();
        if (activeMode === 'model_space') {
            renderModelSpaceMode();
        } else {
            renderWumpusMode();
        }
    }

    function setupHeaderEvents() {
        const btnModels = document.getElementById('sim61-tab-models');
        const btnWumpus = document.getElementById('sim61-tab-wumpus');
        if (btnModels) btnModels.onclick = () => { activeMode = 'model_space'; stopAutoTour(); renderUI(); };
        if (btnWumpus) btnWumpus.onclick = () => { activeMode = 'wumpus'; stopAutoTour(); renderUI(); };
    }

    // ==========================================
    // MODE 1: MODEL SPACE VENN DIAGRAM
    // ==========================================
    function renderModelSpaceMode() {
        const content = document.getElementById('sim61-content');
        if (!content) return;

        // Calculate model states
        let kbCount = 0;
        let queryCount = 0;
        let counterExamples = [];
        let isEntailed = true;

        models.forEach(m => {
            // Check KB
            let satisfiesKB = true;
            for (let r of kbRules) {
                if (r.active && !r.fn(m)) {
                    satisfiesKB = false;
                    break;
                }
            }
            m.inKB = satisfiesKB;
            if (m.inKB) kbCount++;

            // Check Query
            m.inQuery = QUERIES[currentQuery].fn(m);
            if (m.inQuery) queryCount++;

            // Entailment check: if in KB, MUST be in Query
            if (m.inKB && !m.inQuery) {
                isEntailed = false;
                counterExamples.push(m);
            }
        });

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Controls & KB Editor (Left 4 cols) -->
                <div class="lg:col-span-4 space-y-4">
                    <!-- KB Rules Box -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <div class="flex items-center justify-between">
                            <h4 class="text-xs font-black text-sky-950 font-bold uppercase tracking-wider">בסיס הידע (TELL to KB)</h4>
                            <span class="text-xs text-stone-600">חוקים פעילים: ${kbRules.filter(r=>r.active).length}</span>
                        </div>
                        <p class="text-[11px] text-stone-600">
                            כל חוק פעיל מחשיך עולמות שלא מקיימים אותו ומצמצם את קבוצת המודלים \\(M(KB)\\).
                        </p>
                        <div class="space-y-2">
                            ${kbRules.map((rule, idx) => `
                                <div class="flex items-center justify-between p-2.5 rounded-xl border transition-all ${rule.active ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-200' : 'bg-amber-50/70 border-amber-200/80 text-slate-500'}">
                                    <span class="font-mono text-sm font-bold">${rule.text}</span>
                                    <button class="rule-toggle-btn px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${rule.active ? 'bg-cyan-600 hover:bg-cyan-500 text-white' : 'bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold'}" data-idx="${idx}">
                                        ${rule.active ? 'פעיל ✓' : 'כבוי ✕'}
                                    </button>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Query Box (ASK α) -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <h4 class="text-xs font-black text-amber-950 font-bold uppercase tracking-wider">שאילתה לבדיקה (ASK α)</h4>
                        <div class="grid grid-cols-3 gap-1.5">
                            ${Object.keys(QUERIES).map(qKey => `
                                <button class="query-select-btn py-1.5 rounded-xl text-xs font-bold transition-all ${currentQuery === qKey ? 'bg-amber-500 text-slate-950 shadow-md font-black' : 'bg-amber-50/80 hover:bg-amber-200 text-stone-700 border border-amber-200/80'}" data-query="${qKey}">
                                    ${qKey}
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Tour & Presets -->
                    <div class="flex gap-2">
                        <button id="sim61-tour-btn" class="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-black shadow transition-all">
                            ▶ סיור מודרך בנביעה
                        </button>
                        <button id="sim61-reset-btn" class="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold text-xs font-bold border border-amber-200/80 transition-all">
                            איפוס
                        </button>
                    </div>

                    <!-- Status Result Pill -->
                    <div class="p-3.5 rounded-2xl border ${isEntailed ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-950 font-bold' : 'bg-rose-950/40 border-rose-500/50 text-rose-950 font-bold'} space-y-1">
                        <div class="flex items-center gap-2 font-black text-sm">
                            <span>${isEntailed ? '✓ מתקיימת נביעה לוגית!' : '✗ אין נביעה לוגית!'}</span>
                            <span class="font-mono text-xs opacity-80">KB ⊨ ${currentQuery}</span>
                        </div>
                        <p class="text-xs opacity-90 leading-relaxed">
                            ${isEntailed 
                                ? `כל ${kbCount} המודלים של ה-KB מוכלים במלואם בתוך M(${currentQuery}) (${queryCount} מודלים).` 
                                : `נמצאו ${counterExamples.length} דוגמאות נגדיות שבהן ה-KB אמיתי אך ${currentQuery} שקרי!`
                            }
                        </p>
                    </div>
                </div>

                <!-- Model Grid (Right 8 cols) -->
                <div class="lg:col-span-8 space-y-3">
                    <div class="flex items-center justify-between text-xs px-1 text-stone-600">
                        <span>מרחב 16 העולמות האפשריים (מודלים m₀ עד m₁₅):</span>
                        <div class="flex items-center gap-4 text-[11px]">
                            <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-cyan-500/30 border border-cyan-400 inline-block"></span> מודל של KB</span>
                            <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded ring-2 ring-amber-400 bg-amber-500/10 inline-block"></span> מודל של ${currentQuery}</span>
                            <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-rose-500/40 border border-rose-400 inline-block"></span> דוגמה נגדית</span>
                        </div>
                    </div>

                    <!-- 4x4 Grid of Models -->
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/90 p-4 rounded-3xl border border-amber-200/80">
                        ${models.map(m => {
                            const isCounter = m.inKB && !m.inQuery;
                            let cardStyle = "bg-amber-50/70 border-amber-200/80 text-slate-500 opacity-40"; // dead model
                            if (m.inKB && m.inQuery) {
                                cardStyle = "bg-cyan-950/60 border-cyan-500/80 ring-2 ring-amber-400 text-cyan-200 shadow-lg shadow-cyan-900/20";
                            } else if (isCounter) {
                                cardStyle = "bg-rose-950/80 border-rose-500 ring-2 ring-rose-400 text-rose-200 animate-pulse shadow-lg shadow-rose-900/30";
                            } else if (m.inKB) {
                                cardStyle = "bg-cyan-950/50 border-cyan-500/60 text-sky-950 font-bold";
                            } else if (m.inQuery) {
                                cardStyle = "bg-slate-800/80 border-amber-500/60 ring-1 ring-amber-400/80 text-amber-200 opacity-80";
                            }

                            return `
                                <div class="p-3 rounded-2xl border transition-all duration-300 ${cardStyle} relative flex flex-col justify-between h-24">
                                    <div class="flex items-center justify-between text-[11px] font-mono">
                                        <span class="font-bold">m${m.id}</span>
                                        ${m.inKB ? '<span class="text-[9px] px-1 rounded bg-cyan-500/30 text-sky-950 font-bold font-sans">KB</span>' : ''}
                                        ${m.inQuery ? '<span class="text-[9px] px-1 rounded bg-amber-500/30 text-amber-950 font-bold font-sans">α</span>' : ''}
                                    </div>
                                    <div class="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px] font-mono mt-1">
                                        <span class="${m.P ? 'text-emerald-950 font-bold font-bold' : 'opacity-40'}">P:${m.P ? 'T' : 'F'}</span>
                                        <span class="${m.Q ? 'text-emerald-950 font-bold font-bold' : 'opacity-40'}">Q:${m.Q ? 'T' : 'F'}</span>
                                        <span class="${m.R ? 'text-emerald-950 font-bold font-bold' : 'opacity-40'}">R:${m.R ? 'T' : 'F'}</span>
                                        <span class="${m.S ? 'text-emerald-950 font-bold font-bold' : 'opacity-40'}">S:${m.S ? 'T' : 'F'}</span>
                                    </div>
                                    ${isCounter ? '<div class="text-[10px] font-bold text-rose-950 font-bold text-center">דוגמה נגדית!</div>' : ''}
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <!-- Mathematical Formula Summary -->
                    <div class="p-3 bg-white/90 rounded-2xl border border-amber-200/80 shadow-xs text-xs text-stone-700 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span class="font-bold text-sky-950 font-bold">גודל מרחב המודלים של KB:</span>
                            <span class="font-mono font-bold text-white mr-1">|M(KB)| = ${kbCount} / 16</span>
                        </div>
                        <div>
                            <span class="font-bold text-amber-950 font-bold">גודל מרחב השאילתה:</span>
                            <span class="font-mono font-bold text-white mr-1">|M(${currentQuery})| = ${queryCount} / 16</span>
                        </div>
                        <div class="font-mono text-xs px-2 py-0.5 rounded bg-amber-50/90 border border-amber-200/80">
                            M(KB) ⊆ M(α): <span class="font-bold ${isEntailed ? 'text-emerald-950 font-bold' : 'text-rose-950 font-bold'}">${isEntailed ? 'TRUE' : 'FALSE'}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Update Tutor Explanation
        const tutor = document.getElementById('sim61-tutor-text');
        if (tutor) {
            if (isEntailed) {
                tutor.innerHTML = `
                    שימו לב לתופעה המרתקת: כל העולמות שבהם בסיס הידע אמיתי (מוקפים במסגרת ציאן) נופלים <strong>בדיוק בתוך</strong> קבוצת העולמות של השאילתה \\(${currentQuery}\\). לכן \\(KB \\models ${currentQuery}\\) בוודאות מוחלטת! הסוכן אינו צריך לנחש — המסקנה מתחייבת לוגית.
                `;
            } else {
                tutor.innerHTML = `
                    ראו את העולמות המהבהבים באדום: זוהי דוגמה נגדית! בעולמות אלו בסיס הידע הנוכחי שלכם מתקיים במלואו, אך הטענה \\(${currentQuery}\\) היא שקר. לכן \\(KB \\not\\models ${currentQuery}\\). אם הסוכן יפעל על סמך השערה זו, הוא מסתכן בטעות קריטית.
                `;
            }
        }

        // Attach events
        content.querySelectorAll('.rule-toggle-btn').forEach(btn => {
            btn.onclick = (e) => {
                const idx = parseInt(e.target.getAttribute('data-idx'));
                kbRules[idx].active = !kbRules[idx].active;
                renderModelSpaceMode();
            };
        });

        content.querySelectorAll('.query-select-btn').forEach(btn => {
            btn.onclick = (e) => {
                currentQuery = e.target.getAttribute('data-query');
                renderModelSpaceMode();
            };
        });

        const resetBtn = document.getElementById('sim61-reset-btn');
        if (resetBtn) {
            resetBtn.onclick = () => {
                kbRules.forEach(r => r.active = false);
                currentQuery = 'R';
                renderModelSpaceMode();
            };
        }

        const tourBtn = document.getElementById('sim61-tour-btn');
        if (tourBtn) {
            tourBtn.onclick = startAutoTour;
        }
    }

    function startAutoTour() {
        stopAutoTour();
        tourStep = 0;
        isPlaying = true;
        const tourBtn = document.getElementById('sim61-tour-btn');
        if (tourBtn) tourBtn.textContent = '⏸ עצור סיור';

        const steps = [
            () => {
                // Step 1: Blank state
                kbRules.forEach(r => r.active = false);
                currentQuery = 'P';
                renderModelSpaceMode();
                setTutor("שלב 1: בהתחלה, בסיס הידע ריק. כל 16 המודלים אפשריים! השאילתה 'P' אמיתית בדיוק בחצי מהעולמות (8 מודלים). אין נביעה כי ה-KB אינו מוכל בה.");
            },
            () => {
                // Step 2: Add P => Q
                kbRules[0].active = true; // P => Q
                renderModelSpaceMode();
                setTutor("שלב 2: הוספנו ל-KB את החוק P ⇒ Q. 4 עולמות שבהם P מתקיים אך Q שקרי נמחקו מיד מ-M(KB)! נותרו 12 מודלים אפשריים.");
            },
            () => {
                // Step 3: Add Q => R
                kbRules[1].active = true; // Q => R
                currentQuery = 'R';
                renderModelSpaceMode();
                setTutor("שלב 3: הוספנו את החוק Q ⇒ R. כעת אנו שואלים: האם נובע R? עדיין לא! נותרו עולמות שבהם P שקר, Q שקר ו-R שקר, והם עדיין מספקים את ה-KB.");
            },
            () => {
                // Step 4: Add fact P
                kbRules[2].active = true; // P is True
                currentQuery = 'R';
                renderModelSpaceMode();
                setTutor("שלב 4: הוספנו עובדת יסוד: P אמיתי! ראו מה קרה: נותר רק מודל יחיד (m14 או m15) שבו הכל מתקיים. כעת M(KB) מוכל כולו ב-M(R) והנביעה מתקיימת: KB ⊨ R!");
            }
        ];

        function runNext() {
            if (tourStep < steps.length) {
                steps[tourStep]();
                tourStep++;
                playTimer = setTimeout(runNext, 4000);
            } else {
                stopAutoTour();
            }
        }
        runNext();
    }

    function stopAutoTour() {
        if (playTimer) clearTimeout(playTimer);
        isPlaying = false;
        const tourBtn = document.getElementById('sim61-tour-btn');
        if (tourBtn) tourBtn.textContent = '▶ סיור מודרך בנביעה';
    }

    function setTutor(msg) {
        const tutor = document.getElementById('sim61-tutor-text');
        if (tutor) tutor.innerHTML = msg;
    }

    // ==========================================
    // MODE 2: WUMPUS WORLD EXPLORER
    // ==========================================
    function renderWumpusMode() {
        const content = document.getElementById('sim61-content');
        if (!content) return;

        // In wumpusGrid: r: 0..3 (from top to bottom), c: 0..3 (from left to right)
        // [1,1] in course logic is r=3, c=0.
        // Coordinate label helper:
        function getCoordName(r, c) {
            const x = c + 1;
            const y = 4 - r;
            return `[${x},${y}]`;
        }

        // Evaluate safety of neighbor cells from agent
        const neighbors = [
            { r: wumpusGrid.agent.r - 1, c: wumpusGrid.agent.c },
            { r: wumpusGrid.agent.r + 1, c: wumpusGrid.agent.c },
            { r: wumpusGrid.agent.r, c: wumpusGrid.agent.c - 1 },
            { r: wumpusGrid.agent.r, c: wumpusGrid.agent.c + 1 }
        ].filter(n => n.r >= 0 && n.r < 4 && n.c >= 0 && n.c < 4);

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left: Knowledge Base & Percepts (4 cols) -->
                <div class="lg:col-span-5 space-y-4">
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <div class="flex items-center justify-between">
                            <h4 class="text-xs font-black text-amber-950 font-bold uppercase tracking-wider">עובדות בסיס הידע (KB Facts)</h4>
                            <span class="text-xs text-stone-600">מיקום סוכן: ${getCoordName(wumpusGrid.agent.r, wumpusGrid.agent.c)}</span>
                        </div>
                        <div class="max-h-40 overflow-y-auto space-y-1 font-mono text-xs text-stone-700 pr-1">
                            ${wumpusGrid.kbFacts.map(f => `
                                <div class="p-1.5 rounded bg-amber-50/80 border border-amber-200/80 flex items-center justify-between">
                                    <span>${f}</span>
                                    <span class="text-[10px] text-emerald-950 font-bold font-sans">מאומת ✓</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Neighbor Inference Status -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <h4 class="text-xs font-black text-sky-950 font-bold uppercase tracking-wider">היסק על משבצות סמוכות (ASK Safe?)</h4>
                        <div class="space-y-2">
                            ${neighbors.map(n => {
                                const name = getCoordName(n.r, n.c);
                                const isVisited = wumpusGrid.visited.some(v => v.r === n.r && v.c === n.c);
                                const isPit = wumpusGrid.pits.some(p => p.r === n.r && p.c === n.c);
                                const isWumpus = (wumpusGrid.wumpus.r === n.r && wumpusGrid.wumpus.c === n.c);
                                
                                let statusText = "בטוח לחלוטין (Safe) ✓";
                                let statusClass = "text-emerald-950 font-bold bg-emerald-950/40 border-emerald-500/40";
                                if (isPit) {
                                    statusText = "סכנת בור ודאית (Pit) ☠️";
                                    statusClass = "text-rose-950 font-bold bg-rose-950/40 border-rose-500/40";
                                } else if (isWumpus) {
                                    statusText = "וומפוס עוין (Wumpus) 👹";
                                    statusClass = "text-amber-950 font-bold bg-amber-950/40 border-amber-500/40";
                                }

                                return `
                                    <div class="p-2.5 rounded-xl border flex items-center justify-between ${statusClass}">
                                        <div>
                                            <span class="font-mono font-bold text-white">${name}</span>
                                            <span class="text-xs mr-2 font-sans">${statusText}</span>
                                        </div>
                                        <button class="wumpus-move-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-stone-800 hover:bg-stone-900 text-amber-100 font-bold border border-slate-600 transition-all" data-r="${n.r}" data-c="${n.c}">
                                            צעד לשם ➔
                                        </button>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Reset Button -->
                    <button id="sim61-wumpus-reset" class="w-full py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold text-xs font-bold border border-amber-200/80 transition-all">
                        🔄 איפוס עולם הוומפוס
                    </button>
                </div>

                <!-- Right: Wumpus 4x4 Grid Board (7 cols) -->
                <div class="lg:col-span-7 flex flex-col items-center justify-center bg-white/90 p-6 rounded-3xl border border-amber-200/80">
                    <div class="grid grid-cols-4 gap-2.5 w-full max-w-[420px] aspect-square">
                        ${[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => {
                            const isAgent = (wumpusGrid.agent.r === r && wumpusGrid.agent.c === c);
                            const isVisited = wumpusGrid.visited.some(v => v.r === r && v.c === c);
                            const isPit = wumpusGrid.pits.some(p => p.r === r && p.c === c);
                            const isWumpus = (wumpusGrid.wumpus.r === r && wumpusGrid.wumpus.c === c);
                            const isGold = (wumpusGrid.gold.r === r && wumpusGrid.gold.c === c);

                            // Percepts in this cell:
                            const hasBreeze = [
                                {r: r-1, c}, {r: r+1, c}, {r, c: c-1}, {r, c: c+1}
                            ].some(n => wumpusGrid.pits.some(p => p.r === n.r && p.c === n.c));

                            const hasStench = [
                                {r: r-1, c}, {r: r+1, c}, {r, c: c-1}, {r, c: c+1}
                            ].some(n => wumpusGrid.wumpus.r === n.r && wumpusGrid.wumpus.c === n.c);

                            let cellBg = "bg-amber-50/70 border-amber-200/80 text-slate-600";
                            if (isVisited) {
                                cellBg = "bg-slate-800/90 border-slate-600 text-stone-800 shadow-inner";
                            }
                            if (isAgent) {
                                cellBg = "bg-cyan-950 border-cyan-400 ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/30 text-white";
                            }

                            return `
                                <div class="rounded-2xl border flex flex-col justify-between p-2 relative transition-all duration-300 ${cellBg}">
                                    <div class="flex items-center justify-between text-[10px] font-mono opacity-70">
                                        <span>${getCoordName(r, c)}</span>
                                        ${isVisited ? '<span class="text-emerald-950 font-bold">✓</span>' : ''}
                                    </div>
                                    <div class="flex items-center justify-center text-2xl my-auto">
                                        ${isAgent ? '🧙‍♂️' : (isVisited ? (isGold ? '🏆' : (isPit ? '🕳️' : (isWumpus ? '👹' : ''))) : '❓')}
                                    </div>
                                    <div class="flex items-center justify-center gap-1 text-[10px]">
                                        ${isVisited && hasBreeze ? '<span title="Breeze">💨</span>' : ''}
                                        ${isVisited && hasStench ? '<span title="Stench">🦨</span>' : ''}
                                        ${isVisited && !hasBreeze && !hasStench ? '<span class="text-[9px] text-stone-600">שקט</span>' : ''}
                                    </div>
                                </div>
                            `;
                        }).join('')).join('')}
                    </div>
                    <div class="mt-4 text-xs text-stone-600 text-center">
                        מקרא: 🧙‍♂️ סוכן | 🕳️ בור | 👹 וומפוס | 🏆 זהב | 💨 רוח (Breeze) | 🦨 סירחון (Stench)
                    </div>
                </div>
            </div>
        `;

        // Update Tutor
        const tutor = document.getElementById('sim61-tutor-text');
        if (tutor) {
            tutor.innerHTML = `
                הסוכן הלוגי בודק תמיד האם \\(KB \\models \\text{Safe}(x,y)\\) <strong>לפני</strong> שהוא צועד. שימו לב: במשבצת שבה אין רוח ואין סירחון (¬Breeze ∧ ¬Stench), נובע לוגית שכל המשבצות הסמוכות נקיות מבורות ומוומפוס!
            `;
        }

        // Attach move events
        content.querySelectorAll('.wumpus-move-btn').forEach(btn => {
            btn.onclick = (e) => {
                const targetR = parseInt(btn.getAttribute('data-r'));
                const targetC = parseInt(btn.getAttribute('data-c'));
                makeWumpusMove(targetR, targetC);
            };
        });

        const resetBtn = document.getElementById('sim61-wumpus-reset');
        if (resetBtn) {
            resetBtn.onclick = () => {
                wumpusGrid.agent = { r: 3, c: 0 };
                wumpusGrid.visited = [{ r: 3, c: 0 }];
                wumpusGrid.kbFacts = ["Visited(1,1)", "¬Breeze(1,1)", "¬Stench(1,1)"];
                renderWumpusMode();
            };
        }
    }

    function makeWumpusMove(r, c) {
        wumpusGrid.agent = { r, c };
        if (!wumpusGrid.visited.some(v => v.r === r && v.c === c)) {
            wumpusGrid.visited.push({ r, c });
        }

        // Check death or gold
        const isPit = wumpusGrid.pits.some(p => p.r === r && p.c === c);
        const isWumpus = (wumpusGrid.wumpus.r === r && wumpusGrid.wumpus.c === c);
        const isGold = (wumpusGrid.gold.r === r && wumpusGrid.gold.c === c);

        const coord = `[${c+1},${4-r}]`;
        wumpusGrid.kbFacts.push(`Visited(${c+1},${4-r})`);

        if (isPit) {
            alert(`נפלת לתוך בור במשבצת ${coord}! המשחק נגמר.`);
        } else if (isWumpus) {
            alert(`הוומפוס טרף אותך במשבצת ${coord}! המשחק נגמר.`);
        } else if (isGold) {
            alert(`מצאת את הזהב במשבצת ${coord}! ניצחון מוחלט! 🏆`);
            wumpusGrid.kbFacts.push(`Gold(${c+1},${4-r})`);
        }

        // Check percepts
        const hasBreeze = [
            {r: r-1, c}, {r: r+1, c}, {r, c: c-1}, {r, c: c+1}
        ].some(n => wumpusGrid.pits.some(p => p.r === n.r && p.c === n.c));

        const hasStench = [
            {r: r-1, c}, {r: r+1, c}, {r, c: c-1}, {r, c: c+1}
        ].some(n => wumpusGrid.wumpus.r === n.r && wumpusGrid.wumpus.c === n.c);

        wumpusGrid.kbFacts.push(hasBreeze ? `Breeze(${c+1},${4-r})` : `¬Breeze(${c+1},${4-r})`);
        wumpusGrid.kbFacts.push(hasStench ? `Stench(${c+1},${4-r})` : `¬Stench(${c+1},${4-r})`);

        renderWumpusMode();
    }

    // Initial render
    renderUI();
};
