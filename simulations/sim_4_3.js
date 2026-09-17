/**
 * 20551 - מבוא לבינה מלאכותית | פרק 4: חיפוש יריבותי ו-CSP
 * סימולציה 4.3: מנוע חיפוש עץ מונטה קרלו (MCTS) ונוסחת UCB1
 * -------------------------------------------------------------
 * מדמה צמיחה אסימטרית חיה של עץ MCTS עם 4 השלבים:
 * 1. Selection (בחירה עפ"י UCB1)
 * 2. Expansion (הרחבת עלה חדש)
 * 3. Simulation / Rollout (הרצת משחק הדמיה מהיר)
 * 4. Backpropagation (עדכון ביקורים וזכיות במעלה העץ)
 */

window.initSim4_3 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let explorationConst = 1.414; // sqrt(2)
    let isRunning = false;
    let runTimer = null;

    // Tree Structure
    let nodeIdCounter = 0;
    function createNode(name, parent = null) {
        return {
            id: ++nodeIdCounter,
            name: name,
            parent: parent,
            children: [],
            visits: 0,
            wins: 0,
            x: 0,
            y: 0,
            depth: parent ? parent.depth + 1 : 0
        };
    }

    let root = createNode("שורש (מצב התחלתי)");
    // Pre-populate some initial structure
    let currentIteration = 0;
    let currentPhase = 'ready'; // 'selection', 'expansion', 'simulation', 'backprop'
    let activePath = [];
    let selectedLeaf = null;
    let expandedNode = null;
    let lastSimResult = 0; // +1, 0, -1

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none" dir="rtl">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-xl font-black text-white flex items-center gap-2">
                        <span class="text-2xl">🎲</span> מעבדת חיפוש עץ מונטה קרלו (MCTS Engine)
                    </h3>
                    <p class="text-xs md:text-sm text-slate-400 mt-1">
                        צפו בצמיחה אסימטרית בזמן אמת ע"פ נוסחת <span class="text-amber-400 font-mono font-bold">UCB1</span> בארבעת השלבים המכריעים.
                    </p>
                </div>
                <div class="flex items-center gap-2">
                    <span id="sim43-phase-pill" class="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        מוכן לאיטרציה
                    </span>
                </div>
            </div>

            <!-- Dashboard Stats -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-[11px] text-slate-400 block mb-1">סך איטרציות שבוצעו</span>
                    <span id="sim43-stat-iter" class="text-xl font-black text-sky-400 font-mono">0</span>
                </div>
                <div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-[11px] text-slate-400 block mb-1">צמתים בעץ האסימטרי</span>
                    <span id="sim43-stat-nodes" class="text-xl font-black text-emerald-400 font-mono">1</span>
                </div>
                <div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-[11px] text-slate-400 block mb-1">עומק מקסימלי שנדגם</span>
                    <span id="sim43-stat-depth" class="text-xl font-black text-amber-300 font-mono">0</span>
                </div>
                <div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-[11px] text-slate-400 block mb-1">מהלך מוביל (הכי מבוקר)</span>
                    <span id="sim43-stat-best" class="text-xl font-black text-purple-300 font-mono">-</span>
                </div>
            </div>

            <!-- 4 Phase Visual Pipeline Indicator -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold text-center">
                <div id="sim43-p-select" class="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 transition-all text-slate-400">
                    1. Selection (בחירה עפ"י UCB1)
                </div>
                <div id="sim43-p-expand" class="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 transition-all text-slate-400">
                    2. Expansion (הרחבת ענף)
                </div>
                <div id="sim43-p-sim" class="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 transition-all text-slate-400">
                    3. Simulation (הדמיה מהירה)
                </div>
                <div id="sim43-p-backprop" class="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 transition-all text-slate-400">
                    4. Backpropagation (גיבוי)
                </div>
            </div>

            <!-- SVG Tree Visualizer Display Area -->
            <div class="bg-white p-4 rounded-2xl border border-slate-800 overflow-x-auto relative">
                <div class="min-w-[780px] h-[350px] relative">
                    <svg id="sim43-svg" class="w-full h-full block select-none"></svg>
                </div>
            </div>

            <!-- Explanation & UCB1 Formula Bar -->
            <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-2 text-xs">
                <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div class="text-slate-300" id="sim43-log-text">
                        לחצו על "צעד יחיד" לביצוע השלב הבא במחזור החיים של MCTS.
                    </div>
                    <div class="flex items-center gap-2 font-mono text-[11px] bg-amber-50 px-3 py-1.5 rounded-lg border border-slate-700 shrink-0">
                        <span class="text-slate-400">מקדם חקר (C):</span>
                        <input type="range" id="sim43-c-slider" min="0" max="30" value="14" class="w-20 accent-blue-500">
                        <span id="sim43-c-val" class="text-amber-400 font-bold">1.41</span>
                    </div>
                </div>
                <div class="text-[11px] text-slate-400 border-t border-slate-700/60 pt-2 flex flex-wrap items-center justify-between">
                    <span>💡 <strong>נוסחת UCB1:</strong> <code class="text-cyan-300 font-mono">UCB1 = (w_i / n_i) + C * sqrt(ln(N) / n_i)</code> [ניצול ענף רווחי + חקר ענף דל-דגימות].</span>
                    <span class="text-purple-300">כל צומת מציג: <strong>[W/N]</strong> (זכיות / ביקורים).</span>
                </div>
            </div>

            <!-- Controls Toolbar -->
            <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div class="flex items-center gap-2">
                    <button id="sim43-btn-phase" class="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                        <span>⏭ צעד הבא (שלב בודד)</span>
                    </button>
                    <button id="sim43-btn-iter" class="px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs transition-all">
                        איטרציה שלמה (4 שלבים)
                    </button>
                    <button id="sim43-btn-autorun" class="px-3.5 py-2 rounded-xl bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 hover:text-white text-xs transition-all">
                        ▶ הרצה רציפה (Auto)
                    </button>
                    <button id="sim43-btn-reset" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs transition-all">
                        איפוס
                    </button>
                </div>

                <div class="text-xs text-stone-600 font-medium font-mono">
                    AlphaZero Inspiration: החלפת Rollout ברשת עצבית
                </div>
            </div>
        </div>
    `;

    // Elements
    const svgEl = document.getElementById('sim43-svg');
    const pillEl = document.getElementById('sim43-phase-pill');
    const statIter = document.getElementById('sim43-stat-iter');
    const statNodes = document.getElementById('sim43-stat-nodes');
    const statDepth = document.getElementById('sim43-stat-depth');
    const statBest = document.getElementById('sim43-stat-best');
    const logText = document.getElementById('sim43-log-text');
    const cSlider = document.getElementById('sim43-c-slider');
    const cVal = document.getElementById('sim43-c-val');

    const pSelect = document.getElementById('sim43-p-select');
    const pExpand = document.getElementById('sim43-p-expand');
    const pSim = document.getElementById('sim43-p-sim');
    const pBackprop = document.getElementById('sim43-p-backprop');

    const btnPhase = document.getElementById('sim43-btn-phase');
    const btnIter = document.getElementById('sim43-btn-iter');
    const btnAutorun = document.getElementById('sim43-btn-autorun');
    const btnReset = document.getElementById('sim43-btn-reset');

    cSlider.addEventListener('input', (e) => {
        explorationConst = parseFloat((e.target.value / 10).toFixed(2));
        cVal.textContent = explorationConst.toFixed(2);
    });

    // UCB1 Calculation
    function calcUCB1(node, parentVisits) {
        if (node.visits === 0) return 999999; // Infinite priority for unvisited
        const exploitation = node.wins / node.visits;
        const exploration = explorationConst * Math.sqrt(Math.log(parentVisits) / node.visits);
        return exploitation + exploration;
    }

    // Step 1: Selection
    function doSelection() {
        highlightPhase('select');
        activePath = [root];
        let curr = root;

        while (curr.children.length > 0) {
            // Check if any child is unvisited
            const unvisited = curr.children.find(c => c.visits === 0);
            if (unvisited) {
                activePath.push(unvisited);
                selectedLeaf = unvisited;
                break;
            }

            // Pick child with highest UCB1
            let bestChild = null;
            let bestScore = -Infinity;
            for (let c of curr.children) {
                const score = calcUCB1(c, curr.visits);
                if (score > bestScore) {
                    bestScore = score;
                    bestChild = c;
                }
            }
            curr = bestChild;
            activePath.push(curr);
        }

        selectedLeaf = activePath[activePath.length - 1];
        pillEl.textContent = "שלב 1: Selection (בחירה)";
        pillEl.className = "px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 font-bold";
        logText.innerHTML = `<strong>שלב 1 (Selection):</strong> ניווט מהשורש עד לצומת <span class="text-amber-300 font-bold">${selectedLeaf.name}</span> ע"פ נוסחת UCB1 הגבוהה ביותר.`;
        currentPhase = 'expansion';
        renderTree();
    }

    // Step 2: Expansion
    function doExpansion() {
        highlightPhase('expand');
        // If leaf has reached depth limit or is already visited once, expand child
        if (selectedLeaf.depth < 4 && selectedLeaf.children.length < 3) {
            const childIndex = selectedLeaf.children.length + 1;
            const moveName = selectedLeaf === root ? `מהלך ${String.fromCharCode(64 + childIndex)}` : `${selectedLeaf.name}.${childIndex}`;
            expandedNode = createNode(moveName, selectedLeaf);
            selectedLeaf.children.push(expandedNode);
            activePath.push(expandedNode);
            logText.innerHTML = `<strong>שלב 2 (Expansion):</strong> נוסף ענף חדש <span class="text-cyan-300 font-bold">${expandedNode.name}</span> שלא נדגם קודם לכן.`;
        } else {
            expandedNode = selectedLeaf;
            logText.innerHTML = `<strong>שלב 2 (Expansion):</strong> הושג עומק מירבי בענף זה; נבחר צומת הקצה הקיים לסימולציה.`;
        }

        pillEl.textContent = "שלב 2: Expansion (הרחבה)";
        pillEl.className = "px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30";
        currentPhase = 'simulation';
        renderTree();
    }

    // Step 3: Simulation (Rollout)
    function doSimulation() {
        highlightPhase('sim');
        // Quick probabilistic simulation
        // 55% win (+1), 30% loss (0), 15% draw (0.5)
        const rnd = Math.random();
        if (rnd < 0.55) {
            lastSimResult = 1; // Win
        } else if (rnd < 0.85) {
            lastSimResult = 0; // Loss
        } else {
            lastSimResult = 0.5; // Draw
        }

        const resTxt = lastSimResult === 1 ? '<span class="text-emerald-400 font-bold">ניצחון (+1.0) 🎉</span>' : (lastSimResult === 0 ? '<span class="text-rose-400 font-bold">הפסד (0.0) ❌</span>' : '<span class="text-slate-300 font-bold">תיקו (0.5) ⚖️</span>');
        logText.innerHTML = `<strong>שלב 3 (Simulation):</strong> הרצת משחק אקראי מהיר מקצה העץ ועד לסיום. תוצאת ההדמיה: ${resTxt}.`;

        pillEl.textContent = "שלב 3: Simulation (הדמיה)";
        pillEl.className = "px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30";
        currentPhase = 'backprop';
        renderTree();
    }

    // Step 4: Backpropagation
    function doBackpropagation() {
        highlightPhase('backprop');
        for (let node of activePath) {
            node.visits += 1;
            node.wins += lastSimResult;
        }
        currentIteration++;

        logText.innerHTML = `<strong>שלב 4 (Backpropagation):</strong> תוצאת ההדמיה עלתה לאורך כל המסלול לשורש! מוני הביקורים וההצלחות עודכנו.`;
        pillEl.textContent = "איטרציה הסתיימה בהצלחה";
        pillEl.className = "px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";

        currentPhase = 'ready';
        activePath = [];
        selectedLeaf = null;
        expandedNode = null;
        renderTree();
    }

    function stepSinglePhase() {
        if (currentPhase === 'ready') doSelection();
        else if (currentPhase === 'expansion') doExpansion();
        else if (currentPhase === 'simulation') doSimulation();
        else if (currentPhase === 'backprop') doBackpropagation();
    }

    function doFullIteration() {
        doSelection();
        doExpansion();
        doSimulation();
        doBackpropagation();
    }

    function highlightPhase(phase) {
        pSelect.className = "p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 transition-all text-slate-400";
        pExpand.className = "p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 transition-all text-slate-400";
        pSim.className = "p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 transition-all text-slate-400";
        pBackprop.className = "p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 transition-all text-slate-400";

        if (phase === 'select') pSelect.className = "p-2 rounded-xl bg-amber-500/20 border border-amber-500 text-amber-300 font-black shadow-md";
        else if (phase === 'expand') pExpand.className = "p-2 rounded-xl bg-cyan-500/20 border border-cyan-500 text-cyan-300 font-black shadow-md";
        else if (phase === 'sim') pSim.className = "p-2 rounded-xl bg-purple-500/20 border border-purple-500 text-purple-300 font-black shadow-md";
        else if (phase === 'backprop') pBackprop.className = "p-2 rounded-xl bg-emerald-500/20 border border-emerald-500 text-emerald-300 font-black shadow-md";
    }

    // Compute tree layout
    function computeLayout() {
        let maxDepth = 0;
        let totalNodes = 0;

        function traverse(n, depth, leftBound, rightBound) {
            totalNodes++;
            if (depth > maxDepth) maxDepth = depth;
            n.x = (leftBound + rightBound) / 2;
            n.y = 40 + depth * 75;

            const childCount = n.children.length;
            if (childCount > 0) {
                const widthPerChild = (rightBound - leftBound) / childCount;
                for (let i = 0; i < childCount; i++) {
                    const cLeft = leftBound + i * widthPerChild;
                    const cRight = cLeft + widthPerChild;
                    traverse(n.children[i], depth + 1, cLeft, cRight);
                }
            }
        }

        traverse(root, 0, 20, 760);

        // Update stats
        statIter.textContent = currentIteration;
        statNodes.textContent = totalNodes;
        statDepth.textContent = maxDepth;

        // Best move (child of root with most visits)
        let bestChild = null;
        let maxV = -1;
        for (let c of root.children) {
            if (c.visits > maxV) {
                maxV = c.visits;
                bestChild = c;
            }
        }
        statBest.textContent = bestChild ? `${bestChild.name} (${bestChild.visits} ביקורים)` : '-';
    }

    // Render SVG
    function renderTree() {
        computeLayout();
        let svg = '';

        // Draw lines
        function drawLines(n) {
            for (let c of n.children) {
                const inActivePath = activePath.includes(n) && activePath.includes(c);
                const stroke = inActivePath ? '#38bdf8' : '#334155';
                const strokeWidth = inActivePath ? '3' : '1.5';
                svg += `<line x1="${n.x}" y1="${n.y}" x2="${c.x}" y2="${c.y}" stroke="${stroke}" stroke-width="${strokeWidth}" />`;
                drawLines(c);
            }
        }
        drawLines(root);

        // Draw nodes
        function drawNodes(n) {
            const inActivePath = activePath.includes(n);
            const isSelected = selectedLeaf === n;
            const isExpanded = expandedNode === n;

            let fill = '#1e293b';
            let stroke = '#475569';

            if (isExpanded) {
                fill = '#0891b2';
                stroke = '#22d3ee';
            } else if (isSelected) {
                fill = '#b45309';
                stroke = '#fbbf24';
            } else if (inActivePath) {
                fill = '#1d4ed8';
                stroke = '#60a5fa';
            } else if (n.visits > 0) {
                fill = '#0f172a';
                stroke = '#64748b';
            }

            const r = n === root ? 26 : 22;
            svg += `<circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />`;

            // Text W/N
            const wText = Number.isInteger(n.wins) ? n.wins : n.wins.toFixed(1);
            svg += `<text x="${n.x}" y="${n.y + 4}" fill="#ffffff" font-size="11" font-weight="black" text-anchor="middle" font-family="JetBrains Mono, monospace">${wText}/${n.visits}</text>`;

            // Label above
            svg += `<text x="${n.x}" y="${n.y - (r + 5)}" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">${n.name}</text>`;

            for (let c of n.children) {
                drawNodes(c);
            }
        }
        drawNodes(root);

        svgEl.innerHTML = svg;
    }

    // Auto-run toggle
    function toggleAutoRun() {
        if (isRunning) {
            isRunning = false;
            clearInterval(runTimer);
            btnAutorun.textContent = "▶ הרצה רציפה (Auto)";
            btnAutorun.className = "px-3.5 py-2 rounded-xl bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 hover:text-white text-xs transition-all";
        } else {
            isRunning = true;
            btnAutorun.textContent = "⏸ עצור הרצה";
            btnAutorun.className = "px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-all";
            runTimer = setInterval(() => {
                doFullIteration();
                if (currentIteration >= 40) {
                    toggleAutoRun();
                }
            }, 300);
        }
    }

    function reset() {
        if (isRunning) toggleAutoRun();
        nodeIdCounter = 0;
        root = createNode("שורש (מצב התחלתי)");
        currentIteration = 0;
        currentPhase = 'ready';
        activePath = [];
        selectedLeaf = null;
        expandedNode = null;
        highlightPhase('ready');
        logText.textContent = "העץ אופס. לחצו על צעד יחיד או איטרציה מלאה לבנייה מחדש.";
        pillEl.textContent = "מוכן לאיטרציה";
        pillEl.className = "px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30";
        renderTree();
    }

    // Attach controls
    btnPhase.addEventListener('click', stepSinglePhase);
    btnIter.addEventListener('click', doFullIteration);
    btnAutorun.addEventListener('click', toggleAutoRun);
    btnReset.addEventListener('click', reset);

    // Initial populate: 3 children of root
    root.children.push(createNode("מהלך A", root));
    root.children.push(createNode("מהלך B", root));
    root.children.push(createNode("מהלך C", root));

    renderTree();
};
