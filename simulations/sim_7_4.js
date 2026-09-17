/**
 * 20551 - מבוא לבינה מלאכותית | פרק 7: תרגול מעמיק בלוגיקה פורמלית בבינה מלאכותית
 * סימולציה 7.4: מעבדת חידת האנשים בחדר ותרגום כמתים (Quantifier & Room Gazer Lab)
 * ---------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: חידת האנשים בחדר (תרגול מעמיק 4):
 *    - הדמיה ויזואלית של A (נשוי), B (סטטוס עמום), C (רווק).
 *    - חיצי הסתכלות: A -> B -> C.
 *    - פיצול מקרים (Case Analysis): בדיקה האם הטענה נכונה כש-B נשוי וכש-B רווק.
 * 2. Mode 2: הוכחה מלאה ברזולוציה ב-FOL:
 *    - שלילת השאילתה והצבות האחדה {x/A, y/B} ו-{x/B, y/C}.
 *    - ביטול married(B) וקבלת סתירה [] מבלי לדעת לעולם האם B נשוי!
 * 3. Mode 3: מעבדת כמתים ותרגום שפה (Quantifier Pitfall Sandbox):
 *    - הדגמה ויזואלית של השגיאה הקלאסית: שימוש ב-^ עם הכמת הכולל ForAll לעומת Implies.
 *    - פרדוקס הספר של ראסל והסבר סתירה פנימית.
 */

window.initSim7_4 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'room_puzzle'; // 'room_puzzle' | 'fol_resolution' | 'quantifier_sandbox'
    let bStatus = 'unknown'; // 'unknown' | 'married' | 'unmarried'
    let proofStep = 0; // 0 to 5

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">👀</span>
                            <h3 class="text-xl font-black text-stone-900">מעבדת חידת האנשים בחדר ותרגום כמתים</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">תרגול מודרך מקיף</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            חידת A מביט על B ו-B מביט על C, פיצול מקרים דדוקטיבי, והוכחת רזולוציה מסדר ראשון (FOL).
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim74-tab-puzzle" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'room_puzzle' ? 'bg-purple-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            👥 חידת האנשים בחדר
                        </button>
                        <button id="sim74-tab-proof" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'fol_resolution' ? 'bg-blue-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            ⚡ הוכחת רזולוציה ב-FOL
                        </button>
                        <button id="sim74-tab-sandbox" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'quantifier_sandbox' ? 'bg-amber-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🧪 מלכודות כמתים ופרדוקס הספר
                        </button>
                    </div>
                </div>

                <!-- Tab 1: Room Puzzle & Case Analysis -->
                ${activeTab === 'room_puzzle' ? `
                    <div class="space-y-6">
                        <!-- Visual People Arena -->
                        <div class="bg-white/90 p-6 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col items-center justify-center relative space-y-6">
                            <div class="text-xs font-bold text-stone-600 flex items-center justify-between w-full px-2">
                                <span>השאלה: האם אדם נשוי מביט על אדם לא נשוי?</span>
                                <span class="text-purple-400 font-mono">∃x ∃y (looks_at(x,y) ∧ married(x) ∧ ¬married(y))</span>
                            </div>

                            <!-- 3 People Cards in Line -->
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-2xl relative items-center">
                                <!-- Person A -->
                                <div class="bg-white/90 border-2 border-emerald-500/70 p-4 rounded-2xl text-center space-y-2 relative shadow-lg shadow-emerald-950/30">
                                    <div class="text-3xl">🤵</div>
                                    <div class="font-black text-sm text-white">אדם A</div>
                                    <div class="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-950 font-bold font-bold text-xs border border-emerald-800">
                                        נשוי (Married)
                                    </div>
                                    <div class="text-[10px] text-stone-600 font-mono">married(A) = T</div>
                                </div>

                                <!-- Gaze Arrow 1 -->
                                <div class="hidden md:flex flex-col items-center justify-center absolute left-1/3 -translate-x-1/2 z-10">
                                    <span class="text-xs font-black text-sky-950 font-bold bg-sky-100 px-2 py-0.5 rounded-full border border-sky-400 text-sky-950">
                                        מביט על 👁️
                                    </span>
                                </div>

                                <!-- Person B (Ambiguous) -->
                                <div class="bg-white/90 border-2 ${bStatus === 'unknown' ? 'border-amber-500/70 border-dashed animate-pulse' : bStatus === 'married' ? 'border-emerald-500' : 'border-rose-500'} p-4 rounded-2xl text-center space-y-2 relative shadow-lg">
                                    <div class="text-3xl">🧑</div>
                                    <div class="font-black text-sm text-white">אדם B</div>
                                    <div class="px-2 py-0.5 rounded-full ${bStatus === 'unknown' ? 'bg-amber-950 text-amber-950 font-bold border-amber-800' : bStatus === 'married' ? 'bg-emerald-950 text-emerald-950 font-bold' : 'bg-rose-950 text-rose-950 font-bold'} font-bold text-xs border">
                                        ${bStatus === 'unknown' ? 'סטטוס לא ידוע (עמום)' : bStatus === 'married' ? 'נשוי (הנחה 1)' : 'רווק (הנחה 2)'}
                                    </div>
                                    <div class="text-[10px] text-stone-600 font-mono">married(B) = ${bStatus === 'unknown' ? '?' : bStatus === 'married' ? 'T' : 'F'}</div>
                                </div>

                                <!-- Gaze Arrow 2 -->
                                <div class="hidden md:flex flex-col items-center justify-center absolute right-1/3 translate-x-1/2 z-10">
                                    <span class="text-xs font-black text-sky-950 font-bold bg-sky-100 px-2 py-0.5 rounded-full border border-sky-400 text-sky-950">
                                        מביט על 👁️
                                    </span>
                                </div>

                                <!-- Person C -->
                                <div class="bg-white/90 border-2 border-rose-500/70 p-4 rounded-2xl text-center space-y-2 relative shadow-lg shadow-rose-950/30">
                                    <div class="text-3xl">🚶</div>
                                    <div class="font-black text-sm text-white">אדם C</div>
                                    <div class="px-2 py-0.5 rounded-full bg-rose-950 text-rose-950 font-bold font-bold text-xs border border-rose-800">
                                        לא נשוי (Unmarried)
                                    </div>
                                    <div class="text-[10px] text-stone-600 font-mono">¬married(C) = T</div>
                                </div>
                            </div>

                            <!-- Case Analysis Buttons -->
                            <div class="flex items-center gap-2 pt-2">
                                <button onclick="window.sim74_setB('married')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${bStatus === 'married' ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-stone-900 hover:bg-amber-200 border border-amber-300/80 font-bold'}">
                                    הנח ש-B נשוי
                                </button>
                                <button onclick="window.sim74_setB('unmarried')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${bStatus === 'unmarried' ? 'bg-rose-600 text-white' : 'bg-amber-100 text-stone-900 hover:bg-amber-200 border border-amber-300/80 font-bold'}">
                                    הנח ש-B רווק
                                </button>
                                <button onclick="window.sim74_setB('unknown')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${bStatus === 'unknown' ? 'bg-amber-600 text-white' : 'bg-amber-100 text-stone-900 hover:bg-amber-200 border border-amber-300/80 font-bold'}">
                                    סטטוס לא ידוע (ברירת מחדל)
                                </button>
                            </div>
                        </div>

                        <!-- Case Analysis Deductive Result -->
                        <div class="bg-white/90 p-5 rounded-2xl border border-purple-900/50 space-y-3">
                            <span class="text-xs font-black text-purple-300">ניתוח מקרי האמת (Case Analysis):</span>
                            
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                <div class="p-3 rounded-xl ${bStatus === 'married' ? 'bg-emerald-950/60 border border-emerald-500 text-emerald-200' : 'bg-amber-50/90 border border-amber-200/80 text-stone-600'}">
                                    <div class="font-bold mb-1">תרחיש 1: B נשוי</div>
                                    <p class="text-[11px] leading-relaxed">
                                        אם B נשוי, הרי ש-B (נשוי) מביט על C (שאינו נשוי). התנאי מתקיים במלואו!
                                    </p>
                                </div>
                                <div class="p-3 rounded-xl ${bStatus === 'unmarried' ? 'bg-emerald-950/60 border border-emerald-500 text-emerald-200' : 'bg-amber-50/90 border border-amber-200/80 text-stone-600'}">
                                    <div class="font-bold mb-1">תרחיש 2: B אינו נשוי</div>
                                    <p class="text-[11px] leading-relaxed">
                                        אם B אינו נשוי, הרי ש-A (נשוי) מביט על B (שאינו נשוי). התנאי שוב מתקיים במלואו!
                                    </p>
                                </div>
                            </div>

                            <div class="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800 text-emerald-950 font-bold text-xs font-black text-center">
                                💡 מסקנה לוגית חד-משמעית: בשני המקרים האפשריים ביקום, הטענה מתקיימת! התשובה היא כן מוחלט.
                            </div>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 2: FOL Resolution Proof -->
                ${activeTab === 'fol_resolution' ? `
                    <div class="space-y-6">
                        <div class="flex items-center justify-between bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs">
                            <div>
                                <span class="text-xs text-stone-600 font-bold">הוכחה ברזולוציה מסדר ראשון:</span>
                                <div class="text-sm font-black text-blue-400">
                                    ${proofStep === 0 ? 'שלב 0: שלילת השאילתה הקיומית' :
                                      proofStep < 5 ? `צעד ${proofStep} מתוך 5` :
                                      '🎉 סתירה מלאה! נגזרה הפסוקית הריקה □!'}
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <button onclick="window.sim74_stepProof()" ${proofStep >= 5 ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:pointer-events-none text-white shadow-lg">
                                    ⚡ צעד הבא (${proofStep}/5)
                                </button>
                                <button onclick="window.sim74_resetProof()" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold">
                                    🔄 איפוס
                                </button>
                            </div>
                        </div>

                        <!-- Derivation Steps -->
                        <div class="space-y-3 font-mono text-xs">
                            <!-- Clause 5 -->
                            <div class="p-3.5 rounded-2xl bg-white/90 border border-amber-200/80 flex items-center justify-between">
                                <div class="flex items-center gap-2">
                                    <span class="px-2.5 py-1 rounded-xl bg-blue-900/60 text-blue-300 font-bold text-xs">(5)</span>
                                    <span class="font-black text-sky-950 font-bold">¬looks_at(x,y) ∨ ¬married(x) ∨ married(y)</span>
                                </div>
                                <span class="text-[10px] text-stone-600 font-sans">שלילת השאילתה: ¬∃x∃y(...)</span>
                            </div>

                            <!-- Step 1 -->
                            ${proofStep >= 1 ? `
                                <div class="p-3.5 rounded-2xl bg-blue-950/30 border border-blue-500/50 flex items-center justify-between animate-fadeIn">
                                    <div class="flex items-center gap-2">
                                        <span class="px-2.5 py-1 rounded-xl bg-blue-900 text-blue-200 font-bold text-xs">(6)</span>
                                        <span class="font-black text-white">¬married(A) ∨ married(B)</span>
                                    </div>
                                    <span class="text-[10px] text-emerald-950 font-bold font-sans">רזולוציה בין (5) ל-(3) בהצבה {x/A, y/B}</span>
                                </div>
                            ` : ''}

                            <!-- Step 2 -->
                            ${proofStep >= 2 ? `
                                <div class="p-3.5 rounded-2xl bg-blue-950/30 border border-blue-500/50 flex items-center justify-between animate-fadeIn">
                                    <div class="flex items-center gap-2">
                                        <span class="px-2.5 py-1 rounded-xl bg-blue-900 text-blue-200 font-bold text-xs">(7)</span>
                                        <span class="font-black text-white">¬married(B) ∨ married(C)</span>
                                    </div>
                                    <span class="text-[10px] text-emerald-950 font-bold font-sans">רזולוציה בין (5) ל-(4) בהצבה {x/B, y/C}</span>
                                </div>
                            ` : ''}

                            <!-- Step 3 -->
                            ${proofStep >= 3 ? `
                                <div class="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/50 flex items-center justify-between animate-fadeIn">
                                    <div class="flex items-center gap-2">
                                        <span class="px-2.5 py-1 rounded-xl bg-emerald-800 text-emerald-200 font-bold text-xs">(8)</span>
                                        <span class="font-black text-amber-950 font-bold">married(B)</span>
                                    </div>
                                    <span class="text-[10px] text-emerald-950 font-bold font-sans">רזולוציה בין (6) ל-(1) married(A)</span>
                                </div>
                            ` : ''}

                            <!-- Step 4 -->
                            ${proofStep >= 4 ? `
                                <div class="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/50 flex items-center justify-between animate-fadeIn">
                                    <div class="flex items-center gap-2">
                                        <span class="px-2.5 py-1 rounded-xl bg-emerald-800 text-emerald-200 font-bold text-xs">(9)</span>
                                        <span class="font-black text-rose-950 font-bold">¬married(B)</span>
                                    </div>
                                    <span class="text-[10px] text-emerald-950 font-bold font-sans">רזולוציה בין (7) ל-(2) ¬married(C)</span>
                                </div>
                            ` : ''}

                            <!-- Step 5: Contradiction -->
                            ${proofStep >= 5 ? `
                                <div class="p-4 rounded-2xl bg-rose-600 text-white border-2 border-white flex items-center justify-between shadow-2xl animate-bounce">
                                    <div class="flex items-center gap-3">
                                        <span class="px-3 py-1 rounded-xl bg-rose-950 text-white font-black text-sm">(10)</span>
                                        <span class="font-black text-base">□ (הפסוקית הריקה - סתירה מוחלטת!)</span>
                                    </div>
                                    <span class="text-xs font-black font-sans">רזולוציה בין (8) ל-(9) על married(B)</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 3: Quantifier Sandbox & Barber Paradox -->
                ${activeTab === 'quantifier_sandbox' ? `
                    <div class="space-y-4">
                        <div class="bg-white/90 p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
                            <h4 class="text-xs font-black text-amber-950 font-bold">
                                ⚠️ מלכודת הכמת הכולל (Universal Quantifier Pitfall)
                            </h4>
                            <p class="text-xs text-stone-700">
                                מדוע תרגום המשפט "כל סטודנט עובר" בעזרת ∧ (וגם) הוא שגיאה קטסטרופלית?
                            </p>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                <div class="bg-emerald-950/30 border border-emerald-700/60 p-4 rounded-xl space-y-2">
                                    <span class="font-black text-emerald-950 font-bold">התרגום הנכון: ∀x (Student(x) ⇒ Pass(x))</span>
                                    <p class="text-[11px] text-stone-700">
                                        משמעות: "לכל אובייקט x ביקום, <strong>אם</strong> הוא סטודנט, <strong>אזי</strong> הוא עובר". אם x הוא שולחן, התנאי שקרי והגרירה נכונה באופן ריק (Vacuously True).
                                    </p>
                                </div>

                                <div class="bg-rose-950/30 border border-rose-700/60 p-4 rounded-xl space-y-2">
                                    <span class="font-black text-rose-950 font-bold">השגיאה הנפוצה: ∀x (Student(x) ∧ Pass(x))</span>
                                    <p class="text-[11px] text-stone-700">
                                        משמעות: "כל אובייקט ביקום הוא גם סטודנט וגם עובר". פירושו שכל שולחן, עץ ומכונית הופכים פתאום לסטודנטים שעוברים מבחנים!
                                    </p>
                                </div>
                            </div>

                            <!-- Barber Paradox -->
                            <div class="bg-amber-50/70 p-4 rounded-xl border border-amber-200/80 shadow-xs space-y-2 text-xs">
                                <span class="font-black text-amber-950 font-bold">פרדוקס הספר של ברטרנד ראסל:</span>
                                <div class="font-mono text-sky-950 font-bold text-[11px] bg-amber-50/80 p-2 rounded border border-amber-200/60 text-stone-900">
                                    ∃x (Barber(x) ∧ ∀y (Man(y) ∧ ¬Shaves(y,y) ⇔ Shaves(x,y)))
                                </div>
                                <p class="text-[11px] text-stone-600">
                                    אם הספר מגלח את עצמו – אסור לו לגלח את עצמו. אם הספר אינו מגלח את עצמו – הוא חייב לגלח את עצמו. FOL חושפת מיד סתירות מובנות אלו!
                                </p>
                            </div>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

        document.getElementById('sim74-tab-puzzle')?.addEventListener('click', () => { activeTab = 'room_puzzle'; renderUI(); });
        document.getElementById('sim74-tab-proof')?.addEventListener('click', () => { activeTab = 'fol_resolution'; renderUI(); });
        document.getElementById('sim74-tab-sandbox')?.addEventListener('click', () => { activeTab = 'quantifier_sandbox'; renderUI(); });
    }

    window.sim74_setB = function (status) {
        bStatus = status;
        renderUI();
    };

    window.sim74_stepProof = function () {
        if (proofStep < 5) {
            proofStep++;
            renderUI();
        }
    };

    window.sim74_resetProof = function () {
        proofStep = 0;
        renderUI();
    };

    renderUI();
};
