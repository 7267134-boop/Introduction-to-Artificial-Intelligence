/**
 * 20551 - מבוא לבינה מלאכותית | פרק 3: חיפוש מקומי מתקדם ומשחקים יריבותיים
 * סימולציה 3.5: מעבדת גיזום אלפא-בטא (Alpha-Beta Pruning Laboratory)
 * -------------------------------------------------------------
 * מדמה הרצה חיה של גיזום אלפא-בטא עם:
 * - מעקב חסמי [alpha, beta] בכל צומת
 * - אנימציית חיתוך ענפים מיותרים (Pruning Cut)
 * - השוואת סדר מהלכים: סדר אופטימלי (O(b^(m/2))) מול סדר גרוע (O(b^m))
 * - מונה חיסכון בצמתים בזמן אמת
 */

window.initSim3_5 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-lg font-black text-stone-900 flex items-center gap-2">
                        <span class="text-xl">✂️</span> מעבדת גיזום אלפא-בטא (Alpha-Beta Pruning)
                    </h3>
                    <p class="text-xs text-stone-600 mt-1 font-medium">
                        עקבו אחר חסמי <span class="text-emerald-800 font-mono font-bold">[α, β]</span> וראו כיצד ענפים שלמים נגזמים ללא שום פגיעה באופטימליות ההחלטה.
                    </p>
                </div>
                <div class="flex items-center gap-3">
                    <span id="sim35-status-badge" class="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        מוכן לסימולציה
                    </span>
                </div>
            </div>

            <!-- Dashboard Stats Row -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">סה"כ עלים שנבדקו</span>
                    <span id="sim35-stat-evaluated" class="text-xl font-black text-sky-400 font-mono">0 / 16</span>
                </div>
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">ענפים שנגזמו (נחסכו)</span>
                    <span id="sim35-stat-pruned" class="text-xl font-black text-emerald-800 font-mono font-bold">0</span>
                </div>
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">אחוז חיסכון במעבד</span>
                    <span id="sim35-stat-saving" class="text-xl font-black text-amber-900 font-mono font-bold">0%</span>
                </div>
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">ערך שורש סופי (MAX)</span>
                    <span id="sim35-stat-root" class="text-xl font-black text-purple-300 font-mono">-</span>
                </div>
            </div>

            <!-- SVG Tree Visualizer -->
            <div class="bg-white p-4 rounded-xl border border-slate-800 overflow-x-auto relative">
                <div class="min-w-[760px] h-[360px] relative">
                    <svg id="sim35-tree-svg" class="w-full h-full block select-none"></svg>
                </div>
            </div>

            <!-- Controls & Mode Toggles -->
            <div class="bg-white/85 p-4 rounded-xl border border-amber-200/80 shadow-xs space-y-4">
                <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <!-- Ordering Modes -->
                    <div class="flex items-center gap-2">
                        <span class="text-xs text-slate-300 font-bold">סדר פיתוח בנים:</span>
                        <button id="sim35-btn-mode-best" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-emerald-600 text-white shadow-sm">
                            ⭐ סדר אופטימלי (O(b^(m/2)))
                        </button>
                        <button id="sim35-btn-mode-worst" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white">
                            ❌ סדר גרוע (ללא גיזום)
                        </button>
                    </div>

                    <!-- Step Controls -->
                    <div class="flex items-center gap-2">
                        <button id="sim35-btn-play" class="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                            <span>▶ הרץ סימולציה שלמה</span>
                        </button>
                        <button id="sim35-btn-step" class="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs transition-all">
                            צעד בודד
                        </button>
                        <button id="sim35-btn-reset" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs transition-all">
                            איפוס
                        </button>
                    </div>
                </div>

                <!-- Explanation Banner -->
                <div class="text-xs text-slate-300 bg-amber-50/90 p-3 rounded-lg border border-amber-200/80 shadow-xs text-stone-800 flex items-center justify-between">
                    <span>
                        💡 <strong>חוק הגיזום:</strong> בצומת MIN גוזמים כאשר <code class="text-rose-400 font-mono font-bold">v ≤ α</code> (כי שחקן MAX שמעליו לעולם לא יאפשר זאת). בצומת MAX גוזמים כאשר <code class="text-emerald-800 font-mono font-bold font-bold">v ≥ β</code>.
                    </span>
                </div>
            </div>
        </div>
    `;

    // -------------------------------------------------------------
    // Tree Models (Depth 4 Binary Tree with 16 Leaves)
    // -------------------------------------------------------------
    // Best ordering tree: leaves arranged so that alpha-beta achieves maximum cuts
    const BEST_LEAVES = [10, 5, 7, 11, 2, 8, 4, 9, 14, 12, 15, 13, 3, 6, 1, 0];
    // Worst ordering tree: leaves arranged so that bad moves explored first -> almost no cuts
    const WORST_LEAVES = [2, 10, 4, 8, 5, 7, 1, 9, 3, 14, 0, 15, 6, 12, 11, 13];

    let currentMode = 'best'; // 'best' | 'worst'
    let leaves = [...BEST_LEAVES];

    // Tree execution events queue
    let steps = [];
    let currentStepIdx = 0;
    let autoInterval = null;

    // Node structure
    // Depth 0: Root MAX (idx 0)
    // Depth 1: MIN (idx 1, 2)
    // Depth 2: MAX (idx 3, 4, 5, 6)
    // Depth 3: MIN (idx 7..14)
    // Depth 4: Leaves (idx 15..30)

    function buildExecutionTrace() {
        steps = [];
        const evaluatedLeaves = Array(16).fill(false);
        const prunedNodes = new Set();
        const nodeValues = {};
        const nodeAlpha = {};
        const nodeBeta = {};

        function alphaBeta(nodeId, depth, isMax, alpha, beta) {
            steps.push({
                type: 'enter',
                nodeId,
                depth,
                isMax,
                alpha,
                beta
            });

            if (depth === 4) {
                // Leaf
                const leafIdx = nodeId - 15;
                evaluatedLeaves[leafIdx] = true;
                const val = leaves[leafIdx];
                nodeValues[nodeId] = val;
                steps.push({
                    type: 'leaf',
                    nodeId,
                    val,
                    alpha,
                    beta
                });
                return val;
            }

            const leftChild = nodeId * 2 + 1;
            const rightChild = nodeId * 2 + 2;

            if (isMax) {
                let v = -Infinity;
                // Left
                const leftVal = alphaBeta(leftChild, depth + 1, false, alpha, beta);
                v = Math.max(v, leftVal);
                alpha = Math.max(alpha, v);

                steps.push({
                    type: 'update_bounds',
                    nodeId,
                    v,
                    alpha,
                    beta
                });

                if (v >= beta) {
                    // Prune right child!
                    markPruned(rightChild, depth + 1);
                    steps.push({
                        type: 'prune',
                        prunedId: rightChild,
                        parentId: nodeId,
                        reason: `v (${v}) >= β (${beta})`
                    });
                    nodeValues[nodeId] = v;
                    return v;
                }

                // Right
                const rightVal = alphaBeta(rightChild, depth + 1, false, alpha, beta);
                v = Math.max(v, rightVal);
                alpha = Math.max(alpha, v);
                nodeValues[nodeId] = v;

                steps.push({
                    type: 'exit',
                    nodeId,
                    v,
                    alpha,
                    beta
                });
                return v;
            } else {
                let v = Infinity;
                // Left
                const leftVal = alphaBeta(leftChild, depth + 1, true, alpha, beta);
                v = Math.min(v, leftVal);
                beta = Math.min(beta, v);

                steps.push({
                    type: 'update_bounds',
                    nodeId,
                    v,
                    alpha,
                    beta
                });

                if (v <= alpha) {
                    // Prune right child!
                    markPruned(rightChild, depth + 1);
                    steps.push({
                        type: 'prune',
                        prunedId: rightChild,
                        parentId: nodeId,
                        reason: `v (${v}) <= α (${alpha})`
                    });
                    nodeValues[nodeId] = v;
                    return v;
                }

                // Right
                const rightVal = alphaBeta(rightChild, depth + 1, true, alpha, beta);
                v = Math.min(v, rightVal);
                beta = Math.min(beta, v);
                nodeValues[nodeId] = v;

                steps.push({
                    type: 'exit',
                    nodeId,
                    v,
                    alpha,
                    beta
                });
                return v;
            }
        }

        function markPruned(subRootId, depth) {
            prunedNodes.add(subRootId);
            if (depth < 4) {
                markPruned(subRootId * 2 + 1, depth + 1);
                markPruned(subRootId * 2 + 2, depth + 1);
            }
        }

        alphaBeta(0, 0, true, -Infinity, Infinity);
    }

    // -------------------------------------------------------------
    // SVG Rendering
    // -------------------------------------------------------------
    const svg = document.getElementById('sim35-tree-svg');

    function renderStaticTree(state) {
        if (!svg) return;
        svg.innerHTML = '';

        const width = 760;
        const height = 360;
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

        const levels = [
            [{ id: 0, x: width / 2, y: 30, isMax: true }],
            [{ id: 1, x: width * 0.25, y: 90, isMax: false }, { id: 2, x: width * 0.75, y: 90, isMax: false }],
            [
                { id: 3, x: width * 0.13, y: 155, isMax: true }, { id: 4, x: width * 0.37, y: 155, isMax: true },
                { id: 5, x: width * 0.63, y: 155, isMax: true }, { id: 6, x: width * 0.87, y: 155, isMax: true }
            ],
            [
                { id: 7, x: width * 0.07, y: 225, isMax: false }, { id: 8, x: width * 0.19, y: 225, isMax: false },
                { id: 9, x: width * 0.31, y: 225, isMax: false }, { id: 10, x: width * 0.43, y: 225, isMax: false },
                { id: 11, x: width * 0.57, y: 225, isMax: false }, { id: 12, x: width * 0.69, y: 225, isMax: false },
                { id: 13, x: width * 0.81, y: 225, isMax: false }, { id: 14, x: width * 0.93, y: 225, isMax: false }
            ]
        ];

        // Level 4: Leaves
        const leavesPos = [];
        for (let i = 0; i < 16; i++) {
            leavesPos.push({
                id: 15 + i,
                x: width * 0.04 + i * (width * 0.92 / 15),
                y: 300,
                val: leaves[i]
            });
        }

        // Draw Lines
        for (let d = 0; d < 3; d++) {
            levels[d].forEach(p => {
                const c1 = levels[d + 1].find(c => c.id === p.id * 2 + 1);
                const c2 = levels[d + 1].find(c => c.id === p.id * 2 + 2);
                if (c1) drawLine(p, c1, state);
                if (c2) drawLine(p, c2, state);
            });
        }
        levels[3].forEach(p => {
            const c1 = leavesPos.find(c => c.id === p.id * 2 + 1);
            const c2 = leavesPos.find(c => c.id === p.id * 2 + 2);
            if (c1) drawLine(p, c1, state);
            if (c2) drawLine(p, c2, state);
        });

        // Draw internal nodes
        for (let d = 0; d < 4; d++) {
            levels[d].forEach(n => drawNode(n, state));
        }

        // Draw leaves
        leavesPos.forEach(l => drawLeaf(l, state));
    }

    function drawLine(p1, p2, state) {
        const isPruned = state.prunedSet.has(p2.id);
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', p1.x);
        line.setAttribute('y1', p1.y);
        line.setAttribute('x2', p2.x);
        line.setAttribute('y2', p2.y);
        line.setAttribute('stroke', isPruned ? '#475569' : '#334155');
        line.setAttribute('stroke-dasharray', isPruned ? '4,4' : 'none');
        line.setAttribute('stroke-width', isPruned ? '1' : '1.5');
        svg.appendChild(line);
    }

    function drawNode(node, state) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        const isPruned = state.prunedSet.has(node.id);
        const isCurrent = (state.currentNodeId === node.id);

        const fill = isPruned ? '#0f172a' : (isCurrent ? '#3b82f6' : '#1e293b');
        const stroke = isPruned ? '#334155' : (isCurrent ? '#93c5fd' : (node.isMax ? '#10b981' : '#60a5fa'));

        if (node.isMax) {
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', node.x - 14);
            rect.setAttribute('y', node.y - 12);
            rect.setAttribute('width', 28);
            rect.setAttribute('height', 24);
            rect.setAttribute('rx', 6);
            rect.setAttribute('fill', fill);
            rect.setAttribute('stroke', stroke);
            rect.setAttribute('stroke-width', isCurrent ? '2.5' : '1.5');
            g.appendChild(rect);
        } else {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', node.x);
            circle.setAttribute('cy', node.y);
            circle.setAttribute('r', 13);
            circle.setAttribute('fill', fill);
            circle.setAttribute('stroke', stroke);
            circle.setAttribute('stroke-width', isCurrent ? '2.5' : '1.5');
            g.appendChild(circle);
        }

        // Value text
        const nodeVal = state.values[node.id];
        if (nodeVal !== undefined && !isPruned) {
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', node.x);
            text.setAttribute('y', node.y + 4);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('fill', '#ffffff');
            text.setAttribute('font-size', '10px');
            text.setAttribute('font-weight', 'bold');
            text.textContent = nodeVal;
            g.appendChild(text);
        }

        // Bounds label [alpha, beta]
        if (!isPruned && state.bounds[node.id]) {
            const bText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            bText.setAttribute('x', node.x);
            bText.setAttribute('y', node.y - 16);
            bText.setAttribute('text-anchor', 'middle');
            bText.setAttribute('fill', '#94a3b8');
            bText.setAttribute('font-size', '8px');
            bText.setAttribute('font-family', 'monospace');
            const aStr = state.bounds[node.id].alpha === -Infinity ? '-∞' : state.bounds[node.id].alpha;
            const bStr = state.bounds[node.id].beta === Infinity ? '+∞' : state.bounds[node.id].beta;
            bText.textContent = `[${aStr}, ${bStr}]`;
            g.appendChild(bText);
        }

        svg.appendChild(g);
    }

    function drawLeaf(leaf, state) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        const isPruned = state.prunedSet.has(leaf.id);
        const isEvaluated = state.evaluatedSet.has(leaf.id);

        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', leaf.x);
        circle.setAttribute('cy', leaf.y);
        circle.setAttribute('r', 11);
        circle.setAttribute('fill', isPruned ? '#0f172a' : (isEvaluated ? '#065f46' : '#1e293b'));
        circle.setAttribute('stroke', isPruned ? '#ef4444' : (isEvaluated ? '#34d399' : '#475569'));
        circle.setAttribute('stroke-dasharray', isPruned ? '2,2' : 'none');
        circle.setAttribute('stroke-width', '1.5');
        g.appendChild(circle);

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', leaf.x);
        text.setAttribute('y', leaf.y + 3.5);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', isPruned ? '#64748b' : (isEvaluated ? '#ecfdf5' : '#94a3b8'));
        text.setAttribute('font-size', '9px');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('font-family', 'monospace');
        text.textContent = isPruned ? '✂' : leaf.val;
        g.appendChild(text);

        svg.appendChild(g);
    }

    // -------------------------------------------------------------
    // Execution Animation Engine
    // -------------------------------------------------------------
    function getCurrentStateAtStep(stepIdx) {
        const state = {
            currentNodeId: null,
            values: {},
            bounds: {},
            evaluatedSet: new Set(),
            prunedSet: new Set()
        };

        for (let i = 0; i <= stepIdx && i < steps.length; i++) {
            const s = steps[i];
            if (s.type === 'enter') {
                state.currentNodeId = s.nodeId;
                state.bounds[s.nodeId] = { alpha: s.alpha, beta: s.beta };
            } else if (s.type === 'leaf') {
                state.currentNodeId = s.nodeId;
                state.evaluatedSet.add(s.nodeId);
                state.values[s.nodeId] = s.val;
            } else if (s.type === 'update_bounds') {
                state.currentNodeId = s.nodeId;
                state.values[s.nodeId] = s.v;
                state.bounds[s.nodeId] = { alpha: s.alpha, beta: s.beta };
            } else if (s.type === 'prune') {
                state.prunedSet.add(s.prunedId);
                // Recursively add all descendants
                const addAll = (id) => {
                    state.prunedSet.add(id);
                    if (id < 15) {
                        addAll(id * 2 + 1);
                        addAll(id * 2 + 2);
                    }
                };
                addAll(s.prunedId);
            } else if (s.type === 'exit') {
                state.currentNodeId = s.nodeId;
                state.values[s.nodeId] = s.v;
            }
        }

        return state;
    }

    function updateSimulationUI() {
        const state = getCurrentStateAtStep(currentStepIdx);
        renderStaticTree(state);

        const evaluatedCount = state.evaluatedSet.size;
        const prunedCount = Array.from(state.prunedSet).filter(id => id >= 15).length;
        const savingPercent = Math.round((prunedCount / 16) * 100);

        document.getElementById('sim35-stat-evaluated').innerText = `${evaluatedCount} / 16`;
        document.getElementById('sim35-stat-pruned').innerText = prunedCount;
        document.getElementById('sim35-stat-saving').innerText = `${savingPercent}%`;

        if (state.values[0] !== undefined) {
            document.getElementById('sim35-stat-root').innerText = state.values[0];
        } else {
            document.getElementById('sim35-stat-root').innerText = "-";
        }
    }

    function stepForward() {
        if (currentStepIdx < steps.length - 1) {
            currentStepIdx++;
            updateSimulationUI();
            return true;
        } else {
            stopPlay();
            document.getElementById('sim35-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
            document.getElementById('sim35-status-badge').innerText = "✅ הסימולציה הושלמה!";
            return false;
        }
    }

    function startPlay() {
        if (autoInterval) return;
        document.getElementById('sim35-btn-play').innerHTML = "<span>⏸ השהה</span>";
        document.getElementById('sim35-status-badge').innerText = "הרצה מתבצעת...";
        autoInterval = setInterval(() => {
            if (!stepForward()) {
                clearInterval(autoInterval);
                autoInterval = null;
            }
        }, 120);
    }

    function stopPlay() {
        if (autoInterval) {
            clearInterval(autoInterval);
            autoInterval = null;
        }
        document.getElementById('sim35-btn-play').innerHTML = "<span>▶ הרץ סימולציה שלמה</span>";
    }

    function resetSim() {
        stopPlay();
        currentStepIdx = 0;
        buildExecutionTrace();
        updateSimulationUI();
        document.getElementById('sim35-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30";
        document.getElementById('sim35-status-badge').innerText = "מוכן לסימולציה";
    }

    // Event Listeners
    document.getElementById('sim35-btn-play').addEventListener('click', () => {
        if (autoInterval) stopPlay();
        else startPlay();
    });

    document.getElementById('sim35-btn-step').addEventListener('click', () => {
        stopPlay();
        stepForward();
    });

    document.getElementById('sim35-btn-reset').addEventListener('click', resetSim);

    document.getElementById('sim35-btn-mode-best').addEventListener('click', () => {
        currentMode = 'best';
        leaves = [...BEST_LEAVES];
        document.getElementById('sim35-btn-mode-best').className = "px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-emerald-600 text-white shadow-sm";
        document.getElementById('sim35-btn-mode-worst').className = "px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white";
        resetSim();
    });

    document.getElementById('sim35-btn-mode-worst').addEventListener('click', () => {
        currentMode = 'worst';
        leaves = [...WORST_LEAVES];
        document.getElementById('sim35-btn-mode-worst').className = "px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-rose-600 text-white shadow-sm";
        document.getElementById('sim35-btn-mode-best').className = "px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white";
        resetSim();
    });

    // Initial setup
    resetSim();
};
