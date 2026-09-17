/**
 * 20551 - מבוא לבינה מלאכותית | פרק 8: אי-ודאות ורשתות בייסיאניות
 * סימולציה 8.3: רשת הפריצה והאזעקה של פרל – מאזניים של "הסבר חלופי"
 * (Pearl's Burglary Net & Explaining Away Simulator)
 * -----------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: מאזני Explaining Away אינטראקטיביים:
 *    - הדגמת התנהגות מבנה V (חוסם / Collider): B -> A <- E.
 *    - כאשר נשמעת אזעקה, ההסתברות לפריצה מזנקת. ברגע שמאמתים רעידת אדמה ברדיו,
 *      רעידת האדמה "מספקת הסבר" לאזעקה וסבירות הפריצה צונחת!
 * 2. Mode 2: מחשבון סמנטיקה גלובלית (Full Joint Probabilities):
 *    - חישוב מדויק של מכפלת ה-CPTs עבור כל קומבינציית עולם (כולל דוגמת השקף: j ^ m ^ a ^ ¬b ^ ¬e).
 * 3. Mode 3: זיהוי שמיכת מרקוב (Markov Blanket Visualizer):
 *    - בידוד צומת והדגשת הוריו, ילדיו והורי ילדיו המשותפים.
 */

window.initSim8_3 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'explaining_away'; // 'explaining_away' | 'joint_calc' | 'markov_blanket'

    // Explaining away state
    let stateAlarm = false;
    let stateEarthquake = false;

    // Full joint state selector (5 variables)
    let jointState = {
        b: false,
        e: false,
        a: true,
        j: true,
        m: true
    };

    // Markov blanket focus node
    let focusedNode = 'Alarm'; // 'Burglary' | 'Earthquake' | 'Alarm' | 'JohnCalls' | 'MaryCalls'

    function calculateExplainingAway() {
        // CPT parameters
        const pB = 0.001;
        const pE = 0.002;

        // P(A | B, E)
        const pA_given_B_E = 0.95;
        const pA_given_B_notE = 0.94;
        const pA_given_notB_E = 0.29;
        const pA_given_notB_notE = 0.001;

        if (!stateAlarm) {
            // No alarm observed: prior probabilities
            return {
                probBurglary: pB,
                probEarthquake: stateEarthquake ? 1.0 : pE,
                probAlarm: (pB * pA_given_B_notE + pE * pA_given_notB_E + pA_given_notB_notE),
                statusText: 'מצב שגרה: ללא אזעקה, פריצה היא מאורע נדיר ביותר (0.1%).'
            };
        }

        // Alarm IS observed (A = true)
        if (!stateEarthquake) {
            // P(B | A) calculation
            const pA_and_B = pB * (pE * pA_given_B_E + (1 - pE) * pA_given_B_notE);
            const pA_and_notB = (1 - pB) * (pE * pA_given_notB_E + (1 - pE) * pA_given_notB_notE);
            const pA = pA_and_B + pA_and_notB;
            const pB_given_A = pA_and_B / pA;

            return {
                probBurglary: pB_given_A, // ~37.4%
                probEarthquake: 0.002 * (0.29 / pA),
                probAlarm: 1.0,
                statusText: '⚠️ האזעקה הופעלה! ההסתברות לפריצה זינקה פי 370 ל-37.4%!'
            };
        } else {
            // Both Alarm = true AND Earthquake = true
            // P(B | A, E)
            const pA_and_B_given_E = pB * pA_given_B_E;
            const pA_and_notB_given_E = (1 - pB) * pA_given_notB_E;
            const pA_given_E = pA_and_B_given_E + pA_and_notB_given_E;
            const pB_given_A_E = pA_and_B_given_E / pA_given_E;

            return {
                probBurglary: pB_given_A_E, // ~0.33%
                probEarthquake: 1.0,
                probAlarm: 1.0,
                statusText: '🎯 רעידת האדמה אוששה ברדיו! היא מספקת "הסבר חלופי" (Explaining Away) לאזעקה, וסבירות הפריצה צונחת חזרה ל-0.3%!'
            };
        }
    }

    function render() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-900 rounded-3xl p-5 md:p-7 border-2 border-amber-200/90 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header & Tabs -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-5">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="p-1.5 rounded-lg bg-amber-600/20 text-amber-950 font-bold font-mono text-xs font-black">SIM 8.3</span>
                            <h3 class="text-base md:text-lg font-black text-slate-900">רשת האזעקה של פרל – מאזניים של "הסבר חלופי" (Burglary Net)</h3>
                        </div>
                        <p class="text-xs text-slate-700">חקר התנהגות רשתות בייסיאניות, תחרות בין סיבות ואי-תלות מותנית דרך שמיכת מרקוב</p>
                    </div>

                    <div class="flex p-1 bg-stone-200/70 rounded-2xl border border-stone-300 self-start md:self-auto text-xs font-bold">
                        <button onclick="window.sim83_setTab('explaining_away')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'explaining_away' ? 'bg-amber-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            ⚖️ הסבר חלופי (Explaining Away)
                        </button>
                        <button onclick="window.sim83_setTab('joint_calc')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'joint_calc' ? 'bg-blue-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            🧮 סמנטיקה גלובלית
                        </button>
                        <button onclick="window.sim83_setTab('markov_blanket')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'markov_blanket' ? 'bg-emerald-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            🛡️ שמיכת מרקוב (Markov Blanket)
                        </button>
                    </div>
                </div>

                ${activeTab === 'explaining_away' ? renderExplainingAway() : ''}
                ${activeTab === 'joint_calc' ? renderJointCalc() : ''}
                ${activeTab === 'markov_blanket' ? renderMarkovBlanket() : ''}

                <!-- Pedagogical Note -->
                <div class="p-4 rounded-2xl bg-amber-950/40 border border-amber-800/40 flex items-start gap-3 text-xs leading-relaxed text-amber-950 font-bold">
                    <span class="text-xl shrink-0 mt-0.5">🔔</span>
                    <div>
                        <strong class="font-bold text-amber-300 block mb-0.5">מדוע פריצה ורעידת אדמה הופכות לתלויות כשיש אזעקה?</strong>
                        במצב רגיל, פריצה ורעידת אדמה בלתי תלויות לחלוטין ($B \\perp E$). אך ברגע שנודע שהאזעקה פעלה (צומת חוסם / Collider משותף), שתיהן מתחרות על ההסבר לתופעה. אימות סיבה אחת שואב את התמיכה בקיומה של הסיבה האחרת!
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise([container]).catch(e => console.error(e));
        }
    }

    function renderExplainingAway() {
        const res = calculateExplainingAway();
        const burgPercent = (res.probBurglary * 100).toFixed(1);
        const eqPercent = (res.probEarthquake * 100).toFixed(1);

        return `
            <div class="space-y-6">
                <!-- Action Controls -->
                <div class="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80">
                    <div class="flex items-center gap-2">
                        <span class="text-xs font-bold text-slate-800">תצפיות פעילות:</span>
                        <button onclick="window.sim83_toggleAlarm()" class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                            stateAlarm ? 'bg-rose-600 text-white font-black shadow-lg shadow-rose-950/50' : 'bg-stone-100 text-slate-700 hover:bg-slate-700'
                        }">
                            <span>🚨</span>
                            <span>${stateAlarm ? 'תצפית: האזעקה פעלה (A = true)' : 'הפעל אזעקה (A = true)'}</span>
                        </button>
                        <button onclick="window.sim83_toggleEarthquake()" ${!stateAlarm ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                            stateEarthquake ? 'bg-amber-600 text-white font-black shadow-lg shadow-amber-950/50' : 'bg-stone-100 text-slate-700 hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none'
                        }">
                            <span>📻</span>
                            <span>${stateEarthquake ? 'דיווח ברדיו: רעידת אדמה! (E = true)' : 'הוסף דיווח רדיו על רעידת אדמה (E = true)'}</span>
                        </button>
                    </div>

                    <button onclick="window.sim83_resetExplaining()" class="px-3 py-2 rounded-xl text-xs font-bold bg-stone-100 hover:bg-slate-700 text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200 transition-all">
                        ↺ איפוס תצפיות
                    </button>
                </div>

                <!-- Live Balance Tubes Diagram -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- Burglary Tube Card -->
                    <div class="p-5 rounded-2xl bg-white/90 border ${stateAlarm && !stateEarthquake ? 'border-rose-500 shadow-xl shadow-rose-950/40' : 'border-amber-200/80'} space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <span>🥷</span>
                                <span>הסתברות לפריצה P(Burglary)</span>
                            </span>
                            <span class="text-xl font-black font-mono ${stateAlarm && !stateEarthquake ? 'text-rose-400 animate-pulse' : 'text-slate-700'}">
                                ${burgPercent}%
                            </span>
                        </div>
                        <div class="h-4 rounded-full bg-white/90 border border-amber-200/80 overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-700 ${
                                stateAlarm && !stateEarthquake ? 'bg-gradient-to-r from-rose-600 to-rose-400' : 'bg-slate-700'
                            }" style="width: ${Math.max(2, burgPercent)}%;"></div>
                        </div>
                        <div class="text-[11px] text-slate-700 flex justify-between">
                            <span>פריור טבעי: 0.1%</span>
                            <span>ערך מחושב: ${(res.probBurglary).toFixed(4)}</span>
                        </div>
                    </div>

                    <!-- Earthquake Tube Card -->
                    <div class="p-5 rounded-2xl bg-white/90 border ${stateEarthquake ? 'border-amber-500 shadow-xl shadow-amber-950/40' : 'border-amber-200/80'} space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <span>🌍</span>
                                <span>הסתברות לרעידת אדמה P(Earthquake)</span>
                            </span>
                            <span class="text-xl font-black font-mono ${stateEarthquake ? 'text-amber-950 font-bold' : 'text-slate-700'}">
                                ${eqPercent}%
                            </span>
                        </div>
                        <div class="h-4 rounded-full bg-white/90 border border-amber-200/80 overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-700 ${
                                stateEarthquake ? 'bg-gradient-to-r from-amber-600 to-amber-400' : 'bg-slate-700'
                            }" style="width: ${Math.max(2, eqPercent)}%;"></div>
                        </div>
                        <div class="text-[11px] text-slate-700 flex justify-between">
                            <span>פריור טבעי: 0.2%</span>
                            <span>ערך מחושב: ${(res.probEarthquake).toFixed(4)}</span>
                        </div>
                    </div>
                </div>

                <!-- Status Banner -->
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs font-mono text-slate-900">
                    ${res.statusText}
                </div>
            </div>
        `;
    }

    function renderJointCalc() {
        // CPT parameters
        const pB = jointState.b ? 0.001 : 0.999;
        const pE = jointState.e ? 0.002 : 0.998;

        // P(A | B, E) table
        let pA;
        if (jointState.b && jointState.e) pA = jointState.a ? 0.95 : 0.05;
        else if (jointState.b && !jointState.e) pA = jointState.a ? 0.94 : 0.06;
        else if (!jointState.b && jointState.e) pA = jointState.a ? 0.29 : 0.71;
        else pA = jointState.a ? 0.001 : 0.999;

        // P(J | A)
        const pJ = jointState.a ? (jointState.j ? 0.90 : 0.10) : (jointState.j ? 0.05 : 0.95);

        // P(M | A)
        const pM = jointState.a ? (jointState.m ? 0.70 : 0.30) : (jointState.m ? 0.01 : 0.99);

        const totalProb = pB * pE * pA * pJ * pM;

        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-2">
                    <span class="font-bold text-blue-300 block text-sm">🧮 סמנטיקה גלובלית (Global Semantics):</span>
                    <p class="text-slate-800">
                        ההתפלגות המשותפת המלאה היא מכפלת כל ההסתברויות המותניות של הצמתים בהינתן הוריהם בלבד:
                        $$P(B, E, A, J, M) = P(B) \\cdot P(E) \\cdot P(A \\mid B, E) \\cdot P(J \\mid A) \\cdot P(M \\mid A)$$
                    </p>
                </div>

                <!-- Assignment Toggles -->
                <div class="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
                    ${[
                        { key: 'b', label: 'Burglary', trueLabel: 'b (פריצה)', falseLabel: '¬b (אין פריצה)' },
                        { key: 'e', label: 'Earthquake', trueLabel: 'e (רעש)', falseLabel: '¬e (אין רעש)' },
                        { key: 'a', label: 'Alarm', trueLabel: 'a (אזעקה)', falseLabel: '¬a (דוממת)' },
                        { key: 'j', label: 'JohnCalls', trueLabel: 'j (ג\'ון התקשר)', falseLabel: '¬j (לא התקשר)' },
                        { key: 'm', label: 'MaryCalls', trueLabel: 'm (מרי התקשרה)', falseLabel: '¬m (לא התקשרה)' }
                    ].map(item => `
                        <div class="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-2 text-center">
                            <span class="font-bold text-slate-800 block text-[11px]">${item.label}</span>
                            <button onclick="window.sim83_toggleJoint('${item.key}')" class="w-full py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition-all ${
                                jointState[item.key] ? 'bg-blue-600 text-white font-black' : 'bg-stone-100 text-slate-700'
                            }">
                                ${jointState[item.key] ? item.trueLabel : item.falseLabel}
                            </button>
                        </div>
                    `).join('')}
                </div>

                <!-- Live Mathematical Product Breakdown -->
                <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3 font-mono text-xs">
                    <span class="text-xs font-bold text-sky-950 font-bold block">פירוק המכפלה המספרית:</span>
                    <div class="p-3 rounded-xl bg-white/90 border border-amber-200/80 leading-relaxed text-slate-800">
                        $$P = P(${jointState.b ? 'b' : '\\neg b'}) \\times P(${jointState.e ? 'e' : '\\neg e'}) \\times P(${jointState.a ? 'a' : '\\neg a'} \\mid ${jointState.b ? 'b' : '\\neg b'}, ${jointState.e ? 'e' : '\\neg e'}) \\times P(${jointState.j ? 'j' : '\\neg j'} \\mid ${jointState.a ? 'a' : '\\neg a'}) \\times P(${jointState.m ? 'm' : '\\neg m'} \\mid ${jointState.a ? 'a' : '\\neg a'})$$
                        $$P = ${pB} \\times ${pE} \\times ${pA} \\times ${pJ} \\times ${pM}$$
                        <div class="text-emerald-950 font-bold font-bold text-sm pt-2">
                            תוצאה סופית: ${totalProb.toExponential(4)} (כ-${(totalProb * 100).toFixed(5)}%)
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderMarkovBlanket() {
        const blankets = {
            Alarm: {
                parents: ['Burglary', 'Earthquake'],
                children: ['JohnCalls', 'MaryCalls'],
                spouses: [], // John and Mary have no other parents
                desc: 'שמיכת המרקוב של Alarm כוללת את הוריו (Burglary, Earthquake) ואת ילדיו (JohnCalls, MaryCalls). בהינתן 4 צמתים אלו, האזעקה מבודדת לחלוטין מכל מידע אחר ברשת.'
            },
            Burglary: {
                parents: [],
                children: ['Alarm'],
                spouses: ['Earthquake'], // Earthquake is the co-parent of child Alarm!
                desc: 'שמיכת המרקוב של Burglary כוללת את ילדו (Alarm) ואת ההורה המשותף של ילדו: Earthquake! שימו לב: ללא Earthquake, רעידת האדמה יכולה להשפיע בעקיפין דרך האזעקה (Explaining Away).'
            }
        };

        const currentBlanket = blankets[focusedNode] || blankets.Alarm;

        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-2">
                    <span class="font-bold text-emerald-300 block text-sm">🛡️ שמיכת מרקוב (Markov Blanket) – חומת הבידוד ההסתברותית:</span>
                    <p class="text-slate-800">
                        צומת $X$ הוא <strong>בלתי תלוי מותנית בכל שאר הרשת</strong>, בהינתן שמיכת המרקוב שלו המורכבת מ:
                        (1) הוריו הישירים, (2) ילדיו הישירים, ו-(3) <strong>ההורים האחרים של ילדיו (Spouses)</strong>!
                    </p>
                </div>

                <!-- Focus Node Selector -->
                <div class="flex items-center gap-3 text-xs font-bold">
                    <span class="text-slate-700">בחר צומת מוקד:</span>
                    <button onclick="window.sim83_setFocus('Alarm')" class="px-3 py-1.5 rounded-xl border transition-all ${
                        focusedNode === 'Alarm' ? 'bg-emerald-600 text-white font-black border-emerald-500' : 'bg-amber-50/80 text-slate-700 border-amber-200/80'
                    }">
                        צומת האזעקה (Alarm)
                    </button>
                    <button onclick="window.sim83_setFocus('Burglary')" class="px-3 py-1.5 rounded-xl border transition-all ${
                        focusedNode === 'Burglary' ? 'bg-emerald-600 text-white font-black border-emerald-500' : 'bg-amber-50/80 text-slate-700 border-amber-200/80'
                    }">
                        צומת הפריצה (Burglary)
                    </button>
                </div>

                <!-- Visual Graph of Blanket Components -->
                <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        <div class="p-3 rounded-xl bg-white/90 border border-indigo-900/50 space-y-1">
                            <span class="text-indigo-400 font-bold block">1. הורים ישירים (Parents):</span>
                            <span class="text-slate-900 font-mono">${currentBlanket.parents.length > 0 ? currentBlanket.parents.join(', ') : 'אין הורים (צומת שורש)'}</span>
                        </div>
                        <div class="p-3 rounded-xl bg-white/90 border border-blue-900/50 space-y-1">
                            <span class="text-sky-950 font-bold font-bold block">2. ילדים ישירים (Children):</span>
                            <span class="text-slate-900 font-mono">${currentBlanket.children.join(', ')}</span>
                        </div>
                        <div class="p-3 rounded-xl bg-white/90 border border-amber-900/50 space-y-1">
                            <span class="text-amber-950 font-bold font-bold block">3. הורים שותפים לילדים (Spouses):</span>
                            <span class="text-slate-900 font-mono">${currentBlanket.spouses.length > 0 ? currentBlanket.spouses.join(', ') : 'אין הורים שותפים'}</span>
                        </div>
                    </div>

                    <div class="p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-xs text-emerald-200 leading-relaxed font-mono">
                        ${currentBlanket.desc}
                    </div>
                </div>
            </div>
        `;
    }

    // Global event handlers
    window.sim83_setTab = function (tab) {
        activeTab = tab;
        render();
    };

    window.sim83_toggleAlarm = function () {
        stateAlarm = !stateAlarm;
        if (!stateAlarm) stateEarthquake = false;
        render();
    };

    window.sim83_toggleEarthquake = function () {
        stateEarthquake = !stateEarthquake;
        render();
    };

    window.sim83_resetExplaining = function () {
        stateAlarm = false;
        stateEarthquake = false;
        render();
    };

    window.sim83_toggleJoint = function (key) {
        jointState[key] = !jointState[key];
        render();
    };

    window.sim83_setFocus = function (node) {
        focusedNode = node;
        render();
    };

    // Initial render
    render();
};

// Safe Auto-initialization pattern
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('sim-8-3-container')) {
            window.initSim8_3('sim-8-3-container');
        }
    });
} else {
    if (document.getElementById('sim-8-3-container')) {
        window.initSim8_3('sim-8-3-container');
    }
}
