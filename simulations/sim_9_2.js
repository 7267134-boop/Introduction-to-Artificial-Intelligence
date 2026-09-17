/**
 * Simulation 9.2: מעבדת המרפאה הווירטואלית ותופעת ההסבר החלופי
 * Virtual Chest Clinic & Explaining Away Interactive Lab
 */
window.initSim9_2 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
    <div class="sim-wrapper flex flex-col h-full bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-900 rounded-3xl overflow-hidden font-sans border-2 border-slate-700/80 shadow-2xl select-none" dir="rtl">
        <!-- Header Bar -->
        <div class="flex flex-wrap items-center justify-between p-4 border-b border-amber-200/80 bg-amber-50/90 gap-3">
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-400 flex items-center justify-center font-bold text-sm">
                    9.2
                </div>
                <div>
                    <h4 class="font-black text-sm text-slate-900 flex items-center gap-2">
                        <span>מעבדת המרפאה הווירטואלית והסבר חלופי (Explaining Away)</span>
                        <span class="text-[10px] px-2 py-0.5 rounded-md bg-purple-900/60 text-purple-300 font-mono">Intercausal Reasoning</span>
                    </h4>
                    <p class="text-[11px] text-slate-700">התנהגות מבנה V במרפאה: אישוש מחלה B מסביר את הסימפטום ומפחית את הצורך במחלה A</p>
                </div>
            </div>
            <!-- Stage Buttons -->
            <div class="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl border border-slate-300 text-xs">
                <button id="btn-stage-baseline" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-purple-600 text-slate-900 shadow-sm cursor-pointer">
                    מצב בסיס (ללא ראיות)
                </button>
                <button id="btn-stage-symptom" class="px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer">
                    1. נצפה סימפטום S
                </button>
                <button id="btn-stage-explained" class="px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer">
                    2. אובחנה מחלה B
                </button>
            </div>
        </div>

        <!-- Main Workspace Grid -->
        <div class="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-y-auto">
            <!-- Left: Liquid Columns & Gauges (7 cols) -->
            <div class="lg:col-span-7 flex flex-col gap-4">
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-4">
                    <div class="flex items-center justify-between border-b border-amber-200/80 pb-2.5">
                        <span class="text-xs font-bold text-slate-200">מאזני הסתברות אינטראקטיביים (Probability Gauges)</span>
                        <span id="stage-desc-badge" class="text-[11px] font-mono text-purple-400 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800">
                            מצב התחלתי: א-פריורי
                        </span>
                    </div>

                    <!-- 3 Liquid Gauges -->
                    <div class="grid grid-cols-3 gap-4 py-2">
                        <!-- Gauge 1: Disease A -->
                        <div class="flex flex-col items-center gap-2 bg-white/90 p-3 rounded-xl border border-amber-200/80">
                            <span class="text-xs font-bold text-sky-950 font-bold">מחלה A</span>
                            <div class="relative w-16 h-48 bg-white/90 rounded-xl border-2 border-amber-200/80 overflow-hidden flex flex-col justify-end p-1">
                                <div id="gauge-fill-a" class="w-full bg-gradient-to-t from-blue-600 to-cyan-400 rounded-lg transition-all duration-700 shadow-lg" style="height: 19%;"></div>
                                <span id="gauge-text-a" class="absolute inset-0 flex items-center justify-center font-black text-sm text-slate-900 drop-shadow font-mono">
                                    19.0%
                                </span>
                            </div>
                            <span id="label-state-a" class="text-[10px] text-slate-700 text-center">פריורי $P(A)=0.19$</span>
                        </div>

                        <!-- Gauge 2: Symptom S (Collider) -->
                        <div class="flex flex-col items-center gap-2 bg-white/90 p-3 rounded-xl border border-amber-200/80">
                            <span class="text-xs font-bold text-amber-950 font-bold">סימפטום S</span>
                            <div class="relative w-16 h-48 bg-white/90 rounded-xl border-2 border-amber-200/80 overflow-hidden flex flex-col justify-end p-1">
                                <div id="gauge-fill-s" class="w-full bg-gradient-to-t from-amber-600 to-yellow-400 rounded-lg transition-all duration-700 shadow-lg" style="height: 48%;"></div>
                                <span id="gauge-text-s" class="absolute inset-0 flex items-center justify-center font-black text-sm text-slate-900 drop-shadow font-mono">
                                    48.5%
                                </span>
                            </div>
                            <span id="label-state-s" class="text-[10px] text-slate-700 text-center">הסתברות שולית $P(S)$</span>
                        </div>

                        <!-- Gauge 3: Disease B -->
                        <div class="flex flex-col items-center gap-2 bg-white/90 p-3 rounded-xl border border-amber-200/80">
                            <span class="text-xs font-bold text-purple-400">מחלה B</span>
                            <div class="relative w-16 h-48 bg-white/90 rounded-xl border-2 border-amber-200/80 overflow-hidden flex flex-col justify-end p-1">
                                <div id="gauge-fill-b" class="w-full bg-gradient-to-t from-purple-600 to-pink-500 rounded-lg transition-all duration-700 shadow-lg" style="height: 40%;"></div>
                                <span id="gauge-text-b" class="absolute inset-0 flex items-center justify-center font-black text-sm text-slate-900 drop-shadow font-mono">
                                    40.0%
                                </span>
                            </div>
                            <span id="label-state-b" class="text-[10px] text-slate-700 text-center">פריורי $P(B)=0.40$</span>
                        </div>
                    </div>

                    <!-- Step Derivation Box -->
                    <div id="derivation-box" class="p-3 bg-amber-50/80 rounded-xl border border-amber-200/80 text-xs text-slate-800 space-y-1 font-mono">
                        <span class="text-sky-950 font-bold font-bold block font-sans">חישוב שוליות א-פריורי (Marginalization):</span>
                        <div>$P(+a) = P(+a \\mid +g)P(+g) + P(+a \\mid -g)P(-g) = 1.0 \\times 0.1 + 0.1 \\times 0.9 = 0.19$</div>
                        <div class="text-slate-700 text-[11px] font-sans">שימו לב: $P(+a \\mid +b) = P(+a) = 0.19$ — לפני התצפית בסימפטום, שתי המחלות בלתי תלויות לחלוטין!</div>
                    </div>
                </div>
            </div>

            <!-- Right: Explaining Away Mechanism Analysis (5 cols) -->
            <div class="lg:col-span-5 flex flex-col gap-4">
                <!-- Insight Card -->
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-3">
                    <span class="text-xs font-bold text-purple-300 flex items-center gap-1.5 border-b border-amber-200/80 pb-2">
                        <span>ניתוח תופעת ה-Explaining Away</span>
                    </span>
                    <div id="explaining-insight" class="text-xs text-slate-800 leading-relaxed space-y-2">
                        <p><strong>מצב בסיס:</strong> שתי המחלות $A$ ו-$B$ אינן מקושרות ישירות ולא חולקות אב קדמון ($A \\perp B$). הידיעה על קיום מחלה $B$ אינה משנה כלל את הסיכוי למחלה $A$.</p>
                        <p class="text-slate-700 text-[11px]">לחצו על <strong>"1. נצפה סימפטום S"</strong> כדי לראות מה קורה כאשר נוצרת ראיה בצומת החוסם (Collider).</p>
                    </div>
                </div>

                <!-- Mathematical Breakdown Card -->
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-2.5">
                    <span class="text-xs font-bold text-slate-200 block">נוסחת ההסקה המדויקת של סעיף ד': $P(+a \\mid +s, +b)$</span>
                    <div class="p-3 bg-amber-50/80 rounded-lg font-mono text-xs text-cyan-300 space-y-1.5 leading-relaxed">
                        <div>$P(+a \\mid +s, +b) = \\frac{P(+a, +b, +s)}{P(+a, +b, +s) + P(-a, +b, +s)}$</div>
                        <div class="text-emerald-950 font-bold">$= \\frac{0.076}{0.076 + 0.2592} = \\frac{0.076}{0.3352} \\approx \\mathbf{0.2267}$</div>
                    </div>
                    <div class="p-2 bg-purple-950/40 border border-purple-900/50 rounded-lg text-[11px] text-purple-200 leading-normal">
                        <strong>שורה תחתונה:</strong> כאשר הסימפטום $S$ נצפה לבדו, ההסתברות למחלה $A$ זינקה. אולם ברגע שמחלה $B$ אומתה, ההסתברות של $A$ צנחה בחזרה ל-<strong>22.67%</strong>, כיוון שמחלה $B$ כבר "מסבירה" את הופעת הסימפטום במלואה!
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;

    // Elements
    const btnBaseline = document.getElementById('btn-stage-baseline');
    const btnSymptom = document.getElementById('btn-stage-symptom');
    const btnExplained = document.getElementById('btn-stage-explained');

    const badgeStage = document.getElementById('stage-desc-badge');
    const fillA = document.getElementById('gauge-fill-a');
    const fillS = document.getElementById('gauge-fill-s');
    const fillB = document.getElementById('gauge-fill-b');

    const textA = document.getElementById('gauge-text-a');
    const textS = document.getElementById('gauge-text-s');
    const textB = document.getElementById('gauge-text-b');

    const labelA = document.getElementById('label-state-a');
    const labelS = document.getElementById('label-state-s');
    const labelB = document.getElementById('label-state-b');

    const derivationBox = document.getElementById('derivation-box');
    const explainingInsight = document.getElementById('explaining-insight');

    function setStage(stage) {
        if (stage === 'baseline') {
            btnBaseline.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-purple-600 text-slate-900 shadow-sm cursor-pointer';
            btnSymptom.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            btnExplained.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';

            badgeStage.textContent = 'מצב התחלתי: א-פריורי';
            badgeStage.className = 'text-[11px] font-mono text-purple-400 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800';

            fillA.style.height = '19%';
            textA.textContent = '19.0%';
            labelA.textContent = 'פריורי P(A) = 0.19';

            fillS.style.height = '48.5%';
            textS.textContent = '48.5%';
            labelS.textContent = 'שולית P(S) = 0.485';

            fillB.style.height = '40%';
            textB.textContent = '40.0%';
            labelB.textContent = 'פריורי P(B) = 0.40';

            derivationBox.innerHTML = `
                <span class="text-sky-950 font-bold font-bold block font-sans">חישוב שוליות א-פריורי (Marginalization):</span>
                <div>$P(+a) = P(+a \\mid +g)P(+g) + P(+a \\mid -g)P(-g) = 1.0 \\times 0.1 + 0.1 \\times 0.9 = 0.19$</div>
                <div class="text-slate-700 text-[11px] font-sans">שימו לב: $P(+a \\mid +b) = P(+a) = 0.19$ — לפני התצפית בסימפטום, שתי המחלות בלתי תלויות לחלוטין!</div>
            `;

            explainingInsight.innerHTML = `
                <p><strong>מצב בסיס:</strong> שתי המחלות $A$ ו-$B$ אינן מקושרות ישירות ולא חולקות אב קדמון ($A \\perp B$). הידיעה על קיום מחלה $B$ אינה משנה כלל את הסיכוי למחלה $A$.</p>
                <p class="text-slate-700 text-[11px]">לחצו על <strong>"1. נצפה סימפטום S"</strong> כדי לראות מה קורה כאשר נוצרת ראיה בצומת החוסם (Collider).</p>
            `;
        } else if (stage === 'symptom') {
            btnBaseline.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            btnSymptom.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-amber-600 text-slate-900 shadow-sm cursor-pointer';
            btnExplained.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';

            badgeStage.textContent = 'שלב 1: ראיה נצפית S=true';
            badgeStage.className = 'text-[11px] font-mono text-amber-950 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800';

            fillA.style.height = '33.2%';
            textA.textContent = '33.2%';
            labelA.textContent = 'P(A | S) זינק מ-19%!';

            fillS.style.height = '100%';
            textS.textContent = '100%';
            labelS.textContent = 'ראיה ודאית (S=True)';

            fillB.style.height = '69.1%';
            textB.textContent = '69.1%';
            labelB.textContent = 'P(B | S) זינק מ-40%!';

            derivationBox.innerHTML = `
                <span class="text-amber-950 font-bold font-bold block font-sans">הסקה אבחנתית בעקבות סימפטום S:</span>
                <div>שתי המחלות מהוות הסברים אפשריים להופעת השיעול/הסימפטום.</div>
                <div class="text-emerald-950 font-bold">עקב כך, ההסתברות המעודכנת של שתי המחלות עולה משמעותית במקביל!</div>
            `;

            explainingInsight.innerHTML = `
                <p><strong>הסימפטום פועל כחוסם שנפתח:</strong> ברגע שהראיה $S=true$ ידועה, המסלול בין ההורים $A$ ו-$B$ נפתח לתקשורת הדדית.</p>
                <p>הסוכן עדיין אינו יודע מי גרם לסימפטום, ולכן הסבירות לשתי המחלות עלתה. כעת לחצו על <strong>"2. אובחנה מחלה B"</strong> כדי לראות את אפקט ה-Explaining Away בפעולה!</p>
            `;
        } else if (stage === 'explained') {
            btnBaseline.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            btnSymptom.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            btnExplained.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-emerald-600 text-slate-900 shadow-sm cursor-pointer';

            badgeStage.textContent = 'שלב 2: אפקט Explaining Away';
            badgeStage.className = 'text-[11px] font-mono text-emerald-950 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800';

            fillA.style.height = '22.7%';
            textA.textContent = '22.7%';
            labelA.textContent = 'צניחה חזרה ל-22.7%';

            fillS.style.height = '100%';
            textS.textContent = '100%';
            labelS.textContent = 'ראיה ודאית (S=True)';

            fillB.style.height = '100%';
            textB.textContent = '100%';
            labelB.textContent = 'אובחנה מחלה B בוודאות';

            derivationBox.innerHTML = `
                <span class="text-emerald-950 font-bold font-bold block font-sans">חישוב סעיף ד' מהבחינה:</span>
                <div>$P(+a \\mid +s, +b) = \\frac{P(+a, +b, +s)}{P(+a, +b, +s) + P(-a, +b, +s)} = \\frac{0.076}{0.076 + 0.2592} = \\mathbf{0.2267}$</div>
                <div class="text-slate-700 text-[11px] font-sans">ההסתברות צנחה מ-33.2% בחזרה ל-22.67%!</div>
            `;

            explainingInsight.innerHTML = `
                <p class="text-emerald-300 font-bold">אפקט ההסבר החלופי הושלם!</p>
                <p>ברגע שידוע בוודאות שלחולה יש מחלה $B$, מחלה זו "שואבת" את ההצדקה להסברת הסימפטום $S$, ומפחיתה דרמטית את הצורך להניח שגם מחלה $A$ קיימת.</p>
                <p class="text-slate-700 text-[11px]">ללא מודל בייסיאני, מערכות חוקים דטרמיניסטיות מתקשות לבצע קיזוז כה אלגנטי בין הסברים מתחרים.</p>
            `;
        }

        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise([container]).catch(e => console.error(e));
        }
    }

    btnBaseline.addEventListener('click', () => setStage('baseline'));
    btnSymptom.addEventListener('click', () => setStage('symptom'));
    btnExplained.addEventListener('click', () => setStage('explained'));

    setStage('baseline');
};
