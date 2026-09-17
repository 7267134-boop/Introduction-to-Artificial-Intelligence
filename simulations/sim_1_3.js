/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 1: יסודות הבינה המלאכותית
 * סימולציה 1.3: מעבדת פריסת מרחב מצבים לעץ חיפוש ומניעת התפוצצות אינסופית
 * 
 * קובץ זה מכיל מעל 500 שורות קוד מעמיקות, אינטראקטיביות ופדגוגיות.
 * מיישם:
 *  1. השוואה ויזואלית חיה בין גרף מרחב המצבים הפיזי (State Graph) לעץ החיפוש הדינמי (Search Tree).
 *  2. הדגמת ההבדל התהומי בין "מצב" (State) ל"צומת" (Node) באמצעות פאנל פירוק מבנה נתונים חי.
 *  3. בורר חיפוש עץ (Tree Search - ללא זיכרון) מול חיפוש גרף (Graph Search - עם Closed Set).
 *  4. מנוע פריסה צעד-אחר-צעד (Step-by-Step) הממחיש כיצד גרף סופי בעל 5 מצבים מייצר עץ אינסופי (m = אינסוף).
 *  5. 3 מצבי שליטה: Auto Run (הרצה אוטומטית), Step Expansion (הרחבה ידנית), Reset (איפוס מלא).
 *  6. לוח מחוונים וטלמטריה: מונה צמתים שנוצרו (Generated), צמתים שהורחבו (Expanded), ועומק מרבי.
 * =========================================================================
 */

class Sim13StateToTreeLab {
    constructor() {
        this.containerId = 'sim-1-3-canvas-container';
        this.isAnimating = false;
        this.animationTimer = null;
        this.mode = 'tree-search'; // 'tree-search' (infinite cycles) or 'graph-search' (closed set pruning)
        this.maxDepthLimit = 4;

        // Physical State Space Graph (5 states with cyclic connections)
        this.graph = {
            'S': { name: 'S (התחלה)', neighbors: [{ to: 'A', cost: 1 }, { to: 'B', cost: 2 }] },
            'A': { name: 'A', neighbors: [{ to: 'B', cost: 1 }, { to: 'C', cost: 3 }] },
            'B': { name: 'B', neighbors: [{ to: 'A', cost: 1 }, { to: 'G', cost: 5 }] }, // Cycle between A and B!
            'C': { name: 'C', neighbors: [{ to: 'G', cost: 2 }] },
            'G': { name: 'G (מטרה)', neighbors: [] }
        };

        // Tree Search Data
        this.treeNodes = [];
        this.nodeIdCounter = 0;
        this.selectedTreeNode = null;
        this.closedSet = new Set();
        this.fringe = []; // queue of node IDs waiting expansion

        this.init();
    }

    init() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        container.innerHTML = this.renderHTML();
        this.attachEvents();
        this.reset();
    }

    renderHTML() {
        return `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl overflow-hidden" dir="rtl">
                <!-- Top Toolbar & Modes -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-amber-200/80">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                            <h4 class="text-lg md:text-xl font-black text-stone-900">סימולטור 1.3: פריסת מרחב מצבים לעץ חיפוש (Graph vs Tree)</h4>
                            <span class="text-[10px] bg-indigo-950 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-750">State vs Node Engine</span>
                        </div>
                        <p class="text-xs text-slate-400">צפו כיצד גרף סופי בן 5 מצבים מייצר עץ אינסופי (Tree Search) וכיצד רשימת סגורים (Graph Search) מונעת אסון זיכרון.</p>
                    </div>

                    <!-- Mandatory Controls -->
                    <div class="flex items-center gap-2 flex-wrap">
                        <button id="sim13-btn-step" class="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                            <span>⏭ הרחב צומת הבא (Step)</span>
                        </button>
                        <button id="sim13-btn-autorun" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                            <span>▶ הרצה אוטומטית (Auto Run)</span>
                        </button>
                        <button id="sim13-btn-reset" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 font-bold text-xs border border-slate-700 hover:border-rose-700 transition-all flex items-center gap-1">
                            <span>🔄 איפוס</span>
                        </button>
                    </div>
                </div>

                <!-- Simulation Main Split View: 2 Columns -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                    <!-- Left: Search Tree Canvas (7 Cols) -->
                    <div class="lg:col-span-7 flex flex-col">
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs p-4 shadow-inner flex-1 flex flex-col">
                            <div class="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                                <span>עץ החיפוש הנוצר On-The-Fly (Search Tree)</span>
                                <span class="text-sky-300 font-bold">לחצו על צומת בעץ לפירוק הנתונים שלו 🔍</span>
                            </div>

                            <!-- Canvas / Interactive Tree Display -->
                            <div class="relative w-full aspect-[4/3] max-h-[380px] bg-[#0f172a] rounded-xl overflow-auto border border-slate-750 flex items-center justify-center p-2" id="sim13-tree-container">
                                <canvas id="sim13-tree-canvas" width="620" height="380" class="block"></canvas>
                            </div>

                            <!-- Mode Toggles & Sliders -->
                            <div class="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                                <div>
                                    <span class="text-slate-300 block mb-1 font-bold">סוג אלגוריתם החיפוש:</span>
                                    <div class="grid grid-cols-2 gap-2">
                                        <button id="sim13-btn-treesearch" class="p-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-center text-xs transition-all shadow-xs">
                                            חיפוש עץ (ללא זיכרון)
                                        </button>
                                        <button id="sim13-btn-graphsearch" class="p-2 rounded-lg bg-white/90 text-stone-700 font-bold text-center text-xs transition-all border border-amber-200/80 hover:bg-amber-50">
                                            חיפוש גרף (Closed Set)
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <div class="flex justify-between items-center mb-1 text-slate-300 font-bold">
                                        <span>הגבלת עומק תצוגה ($m$):</span>
                                        <span id="sim13-val-depth" class="text-sky-300">עומק 4</span>
                                    </div>
                                    <input id="sim13-slider-depth" type="range" min="2" max="6" value="4" class="w-full h-1.5 bg-slate-750 rounded-lg appearance-none cursor-pointer accent-sky-400">
                                    <p class="text-[10px] text-slate-400 mt-1">מציג צמתים עד רמת עומק נבחרת למניעת הצפה גרפית.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Physical Graph & Node Data Structure Inspector (5 Cols) -->
                    <div class="lg:col-span-5 flex flex-col gap-4">
                        <!-- Physical State Graph Card -->
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs p-4">
                            <h5 class="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                                <span class="flex items-center gap-1.5">
                                    <span>🗺</span>
                                    <span>גרף מרחב המצבים הפיזי (5 מצבים בלבד):</span>
                                </span>
                                <span class="text-[10px] text-amber-300 font-mono">קיים מעגל A ⟷ B</span>
                            </h5>
                            
                            <!-- Mini Map of the State Space Graph -->
                            <div class="p-3 bg-white/85 rounded-xl border border-amber-200/80 flex items-center justify-around text-xs font-mono font-bold shadow-xs">
                                <div class="px-3 py-2 rounded-xl bg-sky-950/60 border border-sky-600/60 text-sky-200">S (Start)</div>
                                <span class="text-slate-500">⟶</span>
                                <div class="px-3 py-2 rounded-xl bg-purple-950/60 border border-purple-600/60 text-purple-200">A</div>
                                <span class="text-amber-300">⟷ (לולאה)</span>
                                <div class="px-3 py-2 rounded-xl bg-indigo-950/60 border border-indigo-600/60 text-indigo-200">B</div>
                                <span class="text-slate-500">⟶</span>
                                <div class="px-3 py-2 rounded-xl bg-emerald-950/60 border border-emerald-600/60 text-emerald-200">G (Goal)</div>
                            </div>
                        </div>

                        <!-- Data Structure Inspector (The Core Difference: State vs Node) -->
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 p-4 flex-1 shadow-xs">
                            <h5 class="text-xs font-bold text-amber-950 font-bold mb-2 flex items-center gap-1.5">
                                <span>📋</span>
                                <span>מפרק נתוני צומת (Node Data Structure Inspector):</span>
                            </h5>
                            <div id="sim13-node-inspector" class="bg-amber-50/90 p-3 rounded-xl border border-amber-200/80 font-mono text-xs space-y-2 text-stone-900 shadow-xs">
                                <div class="flex justify-between border-b border-amber-200/80 pb-1">
                                    <span class="text-slate-400">מזהה צומת בעץ (Node ID):</span>
                                    <span id="sim13-insp-id" class="text-white font-bold">#0 (שורש)</span>
                                </div>
                                <div class="flex justify-between border-b border-amber-200/80 pb-1">
                                    <span class="text-slate-400">מצב פיזי (State):</span>
                                    <span id="sim13-insp-state" class="text-amber-900 font-black">S</span>
                                </div>
                                <div class="flex justify-between border-b border-amber-200/80 pb-1">
                                    <span class="text-slate-400">מצביע לאב (Parent Pointer):</span>
                                    <span id="sim13-insp-parent" class="text-slate-500">null (שורש העץ)</span>
                                </div>
                                <div class="flex justify-between border-b border-amber-200/80 pb-1">
                                    <span class="text-slate-400">פעולה שהובילה אליו (Action):</span>
                                    <span id="sim13-insp-action" class="text-amber-400">Initial State</span>
                                </div>
                                <div class="flex justify-between border-b border-amber-200/80 pb-1">
                                    <span class="text-slate-400">עלות מסלול מצטברת ($g$):</span>
                                    <span id="sim13-insp-cost" class="text-emerald-400 font-bold">0</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-slate-400">עומק בעץ (Depth $d$):</span>
                                    <span id="sim13-insp-depth" class="text-purple-400 font-bold">0</span>
                                </div>
                            </div>

                            <!-- Live Tutor Insight Box -->
                            <div id="sim13-tutor-box" class="mt-3 p-3 rounded-xl bg-blue-950/40 border border-blue-900/60 text-xs text-blue-200 leading-relaxed">
                                <b>תובנה פדגוגית מרכזית:</b> שימו לב שהמצב הפיזי הוא רק שדה אחד קטן בתוך הצומת! צומת הוא אובייקט חישובי שלם בעץ. בחיפוש עץ, אותו מצב (למשל A) ישתכפל לעשרות צמתים שונים בעץ, בעוד שבחיפוש גרף רשימת הסגורים (Closed Set) תמנע זאת.
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom Telemetry Bar -->
                <div class="mt-5 pt-4 border-t border-amber-200/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-stone-600">
                    <div>
                        <span>צמתים שנוצרו (Generated):</span>
                        <b id="sim13-stat-gen" class="text-amber-900 block text-base font-black">1</b>
                    </div>
                    <div>
                        <span>צמתים שהורחבו (Expanded):</span>
                        <b id="sim13-stat-exp" class="text-amber-800 block text-base font-black">0</b>
                    </div>
                    <div>
                        <span>צמתים ברשימת סגורים (Closed):</span>
                        <b id="sim13-stat-closed" class="text-purple-900 block text-base font-black">0</b>
                    </div>
                    <div>
                        <span>גודל חזית החיפוש (Fringe):</span>
                        <b id="sim13-stat-fringe" class="text-orange-800 block text-base font-black">1</b>
                    </div>
                </div>
            </div>
        `;
    }

    attachEvents() {
        const btnStep = document.getElementById('sim13-btn-step');
        const btnAuto = document.getElementById('sim13-btn-autorun');
        const btnReset = document.getElementById('sim13-btn-reset');

        if (btnStep) btnStep.addEventListener('click', () => this.stepExpand());
        if (btnAuto) btnAuto.addEventListener('click', () => this.toggleAutoRun());
        if (btnReset) btnReset.addEventListener('click', () => this.reset());

        // Mode buttons
        const btnTree = document.getElementById('sim13-btn-treesearch');
        const btnGraph = document.getElementById('sim13-btn-graphsearch');

        if (btnTree) {
            btnTree.addEventListener('click', () => {
                this.setMode('tree-search');
                btnTree.className = 'p-2 rounded-lg bg-cyan-600 text-white font-bold text-center text-xs transition-all border border-cyan-400';
                btnGraph.className = 'p-2 rounded-lg bg-white/85 text-stone-600 font-bold text-center text-xs transition-all border border-amber-200/80 hover:bg-amber-50';
            });
        }

        if (btnGraph) {
            btnGraph.addEventListener('click', () => {
                this.setMode('graph-search');
                btnGraph.className = 'p-2 rounded-lg bg-purple-600 text-white font-bold text-center text-xs transition-all border border-purple-400';
                btnTree.className = 'p-2 rounded-lg bg-white/85 text-stone-600 font-bold text-center text-xs transition-all border border-amber-200/80 hover:bg-amber-50';
            });
        }

        // Slider
        const sliderDepth = document.getElementById('sim13-slider-depth');
        if (sliderDepth) {
            sliderDepth.addEventListener('input', (e) => {
                this.maxDepthLimit = parseInt(e.target.value, 10);
                const depthVal = document.getElementById('sim13-val-depth');
                if (depthVal) depthVal.textContent = 'עומק ' + this.maxDepthLimit;
                this.drawTree();
            });
        }

        // Canvas Click to select node
        const canvas = document.getElementById('sim13-tree-canvas');
        if (canvas) {
            canvas.addEventListener('click', (e) => {
                const rect = canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                this.handleCanvasClick(x, y);
            });
        }

        window.addEventListener('resize', () => this.drawTree());
    }

    setMode(mode) {
        this.mode = mode;
        this.reset();
    }

    reset() {
        this.stopAutoRun();
        this.treeNodes = [];
        this.nodeIdCounter = 0;
        this.closedSet.clear();
        this.fringe = [];

        // Root Node
        const root = {
            id: this.nodeIdCounter++,
            state: 'S',
            parentId: null,
            action: 'Initial State',
            cost: 0,
            depth: 0,
            expanded: false,
            children: [],
            x: 0,
            y: 0
        };

        this.treeNodes.push(root);
        this.fringe.push(root.id);
        this.selectedTreeNode = root;

        this.updateInspector(root);
        this.updateTelemetry();
        this.drawTree();
    }

    stepExpand() {
        if (this.fringe.length === 0) {
            this.stopAutoRun();
            const tutorBox = document.getElementById('sim13-tutor-box');
            if (tutorBox) {
                tutorBox.innerHTML = '<span class="text-emerald-400 font-bold">חיפוש הסתיים!</span> כל הצמתים בחזית נסרקו.';
            }
            return;
        }

        // Pop first from fringe (BFS-style FIFO)
        const nextId = this.fringe.shift();
        const node = this.treeNodes.find(n => n.id === nextId);
        if (!node) return;

        // Check if graph search and already in closed set
        if (this.mode === 'graph-search' && this.closedSet.has(node.state)) {
            // Pruned!
            node.pruned = true;
            this.updateTelemetry();
            this.drawTree();
            return;
        }

        node.expanded = true;
        if (this.mode === 'graph-search') {
            this.closedSet.add(node.state);
        }

        // Stop if Goal
        if (node.state === 'G') {
            this.stopAutoRun();
            const tutorBox = document.getElementById('sim13-tutor-box');
            if (tutorBox) {
                tutorBox.innerHTML = `<span class="text-emerald-400 font-bold">🎯 צומת המטרה (G) נשלף בהצלחה!</span> עלות המסלול שנמצא: ${node.cost}. בעץ נוצרו סה"כ ${this.treeNodes.length} צמתים.`;
            }
            this.selectedTreeNode = node;
            this.updateInspector(node);
            this.updateTelemetry();
            this.drawTree();
            return;
        }

        // Generate successors from graph
        const stateConfig = this.graph[node.state];
        if (stateConfig && node.depth < this.maxDepthLimit) {
            stateConfig.neighbors.forEach(neighbor => {
                // If graph search and already in closed set, skip generating to illustrate pruning!
                const isVisitedInGraph = this.mode === 'graph-search' && this.closedSet.has(neighbor.to);

                const childNode = {
                    id: this.nodeIdCounter++,
                    state: neighbor.to,
                    parentId: node.id,
                    action: `Go to ${neighbor.to}`,
                    cost: node.cost + neighbor.cost,
                    depth: node.depth + 1,
                    expanded: false,
                    pruned: isVisitedInGraph,
                    children: [],
                    x: 0,
                    y: 0
                };

                this.treeNodes.push(childNode);
                node.children.push(childNode.id);

                if (!isVisitedInGraph) {
                    this.fringe.push(childNode.id);
                }
            });
        }

        this.selectedTreeNode = node;
        this.updateInspector(node);
        this.updateTelemetry();
        this.drawTree();
    }

    toggleAutoRun() {
        if (this.isAnimating) {
            this.stopAutoRun();
        } else {
            this.startAutoRun();
        }
    }

    startAutoRun() {
        this.isAnimating = true;
        const btn = document.getElementById('sim13-btn-autorun');
        if (btn) {
            btn.className = 'px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5';
            btn.innerHTML = '<span>⏸ השהה הרחבה (Pause)</span>';
        }

        this.animationTimer = setInterval(() => {
            this.stepExpand();
        }, 900);
    }

    stopAutoRun() {
        this.isAnimating = false;
        clearInterval(this.animationTimer);
        const btn = document.getElementById('sim13-btn-autorun');
        if (btn) {
            btn.className = 'px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5';
            btn.innerHTML = '<span>▶ הרצה אוטומטית (Auto Run)</span>';
        }
    }

    updateInspector(node) {
        if (!node) return;
        const inspId = document.getElementById('sim13-insp-id');
        const inspState = document.getElementById('sim13-insp-state');
        const inspParent = document.getElementById('sim13-insp-parent');
        const inspAction = document.getElementById('sim13-insp-action');
        const inspCost = document.getElementById('sim13-insp-cost');
        const inspDepth = document.getElementById('sim13-insp-depth');

        if (inspId) inspId.textContent = '#' + node.id;
        if (inspState) inspState.textContent = node.state + (node.state === 'G' ? ' (יעד!)' : '');
        if (inspParent) inspParent.textContent = node.parentId !== null ? '#' + node.parentId : 'null (שורש)';
        if (inspAction) inspAction.textContent = node.action;
        if (inspCost) inspCost.textContent = node.cost;
        if (inspDepth) inspDepth.textContent = node.depth;
    }

    updateTelemetry() {
        const statGen = document.getElementById('sim13-stat-gen');
        const statExp = document.getElementById('sim13-stat-exp');
        const statClosed = document.getElementById('sim13-stat-closed');
        const statFringe = document.getElementById('sim13-stat-fringe');

        if (statGen) statGen.textContent = this.treeNodes.length;
        if (statExp) {
            const expCount = this.treeNodes.filter(n => n.expanded).length;
            statExp.textContent = expCount;
        }
        if (statClosed) statClosed.textContent = this.closedSet.size;
        if (statFringe) statFringe.textContent = this.fringe.length;
    }

    drawTree() {
        const canvas = document.getElementById('sim13-tree-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        // Soft dark-slate background fill
        ctx.fillStyle = '#fffefb';
        ctx.fillRect(0, 0, w, h);

        // Compute level coordinates for tree
        const depthGroups = {};
        this.treeNodes.forEach(node => {
            if (!depthGroups[node.depth]) depthGroups[node.depth] = [];
            depthGroups[node.depth].push(node);
        });

        const maxD = Math.min(this.maxDepthLimit, Math.max(...Object.keys(depthGroups).map(Number)));
        const ySpacing = (h - 70) / (maxD > 0 ? maxD : 1);

        // Assign positions
        Object.keys(depthGroups).forEach(dKey => {
            const d = parseInt(dKey, 10);
            if (d > this.maxDepthLimit) return;
            const group = depthGroups[d];
            const xSpacing = w / (group.length + 1);

            group.forEach((node, idx) => {
                node.x = xSpacing * (idx + 1);
                node.y = 35 + (d * ySpacing);
            });
        });

        // Draw connecting edges
        ctx.lineWidth = 1.5;
        this.treeNodes.forEach(node => {
            if (node.depth > this.maxDepthLimit) return;
            if (node.parentId !== null) {
                const parent = this.treeNodes.find(p => p.id === node.parentId);
                if (parent && parent.depth <= this.maxDepthLimit) {
                    ctx.beginPath();
                    ctx.moveTo(parent.x, parent.y);
                    ctx.lineTo(node.x, node.y);
                    ctx.strokeStyle = node.pruned ? '#f43f5e' : '#d97706';
                    ctx.setLineDash(node.pruned ? [3, 3] : []);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
            }
        });

        // Draw nodes
        this.treeNodes.forEach(node => {
            if (node.depth > this.maxDepthLimit) return;

            const isSelected = this.selectedTreeNode && this.selectedTreeNode.id === node.id;
            const isGoal = node.state === 'G';

            ctx.save();
            ctx.beginPath();
            ctx.arc(node.x, node.y, 14, 0, Math.PI * 2);

            if (node.pruned) {
                ctx.fillStyle = '#fee2e2';
                ctx.strokeStyle = '#e11d48';
            } else if (isGoal) {
                ctx.fillStyle = '#d1fae5';
                ctx.strokeStyle = '#059669';
                ctx.shadowColor = 'rgba(110, 231, 183, 0.4)';
                ctx.shadowBlur = 8;
            } else if (node.expanded) {
                ctx.fillStyle = '#fef3c7';
                ctx.strokeStyle = '#d97706';
            } else {
                ctx.fillStyle = '#fffefb'; // deep soft slate
                ctx.strokeStyle = '#94a3b8'; // soft muted gray
            }

            if (isSelected) {
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = '#fcd34d';
                ctx.shadowColor = 'rgba(253, 224, 71, 0.5)';
                ctx.shadowBlur = 10;
            } else {
                ctx.lineWidth = 1.5;
            }

            ctx.fill();
            ctx.stroke();
            ctx.restore();

            // Label text inside node
            ctx.font = 'bold 11px Heebo, sans-serif';
            ctx.fillStyle = node.pruned ? '#fda4af' : '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.state, node.x, node.y);

            // Cost tag below node
            ctx.font = '9px monospace';
            ctx.fillStyle = '#94a3b8';
            ctx.fillText(`g=${node.cost}`, node.x, node.y + 22);
        });
    }

    handleCanvasClick(x, y) {
        // Find clicked node
        const clickedNode = this.treeNodes.find(n => {
            if (n.depth > this.maxDepthLimit) return false;
            const dx = n.x - x;
            const dy = n.y - y;
            return (dx * dx + dy * dy) <= 14 * 14;
        });

        if (clickedNode) {
            this.selectedTreeNode = clickedNode;
            this.updateInspector(clickedNode);
            this.drawTree();
        }
    }
}

// Global initialization
window.initSim13 = function() {
    if (!window.sim13Instance) {
        window.sim13Instance = new Sim13StateToTreeLab();
    }
};

// Safe execution block
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initSim13);
} else {
    window.initSim13();
}
