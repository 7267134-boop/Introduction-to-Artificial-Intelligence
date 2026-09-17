/**
 * 20551 - מבוא לבינה מלאכותית | פרק 8: אי-ודאות ורשתות בייסיאניות
 * סימולציה 8.2: מעבדת חוק בייס, אבחון רפואי ומודל Naive Bayes
 * (Bayes Diagnostic Lab & Naive Bayes Simulator)
 * -----------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: סימולטור חוק בייס ומלכודת השיעור הבסיסי (Base Rate Fallacy & Bayes Rule):
 *    - חקירת דלקת קרום המוח וצוואר קשיח: P(M|S) = [P(S|M)*P(M)] / P(S).
 *    - המחשה מתוך אוכלוסייה של 100,000 איש המסבירה אינטואיטיבית מדוע הסיכוי למחלה נמוך למרות הסימפטום.
 * 2. Mode 2: מודל Naive Bayes רב-מאפייני:
 *    - הדגמת חישוב אבחנתי עם 4 סימפטומים (חום, כאב ראש, צוואר קשיח, עייפות) תחת הנחת אי-תלות מותנית.
 * 3. Mode 3: למידת פרמטרים – MLE מול החלקת לפלס / פריור Dirichlet:
 *    - הדגמת סכנת האפס המוחלט (Zero-Frequency Problem) וכיצד פסאודו-ספירה מצילה את המודל.
 */

window.initSim8_2 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'bayes_calc'; // 'bayes_calc' | 'naive_bayes' | 'mle_laplace'

    // State for Bayes Calculator
    let pDisease = 0.0001; // P(M) = 1 in 10,000
    let pSymptomGivenDisease = 0.8; // P(S|M) = 80%
    let pSymptomOverall = 0.1; // P(S) = 10%
    const populationSize = 100000;

    // State for Naive Bayes Symptoms
    let symptomsState = {
        stiffNeck: true,
        highFever: true,
        severeHeadache: false,
        photophobia: false
    };

    // State for Laplace Smoothing
    let sampleSize = 10;
    let observedCount = 0; // observed 0 occurrences of a rare symptom in 10 patients

    function render() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-900 rounded-3xl p-5 md:p-7 border-2 border-amber-200/90 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header & Navigation -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-5">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="p-1.5 rounded-lg bg-indigo-600/20 text-indigo-400 font-mono text-xs font-black">SIM 8.2</span>
                            <h3 class="text-base md:text-lg font-black text-slate-900">מעבדת חוק בייס ומודל Naive Bayes (Bayes Diagnostic Engine)</h3>
                        </div>
                        <p class="text-xs text-slate-700">היפוך הסתברויות מסיבתי לאבחנתי, התגברות על מלכודת שכיחות הבסיס ומודל בייס הנאיבי</p>
                    </div>

                    <div class="flex p-1 bg-stone-200/70 rounded-2xl border border-stone-300 self-start md:self-auto text-xs font-bold">
                        <button onclick="window.sim82_setTab('bayes_calc')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'bayes_calc' ? 'bg-indigo-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            ⚖️ חוק בייס ומלכודת הבסיס
                        </button>
                        <button onclick="window.sim82_setTab('naive_bayes')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'naive_bayes' ? 'bg-blue-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            🧬 מודל Naive Bayes רב-מאפייני
                        </button>
                        <button onclick="window.sim82_setTab('mle_laplace')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'mle_laplace' ? 'bg-purple-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            🛡️ MLE מול החלקת לפלס (Dirichlet)
                        </button>
                    </div>
                </div>

                ${activeTab === 'bayes_calc' ? renderBayesCalc() : ''}
                ${activeTab === 'naive_bayes' ? renderNaiveBayes() : ''}
                ${activeTab === 'mle_laplace' ? renderMleLaplace() : ''}

                <!-- Pedagogical Bottom Banner -->
                <div class="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/40 flex items-start gap-3 text-xs leading-relaxed text-indigo-200">
                    <span class="text-xl shrink-0 mt-0.5">🧠</span>
                    <div>
                        <strong class="font-bold text-indigo-300 block mb-0.5">התובנה המתמטית הקריטית – היפוך הסתברויות:</strong>
                        בבינה מלאכותית, קל למדוד ידע סיבתי במעבדה (כמה מהחולים בדלקת קרום המוח מפתחים צוואר קשיח - 80%). אך הרופא במיון זקוק לידע אבחנתי הפוך (כמה מאלה שצווארם קשיח חולים במחלה המסוכנת?). חוק בייס הוא הגשר המתמטי היחיד שמחבר ביניהם!
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise([container]).catch(e => console.error(e));
        }
    }

    function renderBayesCalc() {
        // Bayes Formula Calculation
        const pPosterior = (pSymptomGivenDisease * pDisease) / pSymptomOverall;
        const totalDiseased = populationSize * pDisease; // ~10 in 100,000
        const diseasedWithSymptom = totalDiseased * pSymptomGivenDisease; // ~8
        const totalWithSymptom = populationSize * pSymptomOverall; // ~10,000
        const healthyWithSymptom = totalWithSymptom - diseasedWithSymptom; // ~9,992

        return `
            <div class="space-y-6">
                <!-- Sliders & Inputs -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs">
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="font-bold text-slate-800">שכיחות המחלה P(M) [פריור]:</span>
                            <span class="font-mono font-bold text-indigo-400">${pDisease} (${(pDisease * 100).toFixed(3)}%)</span>
                        </div>
                        <input type="range" min="0.0001" max="0.01" step="0.0001" value="${pDisease}"
                            oninput="window.sim82_updateParams('pDisease', parseFloat(this.value))"
                            class="w-full accent-indigo-500 cursor-pointer">
                        <span class="text-[10px] text-slate-500">דלקת קרום המוח היא מחלה נדירה מאוד באוכלוסייה.</span>
                    </div>

                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="font-bold text-slate-800">רגישות P(S|M) [סיבתי]:</span>
                            <span class="font-mono font-bold text-emerald-950 font-bold">${(pSymptomGivenDisease * 100).toFixed(0)}%</span>
                        </div>
                        <input type="range" min="0.1" max="0.99" step="0.05" value="${pSymptomGivenDisease}"
                            oninput="window.sim82_updateParams('pSymptomGivenDisease', parseFloat(this.value))"
                            class="w-full accent-emerald-500 cursor-pointer">
                        <span class="text-[10px] text-slate-500">הסיכוי שחולה מאומת במחלה יסבול מצוואר קשיח.</span>
                    </div>

                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="font-bold text-slate-800">שכיחות הסימפטום P(S) [כללי]:</span>
                            <span class="font-mono font-bold text-amber-950 font-bold">${(pSymptomOverall * 100).toFixed(0)}%</span>
                        </div>
                        <input type="range" min="0.01" max="0.25" step="0.01" value="${pSymptomOverall}"
                            oninput="window.sim82_updateParams('pSymptomOverall', parseFloat(this.value))"
                            class="w-full accent-amber-500 cursor-pointer">
                        <span class="text-[10px] text-slate-500">אחוז האנשים באוכלוסייה שסובלים מצוואר קשיח (שריר תפוס וכו').</span>
                    </div>
                </div>

                <!-- Result Cards & Formula -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- The Formal Calculation Card -->
                    <div class="p-5 rounded-2xl bg-white/90 border border-amber-200/80 space-y-3">
                        <span class="text-xs font-bold text-sky-950 font-bold block">נוסחת חוק בייס (Bayes' Rule):</span>
                        <div class="text-sm font-mono text-slate-900">
                            $$P(M \\mid S) = \\frac{P(S \\mid M) \\cdot P(M)}{P(S)}$$
                        </div>
                        <div class="text-xs font-mono text-slate-800 bg-white/90 p-3 rounded-xl border border-amber-200/80 space-y-1">
                            <div>$$P(M \\mid S) = \\frac{${pSymptomGivenDisease} \\times ${pDisease}}{${pSymptomOverall}} = ${(pPosterior).toFixed(6)}$$</div>
                            <div class="text-emerald-950 font-bold font-bold text-sm pt-1">
                                סיכוי סופי לאבחון: ${(pPosterior * 100).toFixed(3)}% (פחות מ-0.1%!)
                            </div>
                        </div>
                    </div>

                    <!-- The 100,000 People Frequency Tree (Mental Model) -->
                    <div class="p-5 rounded-2xl bg-white/90 border border-amber-200/80 space-y-3">
                        <span class="text-xs font-bold text-amber-950 font-bold block">המחשה אינטואיטיבית: מתוך 100,000 נבדקים</span>
                        <div class="space-y-2 text-xs font-mono">
                            <div class="flex justify-between p-2 rounded-lg bg-white/90 border border-amber-200/80">
                                <span class="text-slate-700">כלל האנשים עם צוואר קשיח:</span>
                                <span class="text-amber-300 font-bold">${totalWithSymptom.toLocaleString()} איש</span>
                            </div>
                            <div class="flex justify-between p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300">
                                <span>מתוכם חולים אמיתיים במחלה:</span>
                                <span class="font-bold">${diseasedWithSymptom.toFixed(1)} איש</span>
                            </div>
                            <div class="flex justify-between p-2 rounded-lg bg-white/90 border border-amber-200/80 text-slate-700">
                                <span>מתוכם בריאים (רק שריר תפוס):</span>
                                <span class="text-slate-800">${healthyWithSymptom.toFixed(0)} איש</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderNaiveBayes() {
        // Base disease prior: Meningitis P(M) = 0.01, P(¬M) = 0.99
        const pM = 0.01;
        const pNotM = 0.99;

        // Conditional probabilities P(Symptom | Disease)
        const symptomProbs = {
            stiffNeck: { trueM: 0.80, falseM: 0.10, label: 'צוואר קשיח (Stiff Neck)' },
            highFever: { trueM: 0.90, falseM: 0.15, label: 'חום גבוה (High Fever)' },
            severeHeadache: { trueM: 0.75, falseM: 0.20, label: 'כאב ראש עז (Severe Headache)' },
            photophobia: { trueM: 0.65, falseM: 0.05, label: 'רגישות לאור (Photophobia)' }
        };

        // Compute naive product for M = true and M = false
        let prodM = pM;
        let prodNotM = pNotM;

        for (const [key, val] of Object.entries(symptomsState)) {
            const prob = symptomProbs[key];
            if (val) {
                prodM *= prob.trueM;
                prodNotM *= prob.falseM;
            } else {
                prodM *= (1 - prob.trueM);
                prodNotM *= (1 - prob.falseM);
            }
        }

        const alpha = 1 / (prodM + prodNotM);
        const normProbM = prodM * alpha;
        const normProbNotM = prodNotM * alpha;

        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-2">
                    <span class="font-bold text-blue-300 block text-sm">🧬 מודל Naive Bayes (בייס נאיבי רב-סימפטומי):</span>
                    <p class="text-slate-800">
                        הנחת היסוד של Naive Bayes: בהינתן הגורם (Cause = מחלה), כל הסימפטומים (Effects) הם <strong>בלתי תלויים מותנית</strong> זה בזה:
                        $$P(\\text{Disease}, E_1, \\dots, E_n) = P(\\text{Disease}) \\prod_{i=1}^n P(E_i \\mid \\text{Disease})$$
                    </p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- Symptoms Toggle Checklist -->
                    <div class="p-5 rounded-2xl bg-white/90 border border-amber-200/80 space-y-3">
                        <span class="text-xs font-bold text-slate-800 block">בחר סימפטומים שנצפו בחולה:</span>
                        <div class="space-y-2">
                            ${Object.entries(symptomProbs).map(([key, data]) => {
                                const isChecked = symptomsState[key];
                                return `
                                    <button onclick="window.sim82_toggleSymptom('${key}')" class="w-full p-3 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                                        isChecked ? 'bg-blue-600/20 border-blue-500 text-slate-900' : 'bg-white/90 border-amber-200/80 text-slate-700 hover:bg-stone-100'
                                    }">
                                        <span>${data.label}</span>
                                        <span class="px-2 py-0.5 rounded font-mono text-[10px] ${isChecked ? 'bg-blue-600 text-white font-black' : 'bg-stone-100 text-slate-500'}">
                                            ${isChecked ? 'נצפה ✓' : 'לא נצפה ✗'}
                                        </span>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Live Posterior Gauge -->
                    <div class="p-5 rounded-2xl bg-white/90 border border-amber-200/80 space-y-4 flex flex-col justify-between">
                        <div class="space-y-2">
                            <span class="text-xs font-bold text-slate-800 block">תוצאת ההסקה המנורמלת של Naive Bayes:</span>
                            <div class="text-2xl font-black text-slate-900 font-mono">
                                ${(normProbM * 100).toFixed(2)}% סיכוי לדלקת
                            </div>
                            <div class="h-3 rounded-full bg-white/90 border border-amber-200/80 overflow-hidden">
                                <div class="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500" style="width: ${normProbM * 100}%;"></div>
                            </div>
                        </div>

                        <div class="p-3 rounded-xl bg-white/90 border border-amber-200/80 space-y-1 text-xs font-mono">
                            <div class="flex justify-between text-slate-700">
                                <span>מכפלת מונה חולה (True):</span>
                                <span class="text-blue-300 font-bold">${prodM.toExponential(3)}</span>
                            </div>
                            <div class="flex justify-between text-slate-700">
                                <span>מכפלת מונה בריא (False):</span>
                                <span class="text-slate-800 font-bold">${prodNotM.toExponential(3)}</span>
                            </div>
                            <div class="flex justify-between text-emerald-950 font-bold pt-1 border-t border-amber-200/80 font-bold">
                                <span>פקטור נרמול אלפא (α):</span>
                                <span>${alpha.toExponential(3)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderMleLaplace() {
        const rawMleProb = observedCount / sampleSize;
        // Laplace smoothing: (count + 1) / (sampleSize + 2)
        const laplaceProb = (observedCount + 1) / (sampleSize + 2);

        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-2">
                    <span class="font-bold text-purple-300 block text-sm">🛡️ אמידת פרמטרים: MLE מול פריור Dirichlet והחלקת לפלס:</span>
                    <p class="text-slate-800">
                        באמידת נראות מרבית (MLE), אם מאורע לא נצפה במדגם הקטן ($count = 0$), הוא מקבל הסתברות $P = 0$.
                        התוצאה: במכפלת Naive Bayes, הכפל באפס <strong>משמיד ומאפס את כל שרשרת ההסתברות</strong>!
                        הפתרון: החלקת לפלס (Laplace Smoothing) המוסיפה פסאודו-ספירה (Pseudo-Count) חיובית.
                    </p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- Controls -->
                    <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-4">
                        <span class="text-xs font-bold text-slate-800 block">נתוני מדגם קליני קטן:</span>
                        <div class="space-y-2 text-xs">
                            <div class="flex justify-between">
                                <span class="text-slate-700">גודל המדגם הכולל ($N$):</span>
                                <span class="font-bold font-mono text-slate-900">${sampleSize} חולים</span>
                            </div>
                            <input type="range" min="5" max="50" step="5" value="${sampleSize}"
                                oninput="window.sim82_setMleParams(parseInt(this.value), ${observedCount})"
                                class="w-full accent-purple-500 cursor-pointer">

                            <div class="flex justify-between pt-2">
                                <span class="text-slate-700">מספר המופעים שנצפו ($c$):</span>
                                <span class="font-bold font-mono text-amber-950 font-bold">${observedCount} מופעים</span>
                            </div>
                            <div class="flex gap-2">
                                <button onclick="window.sim82_setMleParams(${sampleSize}, 0)" class="flex-1 py-1.5 rounded-lg border text-xs font-bold ${observedCount === 0 ? 'bg-rose-600 text-white font-black' : 'bg-white/90 text-slate-700'}">
                                    0 מופעים (תופעה נדירה!)
                                </button>
                                <button onclick="window.sim82_setMleParams(${sampleSize}, 1)" class="flex-1 py-1.5 rounded-lg border text-xs font-bold ${observedCount === 1 ? 'bg-purple-600 text-white font-black' : 'bg-white/90 text-slate-700'}">
                                    מופע 1
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Comparison Result -->
                    <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-4">
                        <span class="text-xs font-bold text-slate-800 block">השוואת תוצאות:</span>
                        <div class="space-y-3">
                            <div class="p-3 rounded-xl ${observedCount === 0 ? 'bg-rose-950/40 border border-rose-600 text-rose-200' : 'bg-white/90 text-slate-800'} text-xs font-mono space-y-1">
                                <div class="font-bold">1. אמידת נראות מרבית (MLE):</div>
                                <div>$$P_{MLE} = \\frac{c}{N} = \\frac{${observedCount}}{${sampleSize}} = ${rawMleProb.toFixed(3)}$$</div>
                                ${observedCount === 0 ? '<div class="text-[11px] text-rose-400 font-bold">⚠️ סכנה: הסתברות 0 תאפס כל מכפלת בייס!</div>' : ''}
                            </div>

                            <div class="p-3 rounded-xl bg-emerald-950/40 border border-emerald-600 text-emerald-200 text-xs font-mono space-y-1">
                                <div class="font-bold">2. החלקת לפלס / פריור Dirichlet (Laplace):</div>
                                <div>$$P_{\\text{Laplace}} = \\frac{c + 1}{N + 2} = \\frac{${observedCount} + 1}{${sampleSize} + 2} = ${laplaceProb.toFixed(3)}$$</div>
                                <div class="text-[11px] text-emerald-950 font-bold font-bold">✓ בטוח: מעניק ${(laplaceProb * 100).toFixed(1)}% ומגן מפני קריסת המכפלה!</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Global Handlers
    window.sim82_setTab = function (tab) {
        activeTab = tab;
        render();
    };

    window.sim82_updateParams = function (key, val) {
        if (key === 'pDisease') pDisease = val;
        if (key === 'pSymptomGivenDisease') pSymptomGivenDisease = val;
        if (key === 'pSymptomOverall') pSymptomOverall = val;
        render();
    };

    window.sim82_toggleSymptom = function (symKey) {
        symptomsState[symKey] = !symptomsState[symKey];
        render();
    };

    window.sim82_setMleParams = function (n, c) {
        sampleSize = n;
        observedCount = c;
        render();
    };

    // Initial render
    render();
};

// Safe Auto-initialization pattern
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('sim-8-2-container')) {
            window.initSim8_2('sim-8-2-container');
        }
    });
} else {
    if (document.getElementById('sim-8-2-container')) {
        window.initSim8_2('sim-8-2-container');
    }
}
