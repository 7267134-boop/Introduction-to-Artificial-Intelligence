/**
 * 20551 - מבוא לבינה מלאכותית | פרק 8: אי-ודאות ורשתות בייסיאניות
 * סימולציה 8.5: אלגוריתמי הסקה, עץ הקליקות וסולם הסיבתיות של פרל
 * (Inference Algorithms, Junction Tree & Pearl's Causal Ladder)
 * -----------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: אלגוריתם העלמת משתנים (Variable Elimination):
 *    - פירוק התפלגות משותפת לגורמים (Factors) וביצוע סכימה מדורגת (Dynamic Programming).
 * 2. Mode 2: עץ הקליקות והפצת מסרים (Junction Tree Algorithm):
 *    - טריאנגולציה, איגוד צמתים לקליקות, וסבבי איסוף והפצה (Collect & Distribute).
 * 3. Mode 3: סולם הסיבתיות של פרל ואופרטור do(x):
 *    - המחשת הניתוק של מסלולים עוקפים (Backdoor Paths) באמצעות כפיית התערבות ישירה.
 */

window.initSim8_5 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'causal_ladder'; // 'causal_ladder' | 'junction_tree' | 'var_elim'
    let causalLevel = 2; // 1: Association, 2: Intervention (do), 3: Counterfactual
    let jtStep = 0; // 0 to 3

    function render() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-900 rounded-3xl p-5 md:p-7 border-2 border-amber-200/90 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header & Mode Tabs -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-5">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="p-1.5 rounded-lg bg-purple-600/20 text-purple-400 font-mono text-xs font-black">SIM 8.5</span>
                            <h3 class="text-base md:text-lg font-black text-slate-900">מנועי הסקה מתקדמים, עץ קליקות וסולם הסיבתיות של פרל</h3>
                        </div>
                        <p class="text-xs text-slate-700">הסקה מדויקת, עצי קליקות (Junction Tree), ניטרול Backdoor ואופרטור ההתערבות do(x)</p>
                    </div>

                    <div class="flex p-1 bg-stone-200/70 rounded-2xl border border-stone-300 self-start md:self-auto text-xs font-bold">
                        <button onclick="window.sim85_setTab('causal_ladder')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'causal_ladder' ? 'bg-purple-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            🪜 סולם הסיבתיות ואופרטור do
                        </button>
                        <button onclick="window.sim85_setTab('junction_tree')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'junction_tree' ? 'bg-indigo-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            🌳 עץ הקליקות (Junction Tree)
                        </button>
                        <button onclick="window.sim85_setTab('var_elim')" class="px-3 py-1.5 rounded-xl transition-all ${activeTab === 'var_elim' ? 'bg-blue-600 text-white font-black shadow-md' : 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200'}">
                            ⚡ העלמת משתנים (Variable Elimination)
                        </button>
                    </div>
                </div>

                ${activeTab === 'causal_ladder' ? renderCausalLadder() : ''}
                ${activeTab === 'junction_tree' ? renderJunctionTree() : ''}
                ${activeTab === 'var_elim' ? renderVarElim() : ''}

                <!-- Pedagogical Rule Banner -->
                <div class="p-4 rounded-2xl bg-purple-950/40 border border-purple-800/40 flex items-start gap-3 text-xs leading-relaxed text-purple-200">
                    <span class="text-xl shrink-0 mt-0.5">🧠</span>
                    <div>
                        <strong class="font-bold text-purple-300 block mb-0.5">מדוע סיבתיות עולה על קורלציה?</strong>
                        מערכות למידה עמוקה ו-LLM פועלות ברמה 1 של סולם פרל (זיהוי קורלציות). אך כאשר רובוט או רופא נדרשים לפעול בעולם, עליהם לדעת מה יקרה כאשר יכפו שינוי (רמה 2: do-operator). ניתוח סיבתי שובר את ההטיות העוקפות (Backdoors) ומבטיח החלטות נכונות.
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise([container]).catch(e => console.error(e));
        }
    }

    function renderCausalLadder() {
        return `
            <div class="space-y-6">
                <!-- Level Selector (1, 2, 3) -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <button onclick="window.sim85_setCausalLevel(1)" class="p-4 rounded-2xl border text-right transition-all ${
                        causalLevel === 1 ? 'bg-blue-950/60 border-blue-500 shadow-lg text-slate-900' : 'bg-amber-50/80 border-amber-200/80 text-slate-700 hover:bg-white/90'
                    }">
                        <div class="flex items-center justify-between mb-1">
                            <span class="font-bold text-xs">רמה 1: התבוננות (Association)</span>
                            <span class="px-2 py-0.5 rounded text-[10px] font-mono ${causalLevel === 1 ? 'bg-blue-600 text-white font-black' : 'bg-stone-100'}">P(Y | X)</span>
                        </div>
                        <p class="text-[11px] text-slate-700">"מה קורה כשאני רואה את X?" (קורלציה פסיבית, סובלת מהטיות Backdoor).</p>
                    </button>

                    <button onclick="window.sim85_setCausalLevel(2)" class="p-4 rounded-2xl border text-right transition-all ${
                        causalLevel === 2 ? 'bg-purple-950/60 border-purple-500 shadow-lg text-slate-900' : 'bg-amber-50/80 border-amber-200/80 text-slate-700 hover:bg-white/90'
                    }">
                        <div class="flex items-center justify-between mb-1">
                            <span class="font-bold text-xs">רמה 2: התערבות (Intervention)</span>
                            <span class="px-2 py-0.5 rounded text-[10px] font-mono ${causalLevel === 2 ? 'bg-purple-600 text-white font-black' : 'bg-stone-100'}">P(Y | do(X))</span>
                        </div>
                        <p class="text-[11px] text-slate-700">"מה יקרה אם אכפה פיזית את X?" (קטיעת חצי הורים, ניטרול מסלולים עוקפים).</p>
                    </button>

                    <button onclick="window.sim85_setCausalLevel(3)" class="p-4 rounded-2xl border text-right transition-all ${
                        causalLevel === 3 ? 'bg-amber-950/60 border-amber-500 shadow-lg text-slate-900' : 'bg-amber-50/80 border-amber-200/80 text-slate-700 hover:bg-white/90'
                    }">
                        <div class="flex items-center justify-between mb-1">
                            <span class="font-bold text-xs">רמה 3: מנוגד-עובדות (Counterfactuals)</span>
                            <span class="px-2 py-0.5 rounded text-[10px] font-mono ${causalLevel === 3 ? 'bg-amber-600 text-white font-black' : 'bg-stone-100'}">P(Y_x | x', y')</span>
                        </div>
                        <p class="text-[11px] text-slate-700">"מה היה קורה אילו פעלתי אחרת?" (דמיון, חרטה ואבחון עבר פרטני).</p>
                    </button>
                </div>

                <!-- Visual Graph of Backdoor Path Neutralization -->
                <div class="p-6 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-4">
                    <div class="flex items-center justify-between border-b border-amber-200/80 pb-3">
                        <span class="font-bold text-sm text-slate-900">
                            הדגמת ניטרול Backdoor: [מצב כלכלי Z] ⟹ [טיפול תרופתי X] ⟹ [החלמה Y]
                        </span>
                        <span class="text-xs font-mono text-purple-400">
                            ${causalLevel === 1 ? 'נתיב עוקף פתוח (עיוות נתונים)' : 'נתיב עוקף מנותק ע"י do(X) ✓'}
                        </span>
                    </div>

                    <div class="relative py-8 flex items-center justify-around text-xs font-mono">
                        <!-- Confounder Node Z -->
                        <div class="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center">
                            <div class="px-3 py-1.5 rounded-xl bg-stone-100 border border-slate-600 text-amber-300 font-bold">
                                מצב סוציו-אקונומי (Z - Confounder)
                            </div>
                            <span class="text-[10px] text-slate-500 mt-1">משתנה מבלבל ברקע</span>
                        </div>

                        <!-- Left Node X (Treatment) -->
                        <div class="flex flex-col items-center mt-12">
                            <div class="px-4 py-2.5 rounded-2xl font-bold border-2 ${
                                causalLevel >= 2 ? 'bg-purple-600 border-purple-400 text-slate-900 shadow-xl shadow-purple-950/60' : 'bg-stone-100 border-slate-600 text-slate-900'
                            }">
                                ${causalLevel >= 2 ? 'do(X = טיפול)' : 'X (נטילת טיפול)'}
                            </div>
                            <span class="text-[10px] text-slate-700 mt-1">משתנה ההתערבות</span>
                        </div>

                        <!-- Broken / Active Edge Indicator -->
                        <div class="mt-12 text-center">
                            <div class="text-base font-bold ${causalLevel >= 2 ? 'text-rose-500 line-through' : 'text-amber-950 font-bold'}">
                                ${causalLevel >= 2 ? '⚡ הקשת Z → X נותקה!' : '⟸ ערוץ Backdoor זורם'}
                            </div>
                            <div class="text-xs text-slate-500 font-bold mt-1">⟹ השפעה סיבתית ישירה ⟹</div>
                        </div>

                        <!-- Right Node Y (Outcome) -->
                        <div class="flex flex-col items-center mt-12">
                            <div class="px-4 py-2.5 rounded-2xl bg-stone-100 border border-slate-600 text-emerald-950 font-bold font-bold">
                                Y (החלמה)
                            </div>
                            <span class="text-[10px] text-slate-700 mt-1">תוצאת הבריאות</span>
                        </div>
                    </div>

                    <div class="p-3.5 rounded-xl bg-white/90 border border-amber-200/80 text-xs text-slate-800 leading-relaxed font-mono">
                        ${getCausalExplanation(causalLevel)}
                    </div>
                </div>
            </div>
        `;
    }

    function getCausalExplanation(lvl) {
        if (lvl === 1) {
            return '<strong>רמה 1 (התבוננות בלבד):</strong> אנו רק מתבוננים במי שלקח את התרופה. כיוון שאנשים עשירים יותר (Z) גם קונים יותר תרופות (X) וגם בריאים יותר מלכתחילה (Y), נוצר קשר מתאמי חזק שאינו מעיד על יעילות התרופה!';
        } else if (lvl === 2) {
            return '<strong>רמה 2 (התערבות אקטיבית do):</strong> כאשר אנו כופים do(X=1), אנו מנתקים את ההשפעה של Z על X (קריעת חצי ה-Backdoor). כעת כל הבדל ב-Y נובע באופן סיבתי טהור מהתרופה בלבד! זהו הבסיס לניסויים קליניים (RCT).';
        } else {
            return '<strong>רמה 3 (חשיבה מנוגדת-עובדות):</strong> "לחולה שטופל ונפטר, מה היה קורה אילו לא היה מקבל את הטיפול?" אנו מקבעים את כל המשתנים הסמויים של אותו חולה ספציפי בעבר, ומשנים בדיעבד רק את ההחלטה בעולם מקביל.';
        }
    }

    function renderJunctionTree() {
        const steps = [
            { name: '1. נישואי הורים (Moralize)', desc: 'חיבור כל זוג הורים החולקים צאצא משותף בקשת לא מכוונת (למניעת התנגשויות V).' },
            { name: '2. טריאנגולציה (Triangulation)', desc: 'הוספת מיתרים לכל מעגל באורך 4 ומעלה (Chordal Graph). מבטיח עץ בעל תכונת Running Intersection.' },
            { name: '3. בניית עץ קליקות (Clique Tree)', desc: 'איגוד צמתים סמוכים לקבוצות על (Cliques), המחוברות בעץ פורש בעל משקל מקסימלי.' },
            { name: '4. הפצת מסרים (Message Passing)', desc: 'סבב איסוף מסרים (Collection) אל השורש וסבב הפצה (Distribution) אל העלים. המערכת מתכנסת לשאילתות מיידיות!' }
        ];

        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-2">
                    <span class="font-bold text-indigo-300 block text-sm">🌳 אלגוריתם עץ הקליקות (Junction Tree Algorithm):</span>
                    <p class="text-slate-800">
                        הסקה מדויקת מתקדמת המאפשרת לענות על אינסוף שאילתות בזמן אפסי לאחר התכנסות ראשונית של הפצת מסרים.
                    </p>
                </div>

                <!-- Step Navigator -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
                    ${steps.map((s, idx) => `
                        <button onclick="window.sim85_setJtStep(${idx})" class="p-3 rounded-xl border text-right transition-all text-xs ${
                            jtStep === idx ? 'bg-indigo-600 border-indigo-400 text-slate-900 shadow-md font-bold' : 'bg-amber-50/80 border-amber-200/80 text-slate-700 hover:bg-white/90'
                        }">
                            <div class="font-bold mb-1">${s.name}</div>
                            <div class="text-[10px] text-slate-700 opacity-80">${s.desc.substring(0, 45)}...</div>
                        </button>
                    `).join('')}
                </div>

                <!-- Step Detail Box -->
                <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3 font-mono text-xs">
                    <span class="text-xs font-bold text-indigo-400 block">${steps[jtStep].name}:</span>
                    <p class="text-slate-800 leading-relaxed">${steps[jtStep].desc}</p>
                    <div class="p-3 rounded-xl bg-white/90 border border-amber-200/80 text-emerald-950 font-bold text-xs">
                        ✓ יתרון על פני Variable Elimination: אין צורך לחשב מחדש מאפס עבור כל שאילתה שמשנה מטרה!
                    </div>
                </div>
            </div>
        `;
    }

    function renderVarElim() {
        return `
            <div class="space-y-6">
                <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-2">
                    <span class="font-bold text-blue-300 block text-sm">⚡ העלמת משתנים (Variable Elimination):</span>
                    <p class="text-slate-800">
                        אלגוריתם תכנות דינמי הדוחף את פעולת הסכימה ($\sum$) אל עומק הביטויים ושומר טבלאות ביניים (Factors):
                    </p>
                </div>

                <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3 font-mono text-xs">
                    <span class="text-xs font-bold text-sky-950 font-bold block">דוגמת שאילתה: P(B | j, m) ברשת הפריצה:</span>
                    <div class="p-3.5 rounded-xl bg-white/90 border border-amber-200/80 space-y-2 text-slate-800">
                        <div>1. פריסת הביטוי המלא: $\mathbf{P}(B, j, m) = \alpha \sum_e \sum_a P(B) P(e) P(a \mid B, e) P(j \mid a) P(m \mid a)$</div>
                        <div>2. הוצאת גורמים משותפים שאינם תלויים במשתנה הנסכם:</div>
                        <div class="text-indigo-300">$$= \alpha P(B) \sum_e P(e) \sum_a P(a \mid B, e) P(j \mid a) P(m \mid a)$$</div>
                        <div>3. יצירת Factor ראשון עבור משתנה האזעקה $A$:</div>
                        <div class="text-emerald-300">$$f_1(B, e) = \sum_a P(a \mid B, e) P(j \mid a) P(m \mid a)$$</div>
                        <div>4. סכימה על $E$ באמצעות הגורם החדש:</div>
                        <div class="text-amber-300">$$f_2(B) = \sum_e P(e) f_1(B, e)$$</div>
                        <div class="pt-2 text-slate-900 font-bold">תוצאה: חיסכון של מאות פעולות כפל עודפות בהשוואה למנייה ישירה!</div>
                    </div>
                </div>
            </div>
        `;
    }

    // Global handlers
    window.sim85_setTab = function (tab) {
        activeTab = tab;
        render();
    };

    window.sim85_setCausalLevel = function (lvl) {
        causalLevel = lvl;
        render();
    };

    window.sim85_setJtStep = function (st) {
        jtStep = st;
        render();
    };

    // Initial render
    render();
};

// Safe Auto-initialization pattern
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('sim-8-5-container')) {
            window.initSim8_5('sim-8-5-container');
        }
    });
} else {
    if (document.getElementById('sim-8-5-container')) {
        window.initSim8_5('sim-8-5-container');
    }
}
