/**
 * 20551 - מבוא לבינה מלאכותית | פרק 3: חיפוש מקומי מתקדם ומשחקים יריבותיים
 * סימולציה 3.3: מעבדת הצבת פרשים בלוח שחמט (Knights on Chessboard Solver)
 * -------------------------------------------------------------
 * מדמה את בעיית הצבת מקסימום פרשים ללא איום הדדי על לוח nxn:
 * - הוכחת משפט צביעת הלוח הדו-צבעונית (ceil(n^2 / 2))
 * - המחשת מלכודת מקסימום מקומי (Local Maxima Trap)
 * - מזהה איומים הדדיים בזמן אמת ומחשב פונקציית תועלת f(s) = Knights - alpha * Conflicts
 */

window.initSim3_3 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-lg font-black text-stone-900 flex items-center gap-2">
                        <span class="text-xl">♟️</span> מעבדת הצבת פרשים ומקסימום מקומי (Knights on Board)
                    </h3>
                    <p class="text-xs text-stone-600 mt-1 font-medium">
                        הציבו מקסימום פרשים ללא איומים הדדיים, בחנו את הוכחת צביעת השחמט והתנסו במלכודות מקסימום מקומי.
                    </p>
                </div>
                <div class="flex items-center gap-2">
                    <span id="sim33-status-badge" class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        מוכן לפעולה (לחץ על משבצת להצבה)
                    </span>
                </div>
            </div>

            <!-- Metrics Row -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">מספר פרשים על הלוח</span>
                    <span id="sim33-knight-count" class="text-xl font-black text-sky-400 font-mono">0</span>
                </div>
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">זוגות מאיימים (Conflicts)</span>
                    <span id="sim33-conflict-count" class="text-xl font-black text-rose-400 font-mono">0</span>
                </div>
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">פונקציית תועלת f(s) [α=2]</span>
                    <span id="sim33-utility-score" class="text-xl font-black text-amber-900 font-mono font-bold">0</span>
                </div>
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">מקסימום תיאורטי ⌈n²/2⌉</span>
                    <span id="sim33-theory-max" class="text-xl font-black text-emerald-800 font-mono font-bold">13</span>
                </div>
            </div>

            <!-- Main Interactive Board & Controls -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <!-- Chessboard Container (Cols 7) -->
                <div class="lg:col-span-7 bg-white p-4 rounded-xl border border-slate-800 flex flex-col items-center justify-center">
                    <div id="sim33-board-grid" class="grid gap-1 border-2 border-slate-700/80 p-2 rounded-xl bg-white/90 shadow-inner border-amber-200/80">
                        <!-- Dynamic squares -->
                    </div>
                    <div class="flex items-center gap-4 text-xs text-stone-600 mt-3">
                        <span class="flex items-center gap-1.5"><span class="w-3 h-3 bg-emerald-500/40 border border-emerald-500 rounded"></span> משבצת מוגנת</span>
                        <span class="flex items-center gap-1.5"><span class="w-3 h-3 bg-rose-500/40 border border-rose-500 rounded"></span> פרש בקונפליקט</span>
                        <span class="flex items-center gap-1.5"><span class="w-3 h-3 bg-amber-500/20 border border-amber-500/40 rounded"></span> משבצת מאוימת</span>
                    </div>
                </div>

                <!-- Side Control Cards (Cols 5) -->
                <div class="lg:col-span-5 space-y-4">
                    <!-- Presets & Magic Buttons -->
                    <div class="bg-white/85 p-4 rounded-xl border border-amber-200/80 shadow-xs space-y-3">
                        <span class="text-xs font-bold text-slate-200 block">מצבי הדגמה והוכחות מתמטיות</span>

                        <button id="sim33-btn-proof" class="w-full py-2.5 px-3 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-between group">
                            <span>✨ הוכחת צביעת שחמט: הצבה על צבע אחד</span>
                            <span class="font-mono text-emerald-200 text-xs">⌈n²/2⌉</span>
                        </button>

                        <button id="sim33-btn-trap" class="w-full py-2.5 px-3 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-between group">
                            <span>⚠️ טען מלכודת מקסימום מקומי (לוח 5×5)</span>
                            <span class="font-mono text-rose-200 text-xs">8 פרשים</span>
                        </button>

                        <button id="sim33-btn-hillclimb" class="w-full py-2 px-3 rounded-xl bg-sky-600/80 hover:bg-sky-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5">
                            <span>⛰️ הרץ צעד טיפוס גבעה (Hill Climbing Step)</span>
                        </button>

                        <button id="sim33-btn-clear" class="w-full py-1.5 px-3 rounded-xl bg-slate-700/80 hover:bg-slate-600 text-slate-300 font-medium text-xs transition-all">
                            נקה לוח
                        </button>
                    </div>

                    <!-- Board Size Selector -->
                    <div class="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 flex items-center justify-between">
                        <span class="text-xs text-slate-300 font-bold">גודל לוח (n × n):</span>
                        <div class="flex items-center gap-1">
                            <button class="sim33-size-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-600 text-white" data-size="5">5×5</button>
                            <button class="sim33-size-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-700 text-slate-300" data-size="6">6×6</button>
                            <button class="sim33-size-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-700 text-slate-300" data-size="8">8×8</button>
                        </div>
                    </div>

                    <!-- Mathematical Insight Card -->
                    <div class="bg-slate-800/40 p-3 rounded-xl border border-slate-700/40 text-xs text-slate-300 space-y-1 leading-relaxed">
                        <strong class="text-emerald-400 block font-bold">💡 הוכחה מתמטית מודרכת:</strong>
                        <p class="text-[11px] text-slate-400">
                            מאחר שכל מסע של פרש מעביר אותו ממשבצת בצבע מסוים למשבצת בצבע הנגדי, הצבת פרשים אך ורק על משבצות מצבע אחד מונעת בהכרח כל איום הדדי! מכאן שתמיד מובטח לפחות <span class="font-mono text-white">⌈n²/2⌉</span>.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    `;

    // -------------------------------------------------------------
    // Board State & Logic
    // -------------------------------------------------------------
    let n = 5;
    let grid = []; // 2D array: true if knight, false if empty

    const KNIGHT_MOVES = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
    ];

    function initGrid(size) {
        n = size;
        grid = Array(n).fill(0).map(() => Array(n).fill(false));
    }

    function isInside(r, c) {
        return r >= 0 && r < n && c >= 0 && c < n;
    }

    // Calculate attacks map and conflicts
    function analyzeBoard() {
        let knightCount = 0;
        let conflictPairs = 0;
        let threatenedSquares = Array(n).fill(0).map(() => Array(n).fill(false));
        let inConflictKnights = Array(n).fill(0).map(() => Array(n).fill(false));

        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                if (grid[r][c]) {
                    knightCount++;
                    // Check moves
                    for (let [dr, dc] of KNIGHT_MOVES) {
                        const nr = r + dr;
                        const nc = c + dc;
                        if (isInside(nr, nc)) {
                            threatenedSquares[nr][nc] = true;
                            if (grid[nr][nc]) {
                                // Count conflict only once per pair (e.g. if (r,c) < (nr, nc))
                                if (r < nr || (r === nr && c < nc)) {
                                    conflictPairs++;
                                }
                                inConflictKnights[r][c] = true;
                                inConflictKnights[nr][nc] = true;
                            }
                        }
                    }
                }
            }
        }

        const utility = knightCount - (2 * conflictPairs);
        const theoryMax = Math.ceil((n * n) / 2);

        return {
            knightCount,
            conflictPairs,
            utility,
            theoryMax,
            threatenedSquares,
            inConflictKnights
        };
    }

    // Render Chessboard
    function renderBoard() {
        const { knightCount, conflictPairs, utility, theoryMax, threatenedSquares, inConflictKnights } = analyzeBoard();

        document.getElementById('sim33-knight-count').innerText = knightCount;
        document.getElementById('sim33-conflict-count').innerText = conflictPairs;
        document.getElementById('sim33-utility-score').innerText = utility;
        document.getElementById('sim33-theory-max').innerText = theoryMax;

        const boardEl = document.getElementById('sim33-board-grid');
        boardEl.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`;
        boardEl.innerHTML = '';

        const cellSize = n === 8 ? 'w-8 h-8 sm:w-10 sm:h-10 text-base' : (n === 6 ? 'w-10 h-10 sm:w-12 sm:h-12 text-lg' : 'w-12 h-12 sm:w-14 sm:h-14 text-2xl');

        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const isKnight = grid[r][c];
                const isConflict = inConflictKnights[r][c];
                const isThreatened = threatenedSquares[r][c];
                const isLightSquare = (r + c) % 2 === 0;

                const btn = document.createElement('button');
                btn.className = `${cellSize} rounded-lg font-bold flex items-center justify-center transition-all cursor-pointer select-none relative shadow-sm `;

                // Background color based on chess coloring + threats
                if (isKnight) {
                    if (isConflict) {
                        btn.className += "bg-rose-600 text-white border-2 border-rose-400 animate-pulse";
                    } else {
                        btn.className += "bg-emerald-600 text-white border-2 border-emerald-400";
                    }
                } else {
                    if (isThreatened) {
                        btn.className += isLightSquare ? "bg-amber-950/40 border border-amber-500/30 text-slate-500" : "bg-amber-900/30 border border-amber-500/30 text-slate-500";
                    } else {
                        btn.className += isLightSquare ? "bg-slate-700/80 hover:bg-slate-600 border border-slate-600" : "bg-slate-800 hover:bg-slate-700 border border-slate-700";
                    }
                }

                if (isKnight) {
                    btn.innerHTML = `<span>♞</span>`;
                } else if (isThreatened) {
                    btn.innerHTML = `<span class="text-[9px] text-amber-400/60 font-mono">⚠️</span>`;
                }

                btn.addEventListener('click', () => {
                    grid[r][c] = !grid[r][c];
                    renderBoard();
                });

                boardEl.appendChild(btn);
            }
        }
    }

    // -------------------------------------------------------------
    // Presets & Algorithm Actions
    // -------------------------------------------------------------

    // 1. Chessboard coloring proof: place on all squares where (r + c) % 2 === 0
    function applyColoringProof() {
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                grid[r][c] = ((r + c) % 2 === 0);
            }
        }
        renderBoard();
        document.getElementById('sim33-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
        document.getElementById('sim33-status-badge').innerText = `✨ הצבת צבע מושלמת: ${Math.ceil((n*n)/2)} פרשים ללא שום איום!`;
    }

    // 2. Load Local Maximum Trap on 5x5 board
    function loadLocalTrap() {
        initGrid(5);
        // Highlight 5x5 button
        document.querySelectorAll('.sim33-size-btn').forEach(b => {
            b.className = b.dataset.size === '5' ? "sim33-size-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-600 text-white" : "sim33-size-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-700 text-slate-300";
        });

        // Set an 8-knight configuration on 5x5 where all empty squares are threatened
        const trapPositions = [
            [0, 1], [0, 3],
            [1, 0], [1, 4],
            [3, 0], [3, 4],
            [4, 1], [4, 3]
        ];

        trapPositions.forEach(([r, c]) => {
            grid[r][c] = true;
        });

        renderBoard();
        document.getElementById('sim33-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30";
        document.getElementById('sim33-status-badge').innerText = "🛑 מלכודת מקסימום מקומי: 8 פרשים חוסמים את כל הלוח!";
    }

    // 3. Single Hill-Climbing Step
    function stepHillClimbing() {
        const currentStats = analyzeBoard();
        let bestGrid = null;
        let bestUtility = currentStats.utility;

        // Try adding a knight to an unthreatened square, or toggling
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                if (!grid[r][c]) {
                    // Try add
                    grid[r][c] = true;
                    const testStats = analyzeBoard();
                    if (testStats.utility > bestUtility) {
                        bestUtility = testStats.utility;
                        bestGrid = grid.map(row => row.slice());
                    }
                    grid[r][c] = false;
                }
            }
        }

        if (bestGrid) {
            grid = bestGrid;
            renderBoard();
            document.getElementById('sim33-status-badge').innerText = `שיפור נמצא! ערך תועלת עלה ל-${bestUtility}`;
        } else {
            document.getElementById('sim33-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30";
            document.getElementById('sim33-status-badge').innerText = "תקוע במקסימום מקומי! אין שכן המשפר את f(s)";
        }
    }

    // Event Listeners
    document.getElementById('sim33-btn-proof').addEventListener('click', applyColoringProof);
    document.getElementById('sim33-btn-trap').addEventListener('click', loadLocalTrap);
    document.getElementById('sim33-btn-hillclimb').addEventListener('click', stepHillClimbing);
    document.getElementById('sim33-btn-clear').addEventListener('click', () => {
        initGrid(n);
        renderBoard();
        document.getElementById('sim33-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700";
        document.getElementById('sim33-status-badge').innerText = "לוח נקי";
    });

    document.querySelectorAll('.sim33-size-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const sz = parseInt(e.target.dataset.size);
            document.querySelectorAll('.sim33-size-btn').forEach(b => {
                b.className = "sim33-size-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-700 text-slate-300";
            });
            e.target.className = "sim33-size-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-600 text-white";
            initGrid(sz);
            renderBoard();
        });
    });

    // Initial setup
    initGrid(5);
    renderBoard();
};
