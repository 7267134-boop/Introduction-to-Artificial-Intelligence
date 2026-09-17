/**
 * 20551 - מבוא לבינה מלאכותית | פרק 8: אי-ודאות ורשתות בייסיאניות
 * סימולציה 8.4: מעבדת d-separation ומסלולי Bayes-Ball
 * (d-Separation Engine & Bayes-Ball Simulator)
 * -----------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: מנוע 5 שלבי d-separation של גרף 7 המשתנים:
 *    - Ancestral Graph -> Moralize -> Disorient -> Delete Givens -> Read Answer.
 *    - ניתוח חי של כל 7 שאלות הבחינה המופיעות בקובץ!
 * 2. Mode 2: סימולטור כדור Bayes-Ball:
 *    - המחשת הכללים של מעבר וחסימת כדורים דרך Chain, Fork, ו-Collider.
 * 3. Mode 3: מעבדת בניית רשת ב-3 משתנים לפי יחסי תלות:
 *    - זנב-אל-זנב (Tail-to-Tail) מול ראש-אל-ראש (Head-to-Head / V-Structure).
 */

window.initSim8_4 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'd_sep_engine'; // 'd_sep_engine' | 'bayes_ball' | 'network_builder'
    let selectedPreset = 'q1'; // 'q1' to 'q7'
    let currentStep = 0; // 0 to 4 (5 stages)

    const presets = {
        q1: {
            title: 'שאלה 1: האם A ו-B בלתי תלויים מותנית בהינתן D ו-F?',
            vars: ['A', 'B'],
            givens: ['D', 'F'],
            ancestors: ['A', 'B', 'C', 'D', 'F'], // E and G pruned
            moralEdges: [['A', 'B']], // Parents of C married
            deleted: ['D', 'F'],
            remainingEdges: [['A', 'B'], ['A', 'C'], ['B', 'C']],
            pathExists: true,
            path: 'A - B (באמצעות קשת החיתון שנוצרה)',
            isIndependent: false,
            desc: 'C הוא אב קדמון של D. חיתון הורי C יצר קשת A-B. מחיקת D ו-F אינה מנתקת את הקשת A-B, ולכן הם אינם בלתי תלויים מותנית.'
        },
        q2: {
            title: 'שאלה 2: האם A ו-B בלתי תלויים שולית (Marginally Independent בהינתן ∅)?',
            vars: ['A', 'B'],
            givens: [],
            ancestors: ['A', 'B'], // C, D, E, F, G pruned!
            moralEdges: [],
            deleted: [],
            remainingEdges: [],
            pathExists: false,
            path: 'אין מסלול מחבר',
            isIndependent: true,
            desc: 'ללא Givens, גרף האבות מכיל רק את הצמתים A ו-B. אין להם ילד משותף שנשמר ולכן אין קשת חיתון. הם מנותקים לחלוטין!'
        },
        q3: {
            title: 'שאלה 3: האם A ו-B בלתי תלויים מותנית בהינתן C?',
            vars: ['A', 'B'],
            givens: ['C'],
            ancestors: ['A', 'B', 'C'],
            moralEdges: [['A', 'B']],
            deleted: ['C'],
            remainingEdges: [['A', 'B']],
            pathExists: true,
            path: 'A - B (קשת החיתון)',
            isIndependent: false,
            desc: 'C הוא ילד משותף. חיתון ההורים יוצר קשת A-B. מחיקת C משאירה את הקשת A-B פעילה. הם תלויים מותנית (Explaining Away)!'
        },
        q4: {
            title: 'שאלה 4: האם D ו-E בלתי תלויים מותנית בהינתן C?',
            vars: ['D', 'E'],
            givens: ['C'],
            ancestors: ['A', 'B', 'C', 'D', 'E'],
            moralEdges: [['A', 'B']],
            deleted: ['C'],
            remainingEdges: [['A', 'B'], ['A', 'D'], ['B', 'D']], // Note: C deleted disconnects D and E
            pathExists: false,
            path: 'אין מסלול מחבר (המסלול היחיד עבר דרך C ונמחק)',
            isIndependent: true,
            desc: 'C הוא המתווך היחיד (גורם משותף / Fork) בין D ל-E. מחיקת הראיה C חוסמת לחלוטין את זרימת המידע ביניהם!'
        },
        q5: {
            title: 'שאלה 5: האם D ו-E בלתי תלויים שולית (Marginally Independent)?',
            vars: ['D', 'E'],
            givens: [],
            ancestors: ['A', 'B', 'C', 'D', 'E'],
            moralEdges: [['A', 'B']],
            deleted: [],
            remainingEdges: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'D'], ['C', 'E']],
            pathExists: true,
            path: 'D - C - E',
            isIndependent: false,
            desc: 'ללא תצפית על C, המידע זורם באופן טבעי דרך המקור המשותף C: D - C - E. לכן הם תלויים שולית.'
        },
        q6: {
            title: 'שאלה 6: האם D ו-E בלתי תלויים מותנית בהינתן A ו-B?',
            vars: ['D', 'E'],
            givens: ['A', 'B'],
            ancestors: ['A', 'B', 'C', 'D', 'E'],
            moralEdges: [['A', 'B']],
            deleted: ['A', 'B'],
            remainingEdges: [['C', 'D'], ['C', 'E']],
            pathExists: true,
            path: 'D - C - E (C לא נמחק!)',
            isIndependent: false,
            desc: 'למרות שמחקנו את A ו-B, הצומת C לא נמחק! המסלול הישיר D - C - E נותר פתוח לחלוטין.'
        },
        q7: {
            title: 'שאלה 7: האם מתקיים השוויון P(D | C, E, G) = P(D | C)?',
            vars: ['D', 'G'],
            givens: ['C'],
            ancestors: ['A', 'B', 'C', 'D', 'F', 'G'],
            moralEdges: [['A', 'B']],
            deleted: ['C'],
            remainingEdges: [['D', 'F'], ['F', 'G']],
            pathExists: true,
            path: 'D - F - G (המסלול פתוח!)',
            isIndependent: false,
            desc: 'השוויון דורש ש-D יהיה בלתי תלוי ב-E וגם ב-G בהינתן C. אולם בין D ל-G קיים מסלול ישיר D - F - G שלא נחסם ע"י C. לכן השוויון אינו מתקיים!'
        }
    };

    function render() {
        const curPreset = presets[selectedPreset];

        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-900 rounded-3xl p-5 md:p-7 border-2 border-amber-200/90 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header & Navigation Tabs -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-5">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="p-1.5 rounded-lg bg-emerald-600/20 text-emerald-950 font-bold font-mono text-xs font-black">SIM 8.4</span>
                            <h3 class="text-base md:text-lg font-black text-slate-900">מעבדת d-separation ומסלולי Bayes-Ball</h3>
                        </div>
                        <p class="text-xs text-slate-700">פתרון שיטתי של אלגוריתם ההפרדה הכיוונית ואימות כל 7 שאלות התרגול של הקורס</p>
                    </div>

                    <div class="flex p-1 bg-stone-200/70 rounded-2xl border border-stone-300 self-start md:self-auto text-xs font-bold">
                        <button onclick="window.sim84_setTab('d_sep_engine')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'd_sep_engine' ? 'bg-emerald-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            🔍 5 שלבי d-separation
                        </button>
                        <button onclick="window.sim84_setTab('bayes_ball')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'bayes_ball' ? 'bg-blue-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            ⚽ חוקי כדור Bayes-Ball
                        </button>
                        <button onclick="window.sim84_setTab('network_builder')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'network_builder' ? 'bg-purple-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            🏗️ בניית רשת ב-3 משתנים
                        </button>
                    </div>
                </div>

                ${activeTab === 'd_sep_engine' ? renderDSepEngine(curPreset) : ''}
                ${activeTab === 'bayes_ball' ? renderBayesBall() : ''}
                ${activeTab === 'network_builder' ? renderNetworkBuilder() : ''}

                <!-- Pedagogical Rule Banner -->
                <div class="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/40 flex items-start gap-3 text-xs leading-relaxed text-emerald-200">
                    <span class="text-xl shrink-0 mt-0.5">💡</span>
                    <div>
                        <strong class="font-bold text-emerald-300 block mb-0.5">כלל הברזל של d-separation:</strong>
                        1. אם המשתנים מנותקים בגרף הסופי $\implies$ הם <strong>בלתי תלויים מותנית בהכרח</strong>!<br>
                        2. אם קיים מסלול מחבר $\implies$ הם <strong>אינם מובטחים להיות בלתי תלויים</strong> (עשויים להיות תלויים).
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise([container]).catch(e => console.error(e));
        }
    }

    function renderDSepEngine(curPreset) {
        const stepLabels = [
            '1. גרף אבות קדמונים (Ancestral)',
            '2. חיתון הורים (Moralize)',
            '3. ביטול כיווניות (Disorient)',
            '4. מחיקת Givens',
            '5. קריאת התשובה (Read Answer)'
        ];

        return `
            <div class="space-y-6">
                <!-- Preset Question Selector -->
                <div class="space-y-2">
                    <span class="text-xs font-bold text-slate-700 block">בחר שאלה לבדיקה מתוך 7 תרגילי הקורס:</span>
                    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
                        ${Object.entries(presets).map(([k, p]) => `
                            <button onclick="window.sim84_selectPreset('${k}')" class="p-2 rounded-xl border text-xs font-mono font-bold transition-all ${
                                selectedPreset === k ? 'bg-emerald-600 border-emerald-400 text-slate-900 shadow-md' : 'bg-amber-50/80 border-amber-200/80 text-slate-700 hover:bg-stone-100 hover:text-slate-900'
                            }">
                                ${k.toUpperCase()}: ${p.vars.join(' ⊥ ')} | ${p.givens.length > 0 ? p.givens.join(',') : '∅'}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <!-- Current Question Header & Step Controller -->
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div class="space-y-0.5">
                        <span class="text-xs font-bold text-emerald-950 font-bold">${curPreset.title}</span>
                        <div class="text-[11px] text-slate-700 font-mono">
                            נבדקים: <strong>[${curPreset.vars.join(', ')}]</strong> | נתונים (Givens): <strong>[${curPreset.givens.length > 0 ? curPreset.givens.join(', ') : 'קבוצה ריקה ∅'}]</strong>
                        </div>
                    </div>

                    <div class="flex items-center gap-2">
                        <button onclick="window.sim84_stepPrev()" ${currentStep === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-slate-700 text-slate-800 disabled:opacity-40 disabled:pointer-events-none text-xs font-bold">
                            → שלב קודם
                        </button>
                        <span class="px-2.5 py-1 rounded bg-white/90 border border-amber-200/80 text-xs font-mono text-slate-900">
                            שלב ${currentStep + 1} / 5
                        </span>
                        <button onclick="window.sim84_stepNext()" ${currentStep === 4 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-900 disabled:opacity-40 disabled:pointer-events-none text-xs font-bold shadow">
                            צעד הבא ←
                        </button>
                    </div>
                </div>

                <!-- Interactive Step Visualizer -->
                <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-4">
                    <div class="flex items-center justify-between border-b border-amber-200/80 pb-3">
                        <span class="font-bold text-sm text-slate-900">${stepLabels[currentStep]}</span>
                        <span class="text-xs font-mono px-2 py-0.5 rounded ${
                            curPreset.isIndependent ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
                        }">
                            תוצאה סופית: ${curPreset.isIndependent ? 'בלתי תלויים מותנית ✓' : 'תלויים (אינם מובטחים להיות בלתי תלויים) ✗'}
                        </span>
                    </div>

                    <!-- Visual Graph Canvas Representation -->
                    <div class="relative bg-white/90 border border-amber-200/80 rounded-2xl p-6 min-h-[220px] flex flex-col justify-between">
                        ${renderGraphStep(curPreset, currentStep)}
                    </div>

                    <!-- Step Explanation Box -->
                    <div class="p-3.5 rounded-xl bg-white/90 border border-amber-200/80 text-xs text-slate-800 leading-relaxed font-mono">
                        ${getStepExplanation(curPreset, currentStep)}
                    </div>
                </div>
            </div>
        `;
    }

    function renderGraphStep(preset, step) {
        // SVG Graph rendering of the 7-node network:
        // A -> C, B -> C
        // C -> D, C -> E
        // D -> F -> G
        return `
            <div class="w-full flex items-center justify-around text-xs font-mono py-2">
                <!-- Level 1: A and B -->
                <div class="flex flex-col items-center gap-1">
                    <div class="p-3 rounded-full border-2 ${getNodeClass('A', preset, step)}">A</div>
                    <span class="text-[10px] text-slate-500">שורש</span>
                </div>

                <!-- Bridge between A and B (Moral edge) -->
                <div class="text-amber-950 font-bold font-bold ${step >= 1 && preset.moralEdges.length > 0 ? 'opacity-100' : 'opacity-0'}">
                    ━━ חיתון ━━
                </div>

                <div class="flex flex-col items-center gap-1">
                    <div class="p-3 rounded-full border-2 ${getNodeClass('B', preset, step)}">B</div>
                    <span class="text-[10px] text-slate-500">שורש</span>
                </div>

                <div class="text-slate-600 font-bold">⟹</div>

                <!-- Level 2: C -->
                <div class="flex flex-col items-center gap-1">
                    <div class="p-3 rounded-full border-2 ${getNodeClass('C', preset, step)}">C</div>
                    <span class="text-[10px] text-slate-500">ילד משותף</span>
                </div>

                <div class="text-slate-600 font-bold">⟹</div>

                <!-- Level 3: D and E -->
                <div class="flex flex-col gap-4">
                    <div class="p-3 rounded-full border-2 ${getNodeClass('D', preset, step)}">D</div>
                    <div class="p-3 rounded-full border-2 ${getNodeClass('E', preset, step)}">E</div>
                </div>

                <div class="text-slate-600 font-bold">⟹</div>

                <!-- Level 4: F and G -->
                <div class="flex flex-col gap-4">
                    <div class="p-3 rounded-full border-2 ${getNodeClass('F', preset, step)}">F</div>
                    <div class="p-3 rounded-full border-2 ${getNodeClass('G', preset, step)}">G</div>
                </div>
            </div>
        `;
    }

    function getNodeClass(nodeName, preset, step) {
        // Check if pruned in Step 0
        if (step >= 0 && !preset.ancestors.includes(nodeName)) {
            return 'bg-amber-50/80 border-amber-200/80 text-slate-700 line-through opacity-30';
        }

        // Check if deleted in Step 3
        if (step >= 3 && preset.deleted.includes(nodeName)) {
            return 'bg-rose-950/60 border-rose-500 text-rose-300 line-through animate-pulse';
        }

        // Target tested variables
        if (preset.vars.includes(nodeName)) {
            return 'bg-blue-600 border-blue-400 text-slate-900 font-black shadow-lg shadow-blue-900/50';
        }

        // Givens
        if (preset.givens.includes(nodeName)) {
            return 'bg-amber-600 border-amber-400 text-slate-900 font-black';
        }

        return 'bg-stone-100 border-amber-200/80 text-slate-800';
    }

    function getStepExplanation(preset, step) {
        switch (step) {
            case 0:
                return `<strong>שלב 1 – גרף אבות קדמונים:</strong> שומרים רק את הנבדקים [${preset.vars}], ה-Givens [${preset.givens}], ואבותיהם הקדמונים. נשמרו הצמתים: {${preset.ancestors.join(', ')}}. שאר הצמתים נמחקו!`;
            case 1:
                return `<strong>שלב 2 – חיתון הורים (Moralize):</strong> לכל צומת עם 2 הורים ומעלה, מחברים את ההורים בקשת לא מכוונת. ${preset.moralEdges.length > 0 ? 'חיתנו את ההורים של C: נוספה קשת A - B!' : 'אין הורים משותפים שדורשים חיתון.'}`;
            case 2:
                return `<strong>שלב 3 – ביטול כיווניות (Disorient):</strong> כל החצים בגרף הופכים לקווים לא מכוונים (מרחב מרקוב בלתי מכוון).`;
            case 3:
                return `<strong>שלב 4 – מחיקת Givens:</strong> מוחקים את הצמתים הנתונים [${preset.deleted.join(', ')}] ואת כל הקשתות המחוברות אליהם מהגרף. הם משמשים כמחסומים.`;
            case 4:
                return `<strong>שלב 5 – קריאת התשובה:</strong> האם קיים מסלול מחבר בין ${preset.vars[0]} ל-${preset.vars[1]}? <strong>${preset.pathExists ? 'כן, קיים מסלול: ' + preset.path : 'לא, הצמתים מנותקים לחלוטין!'}</strong> ⟹ ${preset.desc}`;
            default:
                return '';
        }
    }

    function renderBayesBall() {
        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-2">
                    <span class="font-bold text-blue-300 block text-sm">⚽ אלגוריתם כדור בייס (Bayes-Ball Algorithm):</span>
                    <p class="text-slate-800">
                        שילוח כדור אנרגיה מצומת $X$ אל עבר $Y$. הכדור עובר או נחסם/קופץ חזרה בהתאם למבנה הצומת ולמצב העדות:
                    </p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                    <!-- Chain -->
                    <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2">
                        <span class="text-sky-950 font-bold font-bold block text-sm">1. שרשרת (Chain: X → Z → Y)</span>
                        <div class="p-2.5 rounded-lg bg-white/90 border border-amber-200/80 text-slate-800">
                            • אם Z לא נצפה: <strong>הכדור עובר חופשי ✓</strong><br>
                            • אם Z נצפה כעדות: <strong>הכדור נחסם ✗</strong>
                        </div>
                    </div>

                    <!-- Fork -->
                    <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2">
                        <span class="text-indigo-400 font-bold block text-sm">2. גורם משותף (Fork: X ← Z → Y)</span>
                        <div class="p-2.5 rounded-lg bg-white/90 border border-amber-200/80 text-slate-800">
                            • אם Z לא נצפה: <strong>הכדור עובר חופשי ✓</strong><br>
                            • אם Z נצפה כעדות: <strong>הכדור נחסם ✗</strong>
                        </div>
                    </div>

                    <!-- Collider -->
                    <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2">
                        <span class="text-amber-950 font-bold font-bold block text-sm">3. חוסם (Collider: X → Z ← Y)</span>
                        <div class="p-2.5 rounded-lg bg-white/90 border border-amber-200/80 text-slate-800">
                            • אם Z לא נצפה: <strong>הכדור נחסם וקופץ חזרה ✗</strong><br>
                            • אם Z או צאצאיו נצפו: <strong>הכדור עובר ✓</strong> (הסבר חלופי!)
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderNetworkBuilder() {
        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-2">
                    <span class="font-bold text-purple-300 block text-sm">🏗️ בניית רשת ב-3 משתנים לפי דרישות תלות:</span>
                    <p class="text-slate-800">
                        שני מבני היסוד המרכזיים המגדירים תלות ואי-תלות מותנית בין $A$ ו-$B$ באמצעות משתנה מתווך $C$:
                    </p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3">
                        <span class="text-sm font-bold text-sky-950 font-bold block">דרישה א': תלויים שולית, אך בלתי תלויים בהינתן C</span>
                        <div class="text-base text-slate-900 text-center py-4 bg-white/90 rounded-xl border border-amber-200/80 font-bold">
                            A ← C → B (זנב-אל-זנב / Tail-to-Tail)
                        </div>
                        <p class="text-slate-700 text-[11px] leading-relaxed">
                            C הוא מקור משותף. ללא ידיעת C, מידע זורם בין A ל-B. ברגע ש-C נתון, הוא חוסם את המסלול.
                        </p>
                    </div>

                    <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3">
                        <span class="text-sm font-bold text-amber-950 font-bold block">דרישה ב': בלתי תלויים שולית, אך תלויים בהינתן C</span>
                        <div class="text-base text-slate-900 text-center py-4 bg-white/90 rounded-xl border border-amber-200/80 font-bold">
                            A → C ← B (ראש-אל-ראש / Collider)
                        </div>
                        <p class="text-slate-700 text-[11px] leading-relaxed">
                            A ו-B הם סיבות שונות ל-C. ללא C הם מנותקים. ברגע ש-C ידוע, מתרחש Explaining Away והם הופכים לתלויים!
                        </p>
                    </div>
                </div>
            </div>
        `;
    }

    // Global Handlers
    window.sim84_setTab = function (tab) {
        activeTab = tab;
        render();
    };

    window.sim84_selectPreset = function (presetKey) {
        selectedPreset = presetKey;
        currentStep = 0;
        render();
    };

    window.sim84_stepNext = function () {
        if (currentStep < 4) {
            currentStep++;
            render();
        }
    };

    window.sim84_stepPrev = function () {
        if (currentStep > 0) {
            currentStep--;
            render();
        }
    };

    // Initial render
    render();
};

// Safe Auto-initialization pattern
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('sim-8-4-container')) {
            window.initSim8_4('sim-8-4-container');
        }
    });
} else {
    if (document.getElementById('sim-8-4-container')) {
        window.initSim8_4('sim-8-4-container');
    }
}
