/**
 * 20551 - מבוא לבינה מלאכותית | פרק 7: תרגול מעמיק בלוגיקה פורמלית בבינה מלאכותית
 * סימולציה 7.5: מנוע האחדה MGU ועץ רזולוציה ב-FOL (Unification & Campus/Hadar Prover)
 * ---------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: מעבדת האחדה ובקרת מופעים (Martelli-Montanari Unification & Occur Check):
 *    - פירוק משוואות (Decomposition), ביטול סמלים זהים, הצבת משתנים.
 *    - הדגמת זיהוי התנגשות (Clash) וזיהוי לולאה אינסופית בבקרת מופעים (Occur Check: x = f(x)).
 * 2. Mode 2: חידת הדר המאושרת (תרגול מעמיק 6):
 *    - 11 צעדי רזולוציה מלאים עם הצבות האחדה θ = {x/Hadar, y/Math}.
 *    - גזירת סתירה מלאה [] המוכיחה כי הדר מאושרת!
 * 3. Mode 3: חידת הקמפוס, הקורסים והבניינים (תרגול מעמיק 5):
 *    - הדגמת תהליך הסקולמיזציה: פונקציות סקולם S(x), S_3(x,y) מול קבועים S_0, S_1, S_2.
 *    - הסבר שקילות ספיקות (Equisatisfiability) מול שקילות לוגית.
 */

window.initSim7_5 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'unification_lab'; // 'unification_lab' | 'hadar_proof' | 'skolem_campus'
    let hadarStep = 0; // 0 to 5
    let unifPreset = 'success_example'; // 'success_example' | 'occur_check_fail' | 'clash_fail'

    const unifPresets = {
        'success_example': {
            title: 'האחדה תקינה: P(x, f(y), z) מול P(g(a), f(x), w)',
            term1: 'P(x, f(y), z)',
            term2: 'P(g(a), f(x), w)',
            steps: [
                '1. פירוק (Decomposition): x = g(a), f(y) = f(x), z = w',
                '2. פירוק פונקציות: y = x',
                '3. הצבת משתנה x = g(a): מחליפים את x ב-g(a) במשוואת y -> y = g(a)',
                '4. הצבת z = w: משתנה חופשי מוצב'
            ],
            result: 'θ = { x / g(a), y / g(a), z / w }',
            status: 'success',
            mguText: 'נמצא ה-Most General Unifier (mgu) המושלם!'
        },
        'occur_check_fail': {
            title: 'כישלון בקרת מופעים (Occur Check): P(x, x) מול P(y, f(y))',
            term1: 'P(x, x)',
            term2: 'P(y, f(y))',
            steps: [
                '1. פירוק: x = y, x = f(y)',
                '2. הצבת משתנה: מחליפים את x ב-y במשוואה השנייה -> y = f(y)',
                '3. בדיקת בקרת מופעים (Occur Check): המשתנה y מופיע בתוך המונח f(y)!',
                '4. עצירה: יצירת מונח אינסופי f(f(f(...))) - שגיאת נאותות (Soundness)!'
            ],
            result: 'כישלון האחדה (Occur Check Failure)',
            status: 'error',
            mguText: 'ההאחדה נכשלה כדי למנוע לולאה רקורסיבית אינסופית!'
        },
        'clash_fail': {
            title: 'כישלון התנגשות סמלים (Symbol Clash): P(f(a), g(x)) מול P(f(b), y)',
            term1: 'P(f(a), g(x))',
            term2: 'P(f(b), y)',
            steps: [
                '1. פירוק: f(a) = f(b), g(x) = y',
                '2. פירוק נוסף: a = b',
                '3. זיהוי התנגשות (Clash): a ו-b הם קבועים שונים לחלוטין (a ≠ b)!',
                '4. עצירה: אין שום הצבה שיכולה להפוך קבועים שונים לזהים.'
            ],
            result: 'כישלון האחדה (Clash Failure)',
            status: 'error',
            mguText: 'ההאחדה נכשלה עקב סתירה בין קבועים בלתי תואמים!'
        }
    };

    const hadarSteps = [
        {
            num: 6,
            text: '¬Happy(Hadar)',
            rule: 'הנחת השלילה עבור הדר',
            desc: 'אנו מוסיפים את שלילת השאילתה לבסיס הידע'
        },
        {
            num: 7,
            text: '¬Pass(x, Math) ∨ Happy(x) ∨ ¬Lucky(x)',
            rule: 'רזולוציה בין (1) ל-(5) על Win(x)',
            desc: 'כל מי שעובר מתמטיקה ובר-מזל – מאושר'
        },
        {
            num: 8,
            text: '¬Pass(Hadar, Math) ∨ ¬Lucky(Hadar)',
            rule: 'רזולוציה בין (6) ל-(7) בהצבה {x/Hadar}',
            desc: 'הדר אינה מאושרת, לכן או שלא עברה מתמטיקה או שאינה בת-מזל'
        },
        {
            num: 9,
            text: '¬Pass(Hadar, Math)',
            rule: 'רזולוציה בין (4) Lucky(Hadar) ל-(8)',
            desc: 'נתון שהדר בת-מזל, לכן היא לא עברה מתמטיקה'
        },
        {
            num: 10,
            text: '¬Lucky(Hadar)',
            rule: 'רזולוציה בין (2b) ל-(9) בהצבה {x/Hadar, y/Math}',
            desc: 'פסוקית (2b) קובעת שבר-מזל עובר כל מבחן, בסתירה לכך שלא עברה'
        },
        {
            num: 11,
            text: '□ (הפסוקית הריקה - סתירה מוחלטת!)',
            rule: 'רזולוציה בין (4) Lucky(Hadar) ל-(10) ¬Lucky(Hadar)',
            desc: 'סתירה מוחלטת! הוכח מעל לכל ספק שהדר מאושרת (Happy(Hadar))'
        }
    ];

    function renderUI() {
        const curPreset = unifPresets[unifPreset];

        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-300 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">🧬</span>
                            <h3 class="text-xl font-black text-slate-900">מנוע האחדה MGU ועץ רזולוציה ב-FOL</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-100 text-cyan-900 border border-cyan-300">תרגול מודרך מקיף</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1 font-medium">
                            אלגוריתם מרטלי-מונטנרי, בקרת מופעים (Occur Check), פונקציות סקולם, והוכחת חידת הדר המאושרת.
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim75-tab-unif" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'unification_lab' ? 'bg-cyan-600 text-white shadow-lg' : 'text-stone-700 hover:text-stone-900 font-bold'}">
                            ⚙️ מכונת האחדה (Unification)
                        </button>
                        <button id="sim75-tab-hadar" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'hadar_proof' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-700 hover:text-stone-900 font-bold'}">
                            🍀 הוכחת הדר המאושרת
                        </button>
                        <button id="sim75-tab-skolem" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'skolem_campus' ? 'bg-indigo-600 text-white shadow-lg' : 'text-stone-700 hover:text-stone-900 font-bold'}">
                            🏛️ סקולמיזציה וחידת הקמפוס
                        </button>
                    </div>
                </div>

                <!-- Tab 1: Unification Lab -->
                ${activeTab === 'unification_lab' ? `
                    <div class="space-y-6">
                        <!-- Presets Selector -->
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="text-xs font-bold text-slate-700">בחר מקרה בוחן:</span>
                            <button onclick="window.sim75_setPreset('success_example')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${unifPreset === 'success_example' ? 'bg-cyan-600 text-white shadow' : 'bg-slate-100 text-slate-700 border border-slate-300'}">
                                ✅ האחדה מוצלחת (MGU)
                            </button>
                            <button onclick="window.sim75_setPreset('occur_check_fail')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${unifPreset === 'occur_check_fail' ? 'bg-rose-600 text-white shadow' : 'bg-slate-100 text-slate-700 border border-slate-300'}">
                                🛑 כשל Occur Check (y = f(y))
                            </button>
                            <button onclick="window.sim75_setPreset('clash_fail')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${unifPreset === 'clash_fail' ? 'bg-amber-600 text-white shadow' : 'bg-slate-100 text-slate-700 border border-slate-300'}">
                                💥 כשל התנגשות סמלים (a ≠ b)
                            </button>
                        </div>

                        <!-- Unification Engine Visualizer -->
                        <div class="bg-white border border-amber-200/80 shadow-xs rounded-2xl p-6 space-y-4">
                            <div class="flex items-center justify-between border-b border-slate-200 pb-3">
                                <span class="text-sm font-black text-slate-900">${curPreset.title}</span>
                                <span class="px-3 py-1 rounded-full text-xs font-mono font-black ${curPreset.status === 'success' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-rose-100 text-rose-900 border border-rose-300'}">
                                    ${curPreset.status === 'success' ? 'SUCCESS ✓' : 'FAILED ✗'}
                                </span>
                            </div>

                            <!-- Inputs Display -->
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                                <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 shadow-xs">
                                    <span class="text-[10px] text-slate-500 block mb-1 font-sans font-bold">מונח ראשון (Term 1):</span>
                                    <span class="text-sm font-black text-blue-950">${curPreset.term1}</span>
                                </div>
                                <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 shadow-xs">
                                    <span class="text-[10px] text-slate-500 block mb-1 font-sans font-bold">מונח שני (Term 2):</span>
                                    <span class="text-sm font-black text-blue-950">${curPreset.term2}</span>
                                </div>
                            </div>

                            <!-- Algorithm Steps -->
                            <div class="bg-amber-50/90 p-4 rounded-xl border border-amber-200 space-y-2 text-xs">
                                <div class="font-black text-slate-900">צעדי אלגוריתם מרטלי-מונטנרי (Martelli-Montanari):</div>
                                <div class="space-y-1.5 font-mono">
                                    ${curPreset.steps.map(s => `
                                        <div class="p-2.5 rounded-lg bg-white border border-amber-200 text-slate-800 text-[11px] font-bold shadow-xs">${s}</div>
                                    `).join('')}
                                </div>
                            </div>

                            <!-- Result Box -->
                            <div class="p-4 rounded-xl ${curPreset.status === 'success' ? 'bg-emerald-50 border-2 border-emerald-400 text-emerald-950' : 'bg-rose-50 border-2 border-rose-400 text-rose-950'} flex items-center justify-between text-xs shadow-xs">
                                <div>
                                    <span class="font-black text-sm block mb-1">${curPreset.result}</span>
                                    <span class="text-[11px] font-sans font-bold opacity-90">${curPreset.mguText}</span>
                                </div>
                                <span class="text-2xl">${curPreset.status === 'success' ? '🎯' : '⚠️'}</span>
                            </div>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 2: Hadar Proof -->
                ${activeTab === 'hadar_proof' ? `
                    <div class="space-y-6">
                        <div class="flex items-center justify-between bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs">
                            <div>
                                <span class="text-xs text-slate-500 font-bold">הוכחת חידת הדר המאושרת (Happy(Hadar)):</span>
                                <div class="text-sm font-black text-emerald-800">
                                    ${hadarStep === 0 ? 'שלב 0: שלילת השאילתה ¬Happy(Hadar)' :
                                      hadarStep < 5 ? `צעד ${hadarStep} מתוך 5: נגזרה פסוקית (${hadarSteps[hadarStep].num})` :
                                      '🎉 סתירה הושגה! הדר מאושרת בהכרח!'}
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <button onclick="window.sim75_stepHadar()" ${hadarStep >= 5 ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 disabled:opacity-30 disabled:pointer-events-none text-white shadow-md">
                                    ⚡ צעד רזולוציה הבא (${hadarStep}/5)
                                </button>
                                <button onclick="window.sim75_resetHadar()" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-bold">
                                    🔄 איפוס
                                </button>
                            </div>
                        </div>

                        <!-- Step cards -->
                        <div class="space-y-3 font-mono text-xs">
                            ${hadarSteps.slice(0, hadarStep + 1).map((s, idx) => `
                                <div class="p-3.5 rounded-2xl border transition-all ${idx === hadarStep ? (idx === 5 ? 'bg-rose-50 border-2 border-rose-500 shadow-md' : 'bg-emerald-50 border-2 border-emerald-400 shadow-sm') : 'bg-white border border-slate-200 text-slate-700'} flex flex-col md:flex-row md:items-center justify-between gap-3 animate-fadeIn">
                                    <div class="flex items-center gap-3">
                                        <span class="px-2.5 py-1 rounded-xl ${idx === 5 ? 'bg-rose-600 text-white font-black' : 'bg-emerald-600 text-white font-bold'} text-xs">
                                            (${s.num})
                                        </span>
                                        <span class="text-sm font-black ${idx === 5 ? 'text-rose-900' : 'text-emerald-950'}">
                                            ${s.text}
                                        </span>
                                    </div>
                                    <div class="text-right md:text-left font-sans text-xs">
                                        <div class="font-black text-[11px] ${idx === 5 ? 'text-rose-900' : 'text-emerald-900'}">${s.rule}</div>
                                        <div class="text-[10px] text-slate-500">${s.desc}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 3: Skolemization & Campus Puzzle -->
                ${activeTab === 'skolem_campus' ? `
                    <div class="space-y-4">
                        <div class="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-4 text-xs">
                            <h4 class="text-sm font-black text-indigo-950">
                                🏛️ סקולמיזציה (Skolemization) בחידת הסטודנטים והבניינים (תרגיל 5)
                            </h4>
                            <p class="text-slate-700 leading-relaxed">
                                כאשר קיים כמת ישי (∃) בתוך תחום של כמת כולל (∀), לא ניתן להחליפו בקבוע סקולם בודד, אלא חובה להשתמש ב<strong>פונקציית סקולם (Skolem Function)</strong> התלויה במשתנה הכולל!
                            </p>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div class="bg-amber-50/90 p-4 rounded-xl border border-amber-200 shadow-xs space-y-2">
                                    <span class="font-black text-blue-950 font-mono text-xs block">משפט 1: ∀x (Student(x) ⇒ ∃y (CS_course(y) ∧ Take(x,y)))</span>
                                    <p class="text-[11px] text-slate-700 leading-relaxed">
                                        "לכל סטודנט קיים קורס CS שלמד". כיוון ש-y תלוי ב-x, מחליפים את y בפונקציית סקולם <strong>S(x)</strong>: "הקורס שלמד סטודנט x".
                                    </p>
                                    <div class="font-mono text-blue-950 text-[11px] bg-white p-2.5 rounded-lg border border-amber-200 font-bold leading-relaxed">
                                        CNF: ¬Student(x) ∨ CS_course(S(x))<br>
                                        ¬Student(x) ∨ Take(x, S(x))
                                    </div>
                                </div>

                                <div class="bg-amber-50/90 p-4 rounded-xl border border-amber-200 shadow-xs space-y-2">
                                    <span class="font-black text-indigo-950 font-mono text-xs block">משפט 4: ∀x ∀y (Student(x) ∧ Building(y) ⇒ ∃z (...))</span>
                                    <p class="text-[11px] text-slate-700 leading-relaxed">
                                        "לכל סטודנט x ולכל בניין y, קיים חדר z...". כאן z תלוי גם ב-x וגם ב-y, לכן נוצרת פונקציית סקולם דו-משתנית <strong>S_3(x, y)</strong>!
                                    </p>
                                    <div class="font-mono text-indigo-950 text-[11px] bg-white p-2.5 rounded-lg border border-amber-200 font-bold leading-relaxed">
                                        CNF: ¬Student(x) ∨ ¬Building(y) ∨ Room(S_3(x,y), y)
                                    </div>
                                </div>
                            </div>

                            <div class="bg-indigo-50/80 p-4 rounded-xl border border-indigo-200 shadow-xs flex items-start gap-3">
                                <span class="text-2xl">⚖️</span>
                                <div class="space-y-1">
                                    <span class="font-black text-indigo-950 text-sm block">שקילות ספיקות (Equisatisfiability) מול שקילות לוגית:</span>
                                    <p class="text-[11px] text-slate-700 leading-relaxed">
                                        סקולמיזציה אינה שומרת על שקילות לוגית (כי נוספו סמלי פונקציות חדשים לשפה), אך היא שומרת במדויק על <strong>שקילות ספיקות</strong>: המשפט המקורי ספיק אם ורק אם הפסוקית המסוקלמת ספיקה. תכונה זו מספיקה לחלוטין לצורך הוכחות סתירה ברזולוציה!
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

        document.getElementById('sim75-tab-unif')?.addEventListener('click', () => { activeTab = 'unification_lab'; renderUI(); });
        document.getElementById('sim75-tab-hadar')?.addEventListener('click', () => { activeTab = 'hadar_proof'; renderUI(); });
        document.getElementById('sim75-tab-skolem')?.addEventListener('click', () => { activeTab = 'skolem_campus'; renderUI(); });
    }

    window.sim75_setPreset = function (p) {
        unifPreset = p;
        renderUI();
    };

    window.sim75_stepHadar = function () {
        if (hadarStep < 5) {
            hadarStep++;
            renderUI();
        }
    };

    window.sim75_resetHadar = function () {
        hadarStep = 0;
        renderUI();
    };

    renderUI();
};
