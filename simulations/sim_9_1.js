/**
 * Simulation 9.1: קללת הממדיות: מחשבון משאבים פוליגונלי ו-Noisy-OR
 * Multi-state CPT Parameter Explosion & Noisy-OR Linear Compression Lab
 */
window.initSim9_1 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
    <div class="sim-wrapper flex flex-col h-full bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-900 rounded-3xl overflow-hidden font-sans border-2 border-slate-700/80 shadow-2xl select-none" dir="rtl">
        <!-- Header Bar -->
        <div class="flex flex-wrap items-center justify-between p-4 border-b border-amber-200/80 bg-amber-50/90 gap-3">
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/40 text-sky-950 font-bold flex items-center justify-center font-bold text-sm">
                    9.1
                </div>
                <div>
                    <h4 class="font-black text-sm text-slate-900 flex items-center gap-2">
                        <span>קללת הממדיות: חישוב גדלי CPT ומודל Noisy-OR</span>
                        <span class="text-[10px] px-2 py-0.5 rounded-md bg-blue-900/60 text-blue-300 font-mono">Curse of Dimensionality</span>
                    </h4>
                    <p class="text-[11px] text-slate-700">השוואת משתנים בינאריים מול רב-ערכיים ודחיסת פרמטרים ליניארית ב-Noisy-OR</p>
                </div>
            </div>
            <!-- Mode Switcher -->
            <div class="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl border border-slate-300 text-xs">
                <button id="btn-mode-standard" class="px-3 py-1.5 rounded-lg font-bold transition-all bg-blue-600 text-slate-900 shadow-sm cursor-pointer">
                    רשת בוליאנית (15 פרמטרים)
                </button>
                <button id="btn-mode-multistate" class="px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer">
                    הרחבה רב-ערכית (96 פרמטרים)
                </button>
                <button id="btn-mode-noisyor" class="px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer">
                    דחיסת Noisy-OR
                </button>
            </div>
        </div>

        <!-- Main Workspace Grid -->
        <div class="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-y-auto">
            <!-- Left Panel: Interactive Graph & CPT Specs (7 cols) -->
            <div class="lg:col-span-7 flex flex-col gap-4">
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-3">
                    <div class="flex items-center justify-between border-b border-amber-200/80/80 pb-2.5">
                        <span class="text-xs font-bold text-sky-950 font-bold flex items-center gap-1.5">
                            <span>טופולוגיית הרשת: צמתים, הורים ומרחב המצבים</span>
                        </span>
                        <span id="label-network-status" class="text-[11px] font-mono text-emerald-950 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                            מצב: 5 משתנים בינאריים
                        </span>
                    </div>

                    <!-- SVG Network Canvas -->
                    <div class="relative w-full h-56 bg-[#fffefb] rounded-xl border border-amber-200/80 shadow-inner flex items-center justify-center overflow-hidden">
                        <svg id="cpt-network-svg" class="w-full h-full" viewBox="0 0 520 220">
                            <defs>
                                <marker id="arrow" viewBox="0 0 10 10" refX="18" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                                </marker>
                                <marker id="arrow-active" viewBox="0 0 10 10" refX="18" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                                </marker>
                            </defs>
                            <!-- Connections -->
                            <line id="edge-a-e" x1="100" y1="50" x2="260" y2="120" stroke="#475569" stroke-width="2" marker-end="url(#arrow)" />
                            <line id="edge-s-e" x1="260" y1="50" x2="260" y2="120" stroke="#475569" stroke-width="2" marker-end="url(#arrow)" />
                            <line id="edge-h-e" x1="420" y1="50" x2="260" y2="120" stroke="#475569" stroke-width="2" marker-end="url(#arrow)" />
                            <line id="edge-e-c" x1="260" y1="120" x2="340" y2="180" stroke="#475569" stroke-width="2" marker-end="url(#arrow)" />
                            <line id="edge-h-c" x1="420" y1="50" x2="340" y2="180" stroke="#475569" stroke-width="2" marker-end="url(#arrow)" />

                            <!-- Node A -->
                            <g id="node-a" class="cursor-pointer">
                                <circle cx="100" cy="50" r="24" fill="#0f172a" stroke="#3b82f6" stroke-width="2.5" />
                                <text x="100" y="47" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">A</text>
                                <text id="node-a-states" x="100" y="62" fill="#93c5fd" font-size="9" font-family="monospace" text-anchor="middle">|d|=2</text>
                            </g>

                            <!-- Node S -->
                            <g id="node-s" class="cursor-pointer">
                                <circle cx="260" cy="50" r="24" fill="#0f172a" stroke="#64748b" stroke-width="2" />
                                <text x="260" y="47" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">S</text>
                                <text x="260" y="62" fill="#cbd5e1" font-size="9" font-family="monospace" text-anchor="middle">|d|=2</text>
                            </g>

                            <!-- Node H -->
                            <g id="node-h" class="cursor-pointer">
                                <circle cx="420" cy="50" r="24" fill="#0f172a" stroke="#64748b" stroke-width="2" />
                                <text x="420" y="47" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">H</text>
                                <text x="420" y="62" fill="#cbd5e1" font-size="9" font-family="monospace" text-anchor="middle">|d|=2</text>
                            </g>

                            <!-- Node E (Target child of 3 parents) -->
                            <g id="node-e" class="cursor-pointer">
                                <circle cx="260" cy="120" r="26" fill="#1e1b4b" stroke="#818cf8" stroke-width="3" />
                                <text x="260" y="117" fill="#ffffff" font-size="14" font-weight="black" text-anchor="middle">E</text>
                                <text id="node-e-states" x="260" y="133" fill="#c7d2fe" font-size="9" font-family="monospace" text-anchor="middle">|d|=2</text>
                            </g>

                            <!-- Node C (Child of E and H) -->
                            <g id="node-c" class="cursor-pointer">
                                <circle cx="340" cy="180" r="24" fill="#0f172a" stroke="#06b6d4" stroke-width="2.5" />
                                <text x="340" y="177" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">C</text>
                                <text x="340" y="192" fill="#67e8f9" font-size="9" font-family="monospace" text-anchor="middle">|d|=2</text>
                            </g>
                        </svg>
                    </div>

                    <!-- Formula Explanation Card -->
                    <div class="p-3 bg-white/90 rounded-xl border border-amber-200/80 text-[11px] font-mono text-slate-800 space-y-1.5">
                        <div class="flex items-center justify-between text-sky-950 font-bold font-bold font-sans">
                            <span>נוסחת חישוב גודל טבלת CPT לצומת יחיד:</span>
                            <span class="text-xs text-slate-700">$(d - 1) \\times \\prod_{i} d_{p_i}$</span>
                        </div>
                        <div id="math-cpt-breakdown" class="text-slate-700 leading-relaxed text-xs">
                            A: (2-1) = 1 | S: (2-1) = 1 | H: (2-1) = 1 | E: (2-1)×(2×2×2) = 8 | C: (2-1)×(2×2) = 4
                        </div>
                    </div>
                </div>

                <!-- Noisy-OR Parameters Slider (Visible in Noisy-OR mode) -->
                <div id="panel-noisyor-controls" class="hidden bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 space-y-3">
                    <span class="text-xs font-bold text-amber-950 font-bold block">פרמטרים של מודל Noisy-OR לצומת E (עבור כל הורה):</span>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        <div class="space-y-1">
                            <label class="text-slate-700 text-[11px] block">הסתברות $q_A$ (כישלון הפעלה מ-A):</label>
                            <input id="slider-qa" type="range" min="0.05" max="0.95" step="0.05" value="0.2" class="w-full accent-blue-500 cursor-pointer">
                            <span id="val-qa" class="text-sky-950 font-bold font-mono text-[11px]">q_A = 0.20 ($p_A = 0.80$)</span>
                        </div>
                        <div class="space-y-1">
                            <label class="text-slate-700 text-[11px] block">הסתברות $q_S$ (כישלון הפעלה מ-S):</label>
                            <input id="slider-qs" type="range" min="0.05" max="0.95" step="0.05" value="0.3" class="w-full accent-blue-500 cursor-pointer">
                            <span id="val-qs" class="text-sky-950 font-bold font-mono text-[11px]">q_S = 0.30 ($p_S = 0.70$)</span>
                        </div>
                        <div class="space-y-1">
                            <label class="text-slate-700 text-[11px] block">הסתברות $q_H$ (כישלון הפעלה מ-H):</label>
                            <input id="slider-qh" type="range" min="0.05" max="0.95" step="0.05" value="0.4" class="w-full accent-blue-500 cursor-pointer">
                            <span id="val-qh" class="text-sky-950 font-bold font-mono text-[11px]">q_H = 0.40 ($p_H = 0.60$)</span>
                        </div>
                    </div>
                    <div class="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/50 text-[11px] text-amber-200">
                        נוסחת Noisy-OR: $P(E = true \\mid A, S, H) = 1 - \\prod_{i \\in Active} q_i$. נדרשים רק <strong>3 פרמטרים</strong> במקום 8!
                    </div>
                </div>
            </div>

            <!-- Right Panel: Visual Memory Meters & Comparison (5 cols) -->
            <div class="lg:col-span-5 flex flex-col gap-4">
                <!-- Memory Gauge Box -->
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-4">
                    <div class="flex items-center justify-between border-b border-amber-200/80 pb-2.5">
                        <span class="text-xs font-bold text-slate-200">מד עומס הפרמטרים (Memory & CPT Footprint)</span>
                        <span id="badge-total-params" class="text-xs px-2.5 py-0.5 rounded-full bg-blue-900/80 text-blue-300 font-black font-mono">
                            15 פרמטרים
                        </span>
                    </div>

                    <!-- Beaker / Bar Graph Visualizer -->
                    <div class="space-y-3">
                        <div class="space-y-1">
                            <div class="flex justify-between text-[11px] text-slate-700">
                                <span>צומת A</span>
                                <span id="bar-val-a" class="font-mono text-slate-900">1</span>
                            </div>
                            <div class="h-2 bg-amber-50/80 rounded-full overflow-hidden border border-amber-200/80">
                                <div id="bar-fill-a" class="h-full bg-blue-500 transition-all duration-300" style="width: 6.6%;"></div>
                            </div>
                        </div>

                        <div class="space-y-1">
                            <div class="flex justify-between text-[11px] text-slate-700">
                                <span>צומת S</span>
                                <span id="bar-val-s" class="font-mono text-slate-900">1</span>
                            </div>
                            <div class="h-2 bg-amber-50/80 rounded-full overflow-hidden border border-amber-200/80">
                                <div id="bar-fill-s" class="h-full bg-blue-500 transition-all duration-300" style="width: 6.6%;"></div>
                            </div>
                        </div>

                        <div class="space-y-1">
                            <div class="flex justify-between text-[11px] text-slate-700">
                                <span>צומת H</span>
                                <span id="bar-val-h" class="font-mono text-slate-900">1</span>
                            </div>
                            <div class="h-2 bg-amber-50/80 rounded-full overflow-hidden border border-amber-200/80">
                                <div id="bar-fill-h" class="h-full bg-blue-500 transition-all duration-300" style="width: 6.6%;"></div>
                            </div>
                        </div>

                        <div class="space-y-1">
                            <div class="flex justify-between text-[11px] text-slate-700 font-bold">
                                <span class="text-indigo-400">צומת E (מוקד ההתפוצצות)</span>
                                <span id="bar-val-e" class="font-mono text-indigo-300">8</span>
                            </div>
                            <div class="h-3.5 bg-amber-50/80 rounded-full overflow-hidden border border-amber-200/80">
                                <div id="bar-fill-e" class="h-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-300" style="width: 53.3%;"></div>
                            </div>
                        </div>

                        <div class="space-y-1">
                            <div class="flex justify-between text-[11px] text-slate-700">
                                <span>צומת C</span>
                                <span id="bar-val-c" class="font-mono text-slate-900">4</span>
                            </div>
                            <div class="h-2 bg-amber-50/80 rounded-full overflow-hidden border border-amber-200/80">
                                <div id="bar-fill-c" class="h-full bg-cyan-500 transition-all duration-300" style="width: 26.6%;"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Comparison Box -->
                    <div id="box-comparison-result" class="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-2">
                        <div class="flex items-center justify-between">
                            <span class="text-slate-700">התפלגות משותפת ללא רשת:</span>
                            <span id="val-joint-unconstrained" class="font-mono font-bold text-rose-400">2⁵ - 1 = 31</span>
                        </div>
                        <div class="flex items-center justify-between">
                            <span class="text-slate-700">סך פרמטרים בטבלאות CPT:</span>
                            <span id="val-cpt-constrained" class="font-mono font-bold text-emerald-950 font-bold">15 פרמטרים</span>
                        </div>
                        <div class="flex items-center justify-between border-t border-amber-200/80/80 pt-1.5 text-blue-300 font-black">
                            <span>חיסכון בפרמטרים:</span>
                            <span id="val-savings" class="font-mono">51.6% חיסכון</span>
                        </div>
                    </div>
                </div>

                <!-- Live Query Tester Box -->
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-2.5">
                    <span class="text-xs font-bold text-slate-200 block">בדיקת אירוע משותף ספציפי: $P(A, \\neg S, H, E, \\neg C)$</span>
                    <div class="p-2.5 bg-amber-50/80 rounded-lg font-mono text-xs text-cyan-300 leading-relaxed break-words">
                        $P(A) \\cdot P(\\neg S) \\cdot P(H) \\cdot P(E \\mid A, \\neg S, H) \\cdot P(\\neg C \\mid E, H)$
                    </div>
                    <p class="text-[11px] text-slate-700 leading-normal">
                        פירוק זה מוכיח מדוע $P(A, \\neg C, E) \\neq P(A)P(\\neg C)P(E)$ — המשתנים אינם בלתי תלויים לחלוטין אלא מקושרים דרך מסלולי השפעה ישירים.
                    </p>
                </div>
            </div>
        </div>
    </div>
    `;

    // State
    let currentMode = 'standard'; // 'standard' | 'multistate' | 'noisyor'

    // DOM Elements
    const btnStandard = document.getElementById('btn-mode-standard');
    const btnMultistate = document.getElementById('btn-mode-multistate');
    const btnNoisyOr = document.getElementById('btn-mode-noisyor');
    const labelStatus = document.getElementById('label-network-status');
    const mathBreakdown = document.getElementById('math-cpt-breakdown');
    const panelNoisyor = document.getElementById('panel-noisyor-controls');

    const badgeTotal = document.getElementById('badge-total-params');
    const barValA = document.getElementById('bar-val-a');
    const barValS = document.getElementById('bar-val-s');
    const barValH = document.getElementById('bar-val-h');
    const barValE = document.getElementById('bar-val-e');
    const barValC = document.getElementById('bar-val-c');

    const barFillA = document.getElementById('bar-fill-a');
    const barFillS = document.getElementById('bar-fill-s');
    const barFillH = document.getElementById('bar-fill-h');
    const barFillE = document.getElementById('bar-fill-e');
    const barFillC = document.getElementById('bar-fill-c');

    const nodeAStates = document.getElementById('node-a-states');
    const nodeEStates = document.getElementById('node-e-states');

    const valJoint = document.getElementById('val-joint-unconstrained');
    const valCpt = document.getElementById('val-cpt-constrained');
    const valSavings = document.getElementById('val-savings');

    // Sliders
    const sliderQa = document.getElementById('slider-qa');
    const sliderQs = document.getElementById('slider-qs');
    const sliderQh = document.getElementById('slider-qh');
    const valQa = document.getElementById('val-qa');
    const valQs = document.getElementById('val-qs');
    const valQh = document.getElementById('val-qh');

    function updateView() {
        if (currentMode === 'standard') {
            btnStandard.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-blue-600 text-slate-900 shadow-sm cursor-pointer';
            btnMultistate.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            btnNoisyOr.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            panelNoisyor.classList.add('hidden');

            labelStatus.textContent = 'מצב: 5 משתנים בינאריים';
            labelStatus.className = 'text-[11px] font-mono text-emerald-950 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800';

            nodeAStates.textContent = '|d|=2';
            nodeEStates.textContent = '|d|=2';

            mathBreakdown.innerHTML = 'A: (2-1) = 1 | S: (2-1) = 1 | H: (2-1) = 1 | E: (2-1)×(2×2×2) = 8 | C: (2-1)×(2×2) = 4 <br><strong class="text-emerald-950 font-bold">סך הכל: 1 + 1 + 1 + 8 + 4 = 15 פרמטרים</strong>';

            badgeTotal.textContent = '15 פרמטרים';
            badgeTotal.className = 'text-xs px-2.5 py-0.5 rounded-full bg-blue-900/80 text-blue-300 font-black font-mono';

            barValA.textContent = '1';
            barValS.textContent = '1';
            barValH.textContent = '1';
            barValE.textContent = '8';
            barValC.textContent = '4';

            barFillA.style.width = '6.6%';
            barFillS.style.width = '6.6%';
            barFillH.style.width = '6.6%';
            barFillE.style.width = '53.3%';
            barFillC.style.width = '26.6%';

            valJoint.textContent = '2⁵ - 1 = 31';
            valCpt.textContent = '15 פרמטרים';
            valSavings.textContent = '51.6% חיסכון במקום';
        } else if (currentMode === 'multistate') {
            btnStandard.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            btnMultistate.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-purple-600 text-slate-900 shadow-sm cursor-pointer';
            btnNoisyOr.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            panelNoisyor.classList.add('hidden');

            labelStatus.textContent = 'הרחבה: A ו-E בעלי 5 מצבים (|d|=5)';
            labelStatus.className = 'text-[11px] font-mono text-purple-400 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800';

            nodeAStates.textContent = '|d|=5';
            nodeEStates.textContent = '|d|=5';

            mathBreakdown.innerHTML = 'A: (5-1)=4 | S: 1 | H: 1 | E: (5-1)×(5×2×2) = 4×20 = 80 | C: (2-1)×(5×2) = 10 <br><strong class="text-rose-400">סך הכל: 4 + 1 + 1 + 80 + 10 = 96 פרמטרים (התפוצצות מעריכית!)</strong>';

            badgeTotal.textContent = '96 פרמטרים';
            badgeTotal.className = 'text-xs px-2.5 py-0.5 rounded-full bg-rose-900/80 text-rose-300 font-black font-mono';

            barValA.textContent = '4';
            barValS.textContent = '1';
            barValH.textContent = '1';
            barValE.textContent = '80 (זינוק מ-8!)';
            barValC.textContent = '10 (זינוק מ-4!)';

            barFillA.style.width = '4.1%';
            barFillS.style.width = '1%';
            barFillH.style.width = '1%';
            barFillE.style.width = '83.3%';
            barFillC.style.width = '10.4%';

            valJoint.textContent = '5×2×2×5×2 - 1 = 399';
            valCpt.textContent = '96 פרמטרים';
            valSavings.textContent = '76.0% חיסכון ביחס למלאה';
        } else if (currentMode === 'noisyor') {
            btnStandard.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            btnMultistate.className = 'px-3 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
            btnNoisyOr.className = 'px-3 py-1.5 rounded-lg font-bold transition-all bg-amber-600 text-slate-900 shadow-sm cursor-pointer';
            panelNoisyor.classList.remove('hidden');

            labelStatus.textContent = 'דחיסה: Noisy-OR מודל ליניארי';
            labelStatus.className = 'text-[11px] font-mono text-amber-950 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800';

            nodeAStates.textContent = '|d|=2';
            nodeEStates.textContent = 'Noisy-OR';

            mathBreakdown.innerHTML = 'A: 1 | S: 1 | H: 1 | E: רק 3 פרמטרים (p_A, p_S, p_H) במקום 8! | C: 4 <br><strong class="text-amber-950 font-bold">סך הכל: 1 + 1 + 1 + 3 + 4 = 10 פרמטרים בלבד!</strong>';

            badgeTotal.textContent = '10 פרמטרים בלבד';
            badgeTotal.className = 'text-xs px-2.5 py-0.5 rounded-full bg-amber-900/80 text-amber-300 font-black font-mono';

            barValA.textContent = '1';
            barValS.textContent = '1';
            barValH.textContent = '1';
            barValE.textContent = '3 (במקום 8)';
            barValC.textContent = '4';

            barFillA.style.width = '10%';
            barFillS.style.width = '10%';
            barFillH.style.width = '10%';
            barFillE.style.width = '30%';
            barFillC.style.width = '40%';

            valJoint.textContent = '2⁵ - 1 = 31';
            valCpt.textContent = '10 פרמטרים';
            valSavings.textContent = '67.7% חיסכון אדיר!';
        }

        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise([container]).catch(e => console.error(e));
        }
    }

    // Event Listeners
    btnStandard.addEventListener('click', () => { currentMode = 'standard'; updateView(); });
    btnMultistate.addEventListener('click', () => { currentMode = 'multistate'; updateView(); });
    btnNoisyOr.addEventListener('click', () => { currentMode = 'noisyor'; updateView(); });

    function updateSliderLabels() {
        const qa = parseFloat(sliderQa.value);
        const qs = parseFloat(sliderQs.value);
        const qh = parseFloat(sliderQh.value);

        valQa.innerHTML = `q_A = ${qa.toFixed(2)} (p_A = ${(1 - qa).toFixed(2)})`;
        valQs.innerHTML = `q_S = ${qs.toFixed(2)} (p_S = ${(1 - qs).toFixed(2)})`;
        valQh.innerHTML = `q_H = ${qh.toFixed(2)} (p_H = ${(1 - qh).toFixed(2)})`;
    }

    sliderQa.addEventListener('input', updateSliderLabels);
    sliderQs.addEventListener('input', updateSliderLabels);
    sliderQh.addEventListener('input', updateSliderLabels);

    updateView();
};
