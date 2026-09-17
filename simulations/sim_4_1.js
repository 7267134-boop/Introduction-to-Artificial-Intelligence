/**
 * 20551 - מבוא לבינה מלאכותית | פרק 4: חיפוש יריבותי ו-CSP
 * סימולציה 4.1: מעבדת עצי משחק ותרגול מתקדם של גיזום אלפא-בטא
 * -------------------------------------------------------------
 * מדמה בצורה אינטראקטיבית מלאה:
 * - תרחישי תרגול מובנים (תרגיל א': E1..E9, תרגיל ב': מניעת גיזום, תרגיל ג': סימנים מתחלפים)
 * - אפשרות עריכת ערכי עלים חופשית
 * - הרצה צעד-אחר-צעד עם מעקב מדויק אחר חסמי [alpha, beta]
 * - סימון ענפים שנגזמו (Pruning) באנימציית גזירה זוהרת
 * - חישוב אחוזי חיסכון במעבד והסבר פדגוגי חי לכל צעד
 */

window.initSim4_1 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Default presets
    const PRESETS = {
        exA: {
            name: "תרגיל א': קביעת ערכים לגיזום ספציפי (E1..E9)",
            description: "שורש MAX, תחתיו 3 צמתי MIN: E1(5,9,2), E2(a,b,c), E3(d,e,f). ברירת מחדל: a=1, d=2 מביאים לגיזום של E5,E6 ו-E8,E9!",
            type: "treeA",
            leaves: [5, 9, 2, 1, 8, 7, 2, 4, 3], // E1=(5,9,2) => min=2; E2=(1,8,7); E3=(2,4,3)
            alphaRootInit: 2
        },
        exB: {
            name: "תרגיל ב': עץ ללא שום גיזום (Worst Case)",
            description: "עץ בעל 3 רמות שבו מתקיימים תנאי אי-הגיזום (D>J, F>N, B<F). כל 8 העלים נסרקים במלואם ללא שום חיסכון!",
            type: "treeB",
            leaves: [8, 1, 3, 6, 7, 2, 4, 5]
        },
        exC: {
            name: "תרגיל ג': ערכים חיוביים ושליליים לסירוגין",
            description: "בחינת הטענה האם ערכי עלים לסירוגין מחייבים שורש חיובי. הדגמת הפרכה בעומק זוגי (+1, -1, +1, -1) המניב שורש 1-!",
            type: "treeC",
            leaves: [1, -1, 1, -1]
        }
    };

    let currentPresetKey = 'exA';
    let simulationSteps = [];
    let currentStepIdx = 0;
    let isPlaying = false;
    let playTimer = null;
    let playbackSpeed = 900; // ms

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none" dir="rtl">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-xl font-black text-white flex items-center gap-2">
                        <span class="text-2xl">✂️</span> מעבדת גיזום אלפא-בטא ותרגול עצי משחק
                    </h3>
                    <p class="text-xs md:text-sm text-slate-400 mt-1">
                        הריצו עצי משחק ותרחישי מפתח, עקבו אחר עדכוני <span class="text-emerald-400 font-mono font-bold">[α, β]</span>, וצפו בגיזום בזמן אמת.
                    </p>
                </div>
                <div class="flex items-center gap-2">
                    <span id="sim41-status-pill" class="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        מוכן לניסוי
                    </span>
                </div>
            </div>

            <!-- Preset Selection Bar -->
            <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-3">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="text-xs font-bold text-slate-300">בחר תרחיש תרגול:</span>
                    <button id="sim41-btn-preset-a" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-md">
                        תרגיל א' (עץ E1..E9)
                    </button>
                    <button id="sim41-btn-preset-b" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white">
                        תרגיל ב' (מניעת גיזום)
                    </button>
                    <button id="sim41-btn-preset-c" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white">
                        תרגיל ג' (סימנים מתחלפים)
                    </button>
                </div>
                <div id="sim41-preset-desc" class="text-xs text-sky-300 bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-stone-800">
                    טוען תיאור...
                </div>
            </div>

            <!-- Stats Bar -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div class="bg-slate-800/90 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-[11px] text-slate-400 block mb-1">עלים שנבדקו</span>
                    <span id="sim41-stat-evaluated" class="text-xl font-black text-cyan-400 font-mono">0 / 0</span>
                </div>
                <div class="bg-slate-800/90 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-[11px] text-slate-400 block mb-1">ענפים שנגזמו (נחסכו)</span>
                    <span id="sim41-stat-pruned" class="text-xl font-black text-rose-400 font-mono">0</span>
                </div>
                <div class="bg-slate-800/90 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-[11px] text-slate-400 block mb-1">חיסכון בפיתוח</span>
                    <span id="sim41-stat-saving" class="text-xl font-black text-emerald-400 font-mono">0%</span>
                </div>
                <div class="bg-slate-800/90 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-[11px] text-slate-400 block mb-1">ערך השורש הנוכחי</span>
                    <span id="sim41-stat-root" class="text-xl font-black text-amber-300 font-mono">-</span>
                </div>
            </div>

            <!-- SVG Tree Visualizer Display Area -->
            <div class="bg-white p-4 rounded-2xl border border-slate-800 overflow-x-auto relative">
                <div class="min-w-[780px] h-[360px] relative">
                    <svg id="sim41-svg" class="w-full h-full block select-none"></svg>
                </div>
            </div>

            <!-- Step Explanation Box -->
            <div id="sim41-step-explanation" class="text-xs md:text-sm text-slate-300 bg-slate-800/90 p-4 rounded-2xl border border-slate-700/70 min-h-[58px] flex items-center">
                לחצו על "צעד בודד" או "הרץ הכל" כדי להתחיל בסריקת העץ.
            </div>

            <!-- Controls Toolbar -->
            <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div class="flex items-center gap-2">
                    <button id="sim41-btn-play" class="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                        <span id="sim41-play-icon">▶</span>
                        <span id="sim41-play-text">הרץ הכל ברצף</span>
                    </button>
                    <button id="sim41-btn-step" class="px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs transition-all flex items-center gap-1">
                        <span>צעד קדימה ➔</span>
                    </button>
                    <button id="sim41-btn-reset" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs transition-all">
                        איפוס
                    </button>
                </div>

                <div class="flex items-center gap-3 text-xs text-stone-600 font-medium">
                    <span>מהירות:</span>
                    <button id="sim41-speed-slow" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700">איטי</button>
                    <button id="sim41-speed-norm" class="px-2 py-1 rounded bg-blue-600 text-white font-bold">רגיל</button>
                    <button id="sim41-speed-fast" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700">מהיר</button>
                </div>
            </div>
        </div>
    `;

    // Elements
    const svgEl = document.getElementById('sim41-svg');
    const descEl = document.getElementById('sim41-preset-desc');
    const stepExpEl = document.getElementById('sim41-step-explanation');
    const statEvalEl = document.getElementById('sim41-stat-evaluated');
    const statPruneEl = document.getElementById('sim41-stat-pruned');
    const statSaveEl = document.getElementById('sim41-stat-saving');
    const statRootEl = document.getElementById('sim41-stat-root');
    const btnPlay = document.getElementById('sim41-btn-play');
    const btnStep = document.getElementById('sim41-btn-step');
    const btnReset = document.getElementById('sim41-btn-reset');
    const playIcon = document.getElementById('sim41-play-icon');
    const playText = document.getElementById('sim41-play-text');
    const statusPill = document.getElementById('sim41-status-pill');

    const btnPresetA = document.getElementById('sim41-btn-preset-a');
    const btnPresetB = document.getElementById('sim41-btn-preset-b');
    const btnPresetC = document.getElementById('sim41-btn-preset-c');

    // Build steps based on active preset
    function buildTreeAndSteps() {
        const preset = PRESETS[currentPresetKey];
        descEl.textContent = preset.description;
        simulationSteps = [];
        currentStepIdx = 0;

        if (currentPresetKey === 'exA') {
            buildExASteps(preset.leaves);
        } else if (currentPresetKey === 'exB') {
            buildExBSteps(preset.leaves);
        } else {
            buildExCSteps(preset.leaves);
        }

        renderStep(0);
    }

    // ----------------- PRESET A BUILDER (E1, E2, E3) -----------------
    function buildExASteps(leaves) {
        const steps = [];

        // Initial state
        steps.push({
            nodes: {
                root: { val: '?', alpha: '-∞', beta: '+∞', type: 'MAX', state: 'active' },
                E1: { val: '?', alpha: '-∞', beta: '+∞', type: 'MIN', state: 'idle' },
                E2: { val: '?', alpha: '-∞', beta: '+∞', type: 'MIN', state: 'idle' },
                E3: { val: '?', alpha: '-∞', beta: '+∞', type: 'MIN', state: 'idle' },
                L0: { val: leaves[0], state: 'idle' },
                L1: { val: leaves[1], state: 'idle' },
                L2: { val: leaves[2], state: 'idle' },
                L3: { val: leaves[3], state: 'idle', label: 'a=' + leaves[3] },
                L4: { val: leaves[4], state: 'idle', label: 'b=' + leaves[4] },
                L5: { val: leaves[5], state: 'idle', label: 'c=' + leaves[5] },
                L6: { val: leaves[6], state: 'idle', label: 'd=' + leaves[6] },
                L7: { val: leaves[7], state: 'idle', label: 'e=' + leaves[7] },
                L8: { val: leaves[8], state: 'idle', label: 'f=' + leaves[8] }
            },
            prunedEdges: [],
            evaluatedCount: 0,
            totalLeaves: 9,
            prunedCount: 0,
            exp: "מצב התחלתי: שורש MAX מתחיל עם α = -∞, β = +∞ ומפתח את בנו השמאלי ביותר E1."
        });

        // 1. Visit E1, check L0 (5)
        steps.push({
            ...cloneState(steps[0]),
            nodes: {
                ...cloneNodes(steps[0].nodes),
                E1: { val: '5', alpha: '-∞', beta: '5', type: 'MIN', state: 'active' },
                L0: { val: leaves[0], state: 'visited' }
            },
            evaluatedCount: 1,
            exp: "ביקור בעלה הראשון של E1 (ערך 5). צומת MIN מעדכן את ערכו הזמני ל-5 ואת β ל-5."
        });

        // 2. Check L1 (9)
        steps.push({
            ...cloneState(steps[1]),
            nodes: {
                ...cloneNodes(steps[1].nodes),
                L1: { val: leaves[1], state: 'visited' }
            },
            evaluatedCount: 2,
            exp: "ביקור ב-L1 (ערך 9). מכיוון ש-min(5, 9) = 5, ערך E1 וחסם β נותרים 5."
        });

        // 3. Check L2 (2) -> E1 is finalized to 2
        steps.push({
            ...cloneState(steps[2]),
            nodes: {
                ...cloneNodes(steps[2].nodes),
                E1: { val: '2', alpha: '-∞', beta: '2', type: 'MIN', state: 'done' },
                L2: { val: leaves[2], state: 'visited' },
                root: { val: '2', alpha: '2', beta: '+∞', type: 'MAX', state: 'active' }
            },
            evaluatedCount: 3,
            exp: "ביקור ב-L2 (ערך 2). צומת E1 מסתיים עם ערך 2. ערך זה חוזר לשורש MAX ומעדכן מיידית את α ל-2! כלומר MAX כבר מבטיח לעצמו לפחות 2."
        });

        // 4. Visit E2, check L3 (a = 1)
        const aVal = leaves[3];
        const aLeq2 = aVal <= 2;
        if (aLeq2) {
            steps.push({
                ...cloneState(steps[3]),
                nodes: {
                    ...cloneNodes(steps[3].nodes),
                    E2: { val: String(aVal), alpha: '2', beta: String(aVal), type: 'MIN', state: 'pruned_done' },
                    L3: { val: aVal, state: 'visited', label: 'a=' + aVal },
                    L4: { val: leaves[4], state: 'pruned', label: 'E5 (נגזם)' },
                    L5: { val: leaves[5], state: 'pruned', label: 'E6 (נגזם)' }
                },
                prunedEdges: ['E2-L4', 'E2-L5'],
                evaluatedCount: 4,
                prunedCount: 2,
                exp: `דרישת הגיזום מתקיימת! ערכו של a (${aVal}) קטן או שווה ל-2 (α). צומת E2 מוגבל מלמעלה ע"י ${aVal} ≤ 2, ולכן שחקן MAX לעולם לא יבחר בו. מתבצע גיזום מיידי של ענפים E5 ו-E6!`
            });
        } else {
            steps.push({
                ...cloneState(steps[3]),
                nodes: {
                    ...cloneNodes(steps[3].nodes),
                    E2: { val: String(aVal), alpha: '2', beta: String(aVal), type: 'MIN', state: 'active' },
                    L3: { val: aVal, state: 'visited', label: 'a=' + aVal }
                },
                evaluatedCount: 4,
                exp: `ערך a=${aVal} גדול מ-2 (α). אין גיזום מיידי בצומת E2, ממשיכים לעלה הבא.`
            });
        }

        // 5. Visit E3, check L6 (d = 2)
        const lastStep = steps[steps.length - 1];
        const dVal = leaves[6];
        const dLeq2 = dVal <= 2;
        if (dLeq2) {
            steps.push({
                ...cloneState(lastStep),
                nodes: {
                    ...cloneNodes(lastStep.nodes),
                    E3: { val: String(dVal), alpha: '2', beta: String(dVal), type: 'MIN', state: 'pruned_done' },
                    L6: { val: dVal, state: 'visited', label: 'd=' + dVal },
                    L7: { val: leaves[7], state: 'pruned', label: 'E8 (נגזם)' },
                    L8: { val: leaves[8], state: 'pruned', label: 'E9 (נגזם)' },
                    root: { val: '2', alpha: '2', beta: '+∞', type: 'MAX', state: 'done' }
                },
                prunedEdges: [...lastStep.prunedEdges, 'E3-L7', 'E3-L8'],
                evaluatedCount: lastStep.evaluatedCount + 1,
                prunedCount: lastStep.prunedCount + 2,
                exp: `ביקור בעלה הראשון של E3 (ערך d=${dVal}). מכיוון ש-d ≤ 2 (α של השורש), מתקיים תנאי הגיזום v ≤ α בצומת MIN! ענפים E8 ו-E9 נגזמים מיידית! ערך המינימקס הסופי בשורש הוא 2.`
            });
        } else {
            steps.push({
                ...cloneState(lastStep),
                nodes: {
                    ...cloneNodes(lastStep.nodes),
                    E3: { val: String(dVal), alpha: '2', beta: String(dVal), type: 'MIN', state: 'active' },
                    L6: { val: dVal, state: 'visited', label: 'd=' + dVal }
                },
                evaluatedCount: lastStep.evaluatedCount + 1,
                exp: `ביקור בעלה d=${dVal} > 2. אין גיזום על העלה הראשון.`
            });
        }

        simulationSteps = steps;
    }

    // ----------------- PRESET B BUILDER (No Pruning Tree) -----------------
    function buildExBSteps(leaves) {
        const steps = [];
        steps.push({
            nodes: {
                root: { val: '?', alpha: '-∞', beta: '+∞', type: 'MAX', state: 'active' },
                B: { val: '?', alpha: '-∞', beta: '+∞', type: 'MIN', state: 'idle' },
                C: { val: '?', alpha: '-∞', beta: '+∞', type: 'MIN', state: 'idle' },
                D: { val: '?', alpha: '-∞', beta: '+∞', type: 'MAX', state: 'idle' },
                E: { val: '?', alpha: '-∞', beta: '+∞', type: 'MAX', state: 'idle' },
                F: { val: '?', alpha: '-∞', beta: '+∞', type: 'MAX', state: 'idle' },
                G: { val: '?', alpha: '-∞', beta: '+∞', type: 'MAX', state: 'idle' },
                L0: { val: leaves[0], state: 'idle' },
                L1: { val: leaves[1], state: 'idle' },
                L2: { val: leaves[2], state: 'idle' },
                L3: { val: leaves[3], state: 'idle' },
                L4: { val: leaves[4], state: 'idle' },
                L5: { val: leaves[5], state: 'idle' },
                L6: { val: leaves[6], state: 'idle' },
                L7: { val: leaves[7], state: 'idle' }
            },
            prunedEdges: [],
            evaluatedCount: 0,
            totalLeaves: 8,
            prunedCount: 0,
            exp: "תרגיל מודרך ב': עץ שתוכנן במיוחד כך שלא יתרחש בו אף גיזום! תנאי אי-הגיזום: D>J, F>N, B<F."
        });

        // Step 1: D evaluates L0(8), L1(1) -> D=8
        steps.push({
            ...cloneState(steps[0]),
            nodes: {
                ...cloneNodes(steps[0].nodes),
                D: { val: '8', alpha: '-∞', beta: '+∞', type: 'MAX', state: 'done' },
                B: { val: '8', alpha: '-∞', beta: '8', type: 'MIN', state: 'active' },
                L0: { val: leaves[0], state: 'visited' },
                L1: { val: leaves[1], state: 'visited' }
            },
            evaluatedCount: 2,
            exp: "פיתוח D: עלי L0(8) ו-L1(1). max(8,1)=8. צומת MIN (צומת B) מקבל 8 כחסם β."
        });

        // Step 2: E evaluates L2(3), L3(6) -> E=6, so B=min(8,6)=6
        steps.push({
            ...cloneState(steps[1]),
            nodes: {
                ...cloneNodes(steps[1].nodes),
                E: { val: '6', alpha: '-∞', beta: '8', type: 'MAX', state: 'done' },
                B: { val: '6', alpha: '-∞', beta: '6', type: 'MIN', state: 'done' },
                root: { val: '6', alpha: '6', beta: '+∞', type: 'MAX', state: 'active' },
                L2: { val: leaves[2], state: 'visited' },
                L3: { val: leaves[3], state: 'visited' }
            },
            evaluatedCount: 4,
            exp: "פיתוח E: עלי L2(3) ו-L3(6). max(3,6)=6. צומת B מקבל min(8,6)=6. שורש MAX מתעדכן ל-α=6."
        });

        // Step 3: F evaluates L4(7), L5(2) -> F=7 > alpha(6)
        steps.push({
            ...cloneState(steps[2]),
            nodes: {
                ...cloneNodes(steps[2].nodes),
                F: { val: '7', alpha: '6', beta: '+∞', type: 'MAX', state: 'done' },
                C: { val: '7', alpha: '6', beta: '7', type: 'MIN', state: 'active' },
                L4: { val: leaves[4], state: 'visited' },
                L5: { val: leaves[5], state: 'visited' }
            },
            evaluatedCount: 6,
            exp: "צומת C מפתח את F: עלי L4(7) ו-L5(2). F=7. מאחר ש-7 > 6 (α של השורש), אין גיזום על F! חסם β של C הופך ל-7."
        });

        // Step 4: G evaluates L6(4), L7(5) -> G=5, C=min(7,5)=5
        steps.push({
            ...cloneState(steps[3]),
            nodes: {
                ...cloneNodes(steps[3].nodes),
                G: { val: '5', alpha: '6', beta: '7', type: 'MAX', state: 'done' },
                C: { val: '5', alpha: '6', beta: '5', type: 'MIN', state: 'done' },
                root: { val: '6', alpha: '6', beta: '+∞', type: 'MAX', state: 'done' },
                L6: { val: leaves[6], state: 'visited' },
                L7: { val: leaves[7], state: 'visited' }
            },
            evaluatedCount: 8,
            prunedCount: 0,
            exp: "צומת G נסרק במלואו (L6=4, L7=5) -> G=5. C נקבע ל-5. השורש שומר על ערך 6. שום עלה לא נגזם – כל 8 העלים פותחו במלואם!"
        });

        simulationSteps = steps;
    }

    // ----------------- PRESET C BUILDER (Alternating signs) -----------------
    function buildExCSteps(leaves) {
        const steps = [];
        steps.push({
            nodes: {
                root: { val: '?', alpha: '-∞', beta: '+∞', type: 'MAX', state: 'active' },
                M1: { val: '?', alpha: '-∞', beta: '+∞', type: 'MIN', state: 'idle' },
                M2: { val: '?', alpha: '-∞', beta: '+∞', type: 'MIN', state: 'idle' },
                L0: { val: '+1', state: 'idle' },
                L1: { val: '-1', state: 'idle' },
                L2: { val: '+1', state: 'idle' },
                L3: { val: '-1', state: 'idle' }
            },
            prunedEdges: [],
            evaluatedCount: 0,
            totalLeaves: 4,
            prunedCount: 0,
            exp: "תרגיל ג' (בחינת עומק זוגי): עץ בעומק 2 שבו ערכי העלים הם לסירוגין (+1, -1, +1, -1)."
        });

        // Evaluate M1 (left)
        steps.push({
            ...cloneState(steps[0]),
            nodes: {
                ...cloneNodes(steps[0].nodes),
                M1: { val: '-1', alpha: '-∞', beta: '-1', type: 'MIN', state: 'done' },
                root: { val: '-1', alpha: '-1', beta: '+∞', type: 'MAX', state: 'active' },
                L0: { val: '+1', state: 'visited' },
                L1: { val: '-1', state: 'visited' }
            },
            evaluatedCount: 2,
            exp: "צומת MIN שמאלי בוחן את (+1, -1) ובוחר min(+1, -1) = -1. שורש MAX מתעדכן ל-α = -1."
        });

        // Evaluate M2 (right)
        steps.push({
            ...cloneState(steps[1]),
            nodes: {
                ...cloneNodes(steps[1].nodes),
                M2: { val: '-1', alpha: '-1', beta: '-1', type: 'MIN', state: 'done' },
                root: { val: '-1', alpha: '-1', beta: '+∞', type: 'MAX', state: 'done' },
                L2: { val: '+1', state: 'visited' },
                L3: { val: '-1', state: 'visited' }
            },
            evaluatedCount: 4,
            prunedCount: 0,
            exp: "צומת MIN ימני בוחן גם הוא (+1, -1) ובוחר -1. שורש MAX מקבל max(-1, -1) = -1 (ערך שלילי!). הטענה הופרכה לעומק זוגי!"
        });

        simulationSteps = steps;
    }

    // Helper cloning
    function cloneState(s) {
        return {
            prunedEdges: [...s.prunedEdges],
            evaluatedCount: s.evaluatedCount,
            totalLeaves: s.totalLeaves,
            prunedCount: s.prunedCount,
            exp: s.exp
        };
    }
    function cloneNodes(nodes) {
        const res = {};
        for (let k in nodes) {
            res[k] = { ...nodes[k] };
        }
        return res;
    }

    // Render step to SVG
    function renderStep(idx) {
        if (!simulationSteps[idx]) return;
        const step = simulationSteps[idx];
        currentStepIdx = idx;

        statEvalEl.textContent = `${step.evaluatedCount} / ${step.totalLeaves}`;
        statPruneEl.textContent = `${step.prunedCount}`;
        const pct = step.totalLeaves > 0 ? Math.round((step.prunedCount / step.totalLeaves) * 100) : 0;
        statSaveEl.textContent = `${pct}%`;
        statRootEl.textContent = step.nodes.root ? step.nodes.root.val : '-';
        stepExpEl.innerHTML = step.exp;

        if (currentPresetKey === 'exA') {
            renderSvgExA(step);
        } else if (currentPresetKey === 'exB') {
            renderSvgExB(step);
        } else {
            renderSvgExC(step);
        }
    }

    // SVG Layout for Preset A
    function renderSvgExA(step) {
        let svg = '';
        const pos = {
            root: { x: 390, y: 40, label: 'שורש MAX' },
            E1: { x: 140, y: 140, label: 'E1 (MIN)' },
            E2: { x: 390, y: 140, label: 'E2 (MIN)' },
            E3: { x: 640, y: 140, label: 'E3 (MIN)' },
            L0: { x: 70, y: 260, label: '5' },
            L1: { x: 140, y: 260, label: '9' },
            L2: { x: 210, y: 260, label: '2' },
            L3: { x: 320, y: 260, label: step.nodes.L3.label || 'a' },
            L4: { x: 390, y: 260, label: step.nodes.L4.label || 'b' },
            L5: { x: 460, y: 260, label: step.nodes.L5.label || 'c' },
            L6: { x: 570, y: 260, label: step.nodes.L6.label || 'd' },
            L7: { x: 640, y: 260, label: step.nodes.L7.label || 'e' },
            L8: { x: 710, y: 260, label: step.nodes.L8.label || 'f' }
        };

        const edges = [
            ['root', 'E1'], ['root', 'E2'], ['root', 'E3'],
            ['E1', 'L0'], ['E1', 'L1'], ['E1', 'L2'],
            ['E2', 'L3'], ['E2', 'L4'], ['E2', 'L5'],
            ['E3', 'L6'], ['E3', 'L7'], ['E3', 'L8']
        ];

        edges.forEach(([u, v]) => {
            const edgeKey = `${u}-${v}`;
            const isPruned = step.prunedEdges.includes(edgeKey);
            const strokeColor = isPruned ? '#f43f5e' : '#334155';
            const strokeDash = isPruned ? 'stroke-dasharray="4,4"' : '';
            const strokeWidth = isPruned ? '3' : '2';

            svg += `<line x1="${pos[u].x}" y1="${pos[u].y}" x2="${pos[v].x}" y2="${pos[v].y}" stroke="${strokeColor}" stroke-width="${strokeWidth}" ${strokeDash} />`;

            if (isPruned) {
                const midX = (pos[u].x + pos[v].x) / 2;
                const midY = (pos[u].y + pos[v].y) / 2;
                svg += `<text x="${midX + 8}" y="${midY}" fill="#f43f5e" font-size="14" font-weight="bold">✂ נגזם!</text>`;
            }
        });

        for (let k in pos) {
            const nodeData = step.nodes[k];
            if (!nodeData) continue;
            const p = pos[k];
            let fill = '#1e293b';
            let stroke = '#475569';
            let textColor = '#ffffff';

            if (nodeData.state === 'active') {
                fill = '#1d4ed8';
                stroke = '#60a5fa';
            } else if (nodeData.state === 'done') {
                fill = '#065f46';
                stroke = '#34d399';
            } else if (nodeData.state === 'pruned' || nodeData.state === 'pruned_done') {
                fill = '#881337';
                stroke = '#fb7185';
            } else if (nodeData.state === 'visited') {
                fill = '#0369a1';
                stroke = '#38bdf8';
            }

            const isLeaf = k.startsWith('L');
            const r = isLeaf ? 20 : 26;

            svg += `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />`;

            const displayVal = nodeData.val !== undefined ? nodeData.val : p.label;
            svg += `<text x="${p.x}" y="${p.y + 5}" fill="${textColor}" font-size="${isLeaf ? '13' : '15'}" font-weight="bold" text-anchor="middle" font-family="JetBrains Mono, monospace">${displayVal}</text>`;

            if (!isLeaf) {
                svg += `<text x="${p.x}" y="${p.y - 32}" fill="#94a3b8" font-size="11" font-weight="bold" text-anchor="middle">${p.label}</text>`;
                svg += `<text x="${p.x}" y="${p.y + 44}" fill="#38bdf8" font-size="10" font-family="monospace" text-anchor="middle">[α:${nodeData.alpha}, β:${nodeData.beta}]</text>`;
            } else {
                svg += `<text x="${p.x}" y="${p.y + 34}" fill="#cbd5e1" font-size="10" text-anchor="middle">${p.label}</text>`;
            }
        }

        svgEl.innerHTML = svg;
    }

    // SVG Layout for Preset B
    function renderSvgExB(step) {
        let svg = '';
        const pos = {
            root: { x: 390, y: 35, label: 'שורש MAX' },
            B: { x: 195, y: 115, label: 'B (MIN)' },
            C: { x: 585, y: 115, label: 'C (MIN)' },
            D: { x: 100, y: 195, label: 'D (MAX)' },
            E: { x: 290, y: 195, label: 'E (MAX)' },
            F: { x: 490, y: 195, label: 'F (MAX)' },
            G: { x: 680, y: 195, label: 'G (MAX)' },
            L0: { x: 60, y: 280, label: '8' },
            L1: { x: 135, y: 280, label: '1' },
            L2: { x: 255, y: 280, label: '3' },
            L3: { x: 330, y: 280, label: '6' },
            L4: { x: 455, y: 280, label: '7' },
            L5: { x: 530, y: 280, label: '2' },
            L6: { x: 645, y: 280, label: '4' },
            L7: { x: 720, y: 280, label: '5' }
        };

        const edges = [
            ['root', 'B'], ['root', 'C'],
            ['B', 'D'], ['B', 'E'],
            ['C', 'F'], ['C', 'G'],
            ['D', 'L0'], ['D', 'L1'],
            ['E', 'L2'], ['E', 'L3'],
            ['F', 'L4'], ['F', 'L5'],
            ['G', 'L6'], ['G', 'L7']
        ];

        edges.forEach(([u, v]) => {
            svg += `<line x1="${pos[u].x}" y1="${pos[u].y}" x2="${pos[v].x}" y2="${pos[v].y}" stroke="#334155" stroke-width="2" />`;
        });

        for (let k in pos) {
            const n = step.nodes[k];
            if (!n) continue;
            const p = pos[k];
            const isLeaf = k.startsWith('L');
            let fill = isLeaf ? (n.state === 'visited' ? '#0284c7' : '#1e293b') : (n.state === 'done' ? '#065f46' : (n.state === 'active' ? '#1d4ed8' : '#1e293b'));
            let stroke = isLeaf ? '#475569' : (n.state === 'active' ? '#60a5fa' : '#334155');

            svg += `<circle cx="${p.x}" cy="${p.y}" r="${isLeaf ? 17 : 23}" fill="${fill}" stroke="${stroke}" stroke-width="2" />`;
            svg += `<text x="${p.x}" y="${p.y + 4}" fill="#ffffff" font-size="${isLeaf ? '12' : '14'}" font-weight="bold" text-anchor="middle">${n.val !== undefined ? n.val : p.label}</text>`;

            if (!isLeaf) {
                svg += `<text x="${p.x}" y="${p.y - 28}" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">${p.label}</text>`;
                svg += `<text x="${p.x}" y="${p.y + 36}" fill="#38bdf8" font-size="9" font-family="monospace" text-anchor="middle">[${n.alpha},${n.beta}]</text>`;
            }
        }

        svgEl.innerHTML = svg;
    }

    // SVG Layout for Preset C
    function renderSvgExC(step) {
        let svg = '';
        const pos = {
            root: { x: 390, y: 50, label: 'שורש MAX' },
            M1: { x: 230, y: 155, label: 'MIN 1' },
            M2: { x: 550, y: 155, label: 'MIN 2' },
            L0: { x: 160, y: 260, label: '+1' },
            L1: { x: 300, y: 260, label: '-1' },
            L2: { x: 480, y: 260, label: '+1' },
            L3: { x: 620, y: 260, label: '-1' }
        };

        const edges = [
            ['root', 'M1'], ['root', 'M2'],
            ['M1', 'L0'], ['M1', 'L1'],
            ['M2', 'L2'], ['M2', 'L3']
        ];

        edges.forEach(([u, v]) => {
            svg += `<line x1="${pos[u].x}" y1="${pos[u].y}" x2="${pos[v].x}" y2="${pos[v].y}" stroke="#334155" stroke-width="2" />`;
        });

        for (let k in pos) {
            const n = step.nodes[k];
            if (!n) continue;
            const p = pos[k];
            const isLeaf = k.startsWith('L');
            let fill = isLeaf ? (n.state === 'visited' ? (p.label.includes('+') ? '#047857' : '#be123c') : '#1e293b') : (n.state === 'done' ? '#065f46' : (n.state === 'active' ? '#1d4ed8' : '#1e293b'));

            svg += `<circle cx="${p.x}" cy="${p.y}" r="${isLeaf ? 21 : 27}" fill="${fill}" stroke="#475569" stroke-width="2.5" />`;
            svg += `<text x="${p.x}" y="${p.y + 5}" fill="#ffffff" font-size="${isLeaf ? '14' : '15'}" font-weight="black" text-anchor="middle">${n.val !== undefined ? n.val : p.label}</text>`;

            if (!isLeaf) {
                svg += `<text x="${p.x}" y="${p.y - 32}" fill="#94a3b8" font-size="11" font-weight="bold" text-anchor="middle">${p.label}</text>`;
                svg += `<text x="${p.x}" y="${p.y + 42}" fill="#38bdf8" font-size="10" font-family="monospace" text-anchor="middle">[α:${n.alpha}, β:${n.beta}]</text>`;
            }
        }

        svgEl.innerHTML = svg;
    }

    // Playback loop
    function stepForward() {
        if (currentStepIdx < simulationSteps.length - 1) {
            renderStep(currentStepIdx + 1);
            if (currentStepIdx === simulationSteps.length - 1) {
                pause();
                statusPill.textContent = "סימולציה הושלמה!";
                statusPill.className = "px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
            }
        } else {
            pause();
        }
    }

    function play() {
        if (isPlaying) return;
        if (currentStepIdx >= simulationSteps.length - 1) {
            renderStep(0);
        }
        isPlaying = true;
        playIcon.textContent = "⏸";
        playText.textContent = "השהה";
        statusPill.textContent = "פועל...";
        statusPill.className = "px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 font-bold";

        playTimer = setInterval(() => {
            stepForward();
        }, playbackSpeed);
    }

    function pause() {
        isPlaying = false;
        if (playTimer) clearInterval(playTimer);
        playIcon.textContent = "▶";
        playText.textContent = "הרץ הכל ברצף";
    }

    function togglePlay() {
        if (isPlaying) pause();
        else play();
    }

    function reset() {
        pause();
        statusPill.textContent = "מוכן לניסוי";
        statusPill.className = "px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30";
        renderStep(0);
    }

    // Event Listeners
    btnPlay.addEventListener('click', togglePlay);
    btnStep.addEventListener('click', () => { pause(); stepForward(); });
    btnReset.addEventListener('click', reset);

    btnPresetA.addEventListener('click', () => {
        currentPresetKey = 'exA';
        btnPresetA.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-md";
        btnPresetB.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white";
        btnPresetC.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white";
        reset();
        buildTreeAndSteps();
    });

    btnPresetB.addEventListener('click', () => {
        currentPresetKey = 'exB';
        btnPresetB.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-md";
        btnPresetA.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white";
        btnPresetC.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white";
        reset();
        buildTreeAndSteps();
    });

    btnPresetC.addEventListener('click', () => {
        currentPresetKey = 'exC';
        btnPresetC.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-md";
        btnPresetA.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white";
        btnPresetB.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white";
        reset();
        buildTreeAndSteps();
    });

    // Speed buttons
    const sSlow = document.getElementById('sim41-speed-slow');
    const sNorm = document.getElementById('sim41-speed-norm');
    const sFast = document.getElementById('sim41-speed-fast');

    sSlow.addEventListener('click', () => {
        playbackSpeed = 1600;
        sSlow.className = "px-2 py-1 rounded bg-blue-600 text-white font-bold";
        sNorm.className = "px-2 py-1 rounded bg-slate-800 hover:bg-slate-700";
        sFast.className = "px-2 py-1 rounded bg-slate-800 hover:bg-slate-700";
        if (isPlaying) { pause(); play(); }
    });
    sNorm.addEventListener('click', () => {
        playbackSpeed = 900;
        sNorm.className = "px-2 py-1 rounded bg-blue-600 text-white font-bold";
        sSlow.className = "px-2 py-1 rounded bg-slate-800 hover:bg-slate-700";
        sFast.className = "px-2 py-1 rounded bg-slate-800 hover:bg-slate-700";
        if (isPlaying) { pause(); play(); }
    });
    sFast.addEventListener('click', () => {
        playbackSpeed = 400;
        sFast.className = "px-2 py-1 rounded bg-blue-600 text-white font-bold";
        sSlow.className = "px-2 py-1 rounded bg-slate-800 hover:bg-slate-700";
        sNorm.className = "px-2 py-1 rounded bg-slate-800 hover:bg-slate-700";
        if (isPlaying) { pause(); play(); }
    });

    buildTreeAndSteps();
};
