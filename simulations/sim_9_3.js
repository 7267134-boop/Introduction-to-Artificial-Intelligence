/**
 * Simulation 9.3: סימולטור הבחירות והמדיניות - הסקה רב-משתנית בסדום
 * Election, Policy & Attendance Multi-Variable Causal Engine
 */
window.initSim9_3 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
    <div class="sim-wrapper flex flex-col h-full bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-900 rounded-3xl overflow-hidden font-sans border-2 border-slate-700/80 shadow-2xl select-none" dir="rtl">
        <!-- Header Bar -->
        <div class="flex flex-wrap items-center justify-between p-4 border-b border-amber-200/80 bg-amber-50/90 gap-3">
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-xl bg-cyan-600/20 border border-cyan-500/40 text-sky-950 font-bold flex items-center justify-center font-bold text-sm">
                    9.3
                </div>
                <div>
                    <h4 class="font-black text-sm text-slate-900 flex items-center gap-2">
                        <span>סימולטור הבחירות והמדיניות: הסקה רב-משתנית</span>
                        <span class="text-[10px] px-2 py-0.5 rounded-md bg-cyan-900/60 text-cyan-300 font-mono">Election & Policy Net</span>
                    </h4>
                    <p class="text-[11px] text-slate-700">ניתוח הסתברותי מלא של תרחיש הבחירות: בחירת הירוקים (G), לגליזציה (M), תקציב (B) ונוכחות (C)</p>
                </div>
            </div>
            <!-- Query Selector Buttons -->
            <div class="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl border border-slate-300 text-xs flex-wrap">
                <button id="btn-q-gm" class="px-2.5 py-1.5 rounded-lg font-bold transition-all bg-cyan-600 text-slate-900 shadow-sm cursor-pointer">
                    P(G | M) לגליזציה
                </button>
                <button id="btn-q-gnc" class="px-2.5 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer">
                    P(G | ¬C) ירידה בנוכחות
                </button>
                <button id="btn-q-bmg" class="px-2.5 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer">
                    P(B | M, G) חסימת מרקוב
                </button>
                <button id="btn-q-joint" class="px-2.5 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer">
                    P(+g, +m, +b, +c) משותפת
                </button>
            </div>
        </div>

        <!-- Main Workspace Grid -->
        <div class="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-y-auto">
            <!-- Left: Network Topology Map (6 cols) -->
            <div class="lg:col-span-6 flex flex-col gap-4">
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-3">
                    <div class="flex items-center justify-between border-b border-amber-200/80 pb-2">
                        <span class="text-xs font-bold text-slate-200">מפת הרשת הסיבתית של עיריית סדום</span>
                        <span id="badge-current-evidence" class="text-[11px] font-mono text-sky-950 font-bold bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800">
                            ראיה נצפית: M = true
                        </span>
                    </div>

                    <!-- Network Diagram (SVG) -->
                    <div class="relative w-full h-56 bg-amber-50/80 rounded-xl border border-amber-200/80 flex items-center justify-center overflow-hidden">
                        <svg class="w-full h-full" viewBox="0 0 460 210">
                            <defs>
                                <marker id="arrow-cyan" viewBox="0 0 10 10" refX="17" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4" />
                                </marker>
                            </defs>
                            <!-- Links -->
                            <line id="link-g-m" x1="120" y1="50" x2="230" y2="105" stroke="#06b6d4" stroke-width="2.5" marker-end="url(#arrow-cyan)" />
                            <line id="link-m-b" x1="230" y1="105" x2="140" y2="165" stroke="#06b6d4" stroke-width="2" marker-end="url(#arrow-cyan)" />
                            <line id="link-m-c" x1="230" y1="105" x2="320" y2="165" stroke="#06b6d4" stroke-width="2" marker-end="url(#arrow-cyan)" />

                            <!-- Node G -->
                            <g id="svg-node-g" class="cursor-pointer">
                                <circle cx="120" cy="50" r="24" fill="#0f172a" stroke="#3b82f6" stroke-width="2.5" />
                                <text x="120" y="47" fill="#ffffff" font-size="13" font-weight="black" text-anchor="middle">G</text>
                                <text x="120" y="61" fill="#93c5fd" font-size="8.5" text-anchor="middle">בחירות</text>
                            </g>

                            <!-- Node M -->
                            <g id="svg-node-m" class="cursor-pointer">
                                <circle cx="230" cy="105" r="26" fill="#164e63" stroke="#06b6d4" stroke-width="3" />
                                <text x="230" y="102" fill="#ffffff" font-size="14" font-weight="black" text-anchor="middle">M</text>
                                <text x="230" y="117" fill="#67e8f9" font-size="8.5" text-anchor="middle">לגליזציה</text>
                            </g>

                            <!-- Node B -->
                            <g id="svg-node-b" class="cursor-pointer">
                                <circle cx="140" cy="165" r="24" fill="#0f172a" stroke="#64748b" stroke-width="2" />
                                <text x="140" y="162" fill="#ffffff" font-size="13" font-weight="black" text-anchor="middle">B</text>
                                <text x="140" y="176" fill="#cbd5e1" font-size="8.5" text-anchor="middle">תקציב</text>
                            </g>

                            <!-- Node C -->
                            <g id="svg-node-c" class="cursor-pointer">
                                <circle cx="320" cy="165" r="24" fill="#0f172a" stroke="#64748b" stroke-width="2" />
                                <text x="320" y="162" fill="#ffffff" font-size="13" font-weight="black" text-anchor="middle">C</text>
                                <text x="320" y="176" fill="#cbd5e1" font-size="8.5" text-anchor="middle">נוכחות</text>
                            </g>
                        </svg>
                    </div>

                    <!-- Summary Values in CPTs -->
                    <div class="grid grid-cols-2 gap-2 text-[11px] font-mono">
                        <div class="p-2 rounded-lg bg-amber-50/80 border border-amber-200/80 text-slate-800">
                            <span class="text-sky-950 font-bold block font-bold font-sans">הסתברויות בסיס:</span>
                            P(G) = 0.10 | P(¬G) = 0.90<br>
                            P(M|G) = 0.667 | P(M|¬G) = 0.25
                        </div>
                        <div class="p-2 rounded-lg bg-amber-50/80 border border-amber-200/80 text-slate-800">
                            <span class="text-sky-950 font-bold block font-bold font-sans">השלכות המדיניות:</span>
                            P(B|M) = 0.40 | P(B|¬M) = 0.20<br>
                            P(C|M) = 0.25 | P(C|¬M) = 0.50
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right: Calculation Steps & Derivation (6 cols) -->
            <div class="lg:col-span-6 flex flex-col gap-4">
                <div class="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-col gap-3">
                    <span id="title-query-step" class="text-xs font-bold text-cyan-300 border-b border-amber-200/80 pb-2">
                        שלבי החישוב המפורטים לשאילתה: P(G | M)
                    </span>

                    <!-- Mathematical Step Container -->
                    <div id="content-math-steps" class="space-y-3 text-xs font-mono">
                        <!-- Populated by JS -->
                    </div>

                    <!-- Pedagogical Rationale Box -->
                    <div id="content-rationale-box" class="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-slate-800 leading-relaxed font-sans space-y-1">
                        <!-- Populated by JS -->
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;

    // Elements
    const btnGM = document.getElementById('btn-q-gm');
    const btnGNC = document.getElementById('btn-q-gnc');
    const btnBMG = document.getElementById('btn-q-bmg');
    const btnJoint = document.getElementById('btn-q-joint');

    const badgeEvidence = document.getElementById('badge-current-evidence');
    const titleQuery = document.getElementById('title-query-step');
    const contentSteps = document.getElementById('content-math-steps');
    const contentRationale = document.getElementById('content-rationale-box');

    const nodeG = document.getElementById('svg-node-g').firstElementChild;
    const nodeM = document.getElementById('svg-node-m').firstElementChild;
    const nodeB = document.getElementById('svg-node-b').firstElementChild;
    const nodeC = document.getElementById('svg-node-c').firstElementChild;

    function resetNodes() {
        nodeG.setAttribute('fill', '#0f172a');
        nodeG.setAttribute('stroke', '#3b82f6');
        nodeM.setAttribute('fill', '#0f172a');
        nodeM.setAttribute('stroke', '#64748b');
        nodeB.setAttribute('fill', '#0f172a');
        nodeB.setAttribute('stroke', '#64748b');
        nodeC.setAttribute('fill', '#0f172a');
        nodeC.setAttribute('stroke', '#64748b');
    }

    function setQuery(query) {
        resetNodes();
        [btnGM, btnGNC, btnBMG, btnJoint].forEach(b => {
            b.className = 'px-2.5 py-1.5 rounded-lg font-bold transition-all text-slate-700 hover:text-slate-900 cursor-pointer';
        });

        if (query === 'gm') {
            btnGM.className = 'px-2.5 py-1.5 rounded-lg font-bold transition-all bg-cyan-600 text-slate-900 shadow-sm cursor-pointer';
            badgeEvidence.textContent = 'ראיה נצפית: M = true (לגליזציה)';
            titleQuery.textContent = 'הסקה אבחנתית: מה הסיכוי שהירוקים נבחרו בהינתן שהמריחואנה חוקית?';

            nodeM.setAttribute('fill', '#164e63');
            nodeM.setAttribute('stroke', '#06b6d4');
            nodeG.setAttribute('stroke', '#38bdf8');

            contentSteps.innerHTML = `
                <div class="p-2.5 bg-amber-50/80 rounded-lg border border-amber-200/80/80 space-y-1">
                    <span class="text-sky-950 font-bold font-sans font-bold block">1. חישוב הסתברות המכנה P(M) לפי נוסחת ההסתברות השלמה:</span>
                    <div>$P(M) = P(M|G)P(G) + P(M|\\neg G)P(\\neg G)$</div>
                    <div class="text-slate-800">$= 0.667 \\times 0.1 + 0.25 \\times 0.9 = 0.0667 + 0.225 = \\mathbf{0.2917}$</div>
                </div>
                <div class="p-2.5 bg-amber-50/80 rounded-lg border border-amber-200/80/80 space-y-1">
                    <span class="text-sky-950 font-bold font-sans font-bold block">2. הפעלת חוק בייס לחישוב P(G | M):</span>
                    <div>$P(G|M) = \\frac{P(M|G)P(G)}{P(M)} = \\frac{0.667 \\times 0.1}{0.2917} = \\frac{0.0667}{0.2917} \\approx \\mathbf{0.2286} \\quad (22.86\\%)$</div>
                </div>
            `;

            contentRationale.innerHTML = `
                <span class="font-bold text-cyan-300 block">💡 תובנה פדגוגית מתוך הפתרון:</span>
                <p>לפני קבלת הראיה, הסיכוי הפריורי של מפלגת הירוקים לנצח היה 10% בלבד. הידיעה שהמריחואנה הפכה לחוקית מקפיצה את ההסתברות של הירוקים לנצח ליותר מפי 2 (ל-22.86%), מכיוון שהם תומכים בכך בשיעור של 66.7% לעומת 25% בלבד במפלגות אחרות!</p>
            `;
        } else if (query === 'gnc') {
            btnGNC.className = 'px-2.5 py-1.5 rounded-lg font-bold transition-all bg-cyan-600 text-slate-900 shadow-sm cursor-pointer';
            badgeEvidence.textContent = 'ראיה נצפית: C = false (ירידה בהגעה למפגשים)';
            titleQuery.textContent = 'הסקה עקיפה דרך משתנה מתווך: P(G | ¬C)';

            nodeC.setAttribute('fill', '#831843');
            nodeC.setAttribute('stroke', '#f43f5e');
            nodeG.setAttribute('stroke', '#38bdf8');

            contentSteps.innerHTML = `
                <div class="p-2.5 bg-amber-50/80 rounded-lg border border-amber-200/80/80 space-y-1">
                    <span class="text-sky-950 font-bold font-sans font-bold block">1. חישוב מונה P(G, ¬C) עם M כמשתנה מתווך:</span>
                    <div>$P(G, \\neg C) = P(\\neg C|M)P(M|G)P(G) + P(\\neg C|\\neg M)P(\\neg M|G)P(G)$</div>
                    <div class="text-slate-800">$= 0.75 \\times 0.0667 + 0.5 \\times (0.333 \\times 0.1) = 0.05 + 0.01666 = \\mathbf{0.06666}$</div>
                </div>
                <div class="p-2.5 bg-amber-50/80 rounded-lg border border-amber-200/80/80 space-y-1">
                    <span class="text-sky-950 font-bold font-sans font-bold block">2. חישוב מכנה P(¬C):</span>
                    <div>$P(\\neg C) = 0.75 \\times 0.2917 + 0.5 \\times (1 - 0.2917) = 0.2188 + 0.3542 = \\mathbf{0.5729}$</div>
                </div>
                <div class="p-2.5 bg-amber-50/80 rounded-lg border border-amber-200/80/80 space-y-1">
                    <span class="text-sky-950 font-bold font-sans font-bold block">3. חלוקה סופית:</span>
                    <div>$P(G|\\neg C) = \\frac{0.06666}{0.5729} \\approx \\mathbf{0.1163} \\quad (11.63\\%)$</div>
                </div>
            `;

            contentRationale.innerHTML = `
                <span class="font-bold text-cyan-300 block">💡 תובנה פדגוגית:</span>
                <p>אחוז ההגעה למפגשים ירד (¬C). מאחר שירידה בנוכחות שכיחה יותר כאשר מריחואנה חוקית (75% מול 50%), ראיה זו מעלה בעקיפין את הסיכוי שמריחואנה חוקית, ובכך מקפיצה גם את הסיכוי שהירוקים נבחרו מ-10% ל-11.63%!</p>
            `;
        } else if (query === 'bmg') {
            btnBMG.className = 'px-2.5 py-1.5 rounded-lg font-bold transition-all bg-cyan-600 text-slate-900 shadow-sm cursor-pointer';
            badgeEvidence.textContent = 'ראיה: M ידוע ו-G ידוע';
            titleQuery.textContent = 'אי-תלות מותנית ושמיכת מרקוב: P(B | M, G)';

            nodeM.setAttribute('fill', '#164e63');
            nodeM.setAttribute('stroke', '#06b6d4');
            nodeG.setAttribute('fill', '#1e3a8a');
            nodeB.setAttribute('stroke', '#38bdf8');

            contentSteps.innerHTML = `
                <div class="p-2.5 bg-amber-50/80 rounded-lg border border-amber-200/80/80 space-y-1.5">
                    <span class="text-emerald-950 font-bold font-sans font-bold block">תכונת מרקוב המקומית (Markov Shielding):</span>
                    <div>צומת B מושפע ישירות אך ורק מהורו M בגרף ($M \\to B$).</div>
                    <div class="text-cyan-300 font-bold">$B \\perp G \\mid M$ (B בלתי תלוי ב-G בהינתן M)</div>
                    <div class="text-slate-200 border-t border-amber-200/80 pt-1">
                        לפיכך: $P(B \\mid M, G) = P(B \\mid M) = \\mathbf{0.40}$
                    </div>
                </div>
            `;

            contentRationale.innerHTML = `
                <span class="font-bold text-emerald-950 font-bold block">💡 עקרון המפתח:</span>
                <p>ברגע שמצבו של ההורה הישיר $M$ ידוע בוודאות, שום מידע על האב הקדמון $G$ אינו יכול לשנות את ההסתברות של $B$. המסלול חסום לחלוטין!</p>
            `;
        } else if (query === 'joint') {
            btnJoint.className = 'px-2.5 py-1.5 rounded-lg font-bold transition-all bg-cyan-600 text-slate-900 shadow-sm cursor-pointer';
            badgeEvidence.textContent = 'חישוב התפלגות משותפת מלאה';
            titleQuery.textContent = 'סמנטיקה גלובלית: חישוב P(+g, +m, +b, +c)';

            [nodeG, nodeM, nodeB, nodeC].forEach(n => {
                n.setAttribute('fill', '#1e293b');
                n.setAttribute('stroke', '#38bdf8');
            });

            contentSteps.innerHTML = `
                <div class="p-2.5 bg-amber-50/80 rounded-lg border border-amber-200/80/80 space-y-1.5">
                    <span class="text-sky-950 font-bold font-sans font-bold block">פירוק לפי כלל השרשרת של הרשת:</span>
                    <div>$P(G, M, B, C) = P(G) \\cdot P(M|G) \\cdot P(B|M) \\cdot P(C|M)$</div>
                    <div class="text-slate-800">$= 0.1 \\times 0.667 \\times 0.4 \\times 0.25$</div>
                    <div class="text-emerald-950 font-bold font-bold">$= \\mathbf{0.00667} \\quad (0.667\\%)$</div>
                </div>
            `;

            contentRationale.innerHTML = `
                <span class="font-bold text-blue-300 block">💡 כוח הדחיסות של הרשת:</span>
                <p>במקום לשמור טבלת ענק של $2^4 = 16$ תאים, חישבנו את האירוע המשותף ישירות מ-4 מספרים מקומיים בלבד!</p>
            `;
        }

        if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise([container]).catch(e => console.error(e));
        }
    }

    btnGM.addEventListener('click', () => setQuery('gm'));
    btnGNC.addEventListener('click', () => setQuery('gnc'));
    btnBMG.addEventListener('click', () => setQuery('bmg'));
    btnJoint.addEventListener('click', () => setQuery('joint'));

    setQuery('gm');
};
