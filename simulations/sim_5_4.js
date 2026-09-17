/**
 * 20551 - מבוא לבינה מלאכותית | פרק 5: בעיות סיפוק אילוצים (CSPs)
 * סימולציה 5.4: מעבדת החיפוש המקומי ומעברי הפאזה (Local Search & Phase Transitions Lab)
 * --------------------------------------------------------------------------------------
 * תכונות מרכזיות:
 * 1. פותר Min-Conflicts אינטראקטיבי לבעיית 8-המלכות (השמה שלמה עם תיקון חמדן מקומי).
 * 2. הדמיית מעבר הפאזה (Phase Transition) בבעיות 3-SAT סביב היחס הקריטי 4.26 (סליידר צפיפות אילוצים).
 * 3. חילוץ ממינימום מקומי ופלטו באמצעות רעש אקראי (Random Walk ב-WalkSAT).
 * 4. תרשים נוף אנרגיה (Energy Landscape Canvas) ומעקב צעדים בזמן אמת.
 */

window.initSim5_4 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'minconflicts'; // 'minconflicts' or 'phasetransition'
    let isPlaying = false;
    let playTimer = null;
    let speed = 400; // ms

    // --- Min-Conflicts State (8-Queens) ---
    // queens[col] = row (0..7)
    let queens = [0, 1, 2, 3, 4, 5, 6, 7];
    let conflictSteps = 0;
    let currentSelectedQueenCol = null;

    // --- Phase Transition State ---
    let alphaRatio = 4.26; // m/n ratio
    let walkSatNoise = 0.3; // p
    let agentEnergyPos = { x: 30, y: 150 }; // on landscape canvas

    function renderUI() {
        container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">⚡</span>
                            <h3 class="text-xl font-black text-stone-900">מעבדת חיפוש מקומי, Min-Conflicts ומעברי פאזה</h3>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">פרק 5.4</span>
                        </div>
                        <p class="text-xs md:text-sm text-stone-600 mt-1">
                            חקרו תיקון עצמי חמדן ב-Min-Conflicts והבינו את הקושי הקיצוני באזור מעבר הפאזה (4.26).
                        </p>
                    </div>
                    <!-- Mode Switcher -->
                    <div class="flex items-center gap-1 bg-white/85 p-1.5 rounded-2xl border border-amber-200/80 shadow-xs">
                        <button id="sim54-tab-mc" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'minconflicts' ? 'bg-emerald-600 text-stone-900 shadow' : 'text-stone-600 hover:text-stone-900'}">
                            👑 Min-Conflicts (8-מלכות)
                        </button>
                        <button id="sim54-tab-pt" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === 'phasetransition' ? 'bg-emerald-600 text-stone-900 shadow' : 'text-stone-600 hover:text-stone-900'}">
                            🌋 מעבר פאזה ו-WalkSAT
                        </button>
                    </div>
                </div>

                <!-- Dynamic Workspace View -->
                <div id="sim54-view-container"></div>

                <!-- Tutor Note Box -->
                <div class="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/70 space-y-1.5">
                    <div class="flex items-center gap-2 text-xs font-bold text-amber-400">
                        <span>💡</span>
                        <span>תובנה פדגוגית מרכזית:</span>
                    </div>
                    <p id="sim54-tutor-text" class="text-xs md:text-sm text-stone-700 leading-relaxed">
                        בניגוד ל-Backtracking שמתחיל מעץ ריק, חיפוש מקומי מנחש מיד השמה שלמה לכל המשתנים ומתקן אותה בהדרגה.
                    </p>
                </div>
            </div>
        `;

        setupHeaderEvents();
        if (activeTab === 'minconflicts') {
            renderMinConflictsView();
        } else {
            renderPhaseTransitionView();
        }
    }

    function setupHeaderEvents() {
        const btnMC = document.getElementById('sim54-tab-mc');
        const btnPT = document.getElementById('sim54-tab-pt');
        if (btnMC) btnMC.onclick = () => { activeTab = 'minconflicts'; stopPlay(); renderUI(); };
        if (btnPT) btnPT.onclick = () => { activeTab = 'phasetransition'; stopPlay(); renderUI(); };
    }

    // ===============================================
    // VIEW 1: MIN-CONFLICTS 8-QUEENS SOLVER
    // ===============================================
    function renderMinConflictsView() {
        const view = document.getElementById('sim54-view-container');
        if (!view) return;

        const totalConflicts = countTotalConflicts(queens);

        view.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Board Canvas (Col 7) -->
                <div class="lg:col-span-7 bg-[#fffefb] p-4 rounded-2xl border border-amber-200/80 flex flex-col items-center">
                    <div class="w-full flex items-center justify-between text-xs text-stone-600 font-medium mb-3 px-1">
                        <span class="font-bold">לוח שחמט 8x8 (לחצו על משבצת להזזה ידנית של מלכה)</span>
                        <span id="sim54-conflicts-pill" class="px-2.5 py-0.5 rounded-full text-xs font-bold ${totalConflicts === 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}">
                            קונפליקטים: ${totalConflicts}
                        </span>
                    </div>

                    <!-- 8x8 Grid -->
                    <div class="grid grid-cols-8 gap-1 w-full max-w-[340px] aspect-square bg-white/85 p-2 rounded-xl border border-amber-200/80 shadow-xs">
                        ${renderChessBoard()}
                    </div>
                </div>

                <!-- Controls & Explanation Panel (Col 5) -->
                <div class="lg:col-span-5 space-y-4">
                    <!-- Controls -->
                    <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-3">
                        <h4 class="text-xs font-black text-slate-200 uppercase tracking-wider">בקרת אלגוריתם Min-Conflicts</h4>
                        <div class="grid grid-cols-2 gap-2">
                            <button id="sim54-mc-play" class="py-2 px-3 rounded-xl text-xs font-black transition-all ${isPlaying ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'} text-stone-900 shadow flex items-center justify-center gap-1">
                                <span>${isPlaying ? '⏸️ השהה' : '▶️ פתור אוטומטית'}</span>
                            </button>
                            <button id="sim54-mc-step" class="py-2 px-3 rounded-xl text-xs font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 transition-all flex items-center justify-center gap-1">
                                <span>⏭️ צעד תיקון בודד</span>
                            </button>
                        </div>
                        <div class="grid grid-cols-2 gap-2 pt-1">
                            <button id="sim54-mc-shuffle" class="py-2 px-3 rounded-xl text-xs font-bold bg-indigo-600/80 hover:bg-indigo-600 text-stone-900 transition-all flex items-center justify-center gap-1">
                                <span>🎲 ערבב לוח אקראי</span>
                            </button>
                            <button id="sim54-mc-reset" class="py-2 px-3 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-stone-600 hover:text-stone-900 border border-slate-700">
                                🔄 איפוס לוח
                            </button>
                        </div>
                    </div>

                    <!-- Mechanics Card -->
                    <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-2 text-xs">
                        <h4 class="font-bold text-slate-200 flex items-center gap-1.5">
                            <span class="text-emerald-400 font-mono">1.</span>
                            <span>בחירת משתנה פגום באקראי</span>
                        </h4>
                        <p class="text-stone-600 leading-relaxed">
                            מזהים את כל המלכות שמאוימות בשורה או באלכסון. בוחרים באקראי את אחת מהן.
                        </p>
                        <h4 class="font-bold text-slate-200 flex items-center gap-1.5 pt-1">
                            <span class="text-emerald-400 font-mono">2.</span>
                            <span>מזעור קונפליקטים חמדן</span>
                        </h4>
                        <p class="text-stone-600 leading-relaxed">
                            בודקים עבור אותה עמודה את כל 8 השורות האפשריות, ומעבירים את המלכה לשורה שמניבה את מספר האיומים המינימלי ביותר ברשת!
                        </p>
                    </div>
                </div>
            </div>
        `;

        setupMinConflictsEvents();
    }

    function renderChessBoard() {
        let html = '';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const isQueen = (queens[col] === row);
                const isDark = (row + col) % 2 === 1;
                const cellBg = isDark ? 'bg-slate-800' : 'bg-slate-700/60';
                const hasConflict = isQueen && isQueenInConflict(col, row);

                html += `
                    <div class="sim54-cell relative flex items-center justify-center rounded cursor-pointer transition-all hover:ring-2 hover:ring-blue-400 ${cellBg}" data-col="${col}" data-row="${row}">
                        ${isQueen ? `
                            <span class="text-lg md:text-xl select-none transition-transform transform ${hasConflict ? 'text-rose-400 scale-110 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]' : 'text-emerald-300 scale-100'}">
                                ♛
                            </span>
                        ` : ''}
                    </div>
                `;
            }
        }
        return html;
    }

    function isQueenInConflict(col, row) {
        for (let c = 0; c < 8; c++) {
            if (c === col) continue;
            const r = queens[c];
            if (r === row) return true; // same row
            if (Math.abs(r - row) === Math.abs(c - col)) return true; // diagonal
        }
        return false;
    }

    function countTotalConflicts(qArr) {
        let count = 0;
        for (let c1 = 0; c1 < 8; c1++) {
            for (let c2 = c1 + 1; c2 < 8; c2++) {
                if (qArr[c1] === qArr[c2] || Math.abs(qArr[c1] - qArr[c2]) === Math.abs(c1 - c2)) {
                    count++;
                }
            }
        }
        return count;
    }

    function stepMinConflicts() {
        const total = countTotalConflicts(queens);
        if (total === 0) {
            updateTutor("🎉 פתרון מושלם ללא שום קונפליקט! כל 8 המלכות מונחות בבטחה.");
            stopPlay();
            return;
        }

        // 1. Find all conflicted queens
        const conflictedCols = [];
        for (let c = 0; c < 8; c++) {
            if (isQueenInConflict(c, queens[c])) {
                conflictedCols.push(c);
            }
        }

        // 2. Pick a random conflicted queen
        const col = conflictedCols[Math.floor(Math.random() * conflictedCols.length)];
        currentSelectedQueenCol = col;

        // 3. Find row with min conflicts
        let bestRow = queens[col];
        let minConf = 999;
        const candidateRows = [];

        for (let r = 0; r < 8; r++) {
            const oldRow = queens[col];
            queens[col] = r;
            const conf = countTotalConflicts(queens);
            queens[col] = oldRow;

            if (conf < minConf) {
                minConf = conf;
                candidateRows.length = 0;
                candidateRows.push(r);
            } else if (conf === minConf) {
                candidateRows.push(r);
            }
        }

        // Break ties randomly
        bestRow = candidateRows[Math.floor(Math.random() * candidateRows.length)];
        queens[col] = bestRow;
        conflictSteps++;

        updateTutor(`צעד תיקון ${conflictSteps}: נבחרה המלכה בעמודה ${col + 1} שהייתה מאוימת. היא הועברה לשורה ${bestRow + 1} שהורידה את הקונפליקטים ל-${minConf}!`);
        renderMinConflictsView();
    }

    function setupMinConflictsEvents() {
        const btnPlay = document.getElementById('sim54-mc-play');
        const btnStep = document.getElementById('sim54-mc-step');
        const btnShuffle = document.getElementById('sim54-mc-shuffle');
        const btnReset = document.getElementById('sim54-mc-reset');

        if (btnPlay) btnPlay.onclick = togglePlayMC;
        if (btnStep) btnStep.onclick = () => { stopPlay(); stepMinConflicts(); };
        if (btnShuffle) {
            btnShuffle.onclick = () => {
                stopPlay();
                for (let i = 0; i < 8; i++) queens[i] = Math.floor(Math.random() * 8);
                conflictSteps = 0;
                updateTutor("הלוח עורבב מחדש למצב אקראי.");
                renderMinConflictsView();
            };
        }
        if (btnReset) {
            btnReset.onclick = () => {
                stopPlay();
                queens = [0, 1, 2, 3, 4, 5, 6, 7];
                conflictSteps = 0;
                updateTutor("הלוח אופס למצב אלכסוני התחלתי.");
                renderMinConflictsView();
            };
        }

        // Cell click to move queen
        document.querySelectorAll('.sim54-cell').forEach(cell => {
            cell.onclick = () => {
                const col = parseInt(cell.getAttribute('data-col'));
                const row = parseInt(cell.getAttribute('data-row'));
                queens[col] = row;
                updateTutor(`הזזת ידנית את המלכה בעמודה ${col + 1} לשורה ${row + 1}.`);
                renderMinConflictsView();
            };
        });
    }

    function togglePlayMC() {
        if (isPlaying) {
            stopPlay();
        } else {
            isPlaying = true;
            renderMinConflictsView();
            playTimer = setInterval(() => {
                if (countTotalConflicts(queens) > 0 && conflictSteps < 150) {
                    stepMinConflicts();
                } else {
                    stopPlay();
                }
            }, speed);
        }
    }

    function stopPlay() {
        isPlaying = false;
        if (playTimer) {
            clearInterval(playTimer);
            playTimer = null;
        }
        if (activeTab === 'minconflicts') {
            renderMinConflictsView();
        }
    }

    // ===============================================
    // VIEW 2: PHASE TRANSITIONS & WALKSAT LAB
    // ===============================================
    function renderPhaseTransitionView() {
        const view = document.getElementById('sim54-view-container');
        if (!view) return;

        // Calculate probability of SAT and median solve difficulty based on alphaRatio
        const isNearCritical = Math.abs(alphaRatio - 4.26) < 0.25;
        const satProb = (alphaRatio < 4.26) ? Math.max(0.1, 1 - Math.pow(alphaRatio / 4.26, 6) * 0.5) : Math.max(0, 0.5 * Math.pow(4.26 / alphaRatio, 8));
        const difficultyPercent = isNearCritical ? 100 : Math.max(10, Math.round(100 * Math.exp(-Math.pow(alphaRatio - 4.26, 2) * 2)));

        view.innerHTML = `
            <div class="space-y-6">
                <!-- Sliders Dashboard -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#fffefb] p-4 rounded-2xl border border-amber-200/80">
                    <!-- Ratio Alpha Slider -->
                    <div class="space-y-2">
                        <div class="flex items-center justify-between text-xs">
                            <span class="font-bold text-stone-700">יחס אילוצים למשתנים (m/n = α):</span>
                            <span id="sim54-alpha-val" class="font-mono font-black text-amber-400 text-sm">${alphaRatio.toFixed(2)}</span>
                        </div>
                        <input type="range" id="sim54-alpha-slider" min="1.0" max="6.5" step="0.05" value="${alphaRatio}" class="w-full accent-amber-500 cursor-pointer">
                        <div class="flex justify-between text-[10px] text-slate-500 font-mono">
                            <span>1.0 (אילוצים מועטים)</span>
                            <span class="text-amber-400 font-bold">4.26 (סף קריטי!)</span>
                            <span>6.5 (אילוצי יתר)</span>
                        </div>
                    </div>

                    <!-- WalkSAT Noise Slider -->
                    <div class="space-y-2">
                        <div class="flex items-center justify-between text-xs">
                            <span class="font-bold text-stone-700">הסתברות רעש אקראי ב-WalkSAT (p):</span>
                            <span id="sim54-noise-val" class="font-mono font-black text-indigo-400 text-sm">${Math.round(walkSatNoise * 100)}%</span>
                        </div>
                        <input type="range" id="sim54-noise-slider" min="0.0" max="0.8" step="0.05" value="${walkSatNoise}" class="w-full accent-indigo-500 cursor-pointer">
                        <div class="flex justify-between text-[10px] text-slate-500 font-mono">
                            <span>0% (חמדן טהור - סכנת פלטו)</span>
                            <span>30% (אופטימלי)</span>
                            <span>80% (הליכה אקראית)</span>
                        </div>
                    </div>
                </div>

                <!-- Phase Transition & Energy Landscape Canvas -->
                <div class="bg-[#fffefb] p-4 rounded-2xl border border-amber-200/80 flex flex-col items-center">
                    <div class="w-full flex items-center justify-between text-xs text-stone-600 font-medium mb-2 px-1">
                        <span class="font-bold">עקומת זמן הריצה ונוף האנרגיה (Peak Difficulty at α ≈ 4.26)</span>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${isNearCritical ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse' : 'bg-emerald-500/20 text-emerald-400'}">
                            עומס חישובי יחסי: ${difficultyPercent}%
                        </span>
                    </div>

                    <canvas id="sim54-landscape-canvas" width="600" height="220" class="w-full max-w-[600px] h-auto bg-amber-50 rounded-xl border border-amber-200/80"></canvas>

                    <div class="w-full flex items-center justify-center gap-6 mt-3 text-xs text-stone-600 font-medium">
                        <span class="flex items-center gap-1.5"><span class="w-3 h-1 bg-amber-400"></span> זמן ריצה חציוני</span>
                        <span class="flex items-center gap-1.5"><span class="w-3 h-1 bg-blue-400"></span> הסתברות ספיקות (SAT Prob)</span>
                        <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span> נקודת הסף הקריטית</span>
                    </div>
                </div>

                <!-- 3 Theoretical Regimes Comparison -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div class="p-4 rounded-xl bg-slate-800/80 border ${alphaRatio < 4.0 ? 'border-blue-500 ring-1 ring-blue-500/30' : 'border-slate-700/60'} space-y-1.5">
                        <span class="font-bold text-blue-400">1. אזור תת-אילוץ (α &lt; 4.0)</span>
                        <p class="text-stone-700">
                            האילוצים מעטים מאוד. יש שפע עצום של פתרונות אפשריים במרחב. חיפוש מקומי מנחש פתרון כמעט מיד, וזמן הריצה קצר וזניח.
                        </p>
                    </div>
                    <div class="p-4 rounded-xl bg-slate-800/80 border ${isNearCritical ? 'border-rose-500 ring-2 ring-rose-500/40 animate-pulse' : 'border-slate-700/60'} space-y-1.5">
                        <span class="font-bold text-rose-400">2. סף מעבר הפאזה (α ≈ 4.26)</span>
                        <p class="text-stone-700">
                            האזור הקשה ביותר למחשב! ההסתברות לספיקות צונחת בחדות מ-1 ל-0. מרחב המצבים מלא בפלטו (Plateau) ובמינימום מקומי. זמן הריצה מזנק אקספוננציאלית!
                        </p>
                    </div>
                    <div class="p-4 rounded-xl bg-slate-800/80 border ${alphaRatio > 4.5 ? 'border-purple-500 ring-1 ring-purple-500/30' : 'border-slate-700/60'} space-y-1.5">
                        <span class="font-bold text-purple-400">3. אזור עודף אילוצים (α &gt; 4.5)</span>
                        <p class="text-stone-700">
                            הבעיה חסומה בעודף אילוצים (Over-constrained) וכמעט בוודאות אינה ספיקה. מנגנוני סינון מוכיחים סתירה במהירות, ולכן זמן הריצה יורד שוב.
                        </p>
                    </div>
                </div>
            </div>
        `;

        setupPhaseEvents();
        drawLandscapeCanvas();
    }

    function drawLandscapeCanvas() {
        const cvs = document.getElementById('sim54-landscape-canvas');
        if (!cvs) return;
        const ctx = cvs.getContext('2d');
        const W = cvs.width;
        const H = cvs.height;

        ctx.clearRect(0, 0, W, H);

        // Draw Axes & Grid
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        for (let x = 50; x < W; x += 50) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H - 30);
            ctx.stroke();
        }

        // 1. Draw SAT Probability Curve (Blue)
        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        for (let px = 50; px <= W - 30; px++) {
            const a = 1.0 + (px - 50) / (W - 80) * 5.5; // map to 1.0..6.5
            const p = (a < 4.26) ? Math.max(0.05, 1 - Math.pow(a / 4.26, 8) * 0.5) : Math.max(0.02, 0.5 * Math.pow(4.26 / a, 10));
            const py = (H - 40) - p * (H - 70);
            if (px === 50) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // 2. Draw Difficulty / Runtime Peak Curve (Amber)
        ctx.beginPath();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        for (let px = 50; px <= W - 30; px++) {
            const a = 1.0 + (px - 50) / (W - 80) * 5.5;
            const diff = Math.exp(-Math.pow(a - 4.26, 2) * 4); // Gaussian peak at 4.26
            const py = (H - 40) - diff * (H - 70);
            if (px === 50) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // 3. Draw Critical Vertical Line at 4.26
        const critX = 50 + ((4.26 - 1.0) / 5.5) * (W - 80);
        ctx.strokeStyle = '#ef4444';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(critX, 10);
        ctx.lineTo(critX, H - 35);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillText("4.26 Threshold", critX - 35, 18);

        // 4. Draw Current Selected Slider Marker
        const curX = 50 + ((alphaRatio - 1.0) / 5.5) * (W - 80);
        const curDiff = Math.exp(-Math.pow(alphaRatio - 4.26, 2) * 4);
        const curY = (H - 40) - curDiff * (H - 70);

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(curX, curY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.5;
        ctx.stroke();
    }

    function setupPhaseEvents() {
        const sliderAlpha = document.getElementById('sim54-alpha-slider');
        const sliderNoise = document.getElementById('sim54-noise-slider');

        if (sliderAlpha) {
            sliderAlpha.oninput = (e) => {
                alphaRatio = parseFloat(e.target.value);
                const elVal = document.getElementById('sim54-alpha-val');
                if (elVal) elVal.textContent = alphaRatio.toFixed(2);

                if (Math.abs(alphaRatio - 4.26) < 0.2) {
                    updateTutor("💥 הגעתם לאזור מעבר הפאזה (4.26)! תוחלת זמן הריצה כאן מגיעה לשיא אקספוננציאלי, והפותרנים נתקעים במלכודות פלטו מרובות.");
                } else if (alphaRatio < 4.0) {
                    updateTutor("אזור תת-אילוץ (Under-constrained): יש שפע עצום של פתרונות, והחיפוש מוצא פתרון כמעט מיידית.");
                } else {
                    updateTutor("אזור עודף-אילוץ (Over-constrained): הבעיה כמעט בוודאות אינה פתירה (UNSAT), ואלגוריתמי סינון שוללים אותה מהר.");
                }

                drawLandscapeCanvas();
            };
        }

        if (sliderNoise) {
            sliderNoise.oninput = (e) => {
                walkSatNoise = parseFloat(e.target.value);
                const elVal = document.getElementById('sim54-noise-val');
                if (elVal) elVal.textContent = Math.round(walkSatNoise * 100) + '%';
                updateTutor(`הגדרת הסתברות רעש אקראי של ${Math.round(walkSatNoise * 100)}% ב-WalkSAT. רעש זה מאפשר לקפוץ מחוץ למינימום מקומי בעת תקיעה.`);
            };
        }
    }

    function updateTutor(msg) {
        const t = document.getElementById('sim54-tutor-text');
        if (t) t.innerHTML = msg;
    }

    // Initial render
    renderUI();
};
