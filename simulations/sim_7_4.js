/**
 * 20551 - מבוא לבינה מלאכותית | פרק 7: תרגול מעמיק בלוגיקה פורמלית בבינה מלאכותית
 * סימולציה 7.4: מעבדת חידת האנשים בחדר ותרגום כמתים (Quantifier & Room Gazer Lab)
 * ---------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: חידת האנשים בחדר (תרגיל 4 משיעור 7):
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
            <div class="bg-slate-900 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">👀</span>
                            <h3 class="text-xl font-black text-white">מעבדת חידת האנשים בחדר ותרגום כמתים</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">תרגיל 4 שיעור 7</span>
                        </div>
                        <p class="text-xs md:text-sm text-slate-400 mt-1">
                            חידת A מביט על B ו-B מביט על C, פיצול מקרים דדוקטיבי, והוכחת רזולוציה מסדר ראשון (FOL).
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-slate-800 p-1.5 rounded-2xl border border-slate-700/60">
                        <button id="sim74-tab-puzzle" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'room_puzzle' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}">
                            👥 חידת האנשים בחדר
                        </button>
                        <button id="sim74-tab-proof" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'fol_resolution' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}">
                            ⚡ הוכחת רזולוציה ב-FOL
                        </button>
                        <button id="sim74-tab-sandbox" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'quantifier_sandbox' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}">
                            🧪 מלכודות כמתים ופרדוקס הספר
                        </button>
                    </div>
                </div>

                <!-- Tab 1: Room Puzzle & Case Analysis -->
                ${activeTab === 'room_puzzle' ? `
                    <div class="space-y-6">
                        <!-- Visual People Arena -->
                        <div class="bg-slate-950/80 p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center relative space-y-6">
                            <div class="text-xs font-bold text-slate-400 flex items-center justify-between w-full px-2">
                                <span>השאלה: האם אדם נשוי מביט על אדם לא נשוי?</span>
                                <span class="text-purple-400 font-mono">∃x ∃y (looks_at(x,y) ∧ married(x) ∧ ¬married(y))</span>
                            </div>

                            <!-- 3 People Cards in Line -->
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-2xl relative items-center">
                                <!-- Person A -->
                                <div class="bg-slate-900 border-2 border-emerald-500/70 p-4 rounded-2xl text-center space-y-2 relative shadow-lg shadow-emerald-950/30">
                                    <div class="text-3xl">🤵</div>
                                    <div class="font-black text-sm text-white">אדם A</div>
                                    <div class="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 font-bold text-xs border border-emerald-800">
                                        נשוי (Married)
                                    </div>
                                    <div class="text-[10px] text-slate-400 font-mono">married(A) = T</div>
                                </div>

                                <!-- Gaze Arrow 1 -->
                                <div class="hidden md:flex flex-col items-center justify-center absolute left-1/3 -translate-x-1/2 z-10">
                                    <span class="text-xs font-black text-cyan-400 bg-slate-950 px-2 py-0.5 rounded-full border border-cyan-800">
                                        מביט על 👁️
                                    </span>
                                </div>

                                <!-- Person B (Ambiguous) -->
                                <div class="bg-slate-900 border-2 ${bStatus === 'unknown' ? 'border-amber-500/70 border-dashed animate-pulse' : bStatus === 'married' ? 'border-emerald-500' : 'border-rose-500'} p-4 rounded-2xl text-center space-y-2 relative shadow-lg">
                                    <div class="text-3xl">🧑</div>
                                    <div class="font-black text-sm text-white">אדם B</div>
                                    <div class="px-2 py-0.5 rounded-full ${bStatus === 'unknown' ? 'bg-amber-950 text-amber-300 border-amber-800' : bStatus === 'married' ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'} font-bold text-xs border">
                                        ${bStatus === 'unknown' ? 'סטטוס לא ידוע (עמום)' : bStatus === 'married' ? 'נשוי (הנחה 1)' : 'רווק (הנחה 2)'}
                                    </div>
                                    <div class="text-[10px] text-slate-400 font-mono">married(B) = ${bStatus === 'unknown' ? '?' : bStatus === 'married' ? 'T' : 'F'}</div>
                                </div>

                                <!-- Gaze Arrow 2 -->
                                <div class="hidden md:flex flex-col items-center justify-center absolute right-1/3 translate-x-1/2 z-10">
                                    <span class="text-xs font-black text-cyan-400 bg-slate-950 px-2 py-0.5 rounded-full border border-cyan-800">
                                        מביט על 👁️
                                    </span>
                                </div>

                                <!-- Person C -->
                                <div class="bg-slate-900 border-2 border-rose-500/70 p-4 rounded-2xl text-center space-y-2 relative shadow-lg shadow-rose-950/30">
                                    <div class="text-3xl">🚶</div>
                                    <div class="font-black text-sm text-white">אדם C</div>
                                    <div class="px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 font-bold text-xs border border-rose-800">
                                        לא נשוי (Unmarried)
                                    </div>
                                    <div class="text-[10px] text-slate-400 font-mono">¬married(C) = T</div>
                                </div>
                            </div>

                            <!-- Case Analysis Buttons -->
                            <div class="flex items-center gap-2 pt-2">
                                <button onclick="window.sim74_setB('married')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${bStatus === 'married' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                                    הנח ש-B נשוי
                                </button>
                                <button onclick="window.sim74_setB('unmarried')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${bStatus === 'unmarried' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                                    הנח ש-B רווק
                                </button>
                                <button onclick="window.sim74_setB('unknown')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${bStatus === 'unknown' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                                    סטטוס לא ידוע (ברירת מחדל)
                                </button>
                            </div>
                        </div>

                        <!-- Case Analysis Deductive Result -->
                        <div class="bg-slate-950/60 p-5 rounded-2xl border border-purple-900/50 space-y-3">
                            <span class="text-xs font-black text-purple-300">ניתוח מקרי האמת (Case Analysis):</span>
                            
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                <div class="p-3 rounded-xl ${bStatus === 'married' ? 'bg-emerald-950/60 border border-emerald-500 text-emerald-200' : 'bg-slate-900 border border-slate-800 text-slate-400'}">
                                    <div class="font-bold mb-1">תרחיש 1: B נשוי</div>
                                    <p class="text-[11px] leading-relaxed">
                                        אם B נשוי, הרי ש-B (נשוי) מביט על C (שאינו נשוי). התנאי מתקיים במלואו!
                                    </p>
                                </div>
                                <div class="p-3 rounded-xl ${bStatus === 'unmarried' ? 'bg-emerald-950/60 border border-emerald-500 text-emerald-200' : 'bg-slate-900 border border-slate-800 text-slate-400'}">
                                    <div class="font-bold mb-1">תרחיש 2: B אינו נשוי</div>
                                    <p class="text-[11px] leading-relaxed">
                                        אם B אינו נשוי, הרי ש-A (נשוי) מביט על B (שאינו נשוי). התנאי שוב מתקיים במלואו!
                                    </p>
                                </div>
                            </div>

                            <div class="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800 text-emerald-300 text-xs font-black text-center">
                                💡 מסקנה לוגית חד-משמעית: בשני המקרים האפשריים ביקום, הטענה מתקיימת! התשובה היא כן מוחלט.
                            </div>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 2: FOL Resolution Proof -->
                ${activeTab === 'fol_resolution' ? `
                    <div class="space-y-6">
                        <div class="flex items-center justify-between bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
                            <div>
                                <span class="text-xs text-slate-400 font-bold">הוכחה ברזולוציה מסדר ראשון:</span>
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
                                <button onclick="window.sim74_resetProof()" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300">
                                    🔄 איפוס
                                </button>
                            </div>
                        </div>

                        <!-- Derivation Steps -->
                        <div class="space-y-3 font-mono text-xs">
                            <!-- Clause 5 -->
                            <div class="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                                <div class="flex items-center gap-2">
                                    <span class="px-2.5 py-1 rounded-xl bg-blue-900/60 text-blue-300 font-bold text-xs">(5)</span>
                                    <span class="font-black text-cyan-300">¬looks_at(x,y) ∨ ¬married(x) ∨ married(y)</span>
                                </div>
                                <span class="text-[10px] text-slate-400 font-sans">שלילת השאילתה: ¬∃x∃y(...)</span>
                            </div>

                            <!-- Step 1 -->
                            ${proofStep >= 1 ? `
                                <div class="p-3.5 rounded-2xl bg-blue-950/30 border border-blue-500/50 flex items-center justify-between animate-fadeIn">
                                    <div class="flex items-center gap-2">
                                        <span class="px-2.5 py-1 rounded-xl bg-blue-900 text-blue-200 font-bold text-xs">(6)</span>
                                        <span class="font-black text-white">¬married(A) ∨ married(B)</span>
                                    </div>
                                    <span class="text-[10px] text-emerald-400 font-sans">רזולוציה בין (5) ל-(3) בהצבה {x/A, y/B}</span>
                                </div>
                            ` : ''}

                            <!-- Step 2 -->
                            ${proofStep >= 2 ? `
                                <div class="p-3.5 rounded-2xl bg-blue-950/30 border border-blue-500/50 flex items-center justify-between animate-fadeIn">
                                    <div class="flex items-center gap-2">
                                        <span class="px-2.5 py-1 rounded-xl bg-blue-900 text-blue-200 font-bold text-xs">(7)</span>
                                        <span class="font-black text-white">¬married(B) ∨ married(C)</span>
                                    </div>
                                    <span class="text-[10px] text-emerald-400 font-sans">רזולוציה בין (5) ל-(4) בהצבה {x/B, y/C}</span>
                                </div>
                            ` : ''}

                            <!-- Step 3 -->
                            ${proofStep >= 3 ? `
                                <div class="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/50 flex items-center justify-between animate-fadeIn">
                                    <div class="flex items-center gap-2">
                                        <span class="px-2.5 py-1 rounded-xl bg-emerald-800 text-emerald-200 font-bold text-xs">(8)</span>
                                        <span class="font-black text-amber-300">married(B)</span>
                                    </div>
                                    <span class="text-[10px] text-emerald-400 font-sans">רזולוציה בין (6) ל-(1) married(A)</span>
                                </div>
                            ` : ''}

                            <!-- Step 4 -->
                            ${proofStep >= 4 ? `
                                <div class="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/50 flex items-center justify-between animate-fadeIn">
                                    <div class="flex items-center gap-2">
                                        <span class="px-2.5 py-1 rounded-xl bg-emerald-800 text-emerald-200 font-bold text-xs">(9)</span>
                                        <span class="font-black text-rose-300">¬married(B)</span>
                                    </div>
                                    <span class="text-[10px] text-emerald-400 font-sans">רזולוציה בין (7) ל-(2) ¬married(C)</span>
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
                        <div class="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 space-y-4">
                            <h4 class="text-xs font-black text-amber-400">
                                ⚠️ מלכודת הכמת הכולל (Universal Quantifier Pitfall)
                            </h4>
                            <p class="text-xs text-slate-300">
                                מדוע תרגום המשפט "כל סטודנט עובר" בעזרת ∧ (וגם) הוא שגיאה קטסטרופלית?
                            </p>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                <div class="bg-emerald-950/30 border border-emerald-700/60 p-4 rounded-xl space-y-2">
                                    <span class="font-black text-emerald-400">התרגום הנכון: ∀x (Student(x) ⇒ Pass(x))</span>
                                    <p class="text-[11px] text-slate-300">
                                        משמעות: "לכל אובייקט x ביקום, <strong>אם</strong> הוא סטודנט, <strong>אזי</strong> הוא עובר". אם x הוא שולחן, התנאי שקרי והגרירה נכונה באופן ריק (Vacuously True).
                                    </p>
                                </div>

                                <div class="bg-rose-950/30 border border-rose-700/60 p-4 rounded-xl space-y-2">
                                    <span class="font-black text-rose-400">השגיאה הנפוצה: ∀x (Student(x) ∧ Pass(x))</span>
                                    <p class="text-[11px] text-slate-300">
                                        משמעות: "כל אובייקט ביקום הוא גם סטודנט וגם עובר". פירושו שכל שולחן, עץ ומכונית הופכים פתאום לסטודנטים שעוברים מבחנים!
                                    </p>
                                </div>
                            </div>

                            <!-- Barber Paradox -->
                            <div class="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                                <span class="font-black text-amber-300">פרדוקס הספר של ברטרנד ראסל:</span>
                                <div class="font-mono text-cyan-300 text-[11px] bg-slate-950 p-2 rounded">
                                    ∃x (Barber(x) ∧ ∀y (Man(y) ∧ ¬Shaves(y,y) ⇔ Shaves(x,y)))
                                </div>
                                <p class="text-[11px] text-slate-400">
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
