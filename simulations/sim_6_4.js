/**
 * 20551 - מבוא לבינה מלאכותית | פרק 6: לוגיקה וסוכנים לוגיים
 * סימולציה 6.4: מעבדת האונטולוגיה והכמתים בלוגיקה מסדר ראשון (FOL Ontology & Quantifier Flow)
 * ----------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: מפעל האונטולוגיה והערכת מונחים (Graph Ontology & Term Evaluation):
 *    - תחום של אובייקטים (Domain of Objects), יחסים/פרדיקטים, ופונקציות מיפוי (Functions).
 *    - בדיקה חיה של פסוקי FOL, כגון King(John), Brother(John, Richard) ו-OnHead(Crown₁, John).
 * 2. Mode 2: זרימת הכמתים והמלכודות הקלאסיות (Quantifier Flow & Common Pitfalls):
 *    - המחשה חזותית של השגיאה הקריטית: ∀ עם ∧ לעומת ∀ עם ⇒ (הכללת-יתר אבסורדית).
 *    - המחשת שגיאת ∃ עם ⇒ (אמת ריקה / Vacuously True).
 *    - הדמיית חשיבות סדר הכמתים המקוננים: ∀x ∃y Loves(x,y) מול ∃y ∀x Loves(x,y) בעזרת קווי זרימה.
 * 3. הסבר דידקטי פדגוגי בזמן אמת.
 */

window.initSim6_4 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeSubTab = 'quantifiers'; // 'quantifiers' or 'ontology'
    let selectedQuantifierCase = 'nested'; // 'nested', 'forall_and', 'exists_imp'

    // --- State for Ontology Mode ---
    const DOMAIN_OBJECTS = [
        { id: 'John', name: 'ג\'ון (King John)', type: 'person', icon: '👑' },
        { id: 'Richard', name: 'ריצ\'רד (Richard)', type: 'person', icon: '⚔️' },
        { id: 'Robin', name: 'רובין הוד (Robin)', type: 'person', icon: '🏹' },
        { id: 'Crown1', name: 'כתר המלכות (Crown₁)', type: 'object', icon: '💎' },
        { id: 'Apple1', name: 'תפוח (Apple₁)', type: 'object', icon: '🍎' }
    ];

    const RELATIONS = {
        King: ['John'],
        Person: ['John', 'Richard', 'Robin'],
        Crown: ['Crown1'],
        Brother: [['John', 'Richard'], ['Richard', 'John']],
        OnHead: [['Crown1', 'John']],
        Loves: [['Robin', 'Robin'], ['John', 'Crown1'], ['Richard', 'John']]
    };

    // --- State for Quantifiers Flow Mode ---
    // 4 people, 4 pets
    const PEOPLE = [
        { id: 'p1', name: 'דני' },
        { id: 'p2', name: 'מאיה' },
        { id: 'p3', name: 'יוסי' },
        { id: 'p4', name: 'תמר' }
    ];

    const PETS = [
        { id: 'pet1', name: 'מיצי החתולה 🐱' },
        { id: 'pet2', name: 'רקס הכלב 🐶' },
        { id: 'pet3', name: 'טוויטי הציפור 🐦' },
        { id: 'pet4', name: 'נמו הדג 🐠' }
    ];

    // Scenario 1: ∀x ∃y Loves(x,y) -> each person has a pet
    // Scenario 2: ∃y ∀x Loves(x,y) -> everyone loves pet2 (Rex)
    let nestedQuantifierType = 'forall_exists'; // 'forall_exists' or 'exists_forall'

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">🌐</span>
                            <h3 class="text-xl font-black text-stone-900">מעבדת האונטולוגיה והכמתים בלוגיקה מסדר ראשון</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-500/20 text-teal-400 border border-teal-500/30">פרק 6.4</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            המחשה גרפית של עצמים, יחסים ופונקציות, מלכודות כמתים (Common Pitfalls) וסדר הכמתים המקוננים.
                        </p>
                    </div>
                    <!-- Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim64-tab-quant" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeSubTab === 'quantifiers' ? 'bg-teal-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🎯 זרימת כמתים ומלכודות
                        </button>
                        <button id="sim64-tab-ont" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeSubTab === 'ontology' ? 'bg-blue-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🏛️ גרף האונטולוגיה והיחסים
                        </button>
                    </div>
                </div>

                <!-- Main Content Area -->
                <div id="sim64-content"></div>

                <!-- Live Tutor Explanation Footer -->
                <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-300/80 text-stone-800 space-y-2 shadow-sm">
                    <div class="flex items-center gap-2 text-xs font-bold text-amber-950 font-bold">
                        <span>💡</span>
                        <span>תובנה פדגוגית בזמן אמת:</span>
                    </div>
                    <p id="sim64-tutor-text" class="text-xs md:text-sm text-stone-700 leading-relaxed"></p>
                </div>
            </div>
        `;

        setupHeaderEvents();
        if (activeSubTab === 'quantifiers') {
            renderQuantifiersMode();
        } else {
            renderOntologyMode();
        }
    }

    function setupHeaderEvents() {
        const btnQuant = document.getElementById('sim64-tab-quant');
        const btnOnt = document.getElementById('sim64-tab-ont');
        if (btnQuant) btnQuant.onclick = () => { activeSubTab = 'quantifiers'; renderUI(); };
        if (btnOnt) btnOnt.onclick = () => { activeSubTab = 'ontology'; renderUI(); };
    }

    // ==========================================
    // MODE 1: QUANTIFIERS & COMMON PITFALLS
    // ==========================================
    function renderQuantifiersMode() {
        const content = document.getElementById('sim64-content');
        if (!content) return;

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left Panel: Scenario Picker & Formulas (4 cols) -->
                <div class="lg:col-span-4 space-y-4">
                    <!-- Scenario Selector -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <h4 class="text-xs font-black text-teal-300 uppercase tracking-wider">בחר תרחיש כמתים להמחשה</h4>
                        <div class="space-y-2">
                            <button class="quant-case-btn w-full p-2.5 rounded-xl text-xs font-bold text-right border transition-all ${selectedQuantifierCase === 'nested' ? 'bg-teal-950/80 border-teal-500 text-teal-200 shadow' : 'bg-amber-50/90 border-amber-200/80 text-stone-600 hover:text-stone-900 font-bold'}" data-case="nested">
                                🔄 סדר כמתים מקוננים: ∀x ∃y מול ∃y ∀x
                            </button>
                            <button class="quant-case-btn w-full p-2.5 rounded-xl text-xs font-bold text-right border transition-all ${selectedQuantifierCase === 'forall_and' ? 'bg-teal-950/80 border-teal-500 text-teal-200 shadow' : 'bg-amber-50/90 border-amber-200/80 text-stone-600 hover:text-stone-900 font-bold'}" data-case="forall_and">
                                ⚠️ מלכודת הכמת הכולל: ∀ עם ∧ במקום ⇒
                            </button>
                            <button class="quant-case-btn w-full p-2.5 rounded-xl text-xs font-bold text-right border transition-all ${selectedQuantifierCase === 'exists_imp' ? 'bg-teal-950/80 border-teal-500 text-teal-200 shadow' : 'bg-amber-50/90 border-amber-200/80 text-stone-600 hover:text-stone-900 font-bold'}" data-case="exists_imp">
                                ⚠️ מלכודת הכמת הקיומי: ∃ עם ⇒ במקום ∧
                            </button>
                        </div>
                    </div>

                    <!-- Sub-options for Nested Quantifiers -->
                    ${selectedQuantifierCase === 'nested' ? `
                        <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-2">
                            <h4 class="text-xs font-black text-amber-950 font-bold uppercase tracking-wider">בחר היפוך סדר כמתים:</h4>
                            <div class="grid grid-cols-2 gap-2">
                                <button id="sim64-btn-nested-1" class="py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${nestedQuantifierType === 'forall_exists' ? 'bg-teal-600 border-teal-400 text-white shadow' : 'bg-amber-50/90 border-amber-200/80 text-stone-600'}">
                                    ∀x ∃y Loves(x,y)
                                </button>
                                <button id="sim64-btn-nested-2" class="py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${nestedQuantifierType === 'exists_forall' ? 'bg-amber-600 border-amber-400 text-white shadow' : 'bg-amber-50/90 border-amber-200/80 text-stone-600'}">
                                    ∃y ∀x Loves(x,y)
                                </button>
                            </div>
                            <p class="text-[11px] text-stone-600 mt-2">
                                ${nestedQuantifierType === 'forall_exists' 
                                    ? '"לכל אדם יש חיה שהוא אוהב" (קשרים מפוזרים לאובייקטים שונים).' 
                                    : '"קיימת חיה ספציפית אחת שכולם מאוחדים באהבתם אליה" (כל החצים מתכנסים לאובייקט יחיד!).'}
                            </p>
                        </div>
                    ` : ''}

                    <!-- Mathematical Formula Card -->
                    <div class="p-4 bg-white/90 rounded-2xl border border-amber-200/80 shadow-xs border border-amber-200/80 font-mono text-xs space-y-2">
                        <div class="text-[10px] uppercase font-sans font-black text-slate-500">נוסחה פורמלית:</div>
                        ${getFormulaSnippet()}
                    </div>
                </div>

                <!-- Right Panel: Visual Graph / Flow Simulation (8 cols) -->
                <div class="lg:col-span-8 bg-white/90 p-6 rounded-3xl border border-amber-200/80 flex flex-col justify-between space-y-4">
                    ${renderVisualizationArea()}
                </div>
            </div>
        `;

        updateTutorQuantifiers();
        attachQuantifierEvents();
    }

    function getFormulaSnippet() {
        if (selectedQuantifierCase === 'nested') {
            if (nestedQuantifierType === 'forall_exists') {
                return `
                    <div class="text-teal-300 font-bold">∀x ∃y Loves(x,y)</div>
                    <div class="text-[11px] text-stone-600 font-sans mt-1">
                        משמעות: לכל x קיים y (ה-y עשוי להיות תלוי ב-x).
                    </div>
                `;
            } else {
                return `
                    <div class="text-amber-950 font-bold font-bold">∃y ∀x Loves(x,y)</div>
                    <div class="text-[11px] text-stone-600 font-sans mt-1">
                        משמעות: קיים y יחיד ומשותף שלכל x בעולם מתקיים הקשר אליו.
                    </div>
                `;
            }
        } else if (selectedQuantifierCase === 'forall_and') {
            return `
                <div class="text-rose-950 font-bold line-through">∀x King(x) ∧ Person(x)</div>
                <div class="text-emerald-950 font-bold font-bold mt-1">∀x King(x) ⇒ Person(x)</div>
                <div class="text-[11px] text-stone-600 font-sans mt-1">
                    שימוש ב-∧ טוען ש<strong>כל אובייקט ביקום</strong> (כולל כתרים וסלעים) הוא מלך ואדם!
                </div>
            `;
        } else {
            return `
                <div class="text-rose-950 font-bold line-through">∃x Crown(x) ⇒ OnHead(x,John)</div>
                <div class="text-emerald-950 font-bold font-bold mt-1">∃x Crown(x) ∧ OnHead(x,John)</div>
                <div class="text-[11px] text-stone-600 font-sans mt-1">
                    שימוש ב-⇒ הוא אמיתי ריקית אם יש אובייקט בעולם שאינו כתר!
                </div>
            `;
        }
    }

    function renderVisualizationArea() {
        if (selectedQuantifierCase === 'nested') {
            return `
                <div class="space-y-4">
                    <div class="text-xs text-stone-600 flex items-center justify-between">
                        <span>זרימת אהבה: אנשים (x) מול חיות מחמד (y)</span>
                        <span class="font-mono text-teal-400 font-bold">${nestedQuantifierType === 'forall_exists' ? 'Divergent Mapping' : 'Convergent Sink'}</span>
                    </div>

                    <div class="relative w-full aspect-[16/9] max-h-[300px] bg-amber-50/80 rounded-2xl border border-amber-200/80 flex items-center justify-center p-4">
                        <svg viewBox="0 0 600 280" class="w-full h-full">
                            <!-- Markers -->
                            <defs>
                                <marker id="arrow-teal" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#14b8a6" />
                                </marker>
                                <marker id="arrow-amber-focus" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                                </marker>
                            </defs>

                            <!-- Lines -->
                            ${nestedQuantifierType === 'forall_exists' ? `
                                <!-- Divergent lines: p1->pet1, p2->pet2, p3->pet3, p4->pet4 -->
                                <line x1="120" y1="40" x2="480" y2="40" stroke="#14b8a6" stroke-width="2.5" marker-end="url(#arrow-teal)" />
                                <line x1="120" y1="100" x2="480" y2="100" stroke="#14b8a6" stroke-width="2.5" marker-end="url(#arrow-teal)" />
                                <line x1="120" y1="160" x2="480" y2="160" stroke="#14b8a6" stroke-width="2.5" marker-end="url(#arrow-teal)" />
                                <line x1="120" y1="220" x2="480" y2="220" stroke="#14b8a6" stroke-width="2.5" marker-end="url(#arrow-teal)" />
                            ` : `
                                <!-- All lines converge to pet2 (Rex) at y=100 -->
                                <line x1="120" y1="40" x2="480" y2="100" stroke="#f59e0b" stroke-width="3" marker-end="url(#arrow-amber-focus)" />
                                <line x1="120" y1="100" x2="480" y2="100" stroke="#f59e0b" stroke-width="3" marker-end="url(#arrow-amber-focus)" />
                                <line x1="120" y1="160" x2="480" y2="100" stroke="#f59e0b" stroke-width="3" marker-end="url(#arrow-amber-focus)" />
                                <line x1="120" y1="220" x2="480" y2="100" stroke="#f59e0b" stroke-width="3" marker-end="url(#arrow-amber-focus)" />
                            `}

                            <!-- People Nodes (Left Column) -->
                            ${PEOPLE.map((p, i) => `
                                <circle cx="120" cy="${40 + i*60}" r="18" fill="#1e293b" stroke="#0ea5e9" stroke-width="2" />
                                <text x="120" y="${45 + i*60}" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">${p.name}</text>
                            `).join('')}

                            <!-- Pets Nodes (Right Column) -->
                            ${PETS.map((pet, i) => {
                                const isTarget = (nestedQuantifierType === 'exists_forall' && i === 1);
                                return `
                                    <circle cx="480" cy="${40 + i*60}" r="${isTarget ? '24' : '18'}" fill="${isTarget ? '#78350f' : '#1e293b'}" stroke="${isTarget ? '#f59e0b' : '#64748b'}" stroke-width="${isTarget ? '3' : '2'}" />
                                    <text x="480" y="${45 + i*60}" text-anchor="middle" fill="${isTarget ? '#fef08a' : '#94a3b8'}" font-size="11" font-weight="bold">${pet.name.split(' ')[0]}</text>
                                `;
                            }).join('')}
                        </svg>
                    </div>
                </div>
            `;
        } else {
            // Case for Pitfall demonstrations
            return `
                <div class="space-y-4">
                    <h4 class="text-xs font-black text-rose-950 font-bold uppercase tracking-wider">ניתוח הסמנטיקה של הטעות בעולם הנתון:</h4>
                    <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3 text-xs leading-relaxed text-stone-700">
                        ${selectedQuantifierCase === 'forall_and' ? `
                            <div class="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-rose-200">
                                <strong>הפסוק השגוי:</strong> ∀x King(x) ∧ Person(x)<br>
                                נניח שבעולם יש את האובייקט <code>Crown1</code> (כתר).<br>
                                האם <code>King(Crown1) ∧ Person(Crown1)</code> הוא אמת? <strong>שקר מוחלט!</strong><br>
                                כתוצאה מכך, הפסוק כולו מתרסק לשקר רק בגלל שקיים חפץ שאינו מלך!
                            </div>
                            <div class="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/60 text-emerald-200">
                                <strong>הפסוק הנכון:</strong> ∀x King(x) ⇒ Person(x)<br>
                                עבור <code>Crown1</code>: הרישא <code>King(Crown1)</code> היא שקר.<br>
                                גרירה שהתנאי שלה שקר היא <strong>אמיתית לוגית (Trivially True)</strong>! לכן הפסוק שומר על תוקפו.
                            </div>
                        ` : `
                            <div class="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-rose-200">
                                <strong>הפסוק השגוי:</strong> ∃x Crown(x) ⇒ OnHead(x, John)<br>
                                נניח שאין שום כתר על ראשו של ג'ון, ואפילו אין כתרים בעולם כלל.<br>
                                ניקח אובייקט כלשהו שאינו כתר, למשל <code>Apple1</code> (תפוח).<br>
                                הרישא <code>Crown(Apple1)</code> היא שקר ➔ הגרירה מחזירה <strong>אמת</strong>!<br>
                                קיבלנו שהפסוק כולו מוערך כאמת למרות שאין שום כתר על הראש! זוהי "אמת ריקה" חסרת ערך.
                            </div>
                        `}
                    </div>
                </div>
            `;
        }
    }

    function attachQuantifierEvents() {
        content = document.getElementById('sim64-content');
        if (!content) return;

        content.querySelectorAll('.quant-case-btn').forEach(btn => {
            btn.onclick = () => {
                selectedQuantifierCase = btn.getAttribute('data-case');
                renderQuantifiersMode();
            };
        });

        const btnN1 = document.getElementById('sim64-btn-nested-1');
        const btnN2 = document.getElementById('sim64-btn-nested-2');
        if (btnN1) btnN1.onclick = () => { nestedQuantifierType = 'forall_exists'; renderQuantifiersMode(); };
        if (btnN2) btnN2.onclick = () => { nestedQuantifierType = 'exists_forall'; renderQuantifiersMode(); };
    }

    function updateTutorQuantifiers() {
        const tutor = document.getElementById('sim64-tutor-text');
        if (!tutor) return;
        if (selectedQuantifierCase === 'nested') {
            if (nestedQuantifierType === 'forall_exists') {
                tutor.innerHTML = `
                    בפסוק <strong>\\(\\forall x \\exists y \\text{ Loves}(x,y)\\)</strong>, הכמת הכולל מופיע ראשון. לכן לכל אדם נבחר ה-\\(y\\) המתאים לו באופן עצמאי. החצים מתפזרים חופשית.
                `;
            } else {
                tutor.innerHTML = `
                    בפסוק <strong>\\(\\exists y \\forall x \\text{ Loves}(x,y)\\)</strong>, הכמת הקיומי עוטף את הכל מבחוץ! משמעות הדבר היא שחייב להתקיים אובייקט יחיד ומוחלט שכולם אוהבים אותו. ראו כיצד כל החצים מתכנסים יחד לרקס הכלב!
                `;
            }
        } else if (selectedQuantifierCase === 'forall_and') {
            tutor.innerHTML = `
                זכרו כלל ברזל למבחן: <strong>כמת כולל (\\(\\forall\\)) תמיד הולך עם גרירה (\\(\\Rightarrow\\))</strong>! אם תשתמשו בקשר "וגם" (\\(\\wedge\\)), תכריזו שכל חפץ, חיידק או גרגיר חול בעולם מקיים את התכונה.
            `;
        } else {
            tutor.innerHTML = `
                זכרו כלל ברזל למבחן: <strong>כמת קיומי (\\(\\exists\\)) תמיד הולך עם "וגם" (\\(\\wedge\\))</strong>! אם תשתמשו בגרירה, הפסוק יהפוך לאמיתי ריקית ברגע שקיים עצם כלשהו ביקום שאינו מקיים את התנאי.
            `;
        }
    }

    // ==========================================
    // MODE 2: ONTOLOGY & RELATIONS
    // ==========================================
    function renderOntologyMode() {
        const content = document.getElementById('sim64-content');
        if (!content) return;

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left Panel: Objects in Domain (4 cols) -->
                <div class="lg:col-span-4 space-y-4">
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <h4 class="text-xs font-black text-blue-300 uppercase tracking-wider">תחום האובייקטים (Domain Elements)</h4>
                        <div class="space-y-1.5">
                            ${DOMAIN_OBJECTS.map(obj => `
                                <div class="p-2 rounded-xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-between text-xs">
                                    <div class="flex items-center gap-2">
                                        <span class="text-base">${obj.icon}</span>
                                        <span class="font-bold text-white">${obj.name}</span>
                                    </div>
                                    <span class="text-[10px] px-1.5 py-0.5 rounded bg-stone-200/70 text-stone-600 font-bold">${obj.type}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Relations List -->
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-2 text-xs">
                        <h4 class="text-xs font-black text-amber-950 font-bold uppercase tracking-wider">יחסים מתמטיים (Relations):</h4>
                        <div class="font-mono text-[11px] text-stone-700 space-y-1">
                            <div>King = { John }</div>
                            <div>Person = { John, Richard, Robin }</div>
                            <div>Crown = { Crown₁ }</div>
                            <div>Brother = { (John, Richard), (Richard, John) }</div>
                            <div>OnHead = { (Crown₁, John) }</div>
                        </div>
                    </div>
                </div>

                <!-- Right Panel: Interactive Sentence Evaluator (8 cols) -->
                <div class="lg:col-span-8 bg-white/90 p-5 rounded-3xl border border-amber-200/80 space-y-4">
                    <h4 class="text-xs font-black text-stone-600 uppercase tracking-wider px-1">בדיקת ערך אמת של פסוקי FOL במודל זה:</h4>
                    
                    <div class="space-y-2">
                        ${[
                            { expr: "King(John)", val: true, desc: "ג'ון שייך לקבוצת המלכים." },
                            { expr: "Brother(John, Richard)", val: true, desc: "הזוג (John, Richard) שייך ליחס האחווה." },
                            { expr: "Brother(Robin, John)", val: false, desc: "הזוג אינו שייך ליחס האחווה." },
                            { expr: "∀x King(x) ⇒ Person(x)", val: true, desc: "כל מי שמלך הוא אכן אדם." },
                            { expr: "∃x Crown(x) ∧ OnHead(x, John)", val: true, desc: "קיים כתר Crown₁ שמונח על ראש ג'ון." },
                            { expr: "MorningStar = EveningStar", val: true, desc: "שוויון (=) מצהיר כי שני שמות שונים מצביעים על אותו עצם בדיוק." }
                        ].map(item => `
                            <div class="p-3 rounded-2xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-between font-mono text-xs">
                                <div>
                                    <span class="text-white font-bold">${item.expr}</span>
                                    <div class="text-[11px] text-stone-600 font-sans mt-0.5">${item.desc}</div>
                                </div>
                                <span class="px-2.5 py-1 rounded-xl text-xs font-bold font-sans ${item.val ? 'bg-emerald-500/20 text-emerald-950 font-bold border border-emerald-500/30' : 'bg-rose-500/20 text-rose-950 font-bold border border-rose-500/30'}">
                                    ${item.val ? 'True (אמת) ✓' : 'False (שקר) ✕'}
                                </span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        const tutor = document.getElementById('sim64-tutor-text');
        if (tutor) {
            tutor.innerHTML = `
                במודל של לוגיקה מסדר ראשון, <strong>הסמנטיקה אינה עוד טבלת אמת של 0 ו-1</strong>, אלא מיפוי תורת-קבוצתי: פרדיקטים הם קבוצות של איברים או זוגות, ופונקציית הפירוש (Interpretation) קושרת בין סמלי השפה לאובייקטים פיזיים בעולם.
            `;
        }
    }

    // Initial render
    renderUI();
};
