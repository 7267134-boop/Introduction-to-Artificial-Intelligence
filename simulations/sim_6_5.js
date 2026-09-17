/**
 * 20551 - מבוא לבינה מלאכותית | פרק 6: לוגיקה וסוכנים לוגיים
 * סימולציה 6.5: מעבדת ההאחדה (MGU) ועץ הרזולוציה ב-FOL (FOL Unification & Resolution Prover)
 * ---------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. Mode 1: מפצח ההאחדה (MGU Puzzle Solver):
 *    - הדמיית אלגוריתם Unify(α, β) = θ למציאת המאחד הכללי ביותר (Most General Unifier).
 *    - מבחן ה-Occurs Check (מניעת לולאות אינסופיות כגון x = Father(x)).
 *    - מניעת התנגשויות שמות משתנים באמצעות בידול (Standardizing Apart).
 * 2. Mode 2: עץ הוכחת הרזולוציה הקלאסי "Criminal(West)":
 *    - הוכחה על דרך השלילה (Refutation) של השאילתה Criminal(West).
 *    - צעד-אחר-צעד: איחוד ליטרלים, החלת הצבות θ, וביטול שרשרתי עד להשגת הפסוקית הריקה □.
 *    - השוואת אסטרטגיות חיפוש: רזולוציה מלאה מול קבוצת התמיכה (Set of Support) המונעת פיזור עקר.
 * 3. תובנה פדגוגית בזמן אמת.
 */

window.initSim6_5 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'mgu'; // 'mgu' or 'west_tree'
    let currentPairIdx = 0;

    // --- State for MGU Mode ---
    const UNIFY_PAIRS = [
        {
            p1: "Knows(John, x)",
            p2: "Knows(John, Jane)",
            mgu: "{ x / Jane }",
            success: true,
            desc: "המשתנה x מותאם ישירות לקבוע Jane. מתקבל הביטוי המאוחד: Knows(John, Jane)."
        },
        {
            p1: "Knows(John, x)",
            p2: "Knows(y, OJ)",
            mgu: "{ y / John, x / OJ }",
            success: true,
            desc: "התאמה דו-כיוונית: y מקבל את הקבוע John, ו-x מקבל את OJ. מתקבל הביטוי המאוחד: Knows(John, OJ)."
        },
        {
            p1: "Knows(John, x)",
            p2: "Knows(y, Mother(y))",
            mgu: "{ y / John, x / Mother(John) }",
            success: true,
            desc: "הצבה מקוננת של פונקציה: y מושם כ-John, ובהתאם x מוחלף ב-Mother(John)."
        },
        {
            p1: "Knows(John, x)",
            p2: "Knows(x, OJ)",
            mgu: "FAIL (קריסה)",
            success: false,
            desc: "כישלון! המשתנה x אינו יכול לקבל בו-זמנית שני קבועים שונים (גם John וגם OJ)."
        },
        {
            p1: "P(x)",
            p2: "P(Father(x))",
            mgu: "FAIL (Occurs Check)",
            success: false,
            desc: "נכשל במבחן ה-Occurs Check! המשתנה x מופיע בתוך הפונקציה שאמורה להחליף אותו (x = Father(x)), מה שיוצר רקורסיה אינסופית."
        }
    ];

    // --- State for West Resolution Tree ---
    let westStep = 0;
    const WEST_STEPS = [
        {
            step: 1,
            title: "הוספת שלילת השאילתה לבסיס הידע",
            clause: "¬Criminal(West)",
            partner: "חוק 1 (אמריקאי שמוכר נשק למדינה עוינת הוא פושע)",
            theta: "{ x / West }",
            resolvent: "¬American(West) ∨ ¬Weapon(y) ∨ ¬Sells(West, y, z) ∨ ¬Hostile(z)",
            desc: "איחוד ¬Criminal(West) עם Criminal(x) מתוך חוק 1 יוצר את ההצבה x=West ומבטל את הליטרל האחרון."
        },
        {
            step: 2,
            title: "רזולוציה עם העובדה American(West)",
            clause: "American(West)",
            partner: "הפסוקית משלב 1",
            theta: "{}",
            resolvent: "¬Weapon(y) ∨ ¬Sells(West, y, z) ∨ ¬Hostile(z)",
            desc: "ביטול הליטרל ¬American(West) באמצעות העובדה הידועה ש-West הוא אמריקאי."
        },
        {
            step: 3,
            title: "רזולוציה עם Missile(M₁) וחוק הטילים כנשק",
            clause: "Weapon(M₁) (נגזר מ-Missile(M₁))",
            partner: "הפסוקית משלב 2",
            theta: "{ y / M₁ }",
            resolvent: "¬Sells(West, M₁, z) ∨ ¬Hostile(z)",
            desc: "מאחר שטיל M₁ הוא נשק, מתבצעת ההצבה y=M₁ והליטרל ¬Weapon(y) מבוטל."
        },
        {
            step: 4,
            title: "רזולוציה עם עובדת המכירה למדינת Nono",
            clause: "Sells(West, M₁, Nono)",
            partner: "הפסוקית משלב 3",
            theta: "{ z / Nono }",
            resolvent: "¬Hostile(Nono)",
            desc: "ווסט מכר את M₁ למדינת Nono, לכן z=Nono והליטרל ¬Sells מתבטל."
        },
        {
            step: 5,
            title: "רזולוציה עם הגדרת Nono כמדינת אויב עוינת",
            clause: "Hostile(Nono) (נגזר מ-Enemy(Nono, America))",
            partner: "¬Hostile(Nono)",
            theta: "{}",
            resolvent: "□ (הפסוקית הריקה - EMPTY CLAUSE)",
            desc: "הליטרל האחרון מתקזז מול העובדה ש-Nono עוינת! מתקבלת סתירה מוחלטת □."
        }
    ];

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">🧩</span>
                            <h3 class="text-xl font-black text-stone-900">מעבדת ההאחדה (MGU) ועץ הרזולוציה ב-FOL</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-500/20 text-violet-400 border border-violet-500/30">פרק 6.5</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            אלגוריתם ההאחדה Unify, מבחן ה-Occurs Check, והוכחת הרזולוציה המפורסמת של "Criminal(West)".
                        </p>
                    </div>
                    <!-- Switcher -->
                    <div class="flex items-center gap-1 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300">
                        <button id="sim65-tab-mgu" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'mgu' ? 'bg-violet-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🔍 מפצח ההאחדה (MGU Solver)
                        </button>
                        <button id="sim65-tab-tree" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'west_tree' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-600 hover:text-stone-900 font-bold'}">
                            🌲 עץ רזולוציה: Criminal(West)
                        </button>
                    </div>
                </div>

                <!-- Main Content Area -->
                <div id="sim65-content"></div>

                <!-- Live Tutor Explanation Footer -->
                <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-300/80 text-stone-800 space-y-2 shadow-sm">
                    <div class="flex items-center gap-2 text-xs font-bold text-amber-950 font-bold">
                        <span>💡</span>
                        <span>תובנה פדגוגית בזמן אמת:</span>
                    </div>
                    <p id="sim65-tutor-text" class="text-xs md:text-sm text-stone-700 leading-relaxed"></p>
                </div>
            </div>
        `;

        setupHeaderEvents();
        if (activeTab === 'mgu') {
            renderMguMode();
        } else {
            renderWestTreeMode();
        }
    }

    function setupHeaderEvents() {
        const btnMgu = document.getElementById('sim65-tab-mgu');
        const btnTree = document.getElementById('sim65-tab-tree');
        if (btnMgu) btnMgu.onclick = () => { activeTab = 'mgu'; renderUI(); };
        if (btnTree) btnTree.onclick = () => { activeTab = 'west_tree'; renderUI(); };
    }

    // ==========================================
    // MODE 1: MGU SOLVER
    // ==========================================
    function renderMguMode() {
        const content = document.getElementById('sim65-content');
        if (!content) return;

        const pair = UNIFY_PAIRS[currentPairIdx];

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left Panel: Pair Selector (4 cols) -->
                <div class="lg:col-span-4 space-y-3">
                    <h4 class="text-xs font-black text-violet-300 uppercase tracking-wider">בחר זוג ביטויים להאחדה:</h4>
                    <div class="space-y-2">
                        ${UNIFY_PAIRS.map((item, idx) => `
                            <button class="mgu-pair-btn w-full p-2.5 rounded-xl border text-right transition-all font-mono text-xs ${idx === currentPairIdx ? 'bg-violet-950/80 border-violet-500 text-violet-200 ring-1 ring-violet-400' : 'bg-slate-800/70 border-amber-200/80 text-stone-600 hover:text-stone-900 font-bold'}" data-idx="${idx}">
                                <div class="text-[10px] text-stone-600 font-sans">זוג ${idx+1}:</div>
                                <div class="font-bold text-white">${item.p1}</div>
                                <div class="text-stone-700">${item.p2}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <!-- Right Panel: Visual Lock & Key Matching (8 cols) -->
                <div class="lg:col-span-8 bg-white/90 p-6 rounded-3xl border border-amber-200/80 space-y-5">
                    <div class="flex items-center justify-between text-xs text-stone-600">
                        <span>התאמת תבניות (Pattern Matching):</span>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${pair.success ? 'bg-emerald-500/20 text-emerald-950 font-bold border border-emerald-500/30' : 'bg-rose-500/20 text-rose-950 font-bold border border-rose-500/30'}">
                            ${pair.success ? 'ניתן להאחדה (Unifiable) ✓' : 'קריסת האחדה (FAIL) ✕'}
                        </span>
                    </div>

                    <!-- Lock & Key Visual Containers -->
                    <div class="space-y-3 font-mono">
                        <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-between">
                            <span class="text-slate-500 text-xs">ביטוי 1 (α):</span>
                            <span class="text-lg font-bold text-sky-950 font-bold">${pair.p1}</span>
                        </div>
                        <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-between">
                            <span class="text-slate-500 text-xs">ביטוי 2 (β):</span>
                            <span class="text-lg font-bold text-amber-950 font-bold">${pair.p2}</span>
                        </div>
                    </div>

                    <!-- Result Box -->
                    <div class="p-4 rounded-2xl ${pair.success ? 'bg-emerald-950/50 border border-emerald-500/60 text-emerald-950 font-bold' : 'bg-rose-950/50 border border-rose-500/60 text-rose-950 font-bold'} space-y-2">
                        <div class="flex items-center justify-between font-bold text-sm">
                            <span>תוצאת ההאחדה (MGU θ):</span>
                            <span class="font-mono text-base bg-amber-100/90 px-3 py-1 rounded-xl border border-amber-200/80">${pair.mgu}</span>
                        </div>
                        <p class="text-xs opacity-90 leading-relaxed font-sans">
                            ${pair.desc}
                        </p>
                    </div>

                    <!-- Occurs Check Callout -->
                    <div class="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-xs text-stone-700 space-y-1">
                        <div class="font-bold text-amber-950 font-bold flex items-center gap-1.5">
                            <span>⚠️</span>
                            <span>מבחן ה-Occurs Check:</span>
                        </div>
                        <p class="text-[11px] text-stone-600 leading-relaxed">
                            אלגוריתם האחדה תקני חייב לוודא שמשתנה אינו מוחלף במונח המכיל את עצמו (כגון \\(x / f(x)\\)). השמטת בדיקה זו (כפי שנעשה בשפות מסוימות מטעמי ביצועים) עלולה להוביל ללולאות אינסופיות!
                        </p>
                    </div>
                </div>
            </div>
        `;

        updateTutorMgu(pair);
        attachMguEvents();
    }

    function attachMguEvents() {
        content = document.getElementById('sim65-content');
        if (!content) return;

        content.querySelectorAll('.mgu-pair-btn').forEach(btn => {
            btn.onclick = () => {
                currentPairIdx = parseInt(btn.getAttribute('data-idx'));
                renderMguMode();
            };
        });
    }

    function updateTutorMgu(pair) {
        const tutor = document.getElementById('sim65-tutor-text');
        if (!tutor) return;
        if (pair.success) {
            tutor.innerHTML = `
                המאחד שנמצא (\\(\\theta\\)) הוא <strong>הכללי ביותר (MGU)</strong>: הוא אינו כובל אף משתנה מעבר למינימום ההכרחי כדי לחבר בין הביטויים, מה שמשאיר גמישות מקסימלית להמשך הרזולוציה.
            `;
        } else {
            tutor.innerHTML = `
                שימו לב למקרה הכישלון: האחדה דורשת התאמה תחבירית וסמנטית מושלמת. אם משתנה נאלץ לקבל שני ערכים שונים, או שמזוהה רקורסיה ב-Occurs Check, האלגוריתם נסוג מיד.
            `;
        }
    }

    // ==========================================
    // MODE 2: "CRIMINAL(WEST)" RESOLUTION TREE
    // ==========================================
    function renderWestTreeMode() {
        const content = document.getElementById('sim65-content');
        if (!content) return;

        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left Panel: Steps & Controls (5 cols) -->
                <div class="lg:col-span-5 space-y-4">
                    <div class="bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
                        <div class="flex items-center justify-between">
                            <h4 class="text-xs font-black text-emerald-950 font-bold uppercase tracking-wider">עץ הרזולוציה של Criminal(West)</h4>
                            <span class="text-xs text-stone-600">שלב ${westStep + 1} / 5</span>
                        </div>
                        <div class="flex gap-2">
                            <button id="sim65-west-next" class="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow transition-all" ${westStep >= 4 ? 'disabled' : ''}>
                                צעד רזולוציה הבא ➔
                            </button>
                            <button id="sim65-west-reset" class="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold text-xs font-bold border border-amber-200/80 transition-all">
                                איפוס
                            </button>
                        </div>
                        <p class="text-[11px] text-stone-600">
                            הוכחה על דרך השלילה: אנו מוסיפים את \\(\\neg\\text{Criminal}(\\text{West})\\) ומבצעים איחוד צעד אחר צעד עד לגזירת הפסוקית הריקה \\(\\square\\).
                        </p>
                    </div>

                    <!-- Steps Timeline -->
                    <div class="space-y-2">
                        ${WEST_STEPS.map((st, idx) => `
                            <div class="p-3 rounded-2xl border transition-all ${idx === westStep ? 'bg-emerald-950/70 border-emerald-500 ring-1 ring-emerald-400 text-emerald-200' : (idx < westStep ? 'bg-amber-50/70 border-amber-200/80 text-stone-600' : 'bg-amber-50/80 border-amber-200/80 text-slate-600 opacity-50')}">
                                <div class="flex items-center justify-between text-xs font-bold">
                                    <span>שלב ${st.step}: ${st.title}</span>
                                    <span class="text-[10px] px-1.5 py-0.5 rounded ${idx <= westStep ? 'bg-emerald-500/20 text-emerald-950 font-bold' : 'bg-slate-800 text-slate-600'}">
                                        ${idx <= westStep ? 'בוצע ✓' : 'ממתין'}
                                    </span>
                                </div>
                                <div class="font-mono text-[11px] text-stone-700 mt-1">${st.resolvent}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Right Panel: Tree Visualizer & Strategies (7 cols) -->
                <div class="lg:col-span-7 bg-white/90 p-6 rounded-3xl border border-amber-200/80 space-y-4">
                    <div class="flex items-center justify-between text-xs text-stone-600">
                        <span>עץ ההוכחה הגרפי (Proof Tree):</span>
                        <span class="font-mono text-xs px-2 py-0.5 rounded bg-amber-50/90 text-emerald-950 font-bold border border-amber-200/80 font-bold">Set of Support Active</span>
                    </div>

                    <!-- Interactive Tree Node Box -->
                    <div class="p-5 rounded-3xl bg-amber-50/80 border border-amber-200/80 space-y-4 font-mono text-xs">
                        <div>
                            <div class="text-[10px] text-slate-500 font-sans uppercase font-black">פסוקית נכנסת:</div>
                            <div class="p-2 rounded-xl bg-amber-100/90 text-sky-950 font-bold border border-amber-200/80 mt-1 font-bold">
                                ${WEST_STEPS[westStep].clause}
                            </div>
                        </div>

                        <div class="flex items-center justify-center text-slate-500 font-sans text-xs gap-2">
                            <span>⚡ רזולוציה עם:</span>
                            <span class="text-white font-bold">${WEST_STEPS[westStep].partner}</span>
                        </div>

                        <div>
                            <div class="text-[10px] text-slate-500 font-sans uppercase font-black">הצבת האחדה (MGU):</div>
                            <div class="p-2 rounded-xl bg-amber-100/90 text-amber-950 font-bold border border-amber-200/80 mt-1 font-bold">
                                θ = ${WEST_STEPS[westStep].theta}
                            </div>
                        </div>

                        <div>
                            <div class="text-[10px] text-slate-500 font-sans uppercase font-black">פסוקית נגזרת (Resolvent):</div>
                            <div class="p-3 rounded-2xl ${westStep === 4 ? 'bg-emerald-950 text-emerald-950 font-bold ring-2 ring-emerald-400 text-center text-sm font-black' : 'bg-amber-100/90 text-emerald-950 font-bold border border-amber-200/80'} mt-1 font-bold">
                                ${WEST_STEPS[westStep].resolvent}
                            </div>
                        </div>
                    </div>

                    <!-- Strategy Callout -->
                    <div class="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-xs text-stone-700 space-y-1">
                        <div class="font-bold text-sky-950 font-bold flex items-center gap-1.5">
                            <span>🎯</span>
                            <span>אסטרטגיית "קבוצת התמיכה" (Set of Support):</span>
                        </div>
                        <p class="text-[11px] text-stone-600 leading-relaxed">
                            מנוע ההוכחה מחייב שכל צעד רזולוציה ישלב את שלילת השאילתה או פסוקית שניגזרה ממנה. הדבר מונע מן המערכת לבצע רזולוציות אקראיות בין חוקי אקסיומה של העולם וממקד את החיפוש ישירות במטרה.
                        </p>
                    </div>
                </div>
            </div>
        `;

        updateTutorWest();
        attachWestEvents();
    }

    function attachWestEvents() {
        const nextBtn = document.getElementById('sim65-west-next');
        if (nextBtn) {
            nextBtn.onclick = () => {
                if (westStep < 4) {
                    westStep++;
                    renderWestTreeMode();
                }
            };
        }

        const resetBtn = document.getElementById('sim65-west-reset');
        if (resetBtn) {
            resetBtn.onclick = () => {
                westStep = 0;
                renderWestTreeMode();
            };
        }
    }

    function updateTutorWest() {
        const tutor = document.getElementById('sim65-tutor-text');
        if (!tutor) return;
        if (westStep === 4) {
            tutor.innerHTML = `
                🎯 <strong>ניצחון לוגי מושלם!</strong> הפסוקית הריקה \\(\\square\\) נגזרה! פירוש הדבר הוא ששלילת הטענה הובילה לסתירה מתמטית בלתי ניתנת ליישוב. לכן הוכח בוודאות שווסט הוא פושע (\\(\\text{Criminal}(\\text{West})\\)).
            `;
        } else {
            tutor.innerHTML = `
                ראו כיצד בכל שלב של רזולוציה ב-FOL, אנו מבצעים <strong>האחדה (Unification) של משתנים</strong>, ואז "מבטלים" זוג ליטרלים משלימים. הפסוקית הנגזרת הולכת ומתקצרת עד שנותר רק \\(\\square\\).
            `;
        }
    }

    // Initial render
    renderUI();
};
