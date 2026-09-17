/**
 * 20551 - מבוא לבינה מלאכותית | פרק 7: תרגול מעמיק בלוגיקה פורמלית בבינה מלאכותית
 * סימולציה 7.2: עולם הסוכן הגרעיני וחידת המתקן (Nuclear Agent 2x2 Grid & Live KB)
 * ---------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: סריג חדרים 2x2 חי ואינטראקטיבי:
 *    - חדר שמאלי תחתון (מיקום הסוכן): רואה שקיר A (עליון) וקיר B (ימני) אינם זוהרים (~A, ~B).
 *    - חדר ימני תחתון (משתנה X - האם יש אורניום?): מוקף בקיר B ובקיר C (עליון שלו).
 *    - הדמיה של קרינה ירוקה ניאונית וקירות זוהרים אם קיים אורניום.
 * 2. Mode 2: מנוע רזולוציה צעד-אחר-צעד (הוכחת ~X):
 *    - הנחת שלילה X (פסוקית 5) -> רזולוציה מול (~X v B) מניבה B -> רזולוציה מול ~B מניבה סתירה []!
 * 3. Mode 3: חידת העדפות המרק (Soup Preferences CSP):
 *    - מידול אילוצי סועדים (אטריות N, כופתאות D, ירקות V) ובדיקת ספיקות למציאת המתכון המספק.
 */

window.initSim7_2 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'nuclear_grid'; // 'nuclear_grid' | 'resolution_proof' | 'soup_csp'
    let uraniumInX = false; // true if uranium placed in bottom-right
    let agentSeesGlow = false; // toggle for what agent observes
    let resStep = 0; // 0 to 2

    // Soup CSP state
    let soup = { noodles: true, dumplings: true, veggies: false };

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-300 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">☢️</span>
                            <h3 class="text-xl font-black text-slate-900">עולם הסוכן הגרעיני וחידת המתקן</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-950 border border-amber-300 font-bold">תרגול מודרך מקיף</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1 font-medium">
                            מידול עולם סוכן בסריג 2x2, אילוצי חיישנים פיזיקליים, והוכחת היעדר אורניום ברזולוציה.
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim72-tab-grid" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'nuclear_grid' ? 'bg-amber-600 text-white shadow-lg' : 'text-stone-700 hover:text-stone-900 font-bold'}">
                            🗺️ סריג המתקן 2x2
                        </button>
                        <button id="sim72-tab-res" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'resolution_proof' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-700 hover:text-stone-900 font-bold'}">
                            ⚡ הוכחת הרזולוציה (~X)
                        </button>
                        <button id="sim72-tab-soup" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'soup_csp' ? 'bg-indigo-600 text-white shadow-lg' : 'text-stone-700 hover:text-stone-900 font-bold'}">
                            🍲 חידת המרק (CSP)
                        </button>
                    </div>
                </div>

                <!-- Tab 1: Nuclear Grid -->
                ${activeTab === 'nuclear_grid' ? `
                    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        <!-- Left: Visual Grid (7 cols) -->
                        <div class="md:col-span-7 bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col items-center justify-center relative">
                            <div class="text-xs font-bold text-slate-700 mb-4 flex items-center justify-between w-full px-2">
                                <span class="font-black text-slate-900">מתקן גרעיני (מבט על)</span>
                                <span class="text-emerald-800 font-bold font-mono">הסוכן מוצב בחדר [0,0]</span>
                            </div>

                            <!-- 2x2 Grid Container -->
                            <div class="grid grid-cols-2 grid-rows-2 w-72 h-72 relative border-4 border-slate-300 bg-slate-50 rounded-2xl overflow-hidden shadow-md">
                                <!-- Top-Left [0,1] -->
                                <div class="border-b-2 border-r-2 border-slate-300 p-3 flex flex-col justify-between bg-white relative">
                                    <span class="text-[10px] font-mono text-slate-500 font-bold">[0,1] חדר צפון-מערב</span>
                                    <div class="text-center text-slate-600 text-xs font-bold">ריק</div>
                                </div>

                                <!-- Top-Right [1,1] -->
                                <div class="border-b-2 border-slate-300 p-3 flex flex-col justify-between bg-white relative">
                                    <span class="text-[10px] font-mono text-slate-500 font-bold">[1,1] חדר צפון-מזרח</span>
                                    <div class="text-center text-slate-600 text-xs font-bold">ריק</div>
                                </div>

                                <!-- Bottom-Left [0,0] Agent Location -->
                                <div class="border-r-2 border-slate-300 p-3 flex flex-col justify-between bg-emerald-50 relative">
                                    <div class="flex items-center justify-between">
                                        <span class="text-[10px] font-mono text-emerald-800 font-bold">[0,0] הסוכן כאן</span>
                                        <span class="text-2xl animate-pulse">🤖</span>
                                    </div>
                                    <div class="text-[11px] text-emerald-900 font-bold bg-emerald-100 p-1 rounded-lg text-center border border-emerald-200">
                                        תפיסה: אין זוהר (¬A, ¬B)
                                    </div>
                                </div>

                                <!-- Bottom-Right [1,0] Target Room X -->
                                <div class="p-3 flex flex-col justify-between transition-all relative ${uraniumInX ? 'bg-amber-100 shadow-inner' : 'bg-slate-50'}">
                                    <div class="flex items-center justify-between">
                                        <span class="text-[10px] font-mono font-bold ${uraniumInX ? 'text-amber-900' : 'text-slate-600'}">[1,0] חדר ימני-תחתון (X)</span>
                                        ${uraniumInX ? '<span class="text-2xl animate-bounce">☢️</span>' : '<span class="text-xs text-slate-400 font-bold">נקי מאורניום</span>'}
                                    </div>
                                    <div class="text-center font-black text-xs ${uraniumInX ? 'text-amber-950 bg-amber-200 border border-amber-300' : 'text-emerald-900 bg-emerald-100 border border-emerald-200'} p-1 rounded-lg">
                                        ${uraniumInX ? 'אורניום פעיל (X=True)' : 'בטוח! ¬X הוכח'}
                                    </div>
                                </div>

                                <!-- Wall Overlays -->
                                <!-- Wall A: Between [0,0] and [0,1] -->
                                <div class="absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-3 z-10 transition-all flex items-center justify-center ${agentSeesGlow ? 'bg-cyan-400 shadow-[0_0_15px_#22d3ee]' : 'bg-slate-500'}">
                                    <span class="text-[9px] font-black px-1.5 py-0.5 rounded bg-white text-slate-800 shadow-xs">קיר A</span>
                                </div>

                                <!-- Wall B: Between [0,0] and [1,0] -->
                                <div class="absolute left-1/2 top-1/2 w-3 h-1/2 -translate-x-1/2 z-10 transition-all flex items-center justify-center ${uraniumInX ? 'bg-amber-500 shadow-[0_0_20px_#f59e0b] animate-pulse' : 'bg-slate-500'}">
                                    <span class="text-[9px] font-black px-1.5 py-0.5 rounded bg-white text-slate-800 rotate-90 shadow-xs">קיר B</span>
                                </div>

                                <!-- Wall C: Between [1,0] and [1,1] -->
                                <div class="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-3 z-10 transition-all flex items-center justify-center ${uraniumInX ? 'bg-amber-500 shadow-[0_0_20px_#f59e0b] animate-pulse' : 'bg-slate-500'}">
                                    <span class="text-[9px] font-black px-1.5 py-0.5 rounded bg-white text-slate-800 shadow-xs">קיר C</span>
                                </div>
                            </div>

                            <div class="flex items-center gap-3 mt-4">
                                <button onclick="window.sim72_toggleUranium()" class="px-4 py-2 rounded-xl text-xs font-black transition-all ${uraniumInX ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md' : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-bold'}">
                                    ${uraniumInX ? '🗑️ הסר אורניום מחדר X' : '🧪 הנח אורניום בחדר X (ניסוי מחשבתי)'}
                                </button>
                            </div>
                        </div>

                        <!-- Right: Live Knowledge Base (5 cols) -->
                        <div class="md:col-span-5 bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
                            <h4 class="text-xs font-black text-slate-900 flex items-center justify-between border-b border-slate-200 pb-2">
                                <span>🧠 בסיס הידע של הסוכן (KB)</span>
                                <span class="text-[10px] text-slate-500 font-mono font-bold">4 עובדות יסוד</span>
                            </h4>

                            <div class="space-y-2 font-mono text-xs">
                                <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                                    <span class="text-blue-700 font-black">(1) ¬A</span>
                                    <span class="text-[10px] text-slate-600 font-sans">חיישן: קיר A אינו זוהר</span>
                                </div>
                                <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                                    <span class="text-blue-700 font-black">(2) ¬B</span>
                                    <span class="text-[10px] text-slate-600 font-sans">חיישן: קיר B אינו זוהר</span>
                                </div>
                                <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                                    <span class="text-amber-800 font-black">(3) ¬X ∨ B</span>
                                    <span class="text-[10px] text-amber-900 font-sans">חוק פיזיקלי: X ⇒ B</span>
                                </div>
                                <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                                    <span class="text-amber-800 font-black">(4) ¬X ∨ C</span>
                                    <span class="text-[10px] text-amber-900 font-sans">חוק פיזיקלי: X ⇒ C</span>
                                </div>
                            </div>

                            <!-- Deduction Status -->
                            <div class="p-3.5 rounded-xl ${uraniumInX ? 'bg-rose-50 border-2 border-rose-300 text-rose-900' : 'bg-emerald-50 border-2 border-emerald-300 text-emerald-950'} text-xs space-y-1.5 shadow-xs">
                                <div class="font-black flex items-center gap-1.5">
                                    <span>${uraniumInX ? '⚠️ סתירה עם המציאות!' : '✅ מסקנה דדוקטיבית מוכחת:'}</span>
                                </div>
                                <p class="text-[11px] leading-relaxed">
                                    ${uraniumInX ? 'אילו היה אורניום ב-X, קיר B היה חייב לזהור. אך החיישן קובע ¬B בוודאות. לכן מצב זה בלתי אפשרי!' : 'הסוכן אינו רואה זוהר בקיר B (¬B), וחוק הטבע קובע שאורניום גורר זוהר (X ⇒ B). לכן בהכרח ¬X (אין אורניום בחדר הימני-תחתון).'}
                                </p>
                            </div>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 2: Resolution Proof (~X) -->
                ${activeTab === 'resolution_proof' ? `
                    <div class="space-y-6">
                        <div class="flex items-center justify-between bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs">
                            <div>
                                <span class="text-xs text-slate-500 font-bold">יעד ההוכחה:</span>
                                <div class="text-sm font-black text-slate-900">
                                    להוכיח שאין אורניום בחדר הימני התחתון: <span class="text-emerald-700 font-mono">KB ⊨ ¬X</span>
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <button onclick="window.sim72_stepRes()" ${resStep >= 2 ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 disabled:opacity-30 disabled:pointer-events-none text-white shadow-md">
                                    ⚡ צעד רזולוציה הבא (${resStep}/2)
                                </button>
                                <button onclick="window.sim72_resetRes()" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-bold">
                                    🔄 איפוס
                                </button>
                            </div>
                        </div>

                        <!-- Step-by-Step Proof Cards -->
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                            <!-- Card 0: Assumption -->
                            <div class="bg-white border-2 border-blue-400 rounded-2xl p-4 space-y-3 shadow-xs">
                                <div class="flex items-center justify-between text-blue-800 font-black">
                                    <span>שלב 0: שלילת הטענה</span>
                                    <span class="px-2 py-0.5 rounded bg-blue-100 text-[10px] border border-blue-200">Refutation</span>
                                </div>
                                <div class="p-3 bg-blue-50 rounded-xl text-center text-sm font-black text-blue-950 border border-blue-200">
                                    (5) X
                                </div>
                                <p class="text-[11px] font-sans text-slate-700 leading-relaxed">
                                    אנו מניחים בשלילה שיש אורניום בחדר הימני התחתון, ומוסיפים את הפסוקית (5) לבסיס הידע.
                                </p>
                            </div>

                            <!-- Card 1: Step 1 -->
                            <div class="bg-white border-2 ${resStep >= 1 ? 'border-emerald-500 shadow-sm' : 'border-slate-200 opacity-50'} rounded-2xl p-4 space-y-3 transition-all">
                                <div class="flex items-center justify-between text-emerald-800 font-black">
                                    <span>צעד 1: ביטול X מול ¬X</span>
                                    <span class="px-2 py-0.5 rounded bg-emerald-100 text-[10px] border border-emerald-200">Resolvent 1</span>
                                </div>
                                <div class="p-3 bg-emerald-50 rounded-xl text-center text-sm font-black text-emerald-950 border border-emerald-200">
                                    ${resStep >= 1 ? '(6) B' : 'ממתין...'}
                                </div>
                                <p class="text-[11px] font-sans text-slate-700 leading-relaxed">
                                    רזולוציה בין (5) <span class="text-blue-800 font-mono font-bold">X</span> לבין (3) <span class="text-amber-800 font-mono font-bold">¬X ∨ B</span> על הליטרל X מניבה את הפסוקית (6) <span class="text-emerald-800 font-mono font-bold">B</span>.
                                </p>
                            </div>

                            <!-- Card 2: Step 2 -->
                            <div class="bg-white border-2 ${resStep >= 2 ? 'border-rose-500 shadow-md' : 'border-slate-200 opacity-50'} rounded-2xl p-4 space-y-3 transition-all">
                                <div class="flex items-center justify-between text-rose-800 font-black">
                                    <span>צעד 2: סתירה סופית!</span>
                                    <span class="px-2 py-0.5 rounded bg-rose-100 text-[10px] border border-rose-200">Contradiction</span>
                                </div>
                                <div class="p-3 bg-rose-50 rounded-xl text-center text-sm font-black text-rose-900 border border-rose-200">
                                    ${resStep >= 2 ? '(7) □ (הפסוקית הריקה)' : 'ממתין...'}
                                </div>
                                <p class="text-[11px] font-sans text-slate-700 leading-relaxed">
                                    רזולוציה בין (6) <span class="text-emerald-800 font-mono font-bold">B</span> לבין (2) <span class="text-blue-800 font-mono font-bold">¬B</span> על הליטרל B מניבה את הפסוקית הריקה {}. הטענה ¬X הוכחה!
                                </p>
                            </div>
                        </div>

                        <!-- Linear & Unit Resolution Callout -->
                        <div class="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 text-xs md:text-sm text-slate-800 space-y-1.5 shadow-xs">
                            <span class="font-black text-emerald-950 text-sm block">איזו אסטרטגיית חיפוש יושמה כאן?</span>
                            <p class="leading-relaxed">
                                בהוכחה זו הופעלה <strong>Unit Resolution (רזולוציית יחידה)</strong> – בכל שלב צורפה פסוקית יחיד (Unit Clause): תחילה השאילתה $X$, לאחר מכן הנגזרת $B$, ולבסוף העובדה התצפיתית $\neg B$. יוריסטיקה זו מבטיחה צמצום מהיר של מרחב הפסוקיות ללא התפוצצות קומבינטורית!
                            </p>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 3: Soup Preferences CSP -->
                ${activeTab === 'soup_csp' ? `
                    <div class="space-y-4">
                        <div class="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
                            <div class="flex items-center justify-between">
                                <h4 class="text-sm font-black text-indigo-950">
                                    🍲 בעיית סיפוק אילוצים (CSP): מציאת הרכב המרק המספק את כל הסועדים
                                </h4>
                                <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 font-bold border border-indigo-200">עמוד 4 בקובץ הקורס</span>
                            </div>
                            <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                                לכל סועד דרישה לוגית על מרכיבי המרק (אטריות $N$, כופתאות $D$, ירקות $V$). הרכיבו את המרק ובדקו אילו תנאים מתקיימים!
                            </p>

                            <!-- Ingredient Toggles -->
                            <div class="grid grid-cols-3 gap-3">
                                <button onclick="window.sim72_toggleSoup('noodles')" class="p-3.5 rounded-xl border text-center transition-all ${soup.noodles ? 'bg-indigo-50 border-2 border-indigo-600 text-indigo-950 shadow-sm' : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'}">
                                    <div class="text-2xl mb-1">🍜</div>
                                    <div class="text-xs font-black">אטריות (Noodles - N)</div>
                                    <div class="text-[11px] mt-1 font-mono font-bold ${soup.noodles ? 'text-indigo-700' : 'text-slate-400'}">${soup.noodles ? 'קיים במרק (T)' : 'אין במרק (F)'}</div>
                                </button>
                                <button onclick="window.sim72_toggleSoup('dumplings')" class="p-3.5 rounded-xl border text-center transition-all ${soup.dumplings ? 'bg-indigo-50 border-2 border-indigo-600 text-indigo-950 shadow-sm' : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'}">
                                    <div class="text-2xl mb-1">🥟</div>
                                    <div class="text-xs font-black">כופתאות (Dumplings - D)</div>
                                    <div class="text-[11px] mt-1 font-mono font-bold ${soup.dumplings ? 'text-indigo-700' : 'text-slate-400'}">${soup.dumplings ? 'קיים במרק (T)' : 'אין במרק (F)'}</div>
                                </button>
                                <button onclick="window.sim72_toggleSoup('veggies')" class="p-3.5 rounded-xl border text-center transition-all ${soup.veggies ? 'bg-indigo-50 border-2 border-indigo-600 text-indigo-950 shadow-sm' : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'}">
                                    <div class="text-2xl mb-1">🥕</div>
                                    <div class="text-xs font-black">ירקות (Veggies - V)</div>
                                    <div class="text-[11px] mt-1 font-mono font-bold ${soup.veggies ? 'text-indigo-700' : 'text-slate-400'}">${soup.veggies ? 'קיים במרק (T)' : 'אין במרק (F)'}</div>
                                </button>
                            </div>

                            <!-- Satisfaction Table -->
                            <div class="bg-amber-50/90 p-4 rounded-xl border border-amber-200 space-y-2 text-xs">
                                <div class="font-black text-slate-900 border-b border-amber-200 pb-2 text-sm">בדיקת אילוצי הסועדים בהשמה הנוכחית:</div>
                                
                                <!-- Diner 1: Hila (N => D) -->
                                <div class="flex items-center justify-between p-2.5 rounded-lg border ${(!soup.noodles || soup.dumplings) ? 'bg-emerald-100/70 border-emerald-300 text-emerald-950 font-bold' : 'bg-rose-100/70 border-rose-300 text-rose-950 font-bold'}">
                                    <span>אילוץ הילה: "רוצה אטריות רק אם יש כופתאות" ($N \\Rightarrow D$)</span>
                                    <span class="font-black">${(!soup.noodles || soup.dumplings) ? '✅ מסופק' : '❌ הופר!'}</span>
                                </div>

                                <!-- Diner 2: Dan (D v V) -->
                                <div class="flex items-center justify-between p-2.5 rounded-lg border ${(soup.dumplings || soup.veggies) ? 'bg-emerald-100/70 border-emerald-300 text-emerald-950 font-bold' : 'bg-rose-100/70 border-rose-300 text-rose-950 font-bold'}">
                                    <span>אילוץ דן: "חייב שיהיו כופתאות או ירקות" ($D \\lor V$)</span>
                                    <span class="font-black">${(soup.dumplings || soup.veggies) ? '✅ מסופק' : '❌ הופר!'}</span>
                                </div>

                                <!-- Diner 3: Tamar (~(D ^ V)) -->
                                <div class="flex items-center justify-between p-2.5 rounded-lg border ${!(soup.dumplings && soup.veggies) ? 'bg-emerald-100/70 border-emerald-300 text-emerald-950 font-bold' : 'bg-rose-100/70 border-rose-300 text-rose-950 font-bold'}">
                                    <span>אילוץ תמר: "לא רוצה גם כופתאות וגם ירקות" ($\\neg(D \\land V)$)</span>
                                    <span class="font-black">${!(soup.dumplings && soup.veggies) ? '✅ מסופק' : '❌ הופר!'}</span>
                                </div>
                            </div>

                            <!-- Final CSP Evaluation -->
                            <div class="p-3.5 rounded-xl text-center text-xs md:text-sm font-black ${((!soup.noodles || soup.dumplings) && (soup.dumplings || soup.veggies) && !(soup.dumplings && soup.veggies)) ? 'bg-emerald-600 text-white shadow-md' : 'bg-rose-100 text-rose-900 border-2 border-rose-300'}">
                                ${((!soup.noodles || soup.dumplings) && (soup.dumplings || soup.veggies) && !(soup.dumplings && soup.veggies)) ? '🎉 הרכב המרק הנוכחי מספק את כל הסועדים בו-זמנית! (מודל ספיק ב-SAT)' : '⚠️ הרכב המרק אינו מספק לפחות אחד מהסועדים. שנו את המרכיבים למציאת השמה חוקית.'}
                            </div>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

        // Wire Tab Switchers
        document.getElementById('sim72-tab-grid')?.addEventListener('click', () => { activeTab = 'nuclear_grid'; renderUI(); });
        document.getElementById('sim72-tab-res')?.addEventListener('click', () => { activeTab = 'resolution_proof'; renderUI(); });
        document.getElementById('sim72-tab-soup')?.addEventListener('click', () => { activeTab = 'soup_csp'; renderUI(); });
    }

    window.sim72_toggleUranium = function () {
        uraniumInX = !uraniumInX;
        renderUI();
    };

    window.sim72_stepRes = function () {
        if (resStep < 2) {
            resStep++;
            renderUI();
        }
    };

    window.sim72_resetRes = function () {
        resStep = 0;
        renderUI();
    };

    window.sim72_toggleSoup = function (key) {
        soup[key] = !soup[key];
        renderUI();
    };

    renderUI();
};
