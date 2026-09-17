/**
 * 20551 - מבוא לבינה מלאכותית | פרק 4: חיפוש יריבותי ו-CSP
 * סימולציה 4.2: מעבדת אפקט האופק (Horizon Effect), חיפוש שקט וגיבוב Zobrist
 * ------------------------------------------------------------------------
 * מדמה בצורה אינטראקטיבית:
 * 1. אפקט האופק (Horizon Effect): חיפוש מוגבל עומק שנופל למלכודת עקב עצירה טקטית שגויה
 * 2. חיפוש שקט (Quiescence Search): הרחבת החיפוש במצבים סוערים להצלת המלך
 * 3. מחשבון גיבוב זוברסיט (Zobrist Hashing): הדגמת עדכון מפתח ב-XOR בזמן O(1) ו-Transposition Tables
 */

window.initSim4_2 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeMode = 'horizon'; // 'horizon' or 'zobrist'
    let horizonExtended = false;

    // Mini board state for Zobrist Lab
    // 3x3 board: null, 'W_K' (White King), 'W_Q' (White Queen), 'B_K' (Black King)
    const ZOBRIST_TABLE = {};
    const PIECES = ['W_K', 'W_Q', 'B_K', 'B_R'];
    // Generate pseudo-random 32-bit hex keys
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
            PIECES.forEach(p => {
                const key = `${r}_${c}_${p}`;
                ZOBRIST_TABLE[key] = Math.floor(Math.random() * 0xFFFFFFFF);
            });
        }
    }

    let boardState = [
        ['W_K', null, 'B_R'],
        [null, 'W_Q', null],
        [null, null, 'B_K']
    ];

    function calculateBoardHash(board) {
        let hash = 0;
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                const p = board[r][c];
                if (p) {
                    hash ^= ZOBRIST_TABLE[`${r}_${c}_${p}`];
                }
            }
        }
        return (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
    }

    let currentHash = calculateBoardHash(boardState);
    const transTable = new Map();
    transTable.set(currentHash, { depth: 4, eval: "+1.2", bestMove: "Qd2" });

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none" dir="rtl">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-xl font-black text-white flex items-center gap-2">
                        <span class="text-2xl">🔭</span> מעבדת אפקט האופק (Horizon Effect) וגיבוב Zobrist
                    </h3>
                    <p class="text-xs md:text-sm text-slate-400 mt-1">
                        הבינו מדוע מנועי שחמט עיוורים למלכודות מעבר לאופק החיפוש, וכיצד Zobrist Hashing מאפשר עדכון לוח בזמן O(1).
                    </p>
                </div>
                <!-- Mode Switcher -->
                <div class="flex items-center gap-2 bg-slate-800 p-1 rounded-2xl border border-slate-700/60">
                    <button id="sim42-tab-horizon" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-sm">
                        אפקט האופק וחיפוש שקט
                    </button>
                    <button id="sim42-tab-zobrist" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white">
                        גיבוב Zobrist וטבלאות התמרה
                    </button>
                </div>
            </div>

            <!-- VIEW 1: HORIZON EFFECT & QUIESCENCE SEARCH -->
            <div id="sim42-view-horizon" class="space-y-6">
                <!-- Interactive Scenario Description -->
                <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div class="space-y-1 text-right">
                        <div class="text-xs font-black text-amber-400">תרחיש טקטי: פתיונה של המלכה השחורה</div>
                        <p class="text-xs text-slate-300 leading-relaxed">
                            המלכה הלבנה יכולה לאכול צריח שחור ללא הגנה לכאורה (+5.0). אך אם היא עושה זאת, השחור מנחית מט כפוי בצעד שלאחר מכן!
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <button id="sim42-toggle-quiescence" class="px-4 py-2 rounded-xl text-xs font-bold transition-all bg-slate-700 hover:bg-slate-600 text-slate-200 flex items-center gap-2 border border-slate-600">
                            <span id="sim42-q-badge" class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                            <span id="sim42-q-label">חיפוש שקט: כבוי (עומק מוגבל 3)</span>
                        </button>
                    </div>
                </div>

                <!-- Comparison Split Screen -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <!-- Screen A: The Horizon Illusion -->
                    <div class="p-5 rounded-2xl bg-white border border-slate-800 space-y-4">
                        <div class="flex items-center justify-between border-b border-slate-800/80 pb-2">
                            <span class="text-xs font-black text-rose-400">עצירה בעומק 3 (עיוורון אופק)</span>
                            <span class="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono">Horizon Trap</span>
                        </div>
                        <div class="h-44 flex flex-col justify-center items-center text-center p-3 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                            <div class="text-4xl mb-2">👑 ⚔️ 🏰</div>
                            <div class="text-sm font-bold text-slate-200">צעד 3: המלכה אוכלת את הצריח!</div>
                            <div class="text-xs text-stone-600 font-medium mt-1">פונקציית ההערכה הסטטית רואה יתרון כלי מוחץ:</div>
                            <div class="text-2xl font-black text-emerald-400 font-mono mt-1">+5.2 (אשליה!)</div>
                        </div>
                        <div class="text-xs text-rose-300 bg-rose-950/40 p-3 rounded-xl border border-rose-900/40 leading-relaxed">
                            ⚠️ <strong>התוצאה:</strong> המחשב סבור שהמהלך מבריק כי הוא לא רואה מעבר לצעד 3. בצעד 4 השחור מבצע מט, והמחשב מובס!
                        </div>
                    </div>

                    <!-- Screen B: Quiescence Search Reality -->
                    <div class="p-5 rounded-2xl bg-white border border-slate-800 space-y-4">
                        <div class="flex items-center justify-between border-b border-slate-800/80 pb-2">
                            <span class="text-xs font-black text-emerald-400">עם Quiescence Search (מצב שקט)</span>
                            <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">Tactical Deep Search</span>
                        </div>
                        <div class="h-44 flex flex-col justify-center items-center text-center p-3 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs">
                            <div class="text-4xl mb-2">🛡️ 🔍 ♟️</div>
                            <div class="text-sm font-bold text-slate-200">צעד 4: הרחבה טקטית ללכידות ושח</div>
                            <div class="text-xs text-stone-600 font-medium mt-1">החיפוש מסרב לעצור כשהעמדה "סוערת" ומגלה מט כפוי:</div>
                            <div class="text-2xl font-black text-rose-500 font-mono mt-1">-999 (מט נגד הלבן!)</div>
                        </div>
                        <div class="text-xs text-emerald-300 bg-emerald-950/40 p-3 rounded-xl border border-emerald-900/40 leading-relaxed">
                            ✓ <strong>ההצלה:</strong> המנוע דוחה את אכילת הצריח המפתה, בוחר מהלך הגנתי סולידי ושומר על המשחק!
                        </div>
                    </div>
                </div>

                <!-- Interactive Depth Slider Simulation -->
                <div class="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
                    <div class="flex items-center justify-between text-xs font-bold">
                        <span class="text-slate-300">העמיקו את אופק החיפוש הסטטי:</span>
                        <span id="sim42-depth-val" class="text-cyan-400 font-mono text-sm">עומק: 3 חצאי-תורות (Plies)</span>
                    </div>
                    <input type="range" id="sim42-depth-slider" min="1" max="5" value="3" class="w-full accent-blue-500 cursor-pointer">
                    <div id="sim42-depth-feedback" class="text-xs text-stone-600 font-medium bg-amber-50/80 p-3 rounded-xl border border-slate-800">
                        בעומק 3, המחשב עדיין שבוי באפקט האופק ומעריך את העמדה ב-+5.2.
                    </div>
                </div>
            </div>

            <!-- VIEW 2: ZOBRIST HASHING LAB -->
            <div id="sim42-view-zobrist" class="hidden space-y-6">
                <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div class="space-y-1">
                        <div class="text-xs font-black text-cyan-400">מעבדת גיבוב זוברסיט (Zobrist XOR Engine)</div>
                        <p class="text-xs text-slate-300">
                            לחצו על משבצות הלוח כדי להזיז כלי וראו כיצד מפתח הגיבוב מתעדכן מיידית באמצעות 2 פעולות XOR בזמן <span class="text-emerald-400 font-mono font-bold">O(1)</span> בלבד!
                        </p>
                    </div>
                    <div class="bg-amber-50 px-4 py-2 rounded-xl border border-slate-700 font-mono text-center">
                        <span class="text-[10px] text-slate-400 block">Zobrist Hash Key (32-bit):</span>
                        <span id="sim42-hash-display" class="text-lg font-black text-amber-300 tracking-wider">0x${currentHash}</span>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                    <!-- Interactive 3x3 Board -->
                    <div class="p-6 rounded-2xl bg-white border border-slate-800 flex flex-col items-center">
                        <span class="text-xs font-bold text-slate-400 mb-3">לוח אינטראקטיבי 3×3 (לחץ על כלי ואז על יעד ריק)</span>
                        <div id="sim42-chess-grid" class="grid grid-cols-3 gap-2 w-64 h-64">
                            <!-- Injected by JS -->
                        </div>
                        <div id="sim42-move-log" class="mt-4 text-[11px] text-slate-400 font-mono text-center">
                            בחר כלי להזזה
                        </div>
                    </div>

                    <!-- Bitwise XOR Explanation Card -->
                    <div class="p-5 rounded-2xl bg-white border border-slate-800 space-y-4">
                        <div class="flex items-center justify-between border-b border-slate-800/80 pb-2">
                            <span class="text-xs font-black text-indigo-400">חישוב ה-XOR ההדרגתי</span>
                            <span class="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">O(1) Constant Time</span>
                        </div>
                        <div class="space-y-2 text-xs font-mono">
                            <div class="p-2.5 rounded-lg bg-white/85 border border-amber-200/80 shadow-xs text-slate-300">
                                1. מפתח מקורי: <span class="text-amber-300 font-bold" id="sim42-calc-old">0x${currentHash}</span>
                            </div>
                            <div class="p-2.5 rounded-lg bg-white/85 border border-amber-200/80 shadow-xs text-slate-300">
                                2. הסרת כלי ממשבצת מקור: <span class="text-rose-400 font-bold" id="sim42-calc-from">XOR 0x00000000</span>
                            </div>
                            <div class="p-2.5 rounded-lg bg-white/85 border border-amber-200/80 shadow-xs text-slate-300">
                                3. הצבת כלי במשבצת יעד: <span class="text-emerald-400 font-bold" id="sim42-calc-to">XOR 0x00000000</span>
                            </div>
                            <div class="p-2.5 rounded-lg bg-blue-950/60 border border-blue-800/60 text-cyan-300 font-bold">
                                = מפתח מעודכן: <span id="sim42-calc-res">0x${currentHash}</span>
                            </div>
                        </div>
                        <div id="sim42-tt-status" class="p-3 rounded-xl bg-amber-50/90 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                            🔍 <strong>סטטוס טבלת התמרה (Transposition Table):</strong><br>
                            <span class="text-emerald-400">Cache Hit! עמדה זו נותחה בעבר (עומק 4, הערכה: +1.2). אין צורך לחשב שוב!</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // View Toggles
    const tabHorizon = document.getElementById('sim42-tab-horizon');
    const tabZobrist = document.getElementById('sim42-tab-zobrist');
    const viewHorizon = document.getElementById('sim42-view-horizon');
    const viewZobrist = document.getElementById('sim42-view-zobrist');

    tabHorizon.addEventListener('click', () => {
        activeMode = 'horizon';
        tabHorizon.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-sm";
        tabZobrist.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white";
        viewHorizon.classList.remove('hidden');
        viewZobrist.classList.add('hidden');
    });

    tabZobrist.addEventListener('click', () => {
        activeMode = 'zobrist';
        tabZobrist.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-sm";
        tabHorizon.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white";
        viewZobrist.classList.remove('hidden');
        viewHorizon.classList.add('hidden');
        renderChessGrid();
    });

    // Horizon toggle
    const btnToggleQ = document.getElementById('sim42-toggle-quiescence');
    const qBadge = document.getElementById('sim42-q-badge');
    const qLabel = document.getElementById('sim42-q-label');
    const sliderDepth = document.getElementById('sim42-depth-slider');
    const depthVal = document.getElementById('sim42-depth-val');
    const depthFeedback = document.getElementById('sim42-depth-feedback');

    btnToggleQ.addEventListener('click', () => {
        horizonExtended = !horizonExtended;
        if (horizonExtended) {
            qBadge.className = "w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse";
            qLabel.textContent = "חיפוש שקט: פעיל (הרחבה טקטית עד מצב רגוע)";
            btnToggleQ.className = "px-4 py-2 rounded-xl text-xs font-bold transition-all bg-emerald-900/60 text-emerald-200 border border-emerald-500/50";
            sliderDepth.value = 4;
            updateDepthView(4);
        } else {
            qBadge.className = "w-2.5 h-2.5 rounded-full bg-rose-500";
            qLabel.textContent = "חיפוש שקט: כבוי (עומק מוגבל 3)";
            btnToggleQ.className = "px-4 py-2 rounded-xl text-xs font-bold transition-all bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600";
            sliderDepth.value = 3;
            updateDepthView(3);
        }
    });

    sliderDepth.addEventListener('input', (e) => {
        updateDepthView(parseInt(e.target.value));
    });

    function updateDepthView(d) {
        depthVal.textContent = `עומק: ${d} חצאי-תורות (Plies)`;
        if (d <= 2) {
            depthFeedback.innerHTML = `<span class="text-slate-400">עומק ${d}: המחשב טרם זיהה את ההזדמנות לאכול את הצריח. הערכה ניטרלית (0.0).</span>`;
        } else if (d === 3) {
            depthFeedback.innerHTML = `<span class="text-rose-400 font-bold">אפקט האופק בשיאו!</span> המחשב רואה אכילת צריח (+5.2) ועוצר בדיוק לפני מהלך התגובה השחור המכריע. מלכודת ודאית!`;
        } else if (d === 4) {
            depthFeedback.innerHTML = `<span class="text-amber-400 font-bold">האופק נסדק:</span> בעומק 4, המחשב מגלה שהשחור מחזיר שח חמור. ההערכה צונחת ל-(-4.5).`;
        } else {
            depthFeedback.innerHTML = `<span class="text-emerald-400 font-bold">ראייה מושלמת:</span> בעומק ${d}, המחשב מזהה מט כפוי (-999), ונסוג מיד מההחלטה לאכול את הצריח!`;
        }
    }

    // Zobrist 3x3 Grid rendering
    let selectedCell = null;
    const gridEl = document.getElementById('sim42-chess-grid');
    const hashDisp = document.getElementById('sim42-hash-display');
    const logEl = document.getElementById('sim42-move-log');
    const calcOld = document.getElementById('sim42-calc-old');
    const calcFrom = document.getElementById('sim42-calc-from');
    const calcTo = document.getElementById('sim42-calc-to');
    const calcRes = document.getElementById('sim42-calc-res');
    const ttStatus = document.getElementById('sim42-tt-status');

    function renderChessGrid() {
        gridEl.innerHTML = '';
        const pieceIcons = {
            'W_K': '♔',
            'W_Q': '♕',
            'B_K': '♚',
            'B_R': '♜'
        };

        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                const cell = document.createElement('div');
                const piece = boardState[r][c];
                const isSelected = selectedCell && selectedCell.r === r && selectedCell.c === c;
                const isDark = (r + c) % 2 === 1;

                cell.className = `w-full h-full rounded-xl flex items-center justify-center text-3xl font-black cursor-pointer transition-all border ${
                    isSelected ? 'border-amber-400 bg-amber-500/20 shadow-lg scale-105' : (isDark ? 'bg-slate-800 border-slate-700/80 hover:bg-slate-750' : 'bg-slate-700/60 border-slate-600/60 hover:bg-slate-650')
                }`;

                cell.textContent = piece ? pieceIcons[piece] : '';
                cell.addEventListener('click', () => onCellClick(r, c));
                gridEl.appendChild(cell);
            }
        }
    }

    function onCellClick(r, c) {
        const piece = boardState[r][c];
        if (!selectedCell) {
            if (piece) {
                selectedCell = { r, c, piece };
                logEl.textContent = `נבחר כלי ${piece} במשבצת [${r},${c}]. לחץ על משבצת ריקה להזזה.`;
                renderChessGrid();
            }
        } else {
            if (selectedCell.r === r && selectedCell.c === c) {
                selectedCell = null;
                logEl.textContent = "בחירה בוטלה.";
                renderChessGrid();
                return;
            }

            if (!piece) {
                // Perform Move
                const fromR = selectedCell.r;
                const fromC = selectedCell.c;
                const movingPiece = selectedCell.piece;

                const fromKeyVal = ZOBRIST_TABLE[`${fromR}_${fromC}_${movingPiece}`];
                const toKeyVal = ZOBRIST_TABLE[`${r}_${c}_${movingPiece}`];

                const oldHashInt = parseInt(currentHash, 16);
                const newHashInt = (oldHashInt ^ fromKeyVal ^ toKeyVal) >>> 0;
                const newHashHex = newHashInt.toString(16).toUpperCase().padStart(8, '0');

                // Update board
                boardState[fromR][fromC] = null;
                boardState[r][c] = movingPiece;

                // Update displays
                calcOld.textContent = `0x${currentHash}`;
                calcFrom.textContent = `XOR 0x${fromKeyVal.toString(16).toUpperCase().padStart(8, '0')} (הסרת [${fromR},${fromC}])`;
                calcTo.textContent = `XOR 0x${toKeyVal.toString(16).toUpperCase().padStart(8, '0')} (הצבת [${r},${c}])`;
                calcRes.textContent = `0x${newHashHex}`;

                currentHash = newHashHex;
                hashDisp.textContent = `0x${currentHash}`;
                selectedCell = null;
                logEl.textContent = `הכלי הוזז ל-[${r},${c}]. הגיבוב חושב ב-O(1)!`;

                // Check Transposition Table
                if (transTable.has(currentHash)) {
                    const cached = transTable.get(currentHash);
                    ttStatus.innerHTML = `🔍 <strong>סטטוס טבלת התמרה (Transposition Table):</strong><br>
                    <span class="text-emerald-400 font-bold">Cache Hit! עמדה זו קיימת בטבלה (עומק: ${cached.depth}, הערכה: ${cached.eval}, מהלך מומלץ: ${cached.bestMove}). נחסכו אלפי פעולות חישוב!</span>`;
                } else {
                    transTable.set(currentHash, { depth: 3, eval: "+0.4", bestMove: "Ke2" });
                    ttStatus.innerHTML = `🔍 <strong>סטטוס טבלת התמרה (Transposition Table):</strong><br>
                    <span class="text-amber-400">Cache Miss. עמדה חדשה – מנותחת ונשמרת כעת ב-Transposition Table תחת מפתח 0x${currentHash}.</span>`;
                }

                renderChessGrid();
            } else {
                selectedCell = { r, c, piece };
                logEl.textContent = `הוחלף כלי נבחר ל-${piece} במשבצת [${r},${c}].`;
                renderChessGrid();
            }
        }
    }
};
