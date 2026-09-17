/**
 * 20551 - מבוא לבינה מלאכותית | פרק 6: לוגיקה וסוכנים לוגיים
 * סימולציה 6.2: מעבדת הרזולוציה ומפלי השרשור (Resolution & Chaining Lab)
 * ----------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: שרשור קדימה (FC) מול שרשור לאחור (BC) על גרף פסוקיות הורן:
 *    - הדמיית מנגנון הספירה (Premise Counters) והאג'נדה (Agenda) של PL-FC-Entails בזמן לינארי O(n).
 *    - אנימציית "זרימת מים" בשרשור קדימה (מונחה-נתונים) הממחישה תהליך תפיסתי לא-מודע.
 *    - אנימציית "קרני לייזר" לאחור בשרשור לאחור (מונחה-מטרה) המדגישה סריקה של ענפים רלוונטיים בלבד.
 * 2. Mode 2: מחשבון 4 שלבי המרה ל-CNF ועץ הוכחת רזולוציה (PL-Resolution Tree):
 *    - המרת פסוק מורכב לצורת CNF צעד-אחר-צעד (סילוק דו-גרירה, סילוק גרירה, דה-מורגן, פילוג).
 *    - בניית עץ רזולוציה אינטראקטיבי המגיע לפסוקית הריקה (סמל סתירה □).
 * 3. מצבי עבודה: צעד-אחר-צעד (Step-by-Step), הרצה אוטומטית, ואיפוס.
 */

window.initSim6_2 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeSubTab = 'chaining'; // 'chaining' or 'cnf_res'
    let chainingMethod = 'FC';     // 'FC' (Forward) or 'BC' (Backward)
    let isAutoRunning = false;
    let autoTimer = null;
    let currentStep = 0;

    // --- State for Chaining Mode ---
    // Horn Clauses network:
    // Facts: A, B
    // Rules:
    // R1: A ∧ B ⇒ C
    // R2: A ⇒ D
    // R3: C ∧ D ⇒ E  (Target Q1)
    // R4: C ⇒ F
    // R5: F ∧ G ⇒ H  (Irrelevant branch)
    const HORN_KB = {
        facts: ['A', 'B'],
        target: 'E',
        rules: [
            { id: 'R1', premises: ['A', 'B'], head: 'C', count: 2, fired: false },
            { id: 'R2', premises: ['A'], head: 'D', count: 1, fired: false },
            { id: 'R3', premises: ['C', 'D'], head: 'E', count: 2, fired: false },
            { id: 'R4', premises: ['C'], head: 'F', count: 1, fired: false },
            { id: 'R5', premises: ['F', 'G'], head: 'H', count: 2, fired: false }
        ],
        symbols: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
    };

    let fcState = {
        agenda: ['A', 'B'],
        inferred: {},
        counts: { R1: 2, R2: 1, R3: 2, R4: 1, R5: 2 },
        logs: [],
        done: false,
        success: false
    };

    let bcState = {
        currentGoal: 'E',
        stack: ['E'],
        proven: [],
        visitedRules: [],
        logs: [],
        done: false,
        success: false
    };

    // --- State for CNF & Resolution Mode ---
    const CNF_EXAMPLES = [
        {
            name: "משבצת הוומפוס B₁‚₁ ⇔ (P₁‚₂ ∨ P₂‚₁)",
            raw: "B₁‚₁ ⇔ (P₁‚₂ ∨ P₂‚₁)",
            steps: [
                { step: 1, title: "סילוק דו-גרירה (⇔)", expr: "(B₁‚₁ ⇒ (P₁‚₂ ∨ P₂‚₁)) ∧ ((P₁‚₂ ∨ P₂‚₁) ⇒ B₁‚₁)", desc: "החלפת α ⇔ β ב-(α ⇒ β) ∧ (β ⇒ α)" },
                { step: 2, title: "סילוק גרירה (⇒)", expr: "(¬B₁‚₁ ∨ P₁‚₂ ∨ P₂‚₁) ∧ (¬(P₁‚₂ ∨ P₂‚₁) ∨ B₁‚₁)", desc: "החלפת α ⇒ β ב-¬α ∨ β" },
                { step: 3, title: "הכנסת שלילה פנימה (דה-מורגן)", expr: "(¬B₁‚₁ ∨ P₁‚₂ ∨ P₂‚₁) ∧ ((¬P₁‚₂ ∧ ¬P₂‚₁) ∨ B₁‚₁)", desc: "¬(P₁‚₂ ∨ P₂‚₁) הופך ל-(¬P₁‚₂ ∧ ¬P₂‚₁)" },
                { step: 4, title: "פילוג ∨ מעל ∧ (Distributivity)", expr: "(¬B₁‚₁ ∨ P₁‚₂ ∨ P₂‚₁) ∧ (¬P₁‚₂ ∨ B₁‚₁) ∧ (¬P₂‚₁ ∨ B₁‚₁)", desc: "פירוק ל-3 פסוקיות CNF תקניות!" }
            ],
            clauses: [
                "¬B₁‚₁ ∨ P₁‚₂ ∨ P₂‚₁",
                "¬P₁‚₂ ∨ B₁‚₁",
                "¬P₂‚₁ ∨ B₁‚₁"
            ]
        },
        {
            name: "טרנזיטיביות גרירה (A ⇒ B) ∧ (B ⇒ C)",
            raw: "(A ⇒ B) ∧ (B ⇒ C)",
            steps: [
                { step: 1, title: "סילוק דו-גרירה", expr: "(A ⇒ B) ∧ (B ⇒ C)", desc: "אין דו-גרירה בפסוק זה." },
                { step: 2, title: "סילוק גרירה (⇒)", expr: "(¬A ∨ B) ∧ (¬B ∨ C)", desc: "החלפת כל גרירה בדיסיונקציה עם שלילת הרישא." },
                { step: 3, title: "הכנסת שלילה פנימה", expr: "(¬A ∨ B) ∧ (¬B ∨ C)", desc: "השלילות כבר צמודות לליטרלים בודדים." },
                { step: 4, title: "פילוג ושיטוח", expr: "(¬A ∨ B) ∧ (¬B ∨ C)", desc: "קיבלנו 2 פסוקיות CNF נפרדות." }
            ],
            clauses: [
                "¬A ∨ B",
                "¬B ∨ C"
            ]
        }
    ];

    let selectedCnfIdx = 0;
    let activeCnfStep = 0;

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">⚡</span>
                            <h3 class="text-xl font-black text-stone-900">מעבדת הרזולוציה ומפלי השרשור</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">פרק 6.2</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            הדמיית שרשור קדימה ואחורה בזמן לינארי על פסוקיות הורן, והמרת פסוקים ל-CNF לקראת רזולוציה מלאה.
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim62-tab-chain" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeSubTab === 'chaining' ? 'bg-indigo-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🌊 שרשור קדימה/אחורה (Horn)
                        </button>
                        <button id="sim62-tab-cnf" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeSubTab === 'cnf_res' ? 'bg-purple-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            📐 המרה ל-CNF ורזולוציה
                        </button>
                    </div>
                </div>

                <!-- Main Content Area -->
                <div id="sim62-content"></div>

                <!-- Live Tutor Explanation Footer -->
                <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-300/80 text-stone-800 space-y-2 shadow-sm">
                    <div class="flex items-center gap-2 text-xs font-bold text-amber-950 font-bold">
                        <span>💡</span>
                        <span>תובנה פדגוגית בזמן אמת:</span>
                    </div>
                    <p id="sim62-tutor-text" class="text-xs md:text-sm text-stone-700 leading-relaxed"></p>
                </div>
            </div>
        `;

        setupHeaderEvents();
        if (activeSubTab === 'chaining') {
            renderChainingMode();
        } else {
            renderCnfResolutionMode();
        }
    }

    function setupHeaderEvents() {
        const btnChain = document.getElementById('sim62-tab-chain');
        const btnCnf = document.getElementById('sim62-tab-cnf');
        if (btnChain) btnChain.onclick = () => { activeSubTab = 'chaining'; stopAutoRun(); renderUI(); };
        if (btnCnf) btnCnf.onclick = () => { activeSubTab = 'cnf_res'; stopAutoRun(); renderUI(); };
    }

    // ==========================================
    // MODE 1: FORWARD & BACKWARD CHAINING
    // ==========================================
    function renderChainingMode() {
        const content = document.getElementById('sim62-content');
        if (!content) return;

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left Panel: Controls & Status (4 cols) -->
                <div class="lg:col-span-4 space-y-4">
                    <!-- Method Selector -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <h4 class="text-xs font-black text-indigo-300 uppercase tracking-wider">בחר שיטת שרשור</h4>
                        <div class="grid grid-cols-2 gap-2">
                            <button id="sim62-btn-fc" class="py-2 px-3 rounded-xl text-xs font-bold border transition-all ${chainingMethod === 'FC' ? 'bg-indigo-600 border-indigo-400 text-white shadow' : 'bg-amber-50/90 border-amber-200/80 text-stone-600 hover:text-stone-900 font-bold'}">
                                🌊 שרשור קדימה (Data-driven)
                            </button>
                            <button id="sim62-btn-bc" class="py-2 px-3 rounded-xl text-xs font-bold border transition-all ${chainingMethod === 'BC' ? 'bg-amber-600 border-amber-400 text-white shadow' : 'bg-amber-50/90 border-amber-200/80 text-stone-600 hover:text-stone-900 font-bold'}">
                                🎯 שרשור לאחור (Goal-driven)
                            </button>
                        </div>
                        <p class="text-[11px] text-stone-600 leading-relaxed">
                            ${chainingMethod === 'FC' 
                                ? 'מתחיל מן העובדות הידועות (A, B) ומתקדם בגילוי עובדות חדשות עד להגעה למטרה E.' 
                                : 'מתחיל מהמטרה E ומחפש לאחור רק את הכללים והעובדות הנחוצים להוכחתה, מתעלם מענפים לא רלוונטיים!'}
                        </p>
                    </div>

                    <!-- Step Controls -->
                    <div class="flex gap-2">
                        <button id="sim62-step-btn" class="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black shadow transition-all">
                            צעד הבא ➔
                        </button>
                        <button id="sim62-autorun-btn" class="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold text-xs font-bold border border-amber-200/80 transition-all">
                            ▶ הרצה רציפה
                        </button>
                        <button id="sim62-reset-btn" class="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold text-xs font-bold border border-amber-200/80 transition-all">
                            איפוס
                        </button>
                    </div>

                    <!-- Agenda / Stack State -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-2 font-mono text-xs">
                        <div class="flex items-center justify-between text-stone-600 border-b border-amber-200/80 pb-1.5">
                            <span>${chainingMethod === 'FC' ? 'תור האג\'נדה (Agenda):' : 'מחסנית מטרות (Goal Stack):'}</span>
                            <span class="text-white font-bold">${chainingMethod === 'FC' ? `[${fcState.agenda.join(', ')}]` : `[${bcState.stack.join(', ')}]`}</span>
                        </div>
                        <div class="flex items-center justify-between text-stone-600 pt-1">
                            <span>עובדות שהוכחו:</span>
                            <span class="text-emerald-950 font-bold font-bold">
                                ${chainingMethod === 'FC' ? Object.keys(fcState.inferred).join(', ') || 'אין' : bcState.proven.join(', ') || 'אין'}
                            </span>
                        </div>
                    </div>

                    <!-- Execution Trace Logs -->
                    <div class="bg-white/90 p-3 rounded-2xl border border-amber-200/80 space-y-1.5 text-[11px] font-mono text-stone-700 max-h-36 overflow-y-auto">
                        <div class="text-[10px] uppercase font-sans font-black text-slate-500 pb-1">יומן היסק (Inference Trace):</div>
                        ${(chainingMethod === 'FC' ? fcState.logs : bcState.logs).map(log => `
                            <div class="p-1 rounded bg-amber-50/80 border border-amber-200/80">${log}</div>
                        `).join('') || '<div class="text-slate-600">לחצו על "צעד הבא" לתחילת ההיסק...</div>'}
                    </div>
                </div>

                <!-- Right Panel: Interactive DAG Graph (8 cols) -->
                <div class="lg:col-span-8 bg-white/90 p-5 rounded-3xl border border-amber-200/80 space-y-4">
                    <div class="flex items-center justify-between text-xs text-stone-600 px-1">
                        <span>גרף תלויות פסוקיות הורן (Horn Clauses DAG):</span>
                        <div class="flex items-center gap-3 text-[11px]">
                            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> עובדה מאומתת</span>
                            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span> מטרה בבדיקה</span>
                            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-slate-700 inline-block"></span> לא נסרק</span>
                        </div>
                    </div>

                    <!-- SVG DAG Rendering -->
                    <div class="relative w-full aspect-[16/9] max-h-[320px] bg-amber-50/80 rounded-2xl border border-amber-200/80 overflow-hidden flex items-center justify-center p-2">
                        <svg viewBox="0 0 700 350" class="w-full h-full">
                            <!-- Definitions: Arrow Markers -->
                            <defs>
                                <marker id="arrow-green" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                                </marker>
                                <marker id="arrow-amber" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                                </marker>
                                <marker id="arrow-gray" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                                </marker>
                            </defs>

                            <!-- Edges -->
                            <!-- A -> R1, B -> R1 -->
                            <line x1="80" y1="80" x2="200" y2="100" stroke="${isEdgeActive('A', 'R1') ? '#10b981' : '#334155'}" stroke-width="2" />
                            <line x1="80" y1="140" x2="200" y2="100" stroke="${isEdgeActive('B', 'R1') ? '#10b981' : '#334155'}" stroke-width="2" />
                            <!-- R1 -> C -->
                            <line x1="200" y1="100" x2="320" y2="100" stroke="${isEdgeActive('R1', 'C') ? '#10b981' : '#334155'}" stroke-width="2.5" marker-end="url(#arrow-green)" />

                            <!-- A -> R2 -->
                            <line x1="80" y1="80" x2="200" y2="220" stroke="${isEdgeActive('A', 'R2') ? '#10b981' : '#334155'}" stroke-width="2" />
                            <!-- R2 -> D -->
                            <line x1="200" y1="220" x2="320" y2="220" stroke="${isEdgeActive('R2', 'D') ? '#10b981' : '#334155'}" stroke-width="2.5" marker-end="url(#arrow-green)" />

                            <!-- C -> R3, D -> R3 -->
                            <line x1="320" y1="100" x2="450" y2="160" stroke="${isEdgeActive('C', 'R3') ? '#10b981' : '#334155'}" stroke-width="2" />
                            <line x1="320" y1="220" x2="450" y2="160" stroke="${isEdgeActive('D', 'R3') ? '#10b981' : '#334155'}" stroke-width="2" />
                            <!-- R3 -> E (TARGET) -->
                            <line x1="450" y1="160" x2="580" y2="160" stroke="${isEdgeActive('R3', 'E') ? '#10b981' : '#334155'}" stroke-width="3" marker-end="url(#arrow-green)" />

                            <!-- C -> R4 -> F -->
                            <line x1="320" y1="100" x2="450" y2="50" stroke="${isEdgeActive('C', 'R4') ? '#10b981' : '#334155'}" stroke-width="2" />
                            <line x1="450" y1="50" x2="550" y2="50" stroke="${isEdgeActive('R4', 'F') ? '#10b981' : '#334155'}" stroke-width="2" marker-end="url(#arrow-gray)" />

                            <!-- F + G -> R5 -> H (Irrelevant branch) -->
                            <line x1="550" y1="50" x2="630" y2="70" stroke="#334155" stroke-width="1.5" />
                            <line x1="550" y1="100" x2="630" y2="70" stroke="#334155" stroke-width="1.5" />
                            <line x1="630" y1="70" x2="680" y2="70" stroke="#334155" stroke-width="1.5" />

                            <!-- Nodes: Symbols (Circles) -->
                            <!-- A -->
                            <circle cx="80" cy="80" r="18" fill="${getNodeFill('A')}" stroke="${getNodeStroke('A')}" stroke-width="2" />
                            <text x="80" y="85" text-anchor="middle" fill="#fff" font-weight="bold" font-size="14">A</text>

                            <!-- B -->
                            <circle cx="80" cy="140" r="18" fill="${getNodeFill('B')}" stroke="${getNodeStroke('B')}" stroke-width="2" />
                            <text x="80" y="145" text-anchor="middle" fill="#fff" font-weight="bold" font-size="14">B</text>

                            <!-- C -->
                            <circle cx="320" cy="100" r="18" fill="${getNodeFill('C')}" stroke="${getNodeStroke('C')}" stroke-width="2" />
                            <text x="320" y="105" text-anchor="middle" fill="#fff" font-weight="bold" font-size="14">C</text>

                            <!-- D -->
                            <circle cx="320" cy="220" r="18" fill="${getNodeFill('D')}" stroke="${getNodeStroke('D')}" stroke-width="2" />
                            <text x="320" y="225" text-anchor="middle" fill="#fff" font-weight="bold" font-size="14">D</text>

                            <!-- E (TARGET) -->
                            <circle cx="580" cy="160" r="22" fill="${getNodeFill('E')}" stroke="${getNodeStroke('E')}" stroke-width="3" />
                            <text x="580" y="166" text-anchor="middle" fill="#fff" font-weight="black" font-size="16">E</text>

                            <!-- F, G, H (Irrelevant branch) -->
                            <circle cx="550" cy="50" r="15" fill="${getNodeFill('F')}" stroke="${getNodeStroke('F')}" stroke-width="1.5" />
                            <text x="550" y="55" text-anchor="middle" fill="#94a3b8" font-size="12">F</text>

                            <circle cx="550" cy="100" r="15" fill="#1e293b" stroke="#475569" stroke-width="1.5" />
                            <text x="550" y="105" text-anchor="middle" fill="#94a3b8" font-size="12">G</text>

                            <circle cx="680" cy="70" r="15" fill="#1e293b" stroke="#475569" stroke-width="1.5" />
                            <text x="680" y="75" text-anchor="middle" fill="#94a3b8" font-size="12">H</text>

                            <!-- Rule Gate Nodes (Rectangles) -->
                            <!-- R1 -->
                            <rect x="180" y="85" width="40" height="30" rx="6" fill="#0f172a" stroke="${getRuleStroke('R1')}" stroke-width="2" />
                            <text x="200" y="103" text-anchor="middle" fill="${getRuleStroke('R1')}" font-size="10" font-weight="bold">R1 [${fcState.counts.R1}]</text>

                            <!-- R2 -->
                            <rect x="180" y="205" width="40" height="30" rx="6" fill="#0f172a" stroke="${getRuleStroke('R2')}" stroke-width="2" />
                            <text x="200" y="223" text-anchor="middle" fill="${getRuleStroke('R2')}" font-size="10" font-weight="bold">R2 [${fcState.counts.R2}]</text>

                            <!-- R3 -->
                            <rect x="430" y="145" width="40" height="30" rx="6" fill="#0f172a" stroke="${getRuleStroke('R3')}" stroke-width="2" />
                            <text x="450" y="163" text-anchor="middle" fill="${getRuleStroke('R3')}" font-size="10" font-weight="bold">R3 [${fcState.counts.R3}]</text>

                            <!-- R4 -->
                            <rect x="430" y="35" width="40" height="30" rx="6" fill="#0f172a" stroke="${getRuleStroke('R4')}" stroke-width="1.5" />
                            <text x="450" y="53" text-anchor="middle" fill="#64748b" font-size="10">R4 [${fcState.counts.R4}]</text>
                        </svg>
                    </div>

                    <!-- Complexity & Insight Box -->
                    <div class="p-3 bg-white/90 rounded-2xl border border-amber-200/80 shadow-xs text-xs text-stone-700 flex items-center justify-between">
                        <div>
                            <span class="font-bold text-indigo-300">סיבוכיות זמן:</span>
                            <span class="font-mono text-white font-bold mr-1">O(n) - לינארי ביחס לגודל בסיס הידע!</span>
                        </div>
                        <div class="text-[11px] text-stone-600">
                            ${chainingMethod === 'FC' 
                                ? 'מונה הנחות (Count) מונע סריקה חוזרת של כללים שכבר נבדקו.' 
                                : 'שרשור לאחור אינו סורק כלל את ענף G ו-H ומציג יעילות גבוהה עוד יותר!'}
                        </div>
                    </div>
                </div>
            </div>
        `;

        updateTutorChaining();
        attachChainingEvents();
    }

    function isEdgeActive(from, to) {
        if (chainingMethod === 'FC') {
            if (['A', 'B'].includes(from) && fcState.inferred[from]) return true;
            if (from === 'R1' && fcState.inferred['C']) return true;
            if (from === 'R2' && fcState.inferred['D']) return true;
            if (['C', 'D'].includes(from) && fcState.inferred[from]) return true;
            if (from === 'R3' && fcState.inferred['E']) return true;
            return false;
        } else {
            // BC mode
            return bcState.visitedRules.includes(to) || bcState.proven.includes(from);
        }
    }

    function getNodeFill(sym) {
        if (chainingMethod === 'FC') {
            return fcState.inferred[sym] ? '#065f46' : '#1e293b';
        } else {
            if (bcState.proven.includes(sym)) return '#065f46';
            if (bcState.stack.includes(sym)) return '#78350f';
            return '#1e293b';
        }
    }

    function getNodeStroke(sym) {
        if (chainingMethod === 'FC') {
            return fcState.inferred[sym] ? '#10b981' : '#475569';
        } else {
            if (bcState.proven.includes(sym)) return '#10b981';
            if (bcState.stack.includes(sym)) return '#f59e0b';
            return '#475569';
        }
    }

    function getRuleStroke(rId) {
        if (chainingMethod === 'FC') {
            return fcState.counts[rId] === 0 ? '#10b981' : '#64748b';
        } else {
            return bcState.visitedRules.includes(rId) ? '#f59e0b' : '#64748b';
        }
    }

    function stepForwardChaining() {
        if (fcState.done) return;

        if (fcState.agenda.length === 0) {
            fcState.done = true;
            fcState.logs.push("האג'נדה התרוקנה! היסק הסתיים.");
            renderChainingMode();
            return;
        }

        const p = fcState.agenda.shift();
        if (!fcState.inferred[p]) {
            fcState.inferred[p] = true;
            fcState.logs.push(`שליפת '${p}' מן האג'נדה ➔ סימון כעובדה מאומתת.`);

            // Decrement count of rules where p is premise
            HORN_KB.rules.forEach(rule => {
                if (rule.premises.includes(p)) {
                    fcState.counts[rule.id]--;
                    fcState.logs.push(`חוק ${rule.id}: הפחתת מונה הנחות ל-${fcState.counts[rule.id]}`);
                    if (fcState.counts[rule.id] === 0) {
                        fcState.logs.push(`חוק ${rule.id} התמלא במלואו! הפקת המסקנה '${rule.head}'!`);
                        if (rule.head === HORN_KB.target) {
                            fcState.inferred[rule.head] = true;
                            fcState.done = true;
                            fcState.success = true;
                            fcState.logs.push(`🎯 היעד '${HORN_KB.target}' הוכח בהצלחה! (KB ⊨ ${HORN_KB.target})`);
                        } else {
                            fcState.agenda.push(rule.head);
                        }
                    }
                }
            });
        }
        renderChainingMode();
    }

    function stepBackwardChaining() {
        if (bcState.done) return;

        if (bcState.stack.length === 0) {
            bcState.done = true;
            renderChainingMode();
            return;
        }

        const goal = bcState.stack.pop();
        bcState.logs.push(`בדיקת יעד: '${goal}'...`);

        // Is goal already known fact?
        if (HORN_KB.facts.includes(goal) || bcState.proven.includes(goal)) {
            if (!bcState.proven.includes(goal)) bcState.proven.push(goal);
            bcState.logs.push(`'${goal}' ידועה כעובדה בסיסית ב-KB! ✓`);
            if (bcState.stack.length === 0) {
                bcState.done = true;
                bcState.success = true;
                bcState.proven.push(HORN_KB.target);
                bcState.logs.push(`🎯 הוכח בהצלחה היעד הראשי '${HORN_KB.target}'!`);
            }
            renderChainingMode();
            return;
        }

        // Find rules concluding goal
        const rule = HORN_KB.rules.find(r => r.head === goal);
        if (rule) {
            bcState.visitedRules.push(rule.id);
            bcState.logs.push(`נמצא חוק ${rule.id} שראשו '${goal}'. הוספת הנחותיו [${rule.premises.join(', ')}] כמטרות משנה!`);
            rule.premises.forEach(p => bcState.stack.push(p));
        } else {
            bcState.logs.push(`לא נמצא חוק עבור '${goal}'!`);
        }

        renderChainingMode();
    }

    function attachChainingEvents() {
        const btnFC = document.getElementById('sim62-btn-fc');
        const btnBC = document.getElementById('sim62-btn-bc');
        if (btnFC) btnFC.onclick = () => { chainingMethod = 'FC'; resetChaining(); renderChainingMode(); };
        if (btnBC) btnBC.onclick = () => { chainingMethod = 'BC'; resetChaining(); renderChainingMode(); };

        const stepBtn = document.getElementById('sim62-step-btn');
        if (stepBtn) {
            stepBtn.onclick = () => {
                if (chainingMethod === 'FC') stepForwardChaining();
                else stepBackwardChaining();
            };
        }

        const resetBtn = document.getElementById('sim62-reset-btn');
        if (resetBtn) resetBtn.onclick = () => { resetChaining(); renderChainingMode(); };

        const autoBtn = document.getElementById('sim62-autorun-btn');
        if (autoBtn) autoBtn.onclick = toggleAutoChaining;
    }

    function toggleAutoChaining() {
        if (isAutoRunning) {
            stopAutoRun();
        } else {
            isAutoRunning = true;
            const btn = document.getElementById('sim62-autorun-btn');
            if (btn) btn.textContent = '⏸ עצור';
            autoTimer = setInterval(() => {
                const done = chainingMethod === 'FC' ? fcState.done : bcState.done;
                if (done) {
                    stopAutoRun();
                } else {
                    if (chainingMethod === 'FC') stepForwardChaining();
                    else stepBackwardChaining();
                }
            }, 1000);
        }
    }

    function stopAutoRun() {
        if (autoTimer) clearInterval(autoTimer);
        isAutoRunning = false;
        const btn = document.getElementById('sim62-autorun-btn');
        if (btn) btn.textContent = '▶ הרצה רציפה';
    }

    function resetChaining() {
        stopAutoRun();
        fcState = {
            agenda: ['A', 'B'],
            inferred: {},
            counts: { R1: 2, R2: 1, R3: 2, R4: 1, R5: 2 },
            logs: [],
            done: false,
            success: false
        };
        bcState = {
            currentGoal: 'E',
            stack: ['E'],
            proven: [],
            visitedRules: [],
            logs: [],
            done: false,
            success: false
        };
    }

    function updateTutorChaining() {
        const tutor = document.getElementById('sim62-tutor-text');
        if (!tutor) return;
        if (chainingMethod === 'FC') {
            tutor.innerHTML = `
                ב<strong>שרשור קדימה</strong>, הסוכן מתנהג כמו מערכת עיבוד תחושתית: העובדות זורמות באופן טבעי ומפעילות כללים. שדה המונים <code>count[c]</code> מבטיח שכלל יופעל <strong>אך ורק פעם אחת</strong> כאשר כל הנחותיו מסופקות. זהו הבסיס לזמן הריצה הלינארי \\(O(n)\\)!
            `;
        } else {
            tutor.innerHTML = `
                ב<strong>שרשור לאחור</strong>, הסוכן מונחה-מטרה לחלוטין. הוא שואל: "מה דרוש לי כדי להוכיח את E?". שימו לב כיצד ענף הכלל R5 והסמלים F, G, H אינם נבדקים כלל! זהו חיסכון דרמטי בעוצמת המחשוב בבסיסי ידע גדולים.
            `;
        }
    }

    // ==========================================
    // MODE 2: CNF CONVERSION & RESOLUTION
    // ==========================================
    function renderCnfResolutionMode() {
        const content = document.getElementById('sim62-content');
        if (!content) return;

        const ex = CNF_EXAMPLES[selectedCnfIdx];

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left Panel: Steps & Controls (5 cols) -->
                <div class="lg:col-span-5 space-y-4">
                    <!-- Example Picker -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-2">
                        <h4 class="text-xs font-black text-purple-300 uppercase tracking-wider">בחר פסוק מקורי להמרה</h4>
                        <select id="sim62-cnf-picker" class="w-full bg-amber-50/90 border border-amber-200/80 text-stone-800 text-xs rounded-xl p-2.5 font-bold focus:outline-none focus:border-purple-500">
                            ${CNF_EXAMPLES.map((item, idx) => `
                                <option value="${idx}" ${idx === selectedCnfIdx ? 'selected' : ''}>${item.name}</option>
                            `).join('')}
                        </select>
                    </div>

                    <!-- 4 Steps Stepper -->
                    <div class="space-y-2">
                        ${ex.steps.map((st, idx) => `
                            <div class="p-3 rounded-2xl border transition-all cursor-pointer ${idx === activeCnfStep ? 'bg-purple-950/60 border-purple-500 ring-1 ring-purple-400 text-purple-200' : 'bg-slate-800/70 border-amber-200/80 text-stone-600 hover:bg-slate-800'}" onclick="window.sim62SetCnfStep(${idx})">
                                <div class="flex items-center justify-between text-xs font-bold">
                                    <span>שלב ${st.step}: ${st.title}</span>
                                    <span class="text-[10px] px-1.5 py-0.5 rounded ${idx <= activeCnfStep ? 'bg-emerald-500/20 text-emerald-950 font-bold' : 'bg-slate-700 text-slate-500'}">
                                        ${idx <= activeCnfStep ? 'בוצע ✓' : 'ממתין'}
                                    </span>
                                </div>
                                <div class="font-mono text-xs text-white mt-1 dir-ltr text-right">${st.expr}</div>
                                <div class="text-[11px] text-stone-600 mt-1">${st.desc}</div>
                            </div>
                        `).join('')}
                    </div>

                    <button id="sim62-cnf-next-btn" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black shadow transition-all">
                        ${activeCnfStep < 3 ? 'בצע שלב הבא בהמרה ➔' : 'הצג פסוקיות CNF סופיות'}
                    </button>
                </div>

                <!-- Right Panel: Resulting Clauses & Resolution Preview (7 cols) -->
                <div class="lg:col-span-7 space-y-4">
                    <!-- Final Clauses List -->
                    <div class="bg-slate-800/90 p-5 rounded-3xl border border-amber-200/80 space-y-3">
                        <h4 class="text-xs font-black text-emerald-950 font-bold uppercase tracking-wider">פסוקיות ה-CNF שהתקבלו (Clauses):</h4>
                        <div class="space-y-2">
                            ${ex.clauses.map((c, i) => `
                                <div class="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-center justify-between font-mono text-sm">
                                    <span class="text-purple-400 font-bold">C${i+1}:</span>
                                    <span class="text-white font-bold">${c}</span>
                                    <span class="text-[11px] text-stone-600 font-sans">פסוקית דיסיונקטיבית</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Resolution Refutation Walkthrough Box -->
                    <div class="bg-white/90 p-5 rounded-3xl border border-amber-200/80 space-y-3">
                        <div class="flex items-center justify-between">
                            <h4 class="text-xs font-black text-amber-950 font-bold uppercase tracking-wider">הוכחה על דרך השלילה (PL-Resolution)</h4>
                            <span class="text-[11px] text-stone-600 font-mono">KB ∧ ¬α ⊢ □</span>
                        </div>
                        <p class="text-xs text-stone-700 leading-relaxed">
                            כדי להוכיח שאילתה \\(\\alpha\\) (למשל \\(P_{1,2}\\)), נוסיף את שלילתה \\(\\neg P_{1,2}\\) לקבוצת הפסוקיות, ונבצע קיזוז ליטרלים משלימים (כגון \\(B_{1,1}\\) מול \\(\\neg B_{1,1}\\)):
                        </p>
                        <div class="p-3 rounded-2xl bg-amber-50/90 border border-amber-200/80 font-mono text-xs space-y-2">
                            <div class="flex items-center justify-between text-stone-600">
                                <span>C1: ¬B₁‚₁ ∨ P₁‚₂</span>
                                <span class="text-indigo-400">קיזוז B₁‚₁ מול עובדה B₁‚₁</span>
                            </div>
                            <div class="text-center text-sky-950 font-bold font-bold">⬇ נגזרת הפסוקית (Resolvent): P₁‚₂</div>
                            <div class="flex items-center justify-between text-stone-600 border-t border-amber-200/80 pt-1.5">
                                <span>שאילתה בשלילה: ¬P₁‚₂</span>
                                <span class="text-rose-950 font-bold font-bold">קיזוז P₁‚₂ מול ¬P₁‚₂</span>
                            </div>
                            <div class="p-2 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-center text-emerald-950 font-bold font-bold">
                                🎯 התקבלה הפסוקית הריקה (Empty Clause) □ ➔ סתירה מוחלטת! השאילתה תקפה.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const tutor = document.getElementById('sim62-tutor-text');
        if (tutor) {
            tutor.innerHTML = `
                באלגוריתם הרזולוציה, <strong>הוכחה בשלילה היא המפתח</strong>: במקום לבדוק שכל המודלים מקיימים את \\(\\alpha\\), אנו מוסיפים את \\(\\neg\\alpha\\) ומראים שאין אף עולם שמסוגל להתקיים עם סתירה זו. ברגע שמתקבלת הפסוקית הריקה \\(\\square\\), ההוכחה נשלמה בוודאות מתמטית.
            `;
        }

        // Global callback for step clicks
        window.sim62SetCnfStep = function(stepIdx) {
            activeCnfStep = stepIdx;
            renderCnfResolutionMode();
        };

        const picker = document.getElementById('sim62-cnf-picker');
        if (picker) {
            picker.onchange = (e) => {
                selectedCnfIdx = parseInt(e.target.value);
                activeCnfStep = 0;
                renderCnfResolutionMode();
            };
        }

        const nextBtn = document.getElementById('sim62-cnf-next-btn');
        if (nextBtn) {
            nextBtn.onclick = () => {
                if (activeCnfStep < 3) {
                    activeCnfStep++;
                } else {
                    activeCnfStep = 3;
                }
                renderCnfResolutionMode();
            };
        }
    }

    // Initial render
    renderUI();
};
