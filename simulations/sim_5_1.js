/**
 * 20551 - מבוא לבינה מלאכותית | פרק 5: בעיות סיפוק אילוצים (CSPs)
 * סימולציה 5.1: מעבדת האילוצים השקופה (Transparent Constraints Lab)
 * -------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. ייצוג מפורק (Factored Representation): שלשת (X, D, C) במפה אינטראקטיבית.
 * 2. סוגי אילוצים: אונאריים (סינון צבעים מראש), בינאריים (שכנות), וגלובליים (AllDifferent).
 * 3. הדמיית אלגוריתם Régin לאילוץ AllDifferent: גרף דו-צדדי (משתנים מול ערכים),
 *    זיווג מקסימלי (Maximum Matching), רכיבים קשירים היטב (SCC) וסינון קשתות חסרות סיכוי.
 * 4. מצבי עבודה: Auto-Run (סיור מודרך), Interactive (חקירה ידנית), ו-Reset.
 */

window.initSim5_1 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'map'; // 'map' or 'regin'
    let isPlaying = false;
    let playTimer = null;
    let stepIndex = 0;

    // Australia map regions & default domains
    const REGIONS = {
        WA:  { x: 120, y: 190, name: "Western Australia", neighbors: ['NT', 'SA'], domain: ['R', 'G', 'B'], color: null },
        NT:  { x: 260, y: 130, name: "Northern Territory", neighbors: ['WA', 'SA', 'Q'], domain: ['R', 'G', 'B'], color: null },
        SA:  { x: 270, y: 260, name: "South Australia", neighbors: ['WA', 'NT', 'Q', 'NSW', 'V'], domain: ['R', 'G', 'B'], color: null },
        Q:   { x: 400, y: 160, name: "Queensland", neighbors: ['NT', 'SA', 'NSW'], domain: ['R', 'G', 'B'], color: null },
        NSW: { x: 420, y: 280, name: "New South Wales", neighbors: ['Q', 'SA', 'V'], domain: ['R', 'G', 'B'], color: null },
        V:   { x: 380, y: 350, name: "Victoria", neighbors: ['SA', 'NSW'], domain: ['R', 'G', 'B'], color: null },
        T:   { x: 440, y: 410, name: "Tasmania (Isolated)", neighbors: [], domain: ['R', 'G', 'B'], color: null }
    };

    const COLORS = {
        R: { name: "אדום (Red)", hex: "#f43f5e", bg: "bg-rose-500", text: "text-rose-400" },
        G: { name: "ירוק (Green)", hex: "#10b981", bg: "bg-emerald-500", text: "text-emerald-400" },
        B: { name: "כחול (Blue)", hex: "#3b82f6", bg: "bg-blue-500", text: "text-blue-400" }
    };

    let selectedColor = 'R';
    let unaryWA_NoRed = false;
    let allDiffActive = false;

    // Régin Bipartite Matching State
    // 4 Variables: X1, X2, X3, X4 | Values: V1, V2, V3, V4
    let reginData = {
        vars: [
            { id: 'X1', label: 'X1', domain: [1, 2], match: null },
            { id: 'X2', label: 'X2', domain: [1, 2], match: null },
            { id: 'X3', label: 'X3', domain: [1, 2, 3, 4], match: null },
            { id: 'X4', label: 'X4', domain: [3, 4], match: null }
        ],
        values: [
            { id: 1, label: 'ערך 1', matchedVar: null },
            { id: 2, label: 'ערך 2', matchedVar: null },
            { id: 3, label: 'ערך 3', matchedVar: null },
            { id: 4, label: 'ערך 4', matchedVar: null }
        ],
        prunedEdges: [], // [ {var: 'X3', val: 1}, ... ]
        matchedEdges: [] // [ {var: 'X1', val: 1}, ... ]
    };

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">🔬</span>
                            <h3 class="text-xl font-black text-stone-900">מעבדת האילוצים השקופה (Transparent Constraints Lab)</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">פרק 5.1</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            חקירת המצב המפורק (Factored Representation), אילוצים אונאריים ובינאריים, ואלגוריתם Régin ל-AllDifferent.
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-white/85 p-1.5 rounded-2xl border border-amber-200/80 shadow-xs">
                        <button id="sim51-tab-map" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'map' ? 'bg-blue-600 text-stone-900 shadow' : 'text-stone-600 hover:text-stone-900'}">
                            🗺️ גרף אילוצים (מפה)
                        </button>
                        <button id="sim51-tab-regin" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'regin' ? 'bg-blue-600 text-stone-900 shadow' : 'text-stone-600 hover:text-stone-900'}">
                            ⚡ אילוץ AllDiff ו-Régin
                        </button>
                    </div>
                </div>

                <!-- Main Workspace -->
                <div id="sim51-view-container"></div>

                <!-- Live Tutor Explanation Footer Box -->
                <div class="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/70 space-y-2">
                    <div class="flex items-center gap-2 text-xs font-bold text-amber-400">
                        <span>💡</span>
                        <span>תובנה פדגוגית בזמן אמת:</span>
                    </div>
                    <p id="sim51-tutor-text" class="text-xs md:text-sm text-stone-700 leading-relaxed">
                        ברוכים הבאים למעבדת ה-CSP! כאן תוכלו לראות במו עיניכם איך מודל פורמלי של משתנים, תחומים ואילוצים מחליף את ה"קופסה השחורה" של חיפוש עיוור. נסו להקצות צבעים למחוזות או עברו להמחשת Régin.
                    </p>
                </div>
            </div>
        `;

        setupHeaderEvents();
        if (activeTab === 'map') {
            renderMapView();
        } else {
            renderReginView();
        }
    }

    function setupHeaderEvents() {
        const btnMap = document.getElementById('sim51-tab-map');
        const btnRegin = document.getElementById('sim51-tab-regin');
        if (btnMap) btnMap.onclick = () => { activeTab = 'map'; stopAutoRun(); renderUI(); };
        if (btnRegin) btnRegin.onclick = () => { activeTab = 'regin'; stopAutoRun(); renderUI(); };
    }

    // ==========================================
    // VIEW 1: MAP COLORING & CONSTRAINT NETWORK
    // ==========================================
    function renderMapView() {
        const view = document.getElementById('sim51-view-container');
        if (!view) return;

        let totalConflicts = calculateConflicts();

        view.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Left/Center: Visual SVG Graph (Col 8) -->
                <div class="lg:col-span-8 bg-[#fffefb] rounded-2xl p-4 border border-amber-200/80 relative overflow-hidden flex flex-col items-center">
                    <div class="w-full flex items-center justify-between text-xs text-stone-600 font-medium mb-2 px-2">
                        <span class="font-bold">גרף אילוצים (צמתים = משתנים, קשתות = אילוצי שונות)</span>
                        <span id="sim51-conflicts-badge" class="px-2.5 py-0.5 rounded-full text-xs font-bold ${totalConflicts === 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}">
                            קונפליקטים פעילים: ${totalConflicts}
                        </span>
                    </div>

                    <!-- SVG Canvas -->
                    <svg id="sim51-map-svg" viewBox="0 0 540 460" class="w-full h-auto max-h-[380px]">
                        <!-- Edges (Constraints) -->
                        <g id="sim51-edges-group"></g>
                        <!-- Nodes (Regions) -->
                        <g id="sim51-nodes-group"></g>
                    </svg>

                    <!-- Pallet Bar for user color selection -->
                    <div class="mt-4 flex items-center gap-3 bg-white/85 p-2.5 rounded-xl border border-amber-200/80 shadow-xs">
                        <span class="text-xs font-bold text-stone-700">בחר צבע להשמה ידנית:</span>
                        ${['R', 'G', 'B'].map(c => `
                            <button class="sim51-color-picker px-3 py-1 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${selectedColor === c ? 'ring-2 ring-white scale-105 shadow-md' : 'opacity-70 hover:opacity-100'} ${COLORS[c].bg} text-stone-900" data-color="${c}">
                                <span>●</span>
                                <span>${c === 'R' ? 'אדום' : c === 'G' ? 'ירוק' : 'כחול'}</span>
                            </button>
                        `).join('')}
                        <button id="sim51-clear-node" class="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-stone-600 hover:text-stone-900 border border-slate-700">
                            מחק צבע (Clear)
                        </button>
                    </div>
                </div>

                <!-- Right: Controls & Domain Inspector (Col 4) -->
                <div class="lg:col-span-4 space-y-4">
                    <!-- Control Panel -->
                    <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-3">
                        <h4 class="text-xs font-black text-slate-200 uppercase tracking-wider">בקרת ניסוי ומנגנונים</h4>
                        <div class="grid grid-cols-2 gap-2">
                            <button id="sim51-autorun-btn" class="py-2 px-3 rounded-xl text-xs font-black transition-all ${isPlaying ? 'bg-amber-600 hover:bg-amber-500' : 'bg-blue-600 hover:bg-blue-500'} text-stone-900 shadow flex items-center justify-center gap-1.5">
                                <span>${isPlaying ? '⏸️ השהה' : '▶️ הדגמה מודרכת'}</span>
                            </button>
                            <button id="sim51-reset-btn" class="py-2 px-3 rounded-xl text-xs font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 transition-all flex items-center justify-center gap-1">
                                <span>🔄 איפוס לוח</span>
                            </button>
                        </div>

                        <!-- Unary & Global Constraint Toggles -->
                        <div class="space-y-2 pt-2 border-t border-slate-700/60">
                            <label class="flex items-center justify-between text-xs text-stone-700 cursor-pointer p-2 rounded-lg bg-amber-50/60 hover:bg-amber-50">
                                <span>אילוץ אונארי: פסילת אדום מ-WA</span>
                                <input type="checkbox" id="sim51-unary-wa" class="accent-blue-500 rounded" ${unaryWA_NoRed ? 'checked' : ''}>
                            </label>
                            <label class="flex items-center justify-between text-xs text-stone-700 cursor-pointer p-2 rounded-lg bg-amber-50/60 hover:bg-amber-50">
                                <span>אילוץ גלובלי: AllDiff (WA, NT, SA)</span>
                                <input type="checkbox" id="sim51-global-alldiff" class="accent-blue-500 rounded" ${allDiffActive ? 'checked' : ''}>
                            </label>
                        </div>
                    </div>

                    <!-- Variable Domain Table Inspector -->
                    <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-2.5">
                        <h4 class="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center justify-between">
                            <span>תחומי משתנים פעילים (Domains)</span>
                            <span class="text-[10px] text-blue-400 font-mono">D_i ⊆ {R,G,B}</span>
                        </h4>
                        <div class="space-y-1.5 max-h-[170px] overflow-y-auto pr-1">
                            ${Object.keys(REGIONS).map(r => `
                                <div class="flex items-center justify-between p-1.5 rounded-lg bg-amber-50/80 text-xs border border-amber-200/80">
                                    <span class="font-bold font-mono ${REGIONS[r].color ? COLORS[REGIONS[r].color].text : 'text-stone-700'}">${r} (${REGIONS[r].name})</span>
                                    <div class="flex items-center gap-1">
                                        ${REGIONS[r].domain.map(c => `
                                            <span class="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-stone-900 ${COLORS[c].bg} ${REGIONS[r].color === c ? 'ring-2 ring-white scale-110' : 'opacity-40'}">
                                                ${c}
                                            </span>
                                        `).join('')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;

        drawMapGraph();
        setupMapEvents();
    }

    function calculateConflicts() {
        let conflicts = 0;
        const checked = new Set();
        for (let r in REGIONS) {
            const c1 = REGIONS[r].color;
            if (!c1) continue;
            for (let n of REGIONS[r].neighbors) {
                const pairKey = [r, n].sort().join('-');
                if (checked.has(pairKey)) continue;
                checked.add(pairKey);
                if (REGIONS[n].color && REGIONS[n].color === c1) {
                    conflicts++;
                }
            }
        }
        return conflicts;
    }

    function drawMapGraph() {
        const edgesGroup = document.getElementById('sim51-edges-group');
        const nodesGroup = document.getElementById('sim51-nodes-group');
        if (!edgesGroup || !nodesGroup) return;

        edgesGroup.innerHTML = '';
        nodesGroup.innerHTML = '';

        const drawnEdges = new Set();

        // Draw Edges
        for (let r in REGIONS) {
            const p1 = REGIONS[r];
            for (let n of p1.neighbors) {
                const pairKey = [r, n].sort().join('-');
                if (drawnEdges.has(pairKey)) continue;
                drawnEdges.add(pairKey);

                const p2 = REGIONS[n];
                const isConflict = (p1.color && p2.color && p1.color === p2.color);

                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', p1.x);
                line.setAttribute('y1', p1.y);
                line.setAttribute('x2', p2.x);
                line.setAttribute('y2', p2.y);
                line.setAttribute('stroke', isConflict ? '#f43f5e' : '#334155');
                line.setAttribute('stroke-width', isConflict ? '3.5' : '2');
                if (isConflict) {
                    line.setAttribute('stroke-dasharray', '5,5');
                    line.classList.add('animate-pulse');
                }
                edgesGroup.appendChild(line);
            }
        }

        // Draw Nodes
        for (let r in REGIONS) {
            const node = REGIONS[r];
            const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            g.setAttribute('class', 'cursor-pointer group');
            g.onclick = () => onNodeClick(r);

            // Outer Glow Circle
            const glow = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            glow.setAttribute('cx', node.x);
            glow.setAttribute('cy', node.y);
            glow.setAttribute('r', '26');
            glow.setAttribute('fill', node.color ? COLORS[node.color].hex : '#1e293b');
            glow.setAttribute('opacity', node.color ? '0.2' : '0.1');
            glow.setAttribute('class', 'transition-all group-hover:opacity-40');
            g.appendChild(glow);

            // Inner Node Circle
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', node.x);
            circle.setAttribute('cy', node.y);
            circle.setAttribute('r', '20');
            circle.setAttribute('fill', node.color ? COLORS[node.color].hex : '#0f172a');
            circle.setAttribute('stroke', node.color ? '#ffffff' : '#475569');
            circle.setAttribute('stroke-width', '2.5');
            circle.setAttribute('class', 'transition-all group-hover:scale-105');
            g.appendChild(circle);

            // Label
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', node.x);
            text.setAttribute('y', node.y + 4);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('fill', '#ffffff');
            text.setAttribute('font-size', '11');
            text.setAttribute('font-weight', '900');
            text.setAttribute('font-family', 'JetBrains Mono, monospace');
            text.textContent = r;
            g.appendChild(text);

            nodesGroup.appendChild(g);
        }
    }

    function onNodeClick(regionKey) {
        if (selectedColor === null) {
            REGIONS[regionKey].color = null;
            updateTutor(`הצבע של ${regionKey} נוקה. הדומיין עדיין מכיל: {${REGIONS[regionKey].domain.join(', ')}}.`);
        } else {
            // Check unary
            if (unaryWA_NoRed && regionKey === 'WA' && selectedColor === 'R') {
                updateTutor(`⚠️ הפרת אילוץ אונארי! האילוץ הפעיל קובע כי WA ≠ Red, ולכן צבע זה אינו שייך לתחום החוקי.`);
                return;
            }
            REGIONS[regionKey].color = selectedColor;
            updateTutor(`הקצית את הצבע ${COLORS[selectedColor].name} למשתנה ${regionKey} (${REGIONS[regionKey].name}). שימו לב אם קשתות שכנות הפכו לאדומות מהבהבות!`);
        }
        renderMapView();
    }

    function setupMapEvents() {
        // Color Picker buttons
        document.querySelectorAll('.sim51-color-picker').forEach(btn => {
            btn.onclick = () => {
                selectedColor = btn.getAttribute('data-color');
                renderMapView();
            };
        });

        // Clear node button
        const clearBtn = document.getElementById('sim51-clear-node');
        if (clearBtn) {
            clearBtn.onclick = () => {
                selectedColor = null;
                updateTutor("מצב מחיקה פעיל: לחץ על צומת כלשהו בגרף כדי לנקות את ההשמה שלו.");
            };
        }

        // Unary Checkbox
        const unaryCheck = document.getElementById('sim51-unary-wa');
        if (unaryCheck) {
            unaryCheck.onchange = (e) => {
                unaryWA_NoRed = e.target.checked;
                if (unaryWA_NoRed) {
                    REGIONS.WA.domain = ['G', 'B'];
                    if (REGIONS.WA.color === 'R') REGIONS.WA.color = null;
                    updateTutor("הפעלת אילוץ אונארי: התחום של WA צומצם מ-{R, G, B} ל-{G, B} בלבד! צבע אדום נפסל באופן מיידי עוד לפני החיפוש.");
                } else {
                    REGIONS.WA.domain = ['R', 'G', 'B'];
                    updateTutor("הסרת אילוץ אונארי: התחום של WA הוחזר ל-{R, G, B}.");
                }
                renderMapView();
            };
        }

        // Global AllDiff Checkbox
        const allDiffCheck = document.getElementById('sim51-global-alldiff');
        if (allDiffCheck) {
            allDiffCheck.onchange = (e) => {
                allDiffActive = e.target.checked;
                if (allDiffActive) {
                    updateTutor("אילוץ AllDiff הופעל על המשולש המרכזי {WA, NT, SA}! שלושתם חייבים לקבל צבעים שונים הדדית. צפו בלשונית Régin כדי לראות איך האלגוריתם מוכיח זאת מתמטית.");
                } else {
                    updateTutor("אילוץ AllDiff בוטל.");
                }
            };
        }

        // Auto-run & Reset
        const btnAuto = document.getElementById('sim51-autorun-btn');
        const btnReset = document.getElementById('sim51-reset-btn');
        if (btnAuto) btnAuto.onclick = toggleAutoRun;
        if (btnReset) btnReset.onclick = resetMap;
    }

    function toggleAutoRun() {
        if (isPlaying) {
            stopAutoRun();
        } else {
            startAutoRun();
        }
    }

    function startAutoRun() {
        isPlaying = true;
        stepIndex = 0;
        resetMap();
        updateTutor("הרצת הדגמה מודרכת: סוכן ה-CSP מבצע הקצאה עקבית צעד-אחר-צעד...");
        renderMapView();

        const demoScript = [
            () => { REGIONS.WA.color = 'R'; updateTutor("צעד 1: הקצאת WA = אדום. השכנים NT ו-SA מאבדים את אדום מהאפשרויות הזמינות."); },
            () => { REGIONS.NT.color = 'G'; updateTutor("צעד 2: הקצאת NT = ירוק. כעת עבור SA נותר רק כחול עקב הקשתות ל-WA ו-NT!"); },
            () => { REGIONS.SA.color = 'B'; updateTutor("צעד 3: הקצאת SA = כחול. המשולש {WA, NT, SA} מושלם ללא שום קונפליקט."); },
            () => { REGIONS.Q.color = 'R'; updateTutor("צעד 4: הקצאת Q = אדום (שונה מ-NT ירוק ו-SA כחול)."); },
            () => { REGIONS.NSW.color = 'G'; updateTutor("צעד 5: הקצאת NSW = ירוק (שונה מ-Q אדום ו-SA כחול)."); },
            () => { REGIONS.V.color = 'R'; updateTutor("צעד 6: הקצאת V = אדום (שונה מ-SA כחול ו-NSW ירוק)."); },
            () => { REGIONS.T.color = 'B'; updateTutor("צעד 7: טסמניה (T) אינה מחוברת לאף מחוז! היא רכיב קשיר עצמאי וניתן לבחור לה כל צבע."); stopAutoRun(); }
        ];

        playTimer = setInterval(() => {
            if (stepIndex < demoScript.length) {
                demoScript[stepIndex]();
                stepIndex++;
                renderMapView();
            } else {
                stopAutoRun();
            }
        }, 1200);
    }

    function stopAutoRun() {
        isPlaying = false;
        if (playTimer) {
            clearInterval(playTimer);
            playTimer = null;
        }
        renderMapView();
    }

    function resetMap() {
        for (let r in REGIONS) {
            REGIONS[r].color = null;
            REGIONS[r].domain = ['R', 'G', 'B'];
        }
        unaryWA_NoRed = false;
        allDiffActive = false;
        updateTutor("הלוח אופס לחלוטין. כל התחומים הוחזרו למצב מלא.");
        renderMapView();
    }

    // ==========================================
    // VIEW 2: RÉGIN'S ALLDIFFERENT BIPARTITE LAB
    // ==========================================
    function renderReginView() {
        const view = document.getElementById('sim51-view-container');
        if (!view) return;

        view.innerHTML = `
            <div class="space-y-6">
                <!-- Info banner -->
                <div class="p-4 rounded-2xl bg-blue-950/40 border border-blue-800/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                    <div>
                        <h4 class="text-sm font-black text-blue-200 flex items-center gap-2">
                            <span>⚡</span> אלגוריתם Régin (1994) לסינון אילוץ AllDifferent
                        </h4>
                        <p class="text-xs text-stone-700 mt-1">
                            אילוץ גלובלי AllDifferent מיוצג כגרף דו-צדדי (משתנים בצד ימין, ערכים בצד שמאל).
                            באמצעות זיווג מקסימלי (Bipartite Matching) ואיתור רכיבים קשירים היטב (SCC), מסננים קשתות שלא יכולות להשתתף בשום זיווג חוקי בסיבוכיות מרשימה של <strong>O(√n·|E|)</strong>.
                        </p>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button id="sim51-regin-run" class="px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-stone-900 shadow-lg transition-all flex items-center gap-1.5">
                            <span>🚀</span> הרץ סינון Régin
                        </button>
                        <button id="sim51-regin-reset" class="px-3 py-2 rounded-xl text-xs font-bold bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 border border-slate-700">
                            🔄 איפוס
                        </button>
                    </div>
                </div>

                <!-- Interactive Bipartite Canvas -->
                <div class="bg-[#fffefb] p-6 rounded-2xl border border-amber-200/80 flex flex-col items-center">
                    <svg id="sim51-regin-svg" viewBox="0 0 600 280" class="w-full h-auto max-h-[320px]">
                        <!-- Edges -->
                        <g id="sim51-regin-edges"></g>
                        <!-- Left: Variables Nodes -->
                        <g id="sim51-regin-vars"></g>
                        <!-- Right: Values Nodes -->
                        <g id="sim51-regin-vals"></g>
                    </svg>

                    <!-- Legend -->
                    <div class="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs">
                        <span class="flex items-center gap-1.5 text-stone-600">
                            <span class="w-3 h-3 rounded-full bg-slate-700"></span> קשת תמיכה זמינה
                        </span>
                        <span class="flex items-center gap-1.5 text-emerald-400 font-bold">
                            <span class="w-3 h-3 rounded-full bg-emerald-500"></span> זיווג מקסימלי (Matching)
                        </span>
                        <span class="flex items-center gap-1.5 text-rose-400 font-bold">
                            <span class="w-3 h-0.5 border-t-2 border-dashed border-rose-500"></span> קשת שנפסלה ונמחקה ע"י Régin
                        </span>
                    </div>
                </div>

                <!-- Mathematical Breakdown Card -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div class="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1.5">
                        <span class="font-bold text-blue-400">שלב 1: זיווג מקסימלי</span>
                        <p class="text-stone-700">
                            מציאת התאמה חד-חד-ערכית שלכל משתנה יש ערך ייחודי. אם גודל הזיווג קטן מ-n, הבעיה חסרת פתרון באופן מיידי!
                        </p>
                    </div>
                    <div class="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1.5">
                        <span class="font-bold text-amber-400">שלב 2: בניית גרף מכוון ו-SCC</span>
                        <p class="text-stone-700">
                            מכוונים את קשתות הזיווג מימין לשמאל ואת שאר הקשתות משמאל לימין. מפעילים את אלגוריתם Tarjan לאיתור רכיבים קשירים היטב.
                        </p>
                    </div>
                    <div class="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1.5">
                        <span class="font-bold text-emerald-400">שלב 3: סינון קשתות חסרות תמיכה</span>
                        <p class="text-stone-700">
                            קשת שאינה בזיווג ואינה מחברת צמתים באותו SCC – לעולם לא תוכל להשתתף בזיווג חוקי ונמחקת מיד מהדומיין!
                        </p>
                    </div>
                </div>
            </div>
        `;

        drawReginGraph();
        setupReginEvents();
    }

    function drawReginGraph() {
        const edgesG = document.getElementById('sim51-regin-edges');
        const varsG = document.getElementById('sim51-regin-vars');
        const valsG = document.getElementById('sim51-regin-vals');
        if (!edgesG || !varsG || !valsG) return;

        edgesG.innerHTML = '';
        varsG.innerHTML = '';
        valsG.innerHTML = '';

        const varY = [40, 100, 160, 220];
        const valY = [40, 100, 160, 220];
        const xLeft = 140;
        const xRight = 460;

        // Draw Edges
        reginData.vars.forEach((v, vIdx) => {
            v.domain.forEach(val => {
                const valIdx = val - 1;
                const isMatched = reginData.matchedEdges.some(m => m.var === v.id && m.val === val);
                const isPruned = reginData.prunedEdges.some(p => p.var === v.id && p.val === val);

                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', xLeft);
                line.setAttribute('y1', varY[vIdx]);
                line.setAttribute('x2', xRight);
                line.setAttribute('y2', valY[valIdx]);

                if (isPruned) {
                    line.setAttribute('stroke', '#f43f5e');
                    line.setAttribute('stroke-width', '2');
                    line.setAttribute('stroke-dasharray', '4,4');
                    line.setAttribute('opacity', '0.4');
                } else if (isMatched) {
                    line.setAttribute('stroke', '#10b981');
                    line.setAttribute('stroke-width', '4');
                    line.setAttribute('opacity', '1');
                } else {
                    line.setAttribute('stroke', '#475569');
                    line.setAttribute('stroke-width', '1.5');
                    line.setAttribute('opacity', '0.6');
                }
                edgesG.appendChild(line);
            });
        });

        // Draw Variable Nodes (Left)
        reginData.vars.forEach((v, idx) => {
            const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', xLeft);
            circle.setAttribute('cy', varY[idx]);
            circle.setAttribute('r', '18');
            circle.setAttribute('fill', '#1e293b');
            circle.setAttribute('stroke', '#3b82f6');
            circle.setAttribute('stroke-width', '2.5');
            g.appendChild(circle);

            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', xLeft);
            text.setAttribute('y', varY[idx] + 4);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('fill', '#ffffff');
            text.setAttribute('font-size', '11');
            text.setAttribute('font-weight', '900');
            text.textContent = v.label;
            g.appendChild(text);

            varsG.appendChild(g);
        });

        // Draw Value Nodes (Right)
        reginData.values.forEach((val, idx) => {
            const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', xRight);
            circle.setAttribute('cy', valY[idx]);
            circle.setAttribute('r', '18');
            circle.setAttribute('fill', '#0f172a');
            circle.setAttribute('stroke', '#10b981');
            circle.setAttribute('stroke-width', '2.5');
            g.appendChild(circle);

            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', xRight);
            text.setAttribute('y', valY[idx] + 4);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('fill', '#ffffff');
            text.setAttribute('font-size', '10');
            text.setAttribute('font-weight', '800');
            text.textContent = val.label;
            g.appendChild(text);

            valsG.appendChild(g);
        });
    }

    function setupReginEvents() {
        const btnRun = document.getElementById('sim51-regin-run');
        const btnReset = document.getElementById('sim51-regin-reset');

        if (btnRun) {
            btnRun.onclick = () => {
                // Execute Régin filtering logic
                // Initial state: X1 in {1,2}, X2 in {1,2}, X3 in {1,2,3,4}, X4 in {3,4}
                // Matching: X1->1, X2->2, X3->3, X4->4
                reginData.matchedEdges = [
                    { var: 'X1', val: 1 },
                    { var: 'X2', val: 2 },
                    { var: 'X3', val: 3 },
                    { var: 'X4', val: 4 }
                ];

                // Prune edges: X3 cannot take 1 or 2 because {X1, X2} consume {1, 2} completely (Hall's marriage / SCC)!
                reginData.prunedEdges = [
                    { var: 'X3', val: 1 },
                    { var: 'X3', val: 2 }
                ];

                reginData.vars[2].domain = [3, 4]; // X3 domain filtered!

                updateTutor("אלגוריתם Régin זיהה כי {X1, X2} חולקים את התחום {1, 2} בלבד. לכן ערכים 1 ו-2 חייבים להיצרך על ידם, והקשתות (X3->1) ו-(X3->2) נמחקו לחלוטין! זהו כוח הסינון של אילוץ גלובלי.");
                drawReginGraph();
            };
        }

        if (btnReset) {
            btnReset.onclick = () => {
                reginData.matchedEdges = [];
                reginData.prunedEdges = [];
                reginData.vars[2].domain = [1, 2, 3, 4];
                updateTutor("הגרף הדו-צדדי אופס למצבו המקורי.");
                drawReginGraph();
            };
        }
    }

    function updateTutor(msg) {
        const tutor = document.getElementById('sim51-tutor-text');
        if (tutor) {
            tutor.innerHTML = msg;
        }
    }

    // Initial render
    renderUI();
};
