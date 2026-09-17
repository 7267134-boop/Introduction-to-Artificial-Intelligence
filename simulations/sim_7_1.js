/**
 * 20551 - מבוא לבינה מלאכותית | פרק 7: תרגול מעמיק בלוגיקה פורמלית בבינה מלאכותית
 * סימולציה 7.1: מעבדת פירוק ל-CNF ועץ רזולוציה מונחה (CNF Converter & Guided Resolution Tree)
 * -----------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: מכונת המרת CNF שלב-אחר-שלב (תרגול מעמיק 1):
 *    - פירוק המשפט: [(Food => Party) v (Drinks => Party)] => [(Food ^ Drinks) => Party]
 *    - אנימציית שלילת המשפט, סילוק גרירות, דה-מורגן ופילוג עד לקבלת 4 פסוקיות.
 * 2. Mode 2: זירת רזולוציה אינטראקטיבית עד לסתירה (Empty Clause Box []):
 *    - בחירת 2 פסוקיות, זיהוי ליטרלים נגדיים (F ו-~F), ביטולם והולדת פסוקית נגזרת (Resolvent).
 *    - עץ רזולוציה חי ומדויק היורד שלב אחר שלב עד לפסוקית הריקה.
 * 3. Mode 3: השוואת טבלת אמת מול רזולוציה (Truth Table vs. Refutation):
 *    - 8 שורות השמות (2^3) הממחישות מדוע המשפט טאוטולוגי ושלילתו אינה ספיקה.
 */

window.initSim7_1 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'cnf_pipeline'; // 'cnf_pipeline' | 'resolution_arena' | 'truth_table'
    let cnfStep = 0; // 0 to 4
    let arenaStep = 0; // 0 to 3

    const cnfStages = [
        {
            title: 'שלב 0: הפסוק המקורי והגדרת בעיית התקינות',
            formula: '[(Food \\Rightarrow Party) \\lor (Drinks \\Rightarrow Party)] \\Rightarrow [(Food \\land Drinks) \\Rightarrow Party]',
            hebrew: 'המשפט המקורי: "אם אוכל גורר מסיבה או שתייה גוררת מסיבה, אזי אוכל ושתייה יחד גוררים מסיבה". כדי להוכיח תקפות (Validity) ברזולוציה, אנו שוללים את המשפט כולו ומחפשים סתירה.',
            type: 'neutral'
        },
        {
            title: 'שלב 1: שלילת המשפט כולו לצורך הפרכה (Refutation)',
            formula: '\\neg [ [(Food \\Rightarrow Party) \\lor (Drinks \\Rightarrow Party)] \\Rightarrow [(Food \\land Drinks) \\Rightarrow Party] ]',
            hebrew: 'הנחת השלילה: המשפט שקרי אם ורק אם קיים מודל שבו אגף שמאל מתקיים ואגף ימין אינו מתקיים.',
            type: 'step'
        },
        {
            title: 'שלב 2: העלמת גרירות (Implication Elimination)',
            formula: '\\neg [ \\neg [(\\neg Food \\lor Party) \\lor (\\neg Drinks \\lor Party)] \\lor [\\neg (Food \\land Drinks) \\lor Party] ]',
            hebrew: 'שימוש בשקילות A \\Rightarrow B \\equiv \\neg A \\lor B עבור כל קשרי הגרירה במשפט הפנימי והחיצוני.',
            type: 'step'
        },
        {
            title: 'שלב 3: חוקי דה-מורגן וביטול שלילה כפולה',
            formula: '(\\neg Food \\lor Party \\lor \\neg Drinks) \\land \\neg (\\neg Food \\lor \\neg Drinks \\lor Party) = (\\neg Food \\lor Party \\lor \\neg Drinks) \\land Food \\land Drinks \\land \\neg Party',
            hebrew: 'הכנסת השלילה פנימה הופכת את ה-OR ל-AND, שוברת את הסוגריים ומחלצת 4 ליטרלים מחוברים בקוניונקציה.',
            type: 'success'
        },
        {
            title: 'שלב 4: חילוץ 4 פסוקיות ה-CNF המוכנות לרזולוציה',
            formula: 'C_1: (\\neg Food \\lor Party \\lor \\neg Drinks), \\quad C_2: Food, \\quad C_3: Drinks, \\quad C_4: \\neg Party',
            hebrew: 'הפסוק מפוצל כעת ל-4 פסוקיות דיסיונקטיביות. אם קבוצה זו תוביל לגזירת הפסוקית הריקה {}, המשפט המקורי תקף תמיד!',
            type: 'ready'
        }
    ];

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-300 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">⚡</span>
                            <h3 class="text-xl font-black text-slate-900">מעבדת פירוק CNF ועץ רזולוציה מונחה</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">תרגול מודרך מקיף</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1 font-medium">
                            חקירה חיה של הוכחת שקילות, העלמת גרירות, חוקי דה-מורגן וגזירת הפסוקית הריקה ברזולוציה.
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim71-tab-cnf" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'cnf_pipeline' ? 'bg-blue-600 text-white shadow-lg' : 'text-stone-700 hover:text-stone-900 font-bold'}">
                            🔄 המרה ל-CNF
                        </button>
                        <button id="sim71-tab-res" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'resolution_arena' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-700 hover:text-stone-900 font-bold'}">
                            ⚔️ זירת הרזולוציה
                        </button>
                        <button id="sim71-tab-table" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'truth_table' ? 'bg-purple-600 text-white shadow-lg' : 'text-stone-700 hover:text-stone-900 font-bold'}">
                            📊 טבלת אמת מול רזולוציה
                        </button>
                    </div>
                </div>

                <!-- Tab 1: CNF Pipeline -->
                ${activeTab === 'cnf_pipeline' ? `
                    <div class="space-y-6">
                        <!-- Pipeline Stepper -->
                        <div class="grid grid-cols-5 gap-2 text-center text-xs font-bold">
                            ${cnfStages.map((s, idx) => `
                                <button onclick="window.sim71_setCnfStep(${idx})" class="p-2.5 rounded-xl border transition-all ${cnfStep === idx ? 'bg-blue-600 text-white border-2 border-blue-700 shadow-md ring-2 ring-blue-300' : idx < cnfStep ? 'bg-emerald-50 border border-emerald-300 text-emerald-800' : 'bg-white/90 border border-amber-200 text-stone-600 hover:bg-amber-50'}">
                                    <div class="text-[10px] uppercase font-bold ${cnfStep === idx ? 'text-blue-100' : 'text-stone-500'}">שלב ${idx}</div>
                                    <div class="truncate text-xs mt-0.5 font-bold">${idx === 0 ? 'המקור' : idx === 1 ? 'שלילה' : idx === 2 ? 'גרירה' : idx === 3 ? 'דה-מורגן' : '4 פסוקיות'}</div>
                                </button>
                            `).join('')}
                        </div>

                        <!-- Current Stage Card -->
                        <div class="bg-white rounded-2xl p-6 border border-amber-200/80 shadow-sm space-y-4">
                            <div class="flex items-center justify-between">
                                <span class="text-sm font-black text-blue-900">${cnfStages[cnfStep].title}</span>
                                <span class="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold font-mono">Step ${cnfStep + 1} of 5</span>
                            </div>
                            
                            <!-- Formula Display -->
                            <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center overflow-x-auto shadow-inner">
                                <div class="text-sm md:text-base font-mono text-blue-950 font-black tracking-wide" dir="ltr">
                                    ${cnfStages[cnfStep].formula}
                                </div>
                            </div>

                            <!-- Explanatory note -->
                            <p class="text-xs md:text-sm text-slate-800 leading-relaxed bg-amber-50/90 p-3.5 rounded-xl border border-amber-200">
                                💡 ${cnfStages[cnfStep].hebrew}
                            </p>

                            <!-- Navigation buttons -->
                            <div class="flex items-center justify-between pt-2">
                                <button onclick="window.sim71_setCnfStep(${Math.max(0, cnfStep - 1)})" ${cnfStep === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:pointer-events-none text-slate-800 border border-slate-300">
                                    ⬅️ שלב קודם
                                </button>
                                <button onclick="window.sim71_setCnfStep(${Math.min(cnfStages.length - 1, cnfStep + 1)})" ${cnfStep === cnfStages.length - 1 ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 disabled:opacity-30 disabled:pointer-events-none text-white shadow-md">
                                    שלב הבא ➡️
                                </button>
                            </div>
                        </div>

                        <!-- Pedagogical Insight Box (Fixed high-contrast theme) -->
                        <div class="bg-gradient-to-r from-blue-50 via-indigo-50 to-amber-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
                            <span class="text-2xl">🧠</span>
                            <div class="text-xs md:text-sm space-y-1.5 text-slate-800">
                                <span class="font-black text-blue-900 text-sm block">תובנת מפתח ב-CNF:</span>
                                <p class="leading-relaxed">
                                    אגף שמאל $(Food \\Rightarrow Party) \\lor (Drinks \\Rightarrow Party)$ ואגף ימין $(Food \\land Drinks) \\Rightarrow Party$ שקולים שניהם לוגית לאותו ביטוי דיסיונקטיבי: $\\neg Food \\lor \\neg Drinks \\lor Party$.
                                    לכן, המשפט הוא מהצורה $P \\Rightarrow P$, שהיא טאוטולוגיה מובנית!
                                </p>
                            </div>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 2: Resolution Arena -->
                ${activeTab === 'resolution_arena' ? `
                    <div class="space-y-6">
                        <!-- Arena Controls & Status -->
                        <div class="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs">
                            <div>
                                <span class="text-xs text-slate-500 font-bold">מצב ההוכחה:</span>
                                <div class="text-sm font-black ${arenaStep === 3 ? 'text-emerald-700 font-bold animate-pulse' : 'text-slate-900'}">
                                    ${arenaStep === 0 ? 'בסיס ידע טעון (4 פסוקיות מקור). בצע צעד 1.' :
                                      arenaStep === 1 ? 'שלב 1 הושלם: נגזרה פסוקית (5) Party ∨ ¬Drinks' :
                                      arenaStep === 2 ? 'שלב 2 הושלם: נגזרה פסוקית (6) Party' :
                                      '🎉 סתירה הושגה! נגזרה הפסוקית הריקה □ (טאוטולוגיה הוכחה!)'}
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <button onclick="window.sim71_autoPlayArena()" class="px-3.5 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow-md">
                                    ▶️ הרצה אוטומטית מלאה
                                </button>
                                <button onclick="window.sim71_stepArena()" ${arenaStep >= 3 ? 'disabled' : ''} class="px-3.5 py-1.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 disabled:opacity-30 disabled:pointer-events-none text-white shadow-md">
                                    ⚡ צעד רזולוציה הבא
                                </button>
                                <button onclick="window.sim71_resetArena()" class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-bold">
                                    🔄 איפוס
                                </button>
                            </div>
                        </div>

                        <!-- Resolution Tree Visualization -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <!-- Left: Active Clauses Pool -->
                            <div class="bg-white p-4 rounded-2xl border border-amber-200/80 space-y-3 shadow-xs">
                                <h4 class="text-xs font-black text-slate-900 flex items-center justify-between border-b border-slate-200 pb-2">
                                    <span>📦 מאגר הפסוקיות (Knowledge Base Clauses)</span>
                                    <span class="text-blue-700 font-bold font-mono text-[11px]">${4 + arenaStep} פסוקיות</span>
                                </h4>
                                <div class="space-y-2">
                                    <!-- Clause 1 -->
                                    <div class="p-3 rounded-xl border ${arenaStep >= 1 ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-blue-50 border-blue-300 text-blue-950 font-bold'} flex items-center justify-between">
                                        <div class="flex items-center gap-2">
                                            <span class="px-2 py-0.5 rounded bg-blue-200 text-blue-900 font-mono text-xs font-bold">(1)</span>
                                            <span class="font-mono text-xs md:text-sm">¬Food ∨ Party ∨ ¬Drinks</span>
                                        </div>
                                        <span class="text-[10px] text-slate-500">אגף שמאל</span>
                                    </div>
                                    <!-- Clause 2 -->
                                    <div class="p-3 rounded-xl border ${arenaStep >= 1 ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-emerald-50 border-emerald-300 text-emerald-950 font-bold'} flex items-center justify-between">
                                        <div class="flex items-center gap-2">
                                            <span class="px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 font-mono text-xs font-bold">(2)</span>
                                            <span class="font-mono text-xs md:text-sm">Food</span>
                                        </div>
                                        <span class="text-[10px] text-slate-500">שלילת אגף ימין</span>
                                    </div>
                                    <!-- Clause 3 -->
                                    <div class="p-3 rounded-xl border ${arenaStep >= 2 ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-emerald-50 border-emerald-300 text-emerald-950 font-bold'} flex items-center justify-between">
                                        <div class="flex items-center gap-2">
                                            <span class="px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 font-mono text-xs font-bold">(3)</span>
                                            <span class="font-mono text-xs md:text-sm">Drinks</span>
                                        </div>
                                        <span class="text-[10px] text-slate-500">שלילת אגף ימין</span>
                                    </div>
                                    <!-- Clause 4 -->
                                    <div class="p-3 rounded-xl border ${arenaStep >= 3 ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-rose-50 border-rose-300 text-rose-950 font-bold'} flex items-center justify-between">
                                        <div class="flex items-center gap-2">
                                            <span class="px-2 py-0.5 rounded bg-rose-200 text-rose-900 font-mono text-xs font-bold">(4)</span>
                                            <span class="font-mono text-xs md:text-sm">¬Party</span>
                                        </div>
                                        <span class="text-[10px] text-slate-500">שלילת אגף ימין</span>
                                    </div>

                                    <!-- Derived (5) -->
                                    ${arenaStep >= 1 ? `
                                        <div class="p-3 rounded-xl border border-blue-300 bg-blue-50 text-blue-950 font-bold flex items-center justify-between animate-fadeIn shadow-xs">
                                            <div class="flex items-center gap-2">
                                                <span class="px-2 py-0.5 rounded bg-blue-200 text-blue-900 font-mono text-xs font-bold">(5)</span>
                                                <span class="font-mono text-xs md:text-sm font-black">Party ∨ ¬Drinks</span>
                                            </div>
                                            <span class="text-[10px] text-blue-800 font-bold">רזולוציה בין (1) ל-(2) על Food</span>
                                        </div>
                                    ` : ''}

                                    <!-- Derived (6) -->
                                    ${arenaStep >= 2 ? `
                                        <div class="p-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 font-bold flex items-center justify-between animate-fadeIn shadow-xs">
                                            <div class="flex items-center gap-2">
                                                <span class="px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 font-mono text-xs font-bold">(6)</span>
                                                <span class="font-mono text-xs md:text-sm font-black">Party</span>
                                            </div>
                                            <span class="text-[10px] text-emerald-800 font-bold">רזולוציה בין (5) ל-(3) על Drinks</span>
                                        </div>
                                    ` : ''}

                                    <!-- Derived (7) Empty Box -->
                                    ${arenaStep >= 3 ? `
                                        <div class="p-3.5 rounded-xl border-2 border-rose-500 bg-rose-50 text-rose-900 flex items-center justify-between shadow-md animate-bounce">
                                            <div class="flex items-center gap-2">
                                                <span class="px-2 py-0.5 rounded bg-rose-600 text-white font-mono text-xs font-black">(7)</span>
                                                <span class="font-mono text-base font-black text-rose-700">□  (הפסוקית הריקה)</span>
                                            </div>
                                            <span class="text-[10px] font-black text-rose-800">סתירה בין (6) ל-(4) על Party</span>
                                        </div>
                                    ` : ''}
                                </div>
                            </div>

                            <!-- Right: Tree View Representation -->
                            <div class="bg-white p-4 rounded-2xl border border-amber-200/80 flex flex-col justify-between shadow-xs">
                                <h4 class="text-xs font-black text-slate-900 border-b border-slate-200 pb-2">
                                    🌲 עץ גזירת הרזולוציה (Derivation Graph)
                                </h4>
                                <div class="py-4 space-y-3 font-mono text-xs text-center">
                                    <div class="flex items-center justify-center gap-3">
                                        <div class="p-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-800 font-bold">
                                            (1) ¬Food ∨ Party ∨ ¬Drinks
                                        </div>
                                        <div class="text-slate-400 font-bold">+</div>
                                        <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold">
                                            (2) Food
                                        </div>
                                    </div>
                                    <div class="text-blue-700 font-black text-xs text-center">↓ ביטול Food מול ¬Food</div>
                                    
                                    ${arenaStep >= 1 ? `
                                        <div class="flex items-center justify-center gap-3">
                                            <div class="p-2 rounded-xl bg-blue-50 border border-blue-300 text-blue-900 font-black">
                                                (5) Party ∨ ¬Drinks
                                            </div>
                                            <div class="text-slate-400 font-bold">+</div>
                                            <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold">
                                                (3) Drinks
                                            </div>
                                        </div>
                                        <div class="text-blue-700 font-black text-xs text-center">↓ ביטול Drinks מול ¬Drinks</div>
                                    ` : '<div class="text-slate-500 text-[11px] py-2 italic font-sans">לחצו על "צעד רזולוציה הבא" להמשך הגזירה...</div>'}

                                    ${arenaStep >= 2 ? `
                                        <div class="flex items-center justify-center gap-3">
                                            <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 font-black">
                                                (6) Party
                                            </div>
                                            <div class="text-slate-400 font-bold">+</div>
                                            <div class="p-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 font-bold">
                                                (4) ¬Party
                                            </div>
                                        </div>
                                        <div class="text-rose-600 font-black text-xs text-center">↓ ביטול Party מול ¬Party</div>
                                    ` : ''}

                                    ${arenaStep >= 3 ? `
                                        <div class="p-3 mx-auto w-52 rounded-xl bg-rose-600 border-2 border-rose-700 text-white font-black text-sm shadow-lg animate-pulse">
                                            💥 □ סתירה (CONTRADICTION)
                                        </div>
                                    ` : ''}
                                </div>
                                <div class="text-[11px] text-slate-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                                    🎯 <strong>יוריסטיקת הרזולוציה:</strong> הוכחה זו מומשה בעזרת <strong>Linear Resolution</strong> (כל צעד משלב את הפסוקית שזה עתה נגזרה) ו-<strong>Unit Resolution</strong> (שימוש בפסוקיות בודדות Food, Drinks, ¬Party).
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 3: Truth Table Comparison -->
                ${activeTab === 'truth_table' ? `
                    <div class="space-y-4">
                        <div class="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs">
                            <h4 class="text-sm font-black text-purple-900 mb-2">
                                📊 בדיקת השמות מלאה (Model Enumeration) עבור 3 משתנים ($2^3 = 8$ מודלים)
                            </h4>
                            <p class="text-xs md:text-sm text-slate-700 mb-4 leading-relaxed">
                                השוואה בין ערכי האמת של אגף שמאל, אגף ימין, והמשפט השלם. שים לב שבכל 8 השורות המשפט מקבל אמת (T), מה שמאשר טאוטולוגיה.
                            </p>
                            <div class="overflow-x-auto rounded-xl border border-slate-200">
                                <table class="w-full text-center text-xs border-collapse">
                                    <thead>
                                        <tr class="bg-slate-100 text-slate-900 font-black border-b border-slate-300">
                                            <th class="p-2.5 border-l border-slate-200">Food</th>
                                            <th class="p-2.5 border-l border-slate-200">Drinks</th>
                                            <th class="p-2.5 border-l border-slate-200">Party</th>
                                            <th class="p-2.5 border-l border-slate-200 bg-blue-50 text-blue-900 font-black">אגף שמאל</th>
                                            <th class="p-2.5 border-l border-slate-200 bg-indigo-50 text-indigo-900 font-black">אגף ימין</th>
                                            <th class="p-2.5 bg-emerald-100 text-emerald-950 font-black">המשפט המקורי (שמאל ⇒ ימין)</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-slate-200 font-mono">
                                        ${[
                                            [true, true, true, true, true, true],
                                            [true, true, false, false, false, true],
                                            [true, false, true, true, true, true],
                                            [true, false, false, true, true, true],
                                            [false, true, true, true, true, true],
                                            [false, true, false, true, true, true],
                                            [false, false, true, true, true, true],
                                            [false, false, false, true, true, true]
                                        ].map((row, i) => `
                                            <tr class="hover:bg-amber-50/60 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}">
                                                <td class="p-2 border-l border-slate-200 ${row[0] ? 'text-emerald-700 font-bold' : 'text-slate-400'}">${row[0] ? 'T' : 'F'}</td>
                                                <td class="p-2 border-l border-slate-200 ${row[1] ? 'text-emerald-700 font-bold' : 'text-slate-400'}">${row[1] ? 'T' : 'F'}</td>
                                                <td class="p-2 border-l border-slate-200 ${row[2] ? 'text-emerald-700 font-bold' : 'text-slate-400'}">${row[2] ? 'T' : 'F'}</td>
                                                <td class="p-2 border-l border-slate-200 ${row[3] ? 'text-blue-700' : 'text-rose-600'} font-bold">${row[3] ? 'T' : 'F'}</td>
                                                <td class="p-2 border-l border-slate-200 ${row[4] ? 'text-indigo-700' : 'text-rose-600'} font-bold">${row[4] ? 'T' : 'F'}</td>
                                                <td class="p-2 text-emerald-800 font-black bg-emerald-50/70">T (תקף) ✓</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- Refutation Complexity Callout -->
                        <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
                            <span class="text-2xl">⚖️</span>
                            <div class="text-xs md:text-sm space-y-1 text-slate-800">
                                <span class="font-black text-amber-950 block">מדוע רזולוציה עדיפה על טבלת אמת?</span>
                                <p class="leading-relaxed">
                                    טבלת אמת צומחת בסיבוכיות של $O(2^n)$. עבור בעיה בעלת 100 משתנים, יש לבדוק $2^{100} \\approx 1.26 \\times 10^{30}$ שורות (בלתי אפשרי פיזיקלית!). לעומת זאת, רזולוציה (במיוחד מונחית ע"י אלגוריתמי CDCL ו-Unit Propagation) מסוגלת לגזור סתירה במספר מצומצם של צעדים דדוקטיביים.
                                </p>
                            </div>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

        // Wire Tab Switchers
        document.getElementById('sim71-tab-cnf')?.addEventListener('click', () => { activeTab = 'cnf_pipeline'; renderUI(); });
        document.getElementById('sim71-tab-res')?.addEventListener('click', () => { activeTab = 'resolution_arena'; renderUI(); });
        document.getElementById('sim71-tab-table')?.addEventListener('click', () => { activeTab = 'truth_table'; renderUI(); });
    }

    // Global helper methods for onclicks
    window.sim71_setCnfStep = function (s) {
        cnfStep = s;
        renderUI();
    };

    window.sim71_stepArena = function () {
        if (arenaStep < 3) {
            arenaStep++;
            renderUI();
        }
    };

    window.sim71_autoPlayArena = function () {
        let i = arenaStep;
        const timer = setInterval(() => {
            if (i < 3) {
                i++;
                arenaStep = i;
                renderUI();
            } else {
                clearInterval(timer);
            }
        }, 700);
    };

    window.sim71_resetArena = function () {
        arenaStep = 0;
        renderUI();
    };

    renderUI();
};
