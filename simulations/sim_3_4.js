/**
 * 20551 - מבוא לבינה מלאכותית | פרק 3: חיפוש מקומי מתקדם ומשחקים יריבותיים
 * סימולציה 3.4: חוקר ומפעפע עצי מינימקס (Interactive Minimax Tree Explorer)
 * -------------------------------------------------------------
 * הדמיה מלאה של עץ משחק מינימקס (עומק 3) עם 12 ערכי עלי ברירת מחדל:
 * [+3, +5, -1, +2, -3, -2, -4, +1, -5, -1, -4, +5]
 * - מאפשר הרצה צעד-אחר-צעד
 * - מאפשר עריכה חיה של ערכי העלים ובדיקת השפעתם על החלטת השורש
 * - הדגשת מסלול האסטרטגיה האופטימלית בזמן אמת
 */

window.initSim3_4 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-lg font-black text-stone-900 flex items-center gap-2">
                        <span class="text-xl">👑</span> חוקר עץ מינימקס (Minimax Game Tree Explorer)
                    </h3>
                    <p class="text-xs text-stone-600 mt-1 font-medium">
                        צפו בחלחול הרקורסיבי של ערכי התועלת מעלי העץ ועד לשורש. שנו ערכים בעלים כדי לראות כיצד ההחלטה האופטימלית משתנה.
                    </p>
                </div>
                <div class="flex items-center gap-3">
                    <span id="sim34-status-badge" class="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                        ערך שורש MAX: <strong id="sim34-root-val" class="text-white">+2</strong>
                    </span>
                </div>
            </div>

            <!-- SVG Tree Visualizer -->
            <div class="bg-white p-4 rounded-xl border border-slate-800 overflow-x-auto relative">
                <div class="min-w-[700px] h-[340px] relative">
                    <svg id="sim34-tree-svg" class="w-full h-full block select-none"></svg>
                </div>
            </div>

            <!-- Trace & Levels Explanation -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div class="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-xs font-bold text-emerald-300 flex items-center gap-1.5 mb-1">
                        <span>▲ רמת MAX תחתונה (6 צמתים)</span>
                    </span>
                    <p class="text-[11px] text-slate-300">
                        בוחרת מקסימום מכל זוג עלים: <br>
                        <code class="text-emerald-800 font-mono font-bold text-[10px]">[+5, +2, -2, +1, -1, +5]</code>
                    </p>
                </div>

                <div class="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-xs font-bold text-blue-300 flex items-center gap-1.5 mb-1">
                        <span>▼ רמת MIN אמצעית (3 צמתים)</span>
                    </span>
                    <p class="text-[11px] text-slate-300">
                        היריב בוחר מינימום מכל זוג תוצאות MAX: <br>
                        <code class="text-amber-800 font-mono font-bold text-[10px]">[min(5,2)=+2, min(-2,1)=-2, min(-1,5)=-1]</code>
                    </p>
                </div>

                <div class="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                    <span class="text-xs font-bold text-amber-300 flex items-center gap-1.5 mb-1">
                        <span>▲ שורש MAX (ההחלטה הסופית)</span>
                    </span>
                    <p class="text-[11px] text-slate-300">
                        ממקסם מבין תוצאות MIN: <br>
                        <code class="text-amber-900 font-mono font-bold text-[10px]">max(+2, -2, -1) = +2</code>
                    </p>
                </div>
            </div>

            <!-- Controls & Preset Buttons -->
            <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
                <div class="flex items-center gap-2">
                    <button id="sim34-btn-reset-original" class="px-4 py-2 rounded-xl bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 hover:text-white font-bold text-xs transition-all border border-slate-700">
                        אפס לעץ ברירת המחדל המודגם
                    </button>
                    <button id="sim34-btn-randomize" class="px-4 py-2 rounded-xl bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 hover:text-white font-bold text-xs transition-all border border-slate-700">
                        הגרל ערכי עלים אקראיים (-9 עד +9)
                    </button>
                </div>
                <div class="text-[11px] text-slate-400">
                    💡 לחצו ישירות על כל עלה בתחתית העץ כדי לשנות את ערכו ידנית!
                </div>
            </div>
        </div>
    `;

    // -------------------------------------------------------------
    // Initial Tree Values (from lesson 3)
    // -------------------------------------------------------------
    const ORIGINAL_LEAVES = [3, 5, -1, 2, -3, -2, -4, 1, -5, -1, -4, 5];
    let leafValues = [...ORIGINAL_LEAVES];

    function solveTree() {
        // Level 2 (Bottom MAX nodes, 6 nodes)
        const l2 = [];
        for (let i = 0; i < 6; i++) {
            l2.push(Math.max(leafValues[i * 2], leafValues[i * 2 + 1]));
        }

        // Level 1 (Middle MIN nodes, 3 nodes)
        const l1 = [];
        for (let i = 0; i < 3; i++) {
            l1.push(Math.min(l2[i * 2], l2[i * 2 + 1]));
        }

        // Level 0 (Root MAX node)
        const root = Math.max(l1[0], l1[1], l1[2]);
        const bestBranch = l1.indexOf(root);

        return { root, bestBranch, l1, l2 };
    }

    // -------------------------------------------------------------
    // SVG Rendering
    // -------------------------------------------------------------
    function renderSvgTree() {
        const svg = document.getElementById('sim34-tree-svg');
        if (!svg) return;
        svg.innerHTML = '';

        const { root, bestBranch, l1, l2 } = solveTree();
        document.getElementById('sim34-root-val').innerText = (root >= 0 ? `+${root}` : root);

        const width = 740;
        const height = 340;
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

        // Node Coordinates:
        // Root:
        const rootPos = { x: width / 2, y: 35 };

        // Level 1 (3 MIN nodes):
        const l1Pos = [
            { x: width * 0.2, y: 110 },
            { x: width * 0.5, y: 110 },
            { x: width * 0.8, y: 110 }
        ];

        // Level 2 (6 MAX nodes):
        const l2Pos = [
            { x: width * 0.12, y: 190 }, { x: width * 0.28, y: 190 },
            { x: width * 0.42, y: 190 }, { x: width * 0.58, y: 190 },
            { x: width * 0.72, y: 190 }, { x: width * 0.88, y: 190 }
        ];

        // Level 3 (12 Leaf nodes):
        const leafPos = [];
        for (let i = 0; i < 12; i++) {
            leafPos.push({
                x: width * 0.07 + i * (width * 0.86 / 11),
                y: 275
            });
        }

        // Draw Edges:
        // 1. Root to L1
        l1Pos.forEach((p, idx) => {
            const isOptimal = (idx === bestBranch);
            drawEdge(svg, rootPos.x, rootPos.y, p.x, p.y, isOptimal);
        });

        // 2. L1 to L2
        l2Pos.forEach((p, idx) => {
            const parentIdx = Math.floor(idx / 2);
            const parent = l1Pos[parentIdx];
            const isOptimal = (parentIdx === bestBranch && l2[idx] === l1[parentIdx]);
            drawEdge(svg, parent.x, parent.y, p.x, p.y, isOptimal);
        });

        // 3. L2 to Leaves
        leafPos.forEach((p, idx) => {
            const parentIdx = Math.floor(idx / 2);
            const parent = l2Pos[parentIdx];
            const isOptimal = (Math.floor(parentIdx / 2) === bestBranch &&
                               l2[parentIdx] === l1[Math.floor(parentIdx / 2)] &&
                               leafValues[idx] === l2[parentIdx]);
            drawEdge(svg, parent.x, parent.y, p.x, p.y, isOptimal);
        });

        // Draw Nodes:
        // 1. Root (MAX node)
        drawNode(svg, rootPos.x, rootPos.y, 'MAX', root, true, 'root');

        // 2. L1 (MIN nodes)
        l1Pos.forEach((p, idx) => {
            const isOptimal = (idx === bestBranch);
            drawNode(svg, p.x, p.y, 'MIN', l1[idx], isOptimal, `l1-${idx}`);
        });

        // 3. L2 (MAX nodes)
        l2Pos.forEach((p, idx) => {
            const parentIdx = Math.floor(idx / 2);
            const isOptimal = (parentIdx === bestBranch && l2[idx] === l1[parentIdx]);
            drawNode(svg, p.x, p.y, 'MAX', l2[idx], isOptimal, `l2-${idx}`);
        });

        // 4. Leaves (Interactive editable buttons)
        leafPos.forEach((p, idx) => {
            const parentIdx = Math.floor(idx / 2);
            const isOptimal = (Math.floor(parentIdx / 2) === bestBranch &&
                               l2[parentIdx] === l1[Math.floor(parentIdx / 2)] &&
                               leafValues[idx] === l2[parentIdx]);
            drawLeaf(svg, p.x, p.y, leafValues[idx], idx, isOptimal);
        });
    }

    function drawEdge(svg, x1, y1, x2, y2, isOptimal) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.setAttribute('stroke', isOptimal ? '#10b981' : '#334155');
        line.setAttribute('stroke-width', isOptimal ? '3.5' : '1.5');
        if (isOptimal) {
            line.setAttribute('stroke-linecap', 'round');
        }
        svg.appendChild(line);
    }

    function drawNode(svg, x, y, type, value, isOptimal, id) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');

        if (type === 'MAX') {
            // Upward triangle or rounded square
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', x - 18);
            rect.setAttribute('y', y - 16);
            rect.setAttribute('width', 36);
            rect.setAttribute('height', 32);
            rect.setAttribute('rx', 8);
            rect.setAttribute('fill', isOptimal ? '#065f46' : '#1e293b');
            rect.setAttribute('stroke', isOptimal ? '#34d399' : '#64748b');
            rect.setAttribute('stroke-width', isOptimal ? '2.5' : '1.5');
            g.appendChild(rect);
        } else {
            // Circle for MIN
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', x);
            circle.setAttribute('cy', y);
            circle.setAttribute('r', 17);
            circle.setAttribute('fill', isOptimal ? '#1e3a8a' : '#1e293b');
            circle.setAttribute('stroke', isOptimal ? '#60a5fa' : '#64748b');
            circle.setAttribute('stroke-width', isOptimal ? '2.5' : '1.5');
            g.appendChild(circle);
        }

        // Value Text
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y + 4);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', '#ffffff');
        text.setAttribute('font-size', '12px');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('font-family', 'monospace');
        text.textContent = (value >= 0 ? `+${value}` : value);
        g.appendChild(text);

        // Subtitle badge (MAX / MIN)
        const sub = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        sub.setAttribute('x', x);
        sub.setAttribute('y', y - 20);
        sub.setAttribute('text-anchor', 'middle');
        sub.setAttribute('fill', type === 'MAX' ? '#34d399' : '#60a5fa');
        sub.setAttribute('font-size', '9px');
        sub.setAttribute('font-weight', 'bold');
        sub.textContent = type;
        g.appendChild(sub);

        svg.appendChild(g);
    }

    function drawLeaf(svg, x, y, value, idx, isOptimal) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'cursor-pointer group');
        g.style.cursor = 'pointer';

        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', x);
        circle.setAttribute('cy', y);
        circle.setAttribute('r', 15);
        circle.setAttribute('fill', isOptimal ? '#065f46' : '#0f172a');
        circle.setAttribute('stroke', isOptimal ? '#34d399' : '#475569');
        circle.setAttribute('stroke-width', isOptimal ? '2.5' : '1.5');
        g.appendChild(circle);

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y + 4);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', isOptimal ? '#6ee7b7' : '#cbd5e1');
        text.setAttribute('font-size', '11px');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('font-family', 'monospace');
        text.textContent = (value >= 0 ? `+${value}` : value);
        g.appendChild(text);

        // Click to edit
        g.addEventListener('click', () => {
            const newVal = prompt(`ערוך את ערך העלה מספר ${idx + 1} (-20 עד +20):`, value);
            if (newVal !== null) {
                const parsed = parseInt(newVal);
                if (!isNaN(parsed)) {
                    leafValues[idx] = parsed;
                    renderSvgTree();
                }
            }
        });

        svg.appendChild(g);
    }

    // -------------------------------------------------------------
    // Controls Event Listeners
    // -------------------------------------------------------------
    document.getElementById('sim34-btn-reset-original').addEventListener('click', () => {
        leafValues = [...ORIGINAL_LEAVES];
        renderSvgTree();
    });

    document.getElementById('sim34-btn-randomize').addEventListener('click', () => {
        leafValues = leafValues.map(() => Math.floor(Math.random() * 19) - 9);
        renderSvgTree();
    });

    renderSvgTree();
};
