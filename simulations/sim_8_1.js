/**
 * 20551 - מבוא לבינה מלאכותית | פרק 8: אי-ודאות ורשתות בייסיאניות
 * סימולציה 8.1: מעבדת חיתוך ונרמול מרחב המדגם והתפלגות משותפת
 * (Sample Space Slicer & Probability Normalizer)
 * -----------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: מכונת חיתוך ונרמול עולם רופא השיניים (Dentist World Slicer):
 *    - 8 תאי מרחב המדגם של 3 משתנים בוליאניים: Cavity, Toothache, Catch.
 *    - הדמיה ויזואלית של חיתוך תאים (Slicing) לפי ראיה, חישוב סכום שולי (Marginalization),
 *      ונרמול באנימציה עם קבוע אלפא (Normalization Factor).
 * 2. Mode 2: מחשבון הסקה במנייה (Inference by Enumeration):
 *    - בחירת שאילתה וראיות, הצגת פירוק התאים וחישוב וקטור ההסתברות המנורמל בזמן אמת.
 * 3. Mode 3: מעבדת אקסיומות קולמוגורוב וקשרים לוגיים:
 *    - המחשת איחוד, חיתוך ושלילה של מאורעות עם וידוא חוקי ההסתברות הבסיסיים.
 */

window.initSim8_1 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeMode = 'slicer'; // 'slicer' | 'enumerator' | 'axioms'
    let currentEvidence = 'toothache'; // 'none' | 'toothache' | 'cavity' | 'catch' | 'toothache_catch' | 'cavity_or_toothache'
    let isNormalized = false;
    let autoRunTimer = null;

    // The Canonical Dentist World Joint Distribution (Russell & Norvig, Chapter 13)
    const jointData = [
        { cavity: true, toothache: true, catchVal: true, prob: 0.108, label: 'Cavity ∧ Toothache ∧ Catch' },
        { cavity: true, toothache: true, catchVal: false, prob: 0.012, label: 'Cavity ∧ Toothache ∧ ¬Catch' },
        { cavity: true, toothache: false, catchVal: true, prob: 0.072, label: 'Cavity ∧ ¬Toothache ∧ Catch' },
        { cavity: true, toothache: false, catchVal: false, prob: 0.008, label: 'Cavity ∧ ¬Toothache ∧ ¬Catch' },
        { cavity: false, toothache: true, catchVal: true, prob: 0.016, label: '¬Cavity ∧ Toothache ∧ Catch' },
        { cavity: false, toothache: true, catchVal: false, prob: 0.064, label: '¬Cavity ∧ Toothache ∧ ¬Catch' },
        { cavity: false, toothache: false, catchVal: true, prob: 0.144, label: '¬Cavity ∧ ¬Toothache ∧ Catch' },
        { cavity: false, toothache: false, catchVal: false, prob: 0.576, label: '¬Cavity ∧ ¬Toothache ∧ ¬Catch' }
    ];

    function isCellActive(cell, evid) {
        switch (evid) {
            case 'none': return true;
            case 'toothache': return cell.toothache === true;
            case 'not_toothache': return cell.toothache === false;
            case 'cavity': return cell.cavity === true;
            case 'catch': return cell.catchVal === true;
            case 'toothache_catch': return cell.toothache === true && cell.catchVal === true;
            case 'cavity_or_toothache': return cell.cavity === true || cell.toothache === true;
            default: return true;
        }
    }

    function render() {
        const activeCells = jointData.filter(c => isCellActive(c, currentEvidence));
        const sumActive = activeCells.reduce((acc, c) => acc + c.prob, 0);
        const alpha = sumActive > 0 ? (1 / sumActive) : 1;

        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-900 rounded-3xl p-5 md:p-7 border-2 border-amber-200/90 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header & Mode Tabs -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-5">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="p-1.5 rounded-lg bg-blue-600/20 text-sky-950 font-bold font-mono text-xs font-black">SIM 8.1</span>
                            <h3 class="text-base md:text-lg font-black text-slate-900">מעבדת חיתוך ונרמול מרחב המדגם (Dentist World & Normalization)</h3>
                        </div>
                        <p class="text-xs text-slate-700">המחשת התפלגות משותפת מלאה, סכימה שולית (Marginalization) ומכניקת הנרמול של חוק בייס</p>
                    </div>

                    <div class="flex p-1 bg-stone-200/70 rounded-2xl border border-stone-300 self-start md:self-auto text-xs font-bold">
                        <button onclick="window.sim81_setMode('slicer')" class="px-3 py-1.5 rounded-xl transition-all ${activeMode === 'slicer' ? 'bg-blue-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            ✂️ חיתוך ונרמול
                        </button>
                        <button onclick="window.sim81_setMode('enumerator')" class="px-3 py-1.5 rounded-xl transition-all ${activeMode === 'enumerator' ? 'bg-indigo-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            🧮 מחשבון הסקה במנייה
                        </button>
                        <button onclick="window.sim81_setMode('axioms')" class="px-3 py-1.5 rounded-xl transition-all ${activeMode === 'axioms' ? 'bg-emerald-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            📐 אקסיומות קולמוגורוב
                        </button>
                    </div>
                </div>

                ${activeMode === 'slicer' ? renderSlicerMode(activeCells, sumActive, alpha) : ''}
                ${activeMode === 'enumerator' ? renderEnumeratorMode() : ''}
                ${activeMode === 'axioms' ? renderAxiomsMode() : ''}

                <!-- Pedagogical Live Insight Footer -->
                <div class="p-4 rounded-2xl bg-blue-950/40 border border-blue-800/40 flex items-start gap-3 text-xs leading-relaxed text-blue-200">
                    <span class="text-xl shrink-0 mt-0.5">💡</span>
                    <div>
                        <strong class="font-bold text-blue-300 block mb-0.5">תובנה פדגוגית מרכזית – מהות הנרמול ההסתברותי:</strong>
                        ${getPedagogicalNote(currentEvidence, isNormalized, sumActive, alpha)}
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise([container]).catch(e => console.error(e));
        }
    }

    function renderSlicerMode(activeCells, sumActive, alpha) {
        return `
            <div class="space-y-6">
                <!-- Control Panel: Choose Evidence -->
                <div class="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white/90 border border-amber-200/80">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-bold text-slate-800">בחר ראיה / תצפית:</span>
                        <button onclick="window.sim81_setEvidence('none')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentEvidence === 'none' ? 'bg-slate-700 text-slate-900 border border-slate-500' : 'bg-stone-100/60 text-slate-700 hover:bg-stone-100'}">
                            ללא ראיות ($P(\\Omega)=1$)
                        </button>
                        <button onclick="window.sim81_setEvidence('toothache')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentEvidence === 'toothache' ? 'bg-blue-600 text-white font-black shadow-md' : 'bg-stone-100/60 text-slate-700 hover:bg-stone-100'}">
                            כאב שיניים (Toothache)
                        </button>
                        <button onclick="window.sim81_setEvidence('cavity')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentEvidence === 'cavity' ? 'bg-indigo-600 text-white font-black shadow-md' : 'bg-stone-100/60 text-slate-700 hover:bg-stone-100'}">
                            חור בשן (Cavity)
                        </button>
                        <button onclick="window.sim81_setEvidence('toothache_catch')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentEvidence === 'toothache_catch' ? 'bg-purple-600 text-white font-black shadow-md' : 'bg-stone-100/60 text-slate-700 hover:bg-stone-100'}">
                            כאב שיניים ∧ מכשיר נתקע
                        </button>
                        <button onclick="window.sim81_setEvidence('cavity_or_toothache')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentEvidence === 'cavity_or_toothache' ? 'bg-amber-600 text-white font-black shadow-md' : 'bg-stone-100/60 text-slate-700 hover:bg-stone-100'}">
                            חור בשן ∨ כאב שיניים
                        </button>
                    </div>

                    <div class="flex items-center gap-2">
                        <button onclick="window.sim81_toggleNormalize()" class="px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${isNormalized ? 'bg-emerald-600 hover:bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-950/50' : 'bg-stone-100 hover:bg-slate-700 text-slate-800 border border-amber-200/80'}">
                            <span>${isNormalized ? '✓ מנורמל ב-α' : '⚡ בצע נרמול (×α)'}</span>
                        </button>
                        <button onclick="window.sim81_autoDemo()" class="px-3 py-2 rounded-xl text-xs font-bold bg-blue-900/40 hover:bg-blue-800/60 text-blue-300 border border-blue-700/50 transition-all">
                            ▶ הרצה מודרכת
                        </button>
                        <button onclick="window.sim81_reset()" class="p-2 rounded-xl text-xs font-bold bg-stone-100 hover:bg-slate-700 text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200 transition-all" title="איפוס">
                            ↺
                        </button>
                    </div>
                </div>

                <!-- Live Metrics Summary Bar -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div class="p-3.5 rounded-2xl bg-white/90 border border-amber-200/80 space-y-1">
                        <span class="text-slate-700 block text-[11px]">תאים פעילים (בעולם הראיה)</span>
                        <div class="text-lg font-black text-slate-900 font-mono">${activeCells.length} / 8</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-white/90 border border-amber-200/80 space-y-1">
                        <span class="text-slate-700 block text-[11px]">סכום שולי של הראיה P(Evidence)</span>
                        <div class="text-lg font-black text-sky-950 font-bold font-mono">${sumActive.toFixed(3)}</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-white/90 border border-amber-200/80 space-y-1">
                        <span class="text-slate-700 block text-[11px]">קבוע נרמול אלפא (α = 1 / Σ)</span>
                        <div class="text-lg font-black text-amber-950 font-bold font-mono">${alpha.toFixed(2)}</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-white/90 border border-amber-200/80 space-y-1">
                        <span class="text-slate-700 block text-[11px]">סך ההסתברות הכוללת בעולם</span>
                        <div class="text-lg font-black ${isNormalized ? 'text-emerald-950 font-bold font-black' : 'text-slate-800'} font-mono">
                            ${isNormalized ? '1.000 (100%)' : sumActive.toFixed(3) + ' (' + (sumActive * 100).toFixed(1) + '%)'}
                        </div>
                    </div>
                </div>

                <!-- 8-Cell Joint Grid Display -->
                <div class="space-y-3">
                    <div class="flex items-center justify-between">
                        <h4 class="text-xs md:text-sm font-black text-slate-800 flex items-center gap-2">
                            <span>📊</span>
                            <span>מטריצת התפלגות משותפת מלאה של 8 העולמות האפשריים:</span>
                        </h4>
                        <span class="text-[11px] text-slate-700 font-mono">
                            ${isNormalized ? 'ערכים מוכפלים ב-α (נפח מנורמל)' : 'הסתברויות גולמיות P(ω)'}
                        </span>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        ${jointData.map(cell => {
                            const active = isCellActive(cell, currentEvidence);
                            const displayProb = isNormalized && active ? (cell.prob * alpha) : cell.prob;
                            const barPercent = Math.min(100, Math.max(2, (displayProb / (isNormalized ? 1 : 0.576)) * 100));

                            return `
                                <div class="relative overflow-hidden rounded-2xl border transition-all duration-300 p-3.5 flex flex-col justify-between ${
                                    active 
                                        ? (isNormalized ? 'bg-emerald-950/20 border-emerald-500/60 shadow-lg shadow-emerald-950/40' : 'bg-white/90 border-blue-500/60 shadow-md')
                                        : 'bg-white/90 border-amber-200/80/40 opacity-25 grayscale'
                                }">
                                    <div class="space-y-1">
                                        <div class="flex items-center justify-between">
                                            <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold ${cell.cavity ? 'bg-indigo-900/60 text-indigo-300' : 'bg-stone-100 text-slate-700'}">
                                                ${cell.cavity ? 'Cavity' : '¬Cavity'}
                                            </span>
                                            <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold ${cell.toothache ? 'bg-blue-900/60 text-blue-300' : 'bg-stone-100 text-slate-700'}">
                                                ${cell.toothache ? 'Toothache' : '¬Toothache'}
                                            </span>
                                        </div>
                                        <div class="text-[11px] font-mono font-bold ${cell.catchVal ? 'text-amber-300' : 'text-slate-500'}">
                                            ${cell.catchVal ? '✓ Catch = true' : '✗ Catch = false'}
                                        </div>
                                    </div>

                                    <div class="mt-4 space-y-1.5">
                                        <div class="flex items-baseline justify-between">
                                            <span class="text-xs text-slate-700 font-mono">P:</span>
                                            <span class="text-sm font-black font-mono ${active ? (isNormalized ? 'text-emerald-950 font-bold' : 'text-blue-300') : 'text-slate-600'}">
                                                ${displayProb.toFixed(3)}
                                            </span>
                                        </div>
                                        <!-- Visual Volume Bar -->
                                        <div class="h-2 rounded-full bg-white/90 overflow-hidden border border-amber-200/80">
                                            <div class="h-full rounded-full transition-all duration-500 ${
                                                active ? (isNormalized ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-blue-600 to-indigo-500') : 'bg-stone-100'
                                            }" style="width: ${active ? barPercent : 0}%;"></div>
                                        </div>
                                        <div class="text-[10px] text-right ${active ? 'text-slate-700' : 'text-rose-500/70 line-through'}">
                                            ${active ? (isNormalized ? (displayProb * 100).toFixed(1) + '% מתוך הראיה' : (cell.prob * 100).toFixed(1) + '% ממרחב המדגם') : 'נחתך החוצה ✕'}
                                        </div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>

                <!-- Mathematical Slicing & Normalization Step Breakdown -->
                <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3">
                    <h4 class="text-xs md:text-sm font-black text-slate-900 flex items-center gap-2">
                        <span>🔬</span>
                        <span>שלבי החישוב המתמטי (Inference by Slicing & Normalization):</span>
                    </h4>
                    <div class="space-y-2 text-xs text-slate-800 font-mono leading-relaxed">
                        <div class="p-2.5 rounded-xl bg-white/90 border border-amber-200/80">
                            <strong>1. שלב החיתוך (Slicing):</strong> שומרים רק את נקודות המדגם שמקיימות את הראיה <span class="text-sky-950 font-bold font-bold">${currentEvidence}</span>. נותרו <span class="text-emerald-950 font-bold font-bold">${activeCells.length}</span> תאים מתוך 8.
                        </div>
                        <div class="p-2.5 rounded-xl bg-white/90 border border-amber-200/80">
                            <strong>2. חישוב הסכום השולי (Marginalization):</strong> 
                            $$P(\\text{Evidence}) = \\sum_{\\omega \\in E} P(\\omega) = ${activeCells.map(c => c.prob).join(' + ')} = ${sumActive.toFixed(3)}$$
                        </div>
                        <div class="p-2.5 rounded-xl bg-white/90 border border-amber-200/80">
                            <strong>3. חישוב קבוע הנרמול (Normalization Constant):</strong>
                            $$\\alpha = \\frac{1}{P(\\text{Evidence})} = \\frac{1}{${sumActive.toFixed(3)}} = ${alpha.toFixed(3)}$$
                        </div>
                        <div class="p-2.5 rounded-xl bg-white/90 border border-amber-200/80">
                            <strong>4. ההתפלגות המותנית המנורמלת $\\mathbf{P}(\\text{Cavity} \\mid \\text{Evidence})$:</strong>
                            ${calculateConditionalCavity(activeCells, alpha)}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function calculateConditionalCavity(activeCells, alpha) {
        const cavTrueSum = activeCells.filter(c => c.cavity === true).reduce((acc, c) => acc + c.prob, 0);
        const cavFalseSum = activeCells.filter(c => c.cavity === false).reduce((acc, c) => acc + c.prob, 0);

        const cavTrueNorm = (cavTrueSum * alpha).toFixed(3);
        const cavFalseNorm = (cavFalseSum * alpha).toFixed(3);

        return `$$\\mathbf{P}(\\text{Cavity} \\mid \\text{Evidence}) = \\alpha \\langle ${cavTrueSum.toFixed(3)}, ${cavFalseSum.toFixed(3)} \\rangle = \\langle ${cavTrueNorm}, ${cavFalseNorm} \\rangle$$`;
    }

    function renderEnumeratorMode() {
        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2 text-xs">
                    <span class="font-bold text-indigo-300 block text-sm">🧮 מחשבון הסקה במנייה (Inference by Enumeration):</span>
                    <p class="text-slate-800">
                        בהינתן התפלגות משותפת מלאה, ניתן לענות על כל שאילתה הסתברותית באמצעות סכימה (Marginalization) ונרמול (Normalization).
                    </p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <!-- Preset Query 1 -->
                    <div class="p-4 rounded-2xl bg-white/90 border border-amber-200/80 space-y-3">
                        <span class="text-xs font-bold text-sky-950 font-bold block">שאילתה 1: הסתברות מותנית אבחנתית</span>
                        <div class="text-sm font-black text-slate-900 font-mono">$P(\\text{Cavity} \\mid \\text{toothache})$</div>
                        <p class="text-[11px] text-slate-700">מה ההסתברות שיש חור בשן לחולה שמתלונן על כאב שיניים?</p>
                        <div class="p-2.5 rounded-xl bg-white/90 text-xs font-mono text-emerald-300 border border-amber-200/80">
                            תוצאה: <strong>0.600 (60%)</strong>
                        </div>
                    </div>

                    <!-- Preset Query 2 -->
                    <div class="p-4 rounded-2xl bg-white/90 border border-amber-200/80 space-y-3">
                        <span class="text-xs font-bold text-indigo-400 block">שאילתה 2: שלילת מחלה בהינתן סימפטום</span>
                        <div class="text-sm font-black text-slate-900 font-mono">$P(\\neg \\text{Cavity} \\mid \\text{toothache})$</div>
                        <p class="text-[11px] text-slate-700">מה ההסתברות שאין חור למרות שיש כאב (למשל בעיית חניכיים)?</p>
                        <div class="p-2.5 rounded-xl bg-white/90 text-xs font-mono text-blue-300 border border-amber-200/80">
                            תוצאה: <strong>0.400 (40%)</strong>
                        </div>
                    </div>

                    <!-- Preset Query 3 -->
                    <div class="p-4 rounded-2xl bg-white/90 border border-amber-200/80 space-y-3">
                        <span class="text-xs font-bold text-amber-950 font-bold block">שאילתה 3: שתי ראיות מצטברות</span>
                        <div class="text-sm font-black text-slate-900 font-mono">$P(\\text{Cavity} \\mid \\text{toothache} \\land \\text{catch})$</div>
                        <p class="text-[11px] text-slate-700">גם כאב שיניים וגם מכשיר הבדיקה נתקע בשן!</p>
                        <div class="p-2.5 rounded-xl bg-white/90 text-xs font-mono text-amber-300 border border-amber-200/80">
                            תוצאה: <strong>0.871 (87.1%)</strong>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderAxiomsMode() {
        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2 text-xs">
                    <span class="font-bold text-emerald-300 block text-sm">📐 שלוש אקסיומות קולמוגורוב (Kolmogorov Axioms):</span>
                    <p class="text-slate-800">כל מודל הסתברותי חוקי חייב לקיים שלוש אקסיומות יסוד אלו:</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div class="p-4 rounded-2xl bg-amber-50/80 border border-emerald-900/50 space-y-2">
                        <span class="font-black text-emerald-950 font-bold block text-sm">אקסיומה 1: אי-שליליות</span>
                        <div class="font-mono font-bold text-slate-900 text-base">$$0 \\le P(\\omega) \\le 1$$</div>
                        <p class="text-slate-700">כל הסתברות היא מספר ממשי חיובי או אפס, שאינו עולה על 1.</p>
                    </div>

                    <div class="p-4 rounded-2xl bg-amber-50/80 border border-blue-900/50 space-y-2">
                        <span class="font-black text-sky-950 font-bold block text-sm">אקסיומה 2: שלמות מרחב המדגם</span>
                        <div class="font-mono font-bold text-slate-900 text-base">$$\\sum_{\\omega \\in \\Omega} P(\\omega) = 1$$</div>
                        <p class="text-slate-700">ההסתברות שאירוע כלשהו מתוך מרחב המדגם יתרחש היא ודאית (100%).</p>
                    </div>

                    <div class="p-4 rounded-2xl bg-amber-50/80 border border-purple-900/50 space-y-2">
                        <span class="font-black text-purple-400 block text-sm">אקסיומה 3: אדיטיביות</span>
                        <div class="font-mono font-bold text-slate-900 text-base">$$P(A \\lor B) = P(A) + P(B)$$</div>
                        <p class="text-slate-700">עבור מאורעות זרים ($A \\cap B = \\emptyset$). אם אינם זרים: מקזזים את החיתוך $P(A \\cap B)$.</p>
                    </div>
                </div>
            </div>
        `;
    }

    function getPedagogicalNote(evid, norm, sum, alpha) {
        if (!norm) {
            return `כאשר מתקבלת ראיה (כגון כאב שיניים), מרחב המדגם מצטמצם מ-1.000 לסכום התאים הפעילים בלבד: <strong>${sum.toFixed(3)}</strong>. כעת ההסתברויות אינן מסתכמות ל-1! לכן נדרש פקטור נרמול. לחצו על '⚡ בצע נרמול' כדי למתוח את המרחב חזרה ל-100%.`;
        } else {
            return `לאחר הכפלה ב-<strong>α = ${alpha.toFixed(2)}</strong>, קיבלנו עולם שלם ומנורמל (סכום = 1.000). כעת ההסתברות לחור בשן בהינתן כאב שיניים היא <strong>60%</strong> (לעומת 10% פריורי בלבד). חוק בייס מבצע בדיוק את פעולת החיתוך והנרמול הזו!`;
        }
    }

    // Global Event Handlers attached to window
    window.sim81_setMode = function (mode) {
        activeMode = mode;
        render();
    };

    window.sim81_setEvidence = function (evid) {
        currentEvidence = evid;
        isNormalized = false;
        render();
    };

    window.sim81_toggleNormalize = function () {
        isNormalized = !isNormalized;
        render();
    };

    window.sim81_autoDemo = function () {
        const flow = ['none', 'toothache', 'cavity', 'toothache_catch', 'cavity_or_toothache'];
        let idx = 0;
        isNormalized = false;
        render();

        if (autoRunTimer) clearInterval(autoRunTimer);
        autoRunTimer = setInterval(() => {
            idx++;
            if (idx >= flow.length) {
                clearInterval(autoRunTimer);
                autoRunTimer = null;
                isNormalized = true;
                currentEvidence = 'toothache';
                render();
                return;
            }
            currentEvidence = flow[idx];
            isNormalized = (idx % 2 === 1);
            render();
        }, 1500);
    };

    window.sim81_reset = function () {
        if (autoRunTimer) clearInterval(autoRunTimer);
        currentEvidence = 'none';
        isNormalized = false;
        render();
    };

    // Initial render
    render();
};

// Safe Auto-initialization pattern
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('sim-8-1-container')) {
            window.initSim8_1('sim-8-1-container');
        }
    });
} else {
    if (document.getElementById('sim-8-1-container')) {
        window.initSim8_1('sim-8-1-container');
    }
}
