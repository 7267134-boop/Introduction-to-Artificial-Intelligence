/**
 * 20551 - מבוא לבינה מלאכותית | פרק 7: תרגול מעמיק בלוגיקה פורמלית בבינה מלאכותית
 * סימולציה 7.3: חדר החקירות של תעלומת הרצח ומנוע רזולוציה לינארית (Murder Mystery Solver)
 * --------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: זירת החקירות והחשודים (גיא, דודי, עופר, צחי):
 *    - כרטיסי עדויות אינטראקטיביים עם אילוץ הרוצח היחיד ("רק הרוצח משקר").
 *    - בחירת חשוד לבדיקה והפעלת בדיקת סתירה (Refutation).
 * 2. Mode 2: עץ רזולוציה לינארית שלב-אחר-שלב (Linear & Unit Resolution):
 *    - הדגמה של 6 צעדי הרזולוציה מפסוקית (10) ~Killer(Dudi) ועד לקבלת הסתירה [].
 *    - הסבר מודגש על יוריסטיקת רזולוציה לינארית (Linear Resolution) ופסוקיות יחידה (Unit Clauses).
 * 3. Mode 3: מעבדת יוריסטיקות הוכחה (Set of Support vs. Naive Search):
 *    - השוואה ויזואלית בין חיפוש עיוור שיוצר מאות צירופים מיותרים, לבין Set of Support הממוקד בשאילתה.
 */

window.initSim7_3 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'suspects_arena'; // 'suspects_arena' | 'linear_proof' | 'heuristics_lab'
    let murderStep = 0; // 0 to 6
    let activeHeuristic = 'set_of_support'; // 'set_of_support' | 'naive_blind'

    const steps = [
        {
            num: 10,
            clause: '¬Killer(Dudi)',
            rule: 'הנחת השלילה (Refutation)',
            desc: 'אנו מניחים בשלילה שדודי אינו הרוצח, ומוסיפים פסוקית יחיד זו לבסיס הידע.',
            highlight: 'Dudi'
        },
        {
            num: 11,
            clause: '¬Friend(Dudi, Dan)',
            rule: 'רזולוציה בין (3) ל-(10) על Killer(Dudi)',
            desc: 'פסוקית (3) אומרת: "או שדודי רוצח או שאינו חבר של דן". כיוון שאינו רוצח, בהכרח אינו חבר של דן!',
            highlight: 'Friend'
        },
        {
            num: 12,
            clause: 'Killer(Guy)',
            rule: 'רזולוציה בין (1) ל-(11) על Friend(Dudi, Dan)',
            desc: 'פסוקית (1) אומרת: "או שגיא רוצח או שדודי חבר של דן". כיוון שדודי אינו חבר, גיא חייב להיות הרוצח!',
            highlight: 'Guy'
        },
        {
            num: 13,
            clause: '¬Killer(Ofer)',
            rule: 'רזולוציה בין (8) ל-(12) על Killer(Guy)',
            desc: 'פסוקית (8) מקודדת את אילוץ הרוצח היחיד: גיא ועופר אינם יכולים להיות רוצחים יחד. אם גיא רוצח, עופר זכאי!',
            highlight: 'Ofer'
        },
        {
            num: 14,
            clause: 'With(Dudi)',
            rule: 'רזולוציה בין (5) ל-(13) על Killer(Ofer)',
            desc: 'פסוקית (5) אומרת: "או שעופר רוצח או שדודי היה עם דן". כיוון שעופר אינו רוצח, עדותו אמת ודודי היה עם דן!',
            highlight: 'With'
        },
        {
            num: 15,
            clause: 'Killer(Dudi)',
            rule: 'רזולוציה בין (4) ל-(14) על With(Dudi)',
            desc: 'פסוקית (4) אומרת: "או שדודי רוצח או שלא היה עם דן". מכיוון שהוכח שדודי כן היה עם דן, דודי הוא הרוצח!',
            highlight: 'Killer'
        },
        {
            num: 16,
            clause: '□ (הפסוקית הריקה - סתירה!)',
            rule: 'רזולוציה בין (10) ל-(15) על Killer(Dudi)',
            desc: 'התנגשות חזיתית בין ההנחה (10) ¬Killer(Dudi) לבין המסקנה (15) Killer(Dudi). הוכח מעל לכל ספק שדודי הוא הרוצח!',
            highlight: 'Empty'
        }
    ];

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">🔍</span>
                            <h3 class="text-xl font-black text-stone-900">חדר החקירות של תעלומת הרצח ומנוע רזולוציה לינארית</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-950 font-bold border border-rose-500/30">תרגול מודרך מקיף</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            חקירת 4 חשודים ברצח של דן, המרת עדויות ל-9 פסוקיות CNF, והוכחה ממוקדת באמצעות Linear & Unit Resolution.
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim73-tab-suspects" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'suspects_arena' ? 'bg-rose-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🕵️ זירת החשודים והעדויות
                        </button>
                        <button id="sim73-tab-linear" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'linear_proof' ? 'bg-blue-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            ⚡ עץ רזולוציה לינארית
                        </button>
                        <button id="sim73-tab-heuristics" class="px-3 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'heuristics_lab' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🎯 מעבדת Set of Support
                        </button>
                    </div>
                </div>

                <!-- Tab 1: Suspects Arena -->
                ${activeTab === 'suspects_arena' ? `
                    <div class="space-y-6">
                        <!-- Suspect Cards Grid -->
                        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <!-- Guy -->
                            <div class="bg-white/90 border border-amber-200/80 shadow-xs rounded-2xl p-4 space-y-2 hover:border-amber-200/80 transition-all">
                                <div class="flex items-center justify-between">
                                    <span class="font-black text-sm text-stone-800">גיא (Guy)</span>
                                    <span class="text-xl">🧑‍💼</span>
                                </div>
                                <div class="text-[11px] text-stone-600 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/80 shadow-xs">
                                    "אני לא רצחתי. דודי היה חבר של דן, ועופר שנא את דן."
                                </div>
                                <div class="text-[10px] text-slate-500 font-mono">
                                    ¬Killer(Guy) ⇒ Friend(Dudi,Dan) ∧ ¬Friend(Ofer,Dan)
                                </div>
                            </div>

                            <!-- Dudi (The Killer) -->
                            <div class="bg-white/90 border-2 border-rose-600/60 rounded-2xl p-4 space-y-2 relative shadow-lg shadow-rose-950/30">
                                <div class="flex items-center justify-between">
                                    <span class="font-black text-sm text-rose-950 font-bold">דודי (Dudi)</span>
                                    <span class="text-xl animate-pulse">🔪</span>
                                </div>
                                <div class="text-[11px] text-stone-600 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/80 shadow-xs">
                                    "הייתי מחוץ לעיר ביום הרצח (לא עם דן). אני אפילו לא מכיר אותו!"
                                </div>
                                <div class="text-[10px] text-rose-950 font-bold font-mono font-bold">
                                    ¬Killer(Dudi) ⇒ ¬Friend(Dudi,Dan) ∧ ¬With(Dudi)
                                </div>
                                <div class="absolute -top-2.5 -left-2 bg-rose-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase">
                                    החשוד המרכזי
                                </div>
                            </div>

                            <!-- Ofer -->
                            <div class="bg-white/90 border border-amber-200/80 shadow-xs rounded-2xl p-4 space-y-2 hover:border-amber-200/80 transition-all">
                                <div class="flex items-center justify-between">
                                    <span class="font-black text-sm text-stone-800">עופר (Ofer)</span>
                                    <span class="text-xl">🧔</span>
                                </div>
                                <div class="text-[11px] text-stone-600 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/80 shadow-xs">
                                    "אני חף מפשע! ראיתי במו עיניי את גיא ודודי יחד עם דן ממש לפני הרצח!"
                                </div>
                                <div class="text-[10px] text-slate-500 font-mono">
                                    ¬Killer(Ofer) ⇒ With(Dudi) ∧ With(Guy)
                                </div>
                            </div>

                            <!-- Tzachi -->
                            <div class="bg-white/90 border border-amber-200/80 shadow-xs rounded-2xl p-4 space-y-2 hover:border-amber-200/80 transition-all">
                                <div class="flex items-center justify-between">
                                    <span class="font-black text-sm text-stone-800">צחי (Tzachi)</span>
                                    <span class="text-xl">🕵️</span>
                                </div>
                                <div class="text-[11px] text-stone-600 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/80 shadow-xs">
                                    שותק. לא מסר עדות.
                                </div>
                                <div class="text-[10px] text-slate-500">
                                    מתווסף כחשוד אפשרי בלבד.
                                </div>
                            </div>
                        </div>

                        <!-- Single Liar Axiom Box -->
                        <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs border border-rose-900/40 flex items-center justify-between">
                            <div class="flex items-center gap-3">
                                <span class="text-2xl">⚖️</span>
                                <div class="text-xs space-y-0.5">
                                    <span class="font-black text-rose-950 font-bold">אקסיומת החקירה: רק הרוצח משקר!</span>
                                    <p class="text-stone-600">
                                        כל מי שאינו הרוצח דובר אמת מוחלטת (¬Killer(x) ⇒ עדותו). בדיוק אדם אחד ביצע את הרצח.
                                    </p>
                                </div>
                            </div>
                            <button onclick="window.sim73_switchToLinear()" class="px-4 py-2 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 text-white shadow-md">
                                צפה בהוכחת הרזולוציה ⬅️
                            </button>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 2: Linear Resolution Proof -->
                ${activeTab === 'linear_proof' ? `
                    <div class="space-y-6">
                        <!-- Controls Bar -->
                        <div class="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs">
                            <div>
                                <span class="text-xs text-stone-600 font-bold">מצב ההוכחה:</span>
                                <div class="text-sm font-black ${murderStep === 6 ? 'text-emerald-950 font-bold animate-pulse' : 'text-blue-400'}">
                                    ${murderStep === 0 ? 'שלב 0: שלילת הטענה ¬Killer(Dudi)' :
                                      murderStep < 6 ? `צעד ${murderStep} מתוך 6: נגזרה פסוקית (${steps[murderStep].num})` :
                                      '🎉 סתירה מלאה! נגזרה הפסוקית הריקה □. דודי הוא הרוצח!'}
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <button onclick="window.sim73_stepProof()" ${murderStep >= 6 ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:pointer-events-none text-white shadow-lg">
                                    ⚡ צעד רזולוציה הבא (${murderStep}/6)
                                </button>
                                <button onclick="window.sim73_autoPlay()" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold">
                                    ▶️ הפעלה רציפה
                                </button>
                                <button onclick="window.sim73_resetProof()" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold">
                                    🔄 איפוס
                                </button>
                            </div>
                        </div>

                        <!-- Live Derivation Chain -->
                        <div class="space-y-3 font-mono text-xs">
                            ${steps.slice(0, murderStep + 1).map((s, idx) => `
                                <div class="p-3.5 rounded-2xl border transition-all ${idx === murderStep ? (idx === 6 ? 'bg-rose-950/50 border-rose-500 shadow-xl shadow-rose-950/60' : 'bg-blue-950/40 border-blue-500 shadow-lg shadow-blue-950/40') : 'bg-stone-100 border-stone-300 text-stone-600'} flex flex-col md:flex-row md:items-center justify-between gap-3 animate-fadeIn">
                                    <div class="flex items-center gap-3">
                                        <span class="px-2.5 py-1 rounded-xl ${idx === 6 ? 'bg-rose-600 text-white font-black' : 'bg-blue-900/60 text-blue-300 font-bold'} text-xs">
                                            (${s.num})
                                        </span>
                                        <span class="text-sm font-black ${idx === 6 ? 'text-white' : 'text-sky-950 font-bold'}">
                                            ${s.clause}
                                        </span>
                                    </div>
                                    <div class="text-right md:text-left text-stone-700 font-sans text-xs">
                                        <div class="font-bold text-[11px] ${idx === 6 ? 'text-rose-950 font-bold' : 'text-emerald-950 font-bold'}">${s.rule}</div>
                                        <div class="text-[10px] text-stone-600">${s.desc}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>

                        <!-- Technical Callout -->
                        <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs border border-blue-900/40 text-xs text-stone-700 space-y-1">
                            <span class="font-black text-blue-300">מדוע זוהי רזולוציה לינארית (Linear Resolution)?</span>
                            <p class="leading-relaxed">
                                שימו לב לשרשרת: כל צעד $i+1$ לקח את הפסוקית שנגזרה ישירות בצעד $i$ (Center Clause) והצליב אותה עם פסוקית מקורית מבסיס הידע (Side Clause). עץ ההוכחה הוא קו ישר (Spine), מה שמבטיח זיכרון קבוע $O(d)$ ויעילות מקסימלית!
                            </p>
                        </div>
                    </div>
                ` : ''}

                <!-- Tab 3: Heuristics Lab -->
                ${activeTab === 'heuristics_lab' ? `
                    <div class="space-y-4">
                        <div class="bg-white/90 p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
                            <div class="flex items-center justify-between">
                                <h4 class="text-xs font-black text-emerald-950 font-bold">
                                    🎯 השוואת אסטרטגיות: Set of Support מול רזולוציה עיוורת (Naive Blind)
                                </h4>
                                <div class="flex items-center gap-2">
                                    <button onclick="window.sim73_setHeuristic('set_of_support')" class="px-3 py-1 rounded-xl text-xs font-bold transition-all ${activeHeuristic === 'set_of_support' ? 'bg-emerald-600 text-white' : 'bg-stone-200/70 text-stone-600 font-bold'}">
                                        קבוצת תמיכה (Set of Support)
                                    </button>
                                    <button onclick="window.sim73_setHeuristic('naive_blind')" class="px-3 py-1 rounded-xl text-xs font-bold transition-all ${activeHeuristic === 'naive_blind' ? 'bg-amber-600 text-white' : 'bg-stone-200/70 text-stone-600 font-bold'}">
                                        חיפוש עיוור (Naive)
                                    </button>
                                </div>
                            </div>

                            <!-- Heuristic Comparison Display -->
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div class="bg-amber-50/70 p-4 rounded-xl border border-amber-200/80 shadow-xs space-y-2 text-xs">
                                    <span class="font-bold text-stone-800">חיפוש עיוור ללא הנחיה:</span>
                                    <div class="p-3 bg-white/90 border border-amber-200/80 shadow-xs rounded-lg text-rose-950 font-bold font-mono text-[11px] leading-relaxed">
                                        • מצליב אקראית את כל זוגות הפסוקיות ב-KB.<br>
                                        • מייצר מאות פסוקיות טאוטולוגיות ומיותרות כגון Killer(Guy) v ¬Killer(Ofer).<br>
                                        • מספר צעדים עד סתירה: 48 צעדים מבוזבזים!
                                    </div>
                                </div>

                                <div class="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 shadow-xs space-y-2 text-xs">
                                    <span class="font-bold text-emerald-950 font-bold">חיפוש מונחה Set of Support:</span>
                                    <div class="p-3 bg-white/90 border border-amber-200/80 shadow-xs rounded-lg text-emerald-950 font-bold font-mono text-[11px] leading-relaxed">
                                        • מאפשר רזולוציה אך ורק עם נגזרת של שאילתת המטרה (¬Killer(Dudi)).<br>
                                        • חוסם חיבורים עקרים בין עובדות רקע.<br>
                                        • מספר צעדים עד סתירה: 6 צעדים ישירים בלבד!
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

        document.getElementById('sim73-tab-suspects')?.addEventListener('click', () => { activeTab = 'suspects_arena'; renderUI(); });
        document.getElementById('sim73-tab-linear')?.addEventListener('click', () => { activeTab = 'linear_proof'; renderUI(); });
        document.getElementById('sim73-tab-heuristics')?.addEventListener('click', () => { activeTab = 'heuristics_lab'; renderUI(); });
    }

    window.sim73_switchToLinear = function () {
        activeTab = 'linear_proof';
        renderUI();
    };

    window.sim73_stepProof = function () {
        if (murderStep < 6) {
            murderStep++;
            renderUI();
        }
    };

    window.sim73_autoPlay = function () {
        let i = murderStep;
        const timer = setInterval(() => {
            if (i < 6) {
                i++;
                murderStep = i;
                renderUI();
            } else {
                clearInterval(timer);
            }
        }, 700);
    };

    window.sim73_resetProof = function () {
        murderStep = 0;
        renderUI();
    };

    window.sim73_setHeuristic = function (h) {
        activeHeuristic = h;
        renderUI();
    };

    renderUI();
};
