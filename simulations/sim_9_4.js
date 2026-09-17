/**
 * Simulation 9.4: מעבדת השפעת סדר משתנים ו-Variable Elimination
 * Variable Ordering, Fill-in Edges & Factor Elimination Lab
 */
window.initSim9_4 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
    <div class="sim-wrapper flex flex-col h-full bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl overflow-hidden font-sans border-2 border-stone-700/80 shadow-2xl select-none" dir="rtl">
        <!-- Header Bar -->
        <div class="flex flex-wrap items-center justify-between p-4 border-b border-amber-200/80 bg-amber-50/90 gap-3">
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-950 font-bold flex items-center justify-center font-bold text-sm">
                    9.4
                </div>
                <div>
                    <h4 class="font-black text-sm text-stone-900 flex items-center gap-2">
                        <span>סדר משתנים טופולוגי, קשתות גישור ו-Variable Elimination</span>
                        <span class="text-[10px] px-2 py-0.5 rounded-md bg-emerald-900/60 text-emerald-300 font-mono">Fill-in Edges & Factors</span>
                    </h4>
                    <p class="text-[11px] text-stone-600">השוואת רשת סיבתית (10 ערכים) מול רשת שנבנתה בסדר הפוך (13 ערכים) ואלגוריתם העלמת משתנים</p>
                </div>
            </div>
            <!-- Toggle Order View -->
            <div class="flex items-center gap-1.5 bg-stone-200/70 p-1 rounded-xl border border-stone-300 text-xs">
                <button id="btn-order-causal" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-emerald-600 text-stone-900 shadow-sm cursor-pointer">
                    רשת סיבתית מקורית (10 ערכים)
                </button>
                <button id="btn-order-reordered" class="px-3 py-1.5 rounded-lg font-bold transition-all text-stone-600 hover:text-stone-900 cursor-pointer">
                    סדר הפוך D,A,B,E,C (13 ערכים)
                </button>
            </div>
        </div>

        <!-- Main Workspace Grid -->
        <div class="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-y-auto">
            <!-- Left: Graph Comparison & SVG (7 cols) -->
            <div class="lg:col-span-7 flex flex-col gap-4">
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-3">
                    <div class="flex items-center justify-between border-b border-amber-200/80 pb-2">
                        <span id="title-order-graph" class="text-xs font-bold text-emerald-950 font-bold">
                            מבנה הרשת המקורית (סדר סיבתי טבעי: A, C, B, D, E)
                        </span>
                        <span id="badge-cpt-cost" class="text-xs px-2.5 py-0.5 rounded-full bg-emerald-900/80 text-emerald-300 font-black font-mono">
                            סך הכל: 10 ערכי CPT
                        </span>
                    </div>

                    <!-- SVG Canvas -->
                    <div class="relative w-full h-56 bg-amber-50/80 rounded-xl border border-amber-200/80 flex items-center justify-center overflow-hidden">
                        <svg id="order-svg" class="w-full h-full" viewBox="0 0 480 210">
                            <defs>
                                <marker id="arrow-emerald" viewBox="0 0 10 10" refX="17" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                                </marker>
                                <marker id="arrow-rose" viewBox="0 0 10 10" refX="17" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                                </marker>
                            </defs>

                            <!-- Dynamic Edges Group -->
                            <g id="edges-group">
                                <!-- Edges rendered by JS -->
                            </g>

                            <!-- Nodes -->
                            <!-- Node A -->
                            <g id="node-a-grp" transform="translate(80, 50)">
                                <circle r="22" fill="#0f172a" stroke="#10b981" stroke-width="2.5" />
                                <text y="5" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">A</text>
                            </g>
                            <!-- Node B -->
                            <g id="node-b-grp" transform="translate(200, 50)">
                                <circle r="22" fill="#0f172a" stroke="#10b981" stroke-width="2.5" />
                                <text y="5" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">B</text>
                            </g>
                            <!-- Node D -->
                            <g id="node-d-grp" transform="translate(320, 50)">
                                <circle r="22" fill="#0f172a" stroke="#10b981" stroke-width="2.5" />
                                <text y="5" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">D</text>
                            </g>
                            <!-- Node C -->
                            <g id="node-c-grp" transform="translate(320, 150)">
                                <circle r="22" fill="#0f172a" stroke="#10b981" stroke-width="2.5" />
                                <text y="5" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">C</text>
                            </g>
                            <!-- Node E -->
                            <g id="node-e-grp" transform="translate(200, 150)">
                                <circle r="22" fill="#0f172a" stroke="#10b981" stroke-width="2.5" />
                                <text y="5" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">E</text>
                            </g>
                        </svg>
                    </div>

                    <!-- Breakdown Table -->
                    <div id="box-breakdown-details" class="p-3 bg-amber-50/80 rounded-xl border border-amber-200/80 text-xs font-mono text-stone-700 space-y-1">
                        <!-- Populated by JS -->
                    </div>
                </div>
            </div>

            <!-- Right: Variable Elimination Slicer & Barren Nodes (5 cols) -->
            <div class="lg:col-span-5 flex flex-col gap-4">
                <!-- Variable Elimination Stepper -->
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-3">
                    <span class="text-xs font-bold text-slate-200 border-b border-amber-200/80 pb-2">
                        שלבי העלמת משתנים (Variable Elimination Factors)
                    </span>
                    <div class="space-y-2 text-xs font-mono text-stone-700">
                        <div class="p-2.5 rounded-lg bg-amber-50/80 border border-amber-200/80">
                            <span class="text-sky-950 font-bold block font-bold font-sans">שלב 1: Factor Multiplication</span>
                            איחוד כל ה-CPTs המכילים את משתנה ההעלמה $B$:<br>
                            $f_1(A, B, D, E) = P(B|A) \cdot P(D|B) \cdot P(E|B,C)$
                        </div>
                        <div class="p-2.5 rounded-lg bg-amber-50/80 border border-amber-200/80">
                            <span class="text-purple-400 block font-bold font-sans">שלב 2: Variable Summation</span>
                            דחיקת משתנה $B$ החוצה בסכימה:<br>
                            $f_2(A, D, E, C) = \sum_b f_1(A, b, D, E)$
                        </div>
                    </div>
                </div>

                <!-- Barren Node Optimization Card -->
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-2">
                    <span class="text-xs font-bold text-amber-300 flex items-center gap-1.5 border-b border-amber-200/80 pb-1.5">
                        <span>כלל הצומת העקר (Barren Node Rule)</span>
                    </span>
                    <p class="text-xs text-stone-700 leading-relaxed">
                        אם צומת בעלה אינו מופיע בשאילתה ואינו חלק מקבוצת הראיות (למשל צומת $D$ בשאילתה על $E$), ניתן <strong>למחוק אותו מיידית מהרשת</strong> באפס זמן ריצה מבלי להכפיל כלל את ה-CPT שלו, מכיוון ש-$\sum_d P(d \mid b) = 1.0$ מתבטל תמיד ל-1!
                    </p>
                </div>
            </div>
        </div>
    </div>
    `;

    // Elements
    const btnCausal = document.getElementById('btn-order-causal');
    const btnReordered = document.getElementById('btn-order-reordered');
    const titleGraph = document.getElementById('title-order-graph');
    const badgeCost = document.getElementById('badge-cpt-cost');
    const edgesGroup = document.getElementById('edges-group');
    const boxDetails = document.getElementById('box-breakdown-details');

    function renderOrder(order) {
        if (order === 'causal') {
            btnCausal.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-emerald-600 text-stone-900 shadow-sm cursor-pointer';
            btnReordered.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-stone-600 hover:text-stone-900 cursor-pointer';

            titleGraph.textContent = 'מבנה הרשת המקורית (סדר סיבתי טבעי: A, C, B, D, E)';
            titleGraph.className = 'text-xs font-bold text-emerald-950 font-bold';

            badgeCost.textContent = 'סך הכל: 10 ערכי CPT';
            badgeCost.className = 'text-xs px-2.5 py-0.5 rounded-full bg-emerald-900/80 text-emerald-300 font-black font-mono';

            // Edges: A->B, B->D, B->E, C->E
            edgesGroup.innerHTML = `
                <line x1="102" y1="50" x2="178" y2="50" stroke="#10b981" stroke-width="2.5" marker-end="url(#arrow-emerald)" />
                <line x1="222" y1="50" x2="298" y2="50" stroke="#10b981" stroke-width="2.5" marker-end="url(#arrow-emerald)" />
                <line x1="200" y1="72" x2="200" y2="128" stroke="#10b981" stroke-width="2.5" marker-end="url(#arrow-emerald)" />
                <line x1="300" y1="150" x2="222" y2="150" stroke="#10b981" stroke-width="2.5" marker-end="url(#arrow-emerald)" />
            `;

            boxDetails.innerHTML = `
                <span class="text-emerald-950 font-bold font-sans font-bold block">פירוט פרמטרים לפי הרשת המקורית:</span>
                <div>A: 2⁰ = 1 | C: 2⁰ = 1 | B(A): 2¹ = 2 | D(B): 2¹ = 2 | E(B,C): 2² = 4</div>
                <div class="text-emerald-300 font-bold border-t border-amber-200/80 pt-1">סך הכל: 1 + 1 + 2 + 2 + 4 = 10 ערכים חופשיים (מינימלי ואופטימלי!)</div>
            `;
        } else {
            btnCausal.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-stone-600 hover:text-stone-900 cursor-pointer';
            btnReordered.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-rose-600 text-stone-900 shadow-sm cursor-pointer';

            titleGraph.textContent = 'מבנה הרשת שנבנתה מחדש בסדר D, A, B, E, C (קשתות גישור עודפות!)';
            titleGraph.className = 'text-xs font-bold text-rose-400';

            badgeCost.textContent = 'סך הכל: 13 ערכי CPT (התייקרות!)';
            badgeCost.className = 'text-xs px-2.5 py-0.5 rounded-full bg-rose-900/80 text-rose-300 font-black font-mono';

            // Reordered edges: D->A, D->B, A->B, B->E, E->C, B->C
            edgesGroup.innerHTML = `
                <path d="M 300 40 Q 200 10 102 45" fill="none" stroke="#f43f5e" stroke-width="2" marker-end="url(#arrow-rose)" />
                <line x1="298" y1="50" x2="222" y2="50" stroke="#f43f5e" stroke-width="2" marker-end="url(#arrow-rose)" />
                <line x1="102" y1="50" x2="178" y2="50" stroke="#f43f5e" stroke-width="2" marker-end="url(#arrow-rose)" />
                <line x1="200" y1="72" x2="200" y2="128" stroke="#f43f5e" stroke-width="2" marker-end="url(#arrow-rose)" />
                <line x1="222" y1="150" x2="298" y2="150" stroke="#f43f5e" stroke-width="2" marker-end="url(#arrow-rose)" />
                <path d="M 215 65 Q 280 100 310 135" fill="none" stroke="#f43f5e" stroke-width="2" stroke-dasharray="4,3" marker-end="url(#arrow-rose)" />
            `;

            boxDetails.innerHTML = `
                <span class="text-rose-400 font-sans font-bold block">פירוט פרמטרים תחת סדר שגוי (מתוך פתרון הבחינה):</span>
                <div>D: 1 | A(D): 2¹ = 2 | B(D,A): 2² = 4 | E(B): 2¹ = 2 | C(E,B): 2² = 4</div>
                <div class="text-rose-300 font-bold border-t border-amber-200/80 pt-1">סך הכל: 1 + 2 + 4 + 2 + 4 = 13 ערכים חופשיים (תוספת של 30% בזיכרון!)</div>
            `;
        }

        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise([container]).catch(e => console.error(e));
        }
    }

    btnCausal.addEventListener('click', () => renderOrder('causal'));
    btnReordered.addEventListener('click', () => renderOrder('reordered'));

    renderOrder('causal');
};
