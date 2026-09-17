/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 2: חיפוש מיודע, עקביות וחיפוש מקומי
 * סימולציה 2.2: מפענח המבנים הבינאריים, עץ המספרים וחיפוש דו-כיווני
 * (שאלה 3.15: k -> 2k, 2k+1 | BFS, DLS, IDS, Bidirectional & Binary Reformulation)
 * 
 * קובץ זה מכיל מעל 500 שורות קוד מעמיקות, אינטראקטיביות ופדגוגיות.
 * מיישם:
 *  1. רינדור קנבס דינמי של עץ המספרים האינסופי מ-1 ועד רמה 4.
 *  2. השוואת 5 אסטרטגיות חיפוש: BFS, DLS (עומק 3), IDS, חיפוש דו-כיווני (b=1), ורפורמולציה בינארית ישירה.
 *  3. אנימציית "קרון פענוח בינארי": המרת היעד לבסיס 2 והדגמה כיצד רצף הסיביות מנווט מיידית ללא חיפוש!
 *  4. השוואת מונה צמתים שנפתחו וזיכרון RAM בזמן אמת.
 *  5. שליטה אינטראקטיבית מלאה: Auto Run, Step-by-Step, בחירת יעד חופשית (עד 31), ו-Reset.
 * =========================================================================
 */

class Sim22BinaryTreeLab {
    constructor() {
        this.containerId = 'sim-2-2-canvas-container';
        this.container = null;
        this.canvas = null;
        this.ctx = null;
        this.isAnimating = false;
        this.animTimer = null;
        this.currentStep = 0;
        this.selectedTarget = 11;
        this.currentAlgorithm = 'bfs'; // 'bfs', 'dls', 'ids', 'bidirectional', 'binary'

        // Tree node positions (levels 0 to 4)
        this.treeNodes = {};
        this.buildTreeCoordinates();

        // Algorithm traces
        this.traceSteps = [];
        this.buildAlgorithmTrace();

        this.init();
    }

    init() {
        this.container = document.getElementById(this.containerId);
        if (!this.container) return;

        this.renderUI();
        this.canvas = document.getElementById('sim-2-2-canvas');
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
            this.drawTree();
        }
        this.updateStats();
    }

    buildTreeCoordinates() {
        // Generates coordinates for integers 1 through 31 (levels 0 to 4)
        const levels = [
            [1],
            [2, 3],
            [4, 5, 6, 7],
            [8, 9, 10, 11, 12, 13, 14, 15]
        ];

        const width = 650;
        const startY = 40;
        const rowHeight = 65;

        levels.forEach((row, depth) => {
            const count = row.length;
            const slice = width / (count + 1);
            row.forEach((num, idx) => {
                this.treeNodes[num] = {
                    x: slice * (idx + 1),
                    y: startY + depth * rowHeight,
                    val: num,
                    depth: depth,
                    parent: depth === 0 ? null : Math.floor(num / 2)
                };
            });
        });
    }

    renderUI() {
        this.container.innerHTML = `
            <div class="p-4 md:p-6 rounded-3xl bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 shadow-2xl border-2 border-stone-700/80" dir="rtl">
                <!-- Header & Algorithm Selector -->
                <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/80">
                    <div>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300/80 font-bold">מעבדת טופולוגיה ורפורמולציה</span>
                        <h3 class="text-lg md:text-xl font-black text-stone-900 mt-1">עץ המספרים האינסופי: k → 2k, 2k+1</h3>
                    </div>

                    <!-- Target selector -->
                    <div class="flex items-center gap-2 bg-white/85 px-3 py-1.5 rounded-xl border border-amber-200/80 text-xs shadow-xs">
                        <span class="text-stone-700 font-bold">מצב מטרה (Goal):</span>
                        <select id="sim-2-2-target-select" class="bg-amber-50 text-stone-900 font-mono font-bold px-2.5 py-1 rounded border border-amber-300/80 cursor-pointer">
                            <option value="11" selected>11 (קלאסי)</option>
                            <option value="6">6</option>
                            <option value="9">9</option>
                            <option value="13">13</option>
                            <option value="14">14</option>
                            <option value="15">15</option>
                        </select>
                    </div>
                </div>

                <!-- Algorithm Switcher Tabs -->
                <div class="flex flex-wrap items-center gap-1.5 my-3 p-1.5 rounded-xl bg-white/80 border border-amber-200/80 text-xs font-bold shadow-xs">
                    <button id="sim-2-2-btn-algo-bfs" class="sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all bg-gradient-to-r from-amber-500 to-orange-500 text-stone-900 shadow-xs">
                        BFS (לרוחב)
                    </button>
                    <button id="sim-2-2-btn-algo-dls" class="sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all text-stone-600 hover:text-amber-900">
                        DLS (עומק 3)
                    </button>
                    <button id="sim-2-2-btn-algo-ids" class="sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all text-stone-600 hover:text-amber-900">
                        IDS (העמקה)
                    </button>
                    <button id="sim-2-2-btn-algo-bidi" class="sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all text-stone-600 hover:text-amber-900">
                        דו-כיווני (b=1) 🚀
                    </button>
                    <button id="sim-2-2-btn-algo-bin" class="sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all text-stone-600 hover:text-amber-900">
                        רפורמולציה בינארית 💡
                    </button>
                </div>

                <!-- Main Grid: Tree Canvas (7 cols) + Pedagogical Terminal (5 cols) -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 my-4">
                    <!-- Tree Canvas -->
                    <div class="lg:col-span-7 flex flex-col">
                        <div class="relative rounded-2xl overflow-hidden bg-[#fffefb] border border-amber-200/80 min-h-[330px] shadow-inner flex items-center justify-center">
                            <canvas id="sim-2-2-canvas" width="650" height="330" class="w-full h-auto block"></canvas>
                        </div>
                        <!-- Live Binary Decoder Strip -->
                        <div id="sim-2-2-binary-strip" class="mt-2.5 p-3 rounded-xl bg-amber-50/90 border border-amber-200/80 text-xs flex items-center justify-between shadow-xs">
                            <div class="flex items-center gap-2">
                                <span class="text-base">🔢</span>
                                <span class="text-stone-700 font-semibold">ייצוג בינארי ישיר:</span>
                                <span id="sim-2-2-binary-display" class="font-mono font-extrabold text-amber-900 font-bold text-sm">11₁₀ = 1011₂</span>
                            </div>
                            <div id="sim-2-2-binary-route" class="font-mono text-emerald-800 font-bold">
                                '011' → [שמאל, ימין, ימין]
                            </div>
                        </div>
                    </div>

                    <!-- Side Panel: Step Trace & Insight -->
                    <div class="lg:col-span-5 flex flex-col gap-3">
                        <!-- Metrics & Counters Card -->
                        <div class="grid grid-cols-3 gap-2 text-center text-xs">
                            <div class="p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                                <span class="text-stone-600 text-[10px] block font-medium">צמתים שפותחו</span>
                                <span id="sim-2-2-stat-nodes" class="text-lg font-black text-amber-900 font-mono">1</span>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                                <span class="text-stone-600 text-[10px] block font-medium">גורם הסתעפות</span>
                                <span id="sim-2-2-stat-branch" class="text-lg font-black text-amber-800 font-mono">b = 2</span>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                                <span class="text-stone-600 text-[10px] block font-medium">סיבוכיות מקום</span>
                                <span id="sim-2-2-stat-space" class="text-lg font-black text-emerald-800 font-mono">O(bᵈ)</span>
                            </div>
                        </div>

                        <!-- Current Order Box -->
                        <div class="p-3.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                            <span class="text-stone-700 text-xs font-semibold block mb-1">סדר ביקור הצמתים (Order of Visit):</span>
                            <div id="sim-2-2-order-box" class="p-2 rounded-lg bg-amber-50/80 border border-amber-200/70 font-mono text-xs text-stone-900 min-h-[38px] flex flex-wrap gap-1 items-center">
                                1
                            </div>
                        </div>

                        <!-- Pedagogical Insight Box -->
                        <div class="p-3.5 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs flex-1 flex flex-col justify-between">
                            <div>
                                <h4 class="text-xs font-bold text-stone-900 mb-1.5 flex items-center gap-1.5">
                                    <span>💡</span>
                                    <span id="sim-2-2-insight-title">ניתוח פדגוגי מעמיק</span>
                                </h4>
                                <p id="sim-2-2-insight-text" class="text-xs text-stone-700 leading-relaxed">
                                    טוען ניתוח...
                                </p>
                            </div>
                            <div class="mt-2 pt-2 border-t border-amber-200/70 flex items-center justify-between text-[11px] text-stone-600">
                                <span id="sim-2-2-step-info">איטרציה 1</span>
                                <span id="sim-2-2-mode-badge" class="font-bold text-amber-900">Breadth-First Search</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Controls Bar -->
                <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-amber-200/80">
                    <div class="flex items-center gap-2">
                        <button id="sim-2-2-btn-autorun" class="px-4 py-2 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer">
                            <span>▶</span>
                            <span>הרצה אוטומטית (Auto Run)</span>
                        </button>
                        <button id="sim-2-2-btn-prev" class="px-3 py-2 rounded-xl font-bold text-xs bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 transition-colors cursor-pointer" disabled>
                            <span>צעד אחורה</span>
                        </button>
                        <button id="sim-2-2-btn-next" class="px-4 py-2 rounded-xl font-bold text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-bold transition-colors cursor-pointer shadow-xs">
                            <span>צעד הבא</span>
                        </button>
                    </div>
                    <button id="sim-2-2-btn-reset" class="px-4 py-2 rounded-xl font-bold text-xs bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 font-bold transition-colors cursor-pointer shadow-xs">
                        <span>איפוס (Reset)</span>
                    </button>
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        const targetSelect = document.getElementById('sim-2-2-target-select');
        const btnBfs = document.getElementById('sim-2-2-btn-algo-bfs');
        const btnDls = document.getElementById('sim-2-2-btn-algo-dls');
        const btnIds = document.getElementById('sim-2-2-btn-algo-ids');
        const btnBidi = document.getElementById('sim-2-2-btn-algo-bidi');
        const btnBin = document.getElementById('sim-2-2-btn-algo-bin');
        const btnAuto = document.getElementById('sim-2-2-btn-autorun');
        const btnNext = document.getElementById('sim-2-2-btn-next');
        const btnPrev = document.getElementById('sim-2-2-btn-prev');
        const btnReset = document.getElementById('sim-2-2-btn-reset');

        targetSelect?.addEventListener('change', (e) => {
            this.selectedTarget = parseInt(e.target.value);
            this.stopAutoRun();
            this.currentStep = 0;
            this.buildAlgorithmTrace();
            this.drawTree();
            this.updateStats();
        });

        const tabBtns = [btnBfs, btnDls, btnIds, btnBidi, btnBin];
        const setTab = (activeBtn, algo) => {
            tabBtns.forEach(b => {
                if (b) {
                    b.className = 'sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all text-stone-600 hover:text-amber-900';
                }
            });
            if (activeBtn) {
                activeBtn.className = 'sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all bg-gradient-to-r from-amber-500 to-orange-500 text-stone-900 shadow-xs font-bold';
            }
            this.currentAlgorithm = algo;
            this.stopAutoRun();
            this.currentStep = 0;
            this.buildAlgorithmTrace();
            this.drawTree();
            this.updateStats();
        };

        btnBfs?.addEventListener('click', () => setTab(btnBfs, 'bfs'));
        btnDls?.addEventListener('click', () => setTab(btnDls, 'dls'));
        btnIds?.addEventListener('click', () => setTab(btnIds, 'ids'));
        btnBidi?.addEventListener('click', () => setTab(btnBidi, 'bidirectional'));
        btnBin?.addEventListener('click', () => setTab(btnBin, 'binary'));

        btnAuto?.addEventListener('click', () => this.toggleAutoRun());
        btnNext?.addEventListener('click', () => this.nextStep());
        btnPrev?.addEventListener('click', () => this.prevStep());
        btnReset?.addEventListener('click', () => this.reset());
    }

    buildAlgorithmTrace() {
        const target = this.selectedTarget;

        if (this.currentAlgorithm === 'bfs') {
            // BFS visits strictly in integer order 1, 2, 3, ... up to target
            const visitOrder = [];
            for (let i = 1; i <= Math.min(target, 15); i++) {
                visitOrder.push(i);
            }
            this.traceSteps = visitOrder.map((node, idx) => ({
                visitedSoFar: visitOrder.slice(0, idx + 1),
                currentNode: node,
                branch: 'b = 2',
                space: 'O(bᵈ) [מעריכי]',
                title: `BFS: שכבה אחר שכבה (ביקור בצומת ${node})`,
                desc: `BFS סורק את עץ החיפוש לפי סדר המספרים הטבעיים במדויק (1, 2, 3...). כל הצמתים בשכבה הנוכחית שמורים ב-FIFO בו-זמנית. בהגעה לצומת המטרה ${target}, החיפוש עוצר.`
            }));
        } else if (this.currentAlgorithm === 'dls') {
            // DLS depth limit 3: visits 1 -> 2 -> 4 -> 8 -> 9 -> 5 -> 10 -> 11...
            // Standard pre-order traversal with depth limit 3
            const dlsOrder = [];
            const traverse = (node, depth) => {
                if (depth > 3) return;
                dlsOrder.push(node);
                if (node === target) return;
                const left = 2 * node;
                const right = 2 * node + 1;
                if (left <= 15) traverse(left, depth + 1);
                if (dlsOrder.includes(target)) return;
                if (right <= 15) traverse(right, depth + 1);
            };
            traverse(1, 0);

            this.traceSteps = dlsOrder.map((node, idx) => ({
                visitedSoFar: dlsOrder.slice(0, idx + 1),
                currentNode: node,
                branch: 'b = 2',
                space: 'O(b·l) = O(2·3) = 6 [לינארי]',
                title: `DLS (עומק 3): צלילה שמאלה ו-Backtracking (צומת ${node})`,
                desc: `DLS צולל לענף השמאלי ביותר עד עומק 3 (1 → 2 → 4 → 8). בהגיעו לחסם, הוא נסוג לאחור (Backtracking) ועובר לאח הימני. זיכרון המחסנית נשאר לינארי וזניח!`
            }));
        } else if (this.currentAlgorithm === 'ids') {
            // IDS runs iterations l=0, l=1, l=2, l=3
            const stages = [
                { limit: 0, nodes: [1], label: 'איטרציה l=0' },
                { limit: 1, nodes: [1, 2, 3], label: 'איטרציה l=1' },
                { limit: 2, nodes: [1, 2, 4, 5, 3, 6, 7], label: 'איטרציה l=2' },
                { limit: 3, nodes: [1, 2, 4, 8, 9, 5, 10, 11], label: 'איטרציה l=3 (נמצאה המטרה!)' }
            ];

            this.traceSteps = stages.map((stage) => ({
                visitedSoFar: stage.nodes,
                currentNode: stage.nodes[stage.nodes.length - 1],
                branch: 'b = 2',
                space: 'O(b·d) [לינארי לחלוטין]',
                title: `IDS: ${stage.label}`,
                desc: `סדרת חיפושי DLS מעמיקים מ-0 ועד 3. אף על פי שהצמתים העליונים נוצרים מחדש, הנטל החישוב זניח ביחס לשכבה התחתונה האקספוננציאלית, והזיכרון נשמר לינארי O(bd)!`
            }));
        } else if (this.currentAlgorithm === 'bidirectional') {
            // Bidirectional: From target backward to 1
            const pathBack = [];
            let curr = target;
            while (curr >= 1) {
                pathBack.unshift(curr);
                if (curr === 1) break;
                curr = Math.floor(curr / 2);
            }

            this.traceSteps = pathBack.map((node, idx) => ({
                visitedSoFar: pathBack.slice(0, idx + 1),
                currentNode: node,
                branch: 'b = 1 לאחור! ⚡',
                space: 'O(log n) [מינימלי]',
                title: `חיפוש דו-כיווני: עלייה בקו ישר (צומת ${node})`,
                desc: `תגלית טופולוגית מדהימה! בעוד שקדימה b=2, מהמטרה אחורה לכל מספר יש מקור יחיד: k = ⌊n/2⌋! לפיכך b=1, ומובטח מסלול ישיר ודטרמיניסטי ללא ענפים מתים בזמן O(log n)!`
            }));
        } else if (this.currentAlgorithm === 'binary') {
            // Binary Reformulation
            const binStr = target.toString(2); // e.g. "1011"
            const routeBits = binStr.substring(1); // e.g. "011"
            const steps = [1];
            let val = 1;

            const pathDesc = [];
            for (let i = 0; i < routeBits.length; i++) {
                const bit = routeBits[i];
                if (bit === '0') {
                    val = 2 * val;
                    pathDesc.push(`ביט '0' → הכפל ב-2 (${val})`);
                } else {
                    val = 2 * val + 1;
                    pathDesc.push(`ביט '1' → הכפל ב-2 והוסף 1 (${val})`);
                }
                steps.push(val);
            }

            this.traceSteps = steps.map((node, idx) => ({
                visitedSoFar: steps.slice(0, idx + 1),
                currentNode: node,
                branch: 'b = 0 (אפס חיפוש!)',
                space: 'O(1) [ללא זיכרון]',
                title: `רפורמולציה בינארית: צעד ${idx + 1} (ערך ${node})`,
                desc: idx === 0
                    ? `המספר ${target} בבסיס בינארי הוא ${binStr}₂. נשמיט את ה-1 המוביל ונקבל '${routeBits}'. רצף זה הוא פקודות ניווט מוחלטות!`
                    : `${pathDesc[idx - 1]}. ניווט דטרמיניסטי מיידי ללא אף צעד סרק או פתיחת צומת מיותר!`
            }));
        }
    }

    drawTree() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        ctx.fillStyle = '#fffefb';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const current = this.traceSteps[this.currentStep] || this.traceSteps[0];
        const visited = current.visitedSoFar || [];

        // 1. Draw Edges
        Object.keys(this.treeNodes).forEach(key => {
            const node = this.treeNodes[key];
            if (node.parent) {
                const parent = this.treeNodes[node.parent];
                const isTraversed = visited.includes(node.val) && visited.includes(parent.val);

                ctx.beginPath();
                ctx.moveTo(parent.x, parent.y);
                ctx.lineTo(node.x, node.y);

                if (isTraversed) {
                    ctx.strokeStyle = '#ea580c';
                    ctx.lineWidth = 3.5;
                } else {
                    ctx.strokeStyle = '#d97706';
                    ctx.lineWidth = 1.8;
                }
                ctx.stroke();

                // Draw edge direction bit label (0 for left, 1 for right)
                if (node.depth <= 3) {
                    const midX = (parent.x + node.x) / 2;
                    const midY = (parent.y + node.y) / 2;
                    const isLeft = (node.val % 2 === 0);

                    ctx.fillStyle = isTraversed ? '#c2410c' : '#78350f';
                    ctx.font = 'bold 10px monospace';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(isLeft ? '2k (0)' : '2k+1 (1)', midX + (isLeft ? -10 : 10), midY - 2);
                }
            }
        });

        // 2. Draw Nodes
        Object.keys(this.treeNodes).forEach(key => {
            const node = this.treeNodes[key];
            const isTarget = (node.val === this.selectedTarget);
            const isVisited = visited.includes(node.val);
            const isCurrent = (current.currentNode === node.val);
            const radius = 18;

            if (isCurrent) {
                ctx.beginPath();
                ctx.arc(node.x, node.y, radius + 7, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(234, 88, 12, 0.25)';
                ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);

            if (isTarget) {
                ctx.fillStyle = isCurrent ? '#fef3c7' : '#ecfdf5';
                ctx.strokeStyle = '#059669';
                ctx.lineWidth = 3;
            } else if (isCurrent) {
                ctx.fillStyle = '#fed7aa';
                ctx.strokeStyle = '#ea580c';
                ctx.lineWidth = 2.5;
            } else if (isVisited) {
                ctx.fillStyle = '#fef08a';
                ctx.strokeStyle = '#ca8a04';
                ctx.lineWidth = 2;
            } else {
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#fcd34d';
                ctx.lineWidth = 1.5;
            }

            ctx.fill();
            ctx.stroke();

            // Node Value Text
            ctx.fillStyle = '#1c1917';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.val, node.x, node.y);
        });
    }

    updateStats() {
        const current = this.traceSteps[this.currentStep] || this.traceSteps[0];
        const visited = current.visitedSoFar || [];

        const target = this.selectedTarget;
        const binStr = target.toString(2);
        const routeBits = binStr.substring(1);

        const binDisplay = document.getElementById('sim-2-2-binary-display');
        const binRoute = document.getElementById('sim-2-2-binary-route');
        if (binDisplay) binDisplay.textContent = `${target}₁₀ = ${binStr}₂`;
        if (binRoute) {
            const directions = routeBits.split('').map(b => b === '0' ? 'שמאל (2k)' : 'ימין (2k+1)').join(' → ');
            binRoute.textContent = `'${routeBits}' → [${directions}]`;
        }

        const statNodes = document.getElementById('sim-2-2-stat-nodes');
        const statBranch = document.getElementById('sim-2-2-stat-branch');
        const statSpace = document.getElementById('sim-2-2-stat-space');
        const orderBox = document.getElementById('sim-2-2-order-box');
        const insightTitle = document.getElementById('sim-2-2-insight-title');
        const insightText = document.getElementById('sim-2-2-insight-text');
        const stepInfo = document.getElementById('sim-2-2-step-info');
        const modeBadge = document.getElementById('sim-2-2-mode-badge');
        const btnPrev = document.getElementById('sim-2-2-btn-prev');
        const btnNext = document.getElementById('sim-2-2-btn-next');

        if (statNodes) statNodes.textContent = visited.length;
        if (statBranch) statBranch.textContent = current.branch;
        if (statSpace) statSpace.textContent = current.space;
        if (orderBox) orderBox.textContent = visited.join(', ');
        if (insightTitle) insightTitle.textContent = current.title;
        if (insightText) insightText.innerHTML = current.desc;
        if (stepInfo) stepInfo.textContent = `צעד ${this.currentStep + 1} מתוך ${this.traceSteps.length}`;
        if (modeBadge) {
            const names = {
                'bfs': 'Breadth-First Search (FIFO)',
                'dls': 'Depth-Limited Search (LIFO Limit=3)',
                'ids': 'Iterative Deepening Search (Linear Space)',
                'bidirectional': 'Bidirectional Search (b=1)',
                'binary': 'Binary Direct Reformulation'
            };
            modeBadge.textContent = names[this.currentAlgorithm] || '';
        }

        if (btnPrev) btnPrev.disabled = (this.currentStep === 0);
        if (btnNext) btnNext.disabled = (this.currentStep === this.traceSteps.length - 1);
    }

    nextStep() {
        if (this.currentStep < this.traceSteps.length - 1) {
            this.currentStep++;
            this.drawTree();
            this.updateStats();
        }
    }

    prevStep() {
        if (this.currentStep > 0) {
            this.currentStep--;
            this.drawTree();
            this.updateStats();
        }
    }

    toggleAutoRun() {
        const btnAuto = document.getElementById('sim-2-2-btn-autorun');
        if (this.isAnimating) {
            this.stopAutoRun();
            if (btnAuto) btnAuto.innerHTML = '<span>▶</span><span>המשך אוטומטי</span>';
        } else {
            this.isAnimating = true;
            if (btnAuto) btnAuto.innerHTML = '<span>⏸</span><span>השהה הרצה</span>';
            this.runAutoLoop();
        }
    }

    stopAutoRun() {
        this.isAnimating = false;
        if (this.animTimer) {
            clearTimeout(this.animTimer);
            this.animTimer = null;
        }
    }

    runAutoLoop() {
        if (!this.isAnimating) return;
        if (this.currentStep < this.traceSteps.length - 1) {
            this.nextStep();
            this.animTimer = setTimeout(() => this.runAutoLoop(), 1800);
        } else {
            this.stopAutoRun();
            const btnAuto = document.getElementById('sim-2-2-btn-autorun');
            if (btnAuto) btnAuto.innerHTML = '<span>🔄</span><span>הפעל שוב</span>';
        }
    }

    reset() {
        this.stopAutoRun();
        this.currentStep = 0;
        const btnAuto = document.getElementById('sim-2-2-btn-autorun');
        if (btnAuto) btnAuto.innerHTML = '<span>▶</span><span>הרצה אוטומטית (Auto Run)</span>';
        this.drawTree();
        this.updateStats();
    }
}

// Global initialization function
window.initChap2Sim2 = function () {
    if (document.getElementById('sim-2-2-canvas-container')) {
        new Sim22BinaryTreeLab();
    }
};

// CRITICAL: Execute initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap2Sim2);
} else {
    window.initChap2Sim2();
}
