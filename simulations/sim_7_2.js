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
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">☢️</span>
                            <h3 class="text-xl font-black text-stone-900">עולם הסוכן הגרעיני וחידת המתקן</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-950 font-bold border border-amber-500/30">תרגול מודרך מקיף</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            מידול עולם סוכן בסריג 2x2, אילוצי חיישנים פיזיקליים, והוכחת היעדר אורניום ברזולוציה.
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim72-tab-grid" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'nuclear_grid' ? 'bg-amber-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🗺️ סריג המתקן 2x2
                        </button>
                        <button id="sim72-tab-res" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'resolution_proof' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            ⚡ הוכחת הרזולוציה (~X)
                        </button>
                        <button id="sim72-tab-soup" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'soup_csp' ? 'bg-indigo-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🍲 חידת המרק (CSP)
                        </button>
                    </div>
                </div>

                <!-- Tab 1: Nuclear Grid -->
                ${activeTab === 'nuclear_grid' ? `
                    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        <!-- Left: Visual Grid (7 cols) -->
                        <div class="md:col-span-7 bg-white/90 p-6 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col items-center justify-center relative">
                            <div class="text-xs font-bold text-stone-600 mb-4 flex items-center justify-between w-full px-2">
                                <span>מתקן גרעיני (מבט על)</span>
                                <span class="text-emerald-950 font-bold font-mono">הסוכן מוצב בחדר [0,0]</span>
                            </div>

                            <!-- 2x2 Grid Container -->
                            <div class="grid grid-cols-2 grid-rows-2 w-72 h-72 relative border-4 border-amber-200/80 bg-amber-50/90 rounded-xl overflow-hidden shadow-2xl">
                                <!-- Top-Left [0,1] -->
                                <div class="border-b-2 border-r-2 border-amber-200/80 p-3 flex flex-col justify-between bg-amber-50/80 relative">
                                    <span class="text-[10px] font-mono text-slate-500">[0,1] חדר צפון-מערב</span>
                                    <div class="text-center text-slate-600 text-xs">ריק</div>
                                </div>

                                <!-- Top-Right [1,1] -->
                                <div class="border-b-2 border-amber-200/80 p-3 flex flex-col justify-between bg-amber-50/80 relative">
                                    <span class="text-[10px] font-mono text-slate-500">[1,1] חדר צפון-מזרח</span>
                                    <div class="text-center text-slate-600 text-xs">ריק</div>
                                </div>

                                <!-- Bottom-Left [0,0] Agent Location -->
                                <div class="border-r-2 border-amber-200/80 p-3 flex flex-col justify-between bg-blue-950/30 relative">
                                    <div class="flex items-center justify-between">
                                        <span class="text-[10px] font-mono text-blue-400 font-bold">[0,0] הסוכן כאן</span>
                                        <span class="text-xl animate-pulse">🕵️‍♂️</span>
                                    </div>
                                    <div class="text-[11px] text-blue-300 font-bold bg-blue-900/40 p-1 rounded text-center">
                                        תפיסה: אין זוהר
                                    </div>
                                </div>

                                <!-- Bottom-Right [1,0] Target Room X -->
                                <div class="p-3 flex flex-col justify-between transition-all relative ${uraniumInX ? 'bg-amber-950/60 shadow-inner' : 'bg-amber-50/80'}">
                                    <div class="flex items-center justify-between">
                                        <span class="text-[10px] font-mono text-amber-950 font-bold font-bold">[1,0] חדר ימני-תחתון (X)</span>
                                        ${uraniumInX ? '<span class="text-2xl animate-bounce">☢️</span>' : '<span class="text-xs text-slate-500">נקי מאורניום</span>'}
                                    </div>
                                    <div class="text-center font-black text-xs ${uraniumInX ? 'text-amber-950 font-bold bg-amber-900/40' : 'text-emerald-950 font-bold bg-emerald-950/40'} p-1 rounded">
                                        ${uraniumInX ? 'אורניום פעיל (X=True)' : 'בטוח! ¬X הוכח'}
                                    </div>
                                </div>

                                <!-- Wall Overlays -->
                                <!-- Wall A: Between [0,0] and [0,1] -->
                                <div class="absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-2.5 z-10 transition-all flex items-center justify-center ${agentSeesGlow ? 'bg-cyan-400 shadow-[0_0_15px_#22d3ee]' : 'bg-slate-600'}">
                                    <span class="text-[9px] font-black px-1 rounded bg-amber-100/90 text-stone-700">קיר A</span>
                                </div>

                                <!-- Wall B: Between [0,0] and [1,0] -->
                                <div class="absolute left-1/2 top-1/2 w-2.5 h-1/2 -translate-x-1/2 z-10 transition-all flex items-center justify-center ${uraniumInX ? 'bg-amber-400 shadow-[0_0_20px_#f59e0b] animate-pulse' : 'bg-slate-600'}">
                                    <span class="text-[9px] font-black px-1 rounded bg-amber-100/90 text-stone-700 rotate-90">קיר B</span>
                                </div>

                                <!-- Wall C: Between [1,0] and [1,1] -->
                                <div class="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-2.5 z-10 transition-all flex items-center justify-center ${uraniumInX ? 'bg-amber-400 shadow-[0_0_20px_#f59e0b] animate-pulse' : 'bg-slate-600'}">
                                    <span class="text-[9px] font-black px-1 rounded bg-amber-100/90 text-stone-700">קיר C</span>
                                </div>
                            </div>

                            <div class="flex items-center gap-3 mt-4">
                                <button onclick="window.sim72_toggleUranium()" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${uraniumInX ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold'}">
                                    ${uraniumInX ? '🗑️ הסר אורניום מחדר X' : '🧪 הנח אורניום בחדר X (ניסוי מחשבתי)'}
                                </button>
                            </div>
                        </div>

                        <!-- Right: Live Knowledge Base (5 cols) -->
                        <div class="md:col-span-5 bg-white/90 p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
                            <h4 class="text-xs font-black text-amber-950 font-bold flex items-center justify-between border-b border-amber-200/80 pb-2">
                                <span>🧠 בסיס הידע של הסוכן (KB)</span>
                                <span class="text-[10px] text-slate-500 font-mono">4 עובדות יסוד</span>
                            </h4>

                            <div class="space-y-2 font-mono text-xs">
                                <div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-between">
                                    <span class="text-blue-300 font-bold">(1) ¬A</span>
                                    <span class="text-[10px] text-stone-600">חיישן: קיר A אינו זוהר</span>
                                </div>
                                <div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-between">
                                    <span class="text-blue-300 font-bold">(2) ¬B</span>
                                    <span class="text-[10px] text-stone-600">חיישן: קיר B אינו זוהר</span>
                                </div>
                                <div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-between">
                                    <span class="text-amber-950 font-bold font-bold">(3) ¬X ∨ B</span>
                                    <span class="text-[10px] text-stone-600">חוק פיזיקלי: X ⇒ B</span>
                                </div>
                                <div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-between">
                                    <span class="text-amber-950 font-bold font-bold">(4) ¬X ∨ C</span>
                                    <span class="text-[10px] text-stone-600">חוק פיזיקלי: X ⇒ C</span>
                                </div>
                            </div>

                            <!-- Deduction Status -->
                            <div class="p-3.5 rounded-xl ${uraniumInX ? 'bg-rose-950/40 border border-rose-800 text-rose-950 font-bold' : 'bg-emerald-950/40 border border-emerald-800 text-emerald-950 font-bold'} text-xs space-y-1">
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
                        <div class="flex items-center justify-between bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs">
                            <div>
                                <span class="text-xs text-stone-600 font-bold">יעד ההוכחה:</span>
                                <div class="text-sm font-black text-white">
                                    להוכיח שאין אורניום בחדר הימני התחתון: <span class="text-emerald-950 font-bold font-mono">KB ⊨ ¬X</span>
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <button onclick="window.sim72_stepRes()" ${resStep >= 2 ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 disabled:pointer-events-none text-white shadow-lg">
                                    ⚡ צעד רזולוציה הבא (${resStep}/2)
                                </button>
                                <button onclick="window.sim72_resetRes()" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold">
                                    🔄 איפוס
                                </button>
                            </div>
                        </div>

                        <!-- Step-by-Step Proof Cards -->
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                            <!-- Card 0: Assumption -->
                            <div class="bg-white/90 border border-blue-600/50 rounded-2xl p-4 space-y-3">
                                <div class="flex items-center justify-between text-blue-400 font-bold">
                                    <span>שלב 0: שלילת הטענה</span>
                                    <span class="px-2 py-0.5 rounded bg-blue-900/40 text-[10px]">Refutation</span>
                                </div>
                                <div class="p-3 bg-amber-50/90 rounded-xl text-center text-sm font-black text-amber-950 font-bold border border-amber-200/80">
                                    (5) X
                                </div>
                                <p class="text-[11px] font-sans text-stone-700">
                                    אנו מניחים בשלילה שיש אורניום בחדר הימני התחתון, ומוסיפים את הפסוקית (5) לבסיס הידע.
                                </p>
                            </div>

                            <!-- Card 1: Step 1 -->
                            <div class="bg-white/90 border ${resStep >= 1 ? 'border-emerald-500/60' : 'border-amber-200/80 opacity-40'} rounded-2xl p-4 space-y-3 transition-all">
                                <div class="flex items-center justify-between text-emerald-950 font-bold font-bold">
                                    <span>צעד 1: ביטול X / ¬X</span>
                                    <span class="px-2 py-0.5 rounded bg-emerald-900/40 text-[10px]">Resolvent 1</span>
                                </div>
                                <div class="p-3 bg-amber-50/90 rounded-xl text-center text-sm font-black text-emerald-950 font-bold border border-amber-200/80">
                                    ${resStep >= 1 ? '(6) B' : 'ממתין...'}
                                </div>
                                <p class="text-[11px] font-sans text-stone-700">
                                    רזולוציה בין (5) <span class="text-amber-950 font-bold font-mono">X</span> לבין (3) <span class="text-amber-950 font-bold font-mono">¬X ∨ B</span> על הליטרל X מניבה את הפסוקית (6) <span class="text-emerald-950 font-bold font-mono">B</span>.
                                </p>
                            </div>

                            <!-- Card 2: Step 2 -->
                            <div class="bg-white/90 border ${resStep >= 2 ? 'border-rose-500 shadow-lg shadow-rose-950/50' : 'border-amber-200/80 opacity-40'} rounded-2xl p-4 space-y-3 transition-all">
                                <div class="flex items-center justify-between text-rose-950 font-bold font-bold">
                                    <span>צעד 2: סתירה סופית!</span>
                                    <span class="px-2 py-0.5 rounded bg-rose-900/40 text-[10px]">Contradiction</span>
                                </div>
                                <div class="p-3 bg-amber-50/90 rounded-xl text-center text-sm font-black text-rose-950 font-bold border border-amber-200/80">
                                    ${resStep >= 2 ? '(7) □ (הפסוקית הריקה)' : 'ממתין...'}
                                </div>
                                <p class="text-[11px] font-sans text-stone-700">
                                    רזולוציה בין (6) <span class="text-emerald-950 font-bold font-mono">B</span> לבין (2) <span class="text-blue-300 font-mono">¬B</span> על הליטרל B מניבה את הפסוקית הריקה {}. הטענה ¬X הוכחה!
                                </p>
                            </div>
                        </div>

                        <!-- Linear & Unit Resolution Callout -->
                        <div class="bg-gradient-to-r from-emerald-950/30 via-slate-900 to-blue-950/30 border border-emerald-900/40 rounded-2xl p-4 text-xs text-stone-700 space-y-1">
                            <span class="font-black text-emerald-950 font-bold">איזו אסטרטגיית חיפוש יושמה כאן?</span>
                            <p>
                                בהוכחה זו הופעלה <strong>Unit Resolution (רזולוציית יחידה)</strong> – בכל שלב צורפה פסוקית יחיד (Unit Clause): תחילה השאילתה $X$, לאחר מכן הנגזרת $B$, ולבסוף העובדה התצפיתית $\neg B$. יוריסטיקה זו מבטיחה צמצום מהיר של מרחב הפסוקיות ללא התפוצצות קומבינטורית!
                            </p>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 3: Soup Preferences CSP -->
                ${activeTab === 'soup_csp' ? `
                    <div class="space-y-4">
                        <div class="bg-white/90 p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
                            <div class="flex items-center justify-between">
                                <h4 class="text-xs font-black text-indigo-400">
                                    🍲 בעיית סיפוק אילוצים (CSP): מציאת הרכב המרק המספק את כל הסועדים
                                </h4>
                                <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-900/40 text-indigo-300 font-bold">עמוד 4 בקובץ הקורס</span>
                            </div>
                            <p class="text-xs text-stone-700">
                                לכל סועד דרישה לוגית על מרכיבי המרק (אטריות $N$, כופתאות $D$, ירקות $V$). הרכיבו את המרק ובדקו אילו תנאים מתקיימים!
                            </p>

                            <!-- Ingredient Toggles -->
                            <div class="grid grid-cols-3 gap-3">
                                <button onclick="window.sim72_toggleSoup('noodles')" class="p-3 rounded-xl border text-center transition-all ${soup.noodles ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200' : 'bg-stone-100 border-stone-300 text-stone-500'}">
                                    <div class="text-xl mb-1">🍜</div>
                                    <div class="text-xs font-bold">אטריות (Noodles - N)</div>
                                    <div class="text-[10px] mt-1 font-mono">${soup.noodles ? 'קיים במרק (T)' : 'אין במרק (F)'}</div>
                                </button>
                                <button onclick="window.sim72_toggleSoup('dumplings')" class="p-3 rounded-xl border text-center transition-all ${soup.dumplings ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200' : 'bg-stone-100 border-stone-300 text-stone-500'}">
                                    <div class="text-xl mb-1">🥟</div>
                                    <div class="text-xs font-bold">כופתאות (Dumplings - D)</div>
                                    <div class="text-[10px] mt-1 font-mono">${soup.dumplings ? 'קיים במרק (T)' : 'אין במרק (F)'}</div>
                                </button>
                                <button onclick="window.sim72_toggleSoup('veggies')" class="p-3 rounded-xl border text-center transition-all ${soup.veggies ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200' : 'bg-stone-100 border-stone-300 text-stone-500'}">
                                    <div class="text-xl mb-1">🥕</div>
                                    <div class="text-xs font-bold">ירקות (Veggies - V)</div>
                                    <div class="text-[10px] mt-1 font-mono">${soup.veggies ? 'קיים במרק (T)' : 'אין במרק (F)'}</div>
                                </button>
                            </div>

                            <!-- Satisfaction Table -->
                            <div class="bg-amber-50/70 p-4 rounded-xl border border-amber-200/80 shadow-xs space-y-2 text-xs">
                                <div class="font-bold text-stone-700 border-b border-amber-200/80 pb-2">בדיקת אילוצי הסועדים בהשמה הנוכחית:</div>
                                
                                <!-- Diner 1: Hila (N => D) -->
                                <div class="flex items-center justify-between p-2 rounded-lg ${(!soup.noodles || soup.dumplings) ? 'bg-emerald-950/30 text-emerald-950 font-bold' : 'bg-rose-950/30 text-rose-950 font-bold'}">
                                    <span>אילוץ הילה: "רוצה אטריות רק אם יש כופתאות" ($N \\Rightarrow D$)</span>
                                    <span class="font-bold">${(!soup.noodles || soup.dumplings) ? '✅ מסופק' : '❌ הופר!'}</span>
                                </div>

                                <!-- Diner 2: Dan (D v V) -->
                                <div class="flex items-center justify-between p-2 rounded-lg ${(soup.dumplings || soup.veggies) ? 'bg-emerald-950/30 text-emerald-950 font-bold' : 'bg-rose-950/30 text-rose-950 font-bold'}">
                                    <span>אילוץ דן: "חייב שיהיו כופתאות או ירקות" ($D \\lor V$)</span>
                                    <span class="font-bold">${(soup.dumplings || soup.veggies) ? '✅ מסופק' : '❌ הופר!'}</span>
                                </div>

                                <!-- Diner 3: Tamar (~(D ^ V)) -->
                                <div class="flex items-center justify-between p-2 rounded-lg ${!(soup.dumplings && soup.veggies) ? 'bg-emerald-950/30 text-emerald-950 font-bold' : 'bg-rose-950/30 text-rose-950 font-bold'}">
                                    <span>אילוץ תמר: "לא רוצה גם כופתאות וגם ירקות" ($\\neg(D \\land V)$)</span>
                                    <span class="font-bold">${!(soup.dumplings && soup.veggies) ? '✅ מסופק' : '❌ הופר!'}</span>
                                </div>
                            </div>

                            <!-- Final CSP Evaluation -->
                            <div class="p-3.5 rounded-xl text-center text-xs font-black ${((!soup.noodles || soup.dumplings) && (soup.dumplings || soup.veggies) && !(soup.dumplings && soup.veggies)) ? 'bg-emerald-600 text-white shadow-lg' : 'bg-rose-950/50 text-rose-950 font-bold border border-rose-800'}">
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
