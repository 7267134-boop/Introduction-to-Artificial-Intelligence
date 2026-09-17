/**
 * 20551 - מבוא לבינה מלאכותית | פרק 3: חיפוש מקומי מתקדם ומשחקים יריבותיים
 * סימולציה 3.2: מרוץ טופולוגיות החיפוש המקומי (Topological Search Arena)
 * -------------------------------------------------------------
 * מדמה תחרות בין 4 אלגוריתמי חיפוש מקומי:
 * 1. חיפוש ממצה (Exhaustive Search)
 * 2. טיפוס גבעה עם מהלכי צד (SAHC + Sideways)
 * 3. טיפוס גבעה עם אתחולים אקראיים (Random Restarts)
 * 4. חישול מדומה (Simulated Annealing)
 * על גבי 4 טופולוגיות שטח שונות הממחישות את משפט No Free Lunch.
 */

window.initSim3_2 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-lg font-black text-stone-900 flex items-center gap-2">
                        <span class="text-xl">🏔️</span> זירת מרוץ הטופולוגיות: משפט No Free Lunch
                    </h3>
                    <p class="text-xs text-stone-600 mt-1 font-medium">
                        השוו כיצד 4 אלגוריתמים מתמודדים עם 4 פני שטח מאתגרים, וראו מדוע כל טופולוגיה מעניקה ניצחון לאלגוריתם הייעודי שלה.
                    </p>
                </div>
                <div class="flex items-center gap-2">
                    <span id="sim32-status-badge" class="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        בחר טופולוגיה והזנק מרוץ
                    </span>
                </div>
            </div>

            <!-- Terrain Selector Tabs -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button id="sim32-terrain-moat" class="sim32-terrain-btn active-terrain p-2.5 rounded-xl border text-right transition-all bg-amber-950/40 border-amber-500/50 text-amber-200">
                    <div class="text-xs font-bold flex items-center justify-between">
                        <span>🏰 חפיר עמוק (Moat)</span>
                        <span class="text-[10px] bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-300">Simulated Annealing</span>
                    </div>
                    <span class="text-[10px] text-stone-600 block font-medium mt-1">עמק עמוק המקיף את המטרה</span>
                </button>

                <button id="sim32-terrain-plateau" class="sim32-terrain-btn p-2.5 rounded-xl border text-right transition-all bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600">
                    <div class="text-xs font-bold flex items-center justify-between">
                        <span>🏞️ מישור שטוח (Plateau)</span>
                        <span class="text-[10px] bg-sky-500/20 px-1.5 py-0.5 rounded text-sky-300">Sideways Moves</span>
                    </div>
                    <span class="text-[10px] text-stone-600 block font-medium mt-1">רמה רחבה ללא גרדיאנט שיפור</span>
                </button>

                <button id="sim32-terrain-peaks" class="sim32-terrain-btn p-2.5 rounded-xl border text-right transition-all bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600">
                    <div class="text-xs font-bold flex items-center justify-between">
                        <span>⛰️ גבעות דמה (Peaks)</span>
                        <span class="text-[10px] bg-rose-500/20 px-1.5 py-0.5 rounded text-rose-300">Random Restarts</span>
                    </div>
                    <span class="text-[10px] text-stone-600 block font-medium mt-1">ריבוי מקסימומים מקומיים שגויים</span>
                </button>

                <button id="sim32-terrain-needle" class="sim32-terrain-btn p-2.5 rounded-xl border text-right transition-all bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600">
                    <div class="text-xs font-bold flex items-center justify-between">
                        <span>🎯 מחט בערימה (Needle)</span>
                        <span class="text-[10px] bg-purple-500/20 px-1.5 py-0.5 rounded text-purple-300">Exhaustive</span>
                    </div>
                    <span class="text-[10px] text-stone-600 block font-medium mt-1">אפס רמזים, סינגולריות בודדת</span>
                </button>
            </div>

            <!-- Canvas Visualization -->
            <div class="bg-white p-4 rounded-xl border border-slate-800 relative">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-bold text-slate-300 flex items-center gap-2">
                        <span>פרופיל טופוגרפי ומיקומי הסוכנים בזמן אמת</span>
                    </span>
                    <span class="text-[11px] text-emerald-800 font-mono font-bold">🌟 יעד גלובלי (פסגה): X = 85</span>
                </div>
                <div class="h-56 relative w-full">
                    <canvas id="sim32-terrain-canvas" class="w-full h-full block rounded-lg"></canvas>
                </div>
            </div>

            <!-- Racers Cards / Leaderboard -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <!-- Racer 1: Exhaustive -->
                <div id="sim32-card-ex" class="bg-slate-800/50 p-3 rounded-xl border border-purple-500/30 space-y-1.5">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                            <span class="w-2.5 h-2.5 rounded-full bg-purple-400"></span> חיפוש ממצה
                        </span>
                        <span id="sim32-res-ex" class="text-[10px] font-bold text-slate-400">ממתין</span>
                    </div>
                    <div class="text-[11px] text-slate-400 flex justify-between font-mono">
                        <span>צעדים: <strong id="sim32-steps-ex" class="text-slate-200">0</strong></span>
                        <span>ערך: <strong id="sim32-val-ex" class="text-purple-300">0.0</strong></span>
                    </div>
                </div>

                <!-- Racer 2: SAHC + Sideways -->
                <div id="sim32-card-sw" class="bg-slate-800/50 p-3 rounded-xl border border-sky-500/30 space-y-1.5">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                            <span class="w-2.5 h-2.5 rounded-full bg-sky-400"></span> טיפוס + צד
                        </span>
                        <span id="sim32-res-sw" class="text-[10px] font-bold text-slate-400">ממתין</span>
                    </div>
                    <div class="text-[11px] text-slate-400 flex justify-between font-mono">
                        <span>צעדים: <strong id="sim32-steps-sw" class="text-slate-200">0</strong></span>
                        <span>ערך: <strong id="sim32-val-sw" class="text-sky-300">0.0</strong></span>
                    </div>
                </div>

                <!-- Racer 3: Random Restarts -->
                <div id="sim32-card-rr" class="bg-slate-800/50 p-3 rounded-xl border border-rose-500/30 space-y-1.5">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                            <span class="w-2.5 h-2.5 rounded-full bg-rose-400"></span> אתחולים אקראיים
                        </span>
                        <span id="sim32-res-rr" class="text-[10px] font-bold text-slate-400">ממתין</span>
                    </div>
                    <div class="text-[11px] text-slate-400 flex justify-between font-mono">
                        <span>אתחולים/צעדים: <strong id="sim32-steps-rr" class="text-slate-200">0/0</strong></span>
                        <span>ערך: <strong id="sim32-val-rr" class="text-rose-300">0.0</strong></span>
                    </div>
                </div>

                <!-- Racer 4: Simulated Annealing -->
                <div id="sim32-card-sa" class="bg-slate-800/50 p-3 rounded-xl border border-amber-500/30 space-y-1.5">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                            <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span> חישול מדומה
                        </span>
                        <span id="sim32-res-sa" class="text-[10px] font-bold text-slate-400">ממתין</span>
                    </div>
                    <div class="text-[11px] text-slate-400 flex justify-between font-mono">
                        <span>חום T / צעדים: <strong id="sim32-steps-sa" class="text-slate-200">100/0</strong></span>
                        <span>ערך: <strong id="sim32-val-sa" class="text-amber-300">0.0</strong></span>
                    </div>
                </div>
            </div>

            <!-- Controls Strip -->
            <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
                <div class="flex items-center gap-2">
                    <button id="sim32-btn-race" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg transition-all flex items-center gap-2">
                        <span>🏁 הזנק מרוץ מתחרים!</span>
                    </button>
                    <button id="sim32-btn-reset" class="px-4 py-2 rounded-xl bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 hover:text-white font-medium text-xs transition-all">
                        איפוס
                    </button>
                </div>
                <div id="sim32-terrain-explanation" class="text-xs text-slate-300 bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-700/60 max-w-xl">
                    <!-- Dynamic explanation injected here -->
                </div>
            </div>
        </div>
    `;

    // -------------------------------------------------------------
    // Terrain Math Profiles (0 to 100 on X axis)
    // -------------------------------------------------------------
    let currentTerrain = 'moat'; // 'moat', 'plateau', 'peaks', 'needle'
    const GOAL_X = 85;

    function getTerrainHeight(x, terrainType) {
        x = Math.max(0, Math.min(100, x));
        switch (terrainType) {
            case 'moat': {
                // Goal at 85 has height 95. Moat is between 60 and 78 with depth 5.
                if (x >= 80) return 30 + (x - 80) * 13; // peak to 95 at 85
                if (x >= 60 && x < 80) return 6; // deep moat!
                return 20 + Math.sin(x * 0.15) * 10 + x * 0.4; // gentle hill to ~45 before moat
            }
            case 'plateau': {
                // Large flat plateau between 30 and 80 at height 45. Goal at 85 rises to 95.
                if (x >= 80) return 45 + (x - 80) * 10;
                if (x >= 30 && x < 80) return 45; // perfectly flat!
                return 10 + x * 1.1; // incline to 45
            }
            case 'peaks': {
                // Multiple false local peaks (e.g. at x=25 height 70, x=55 height 80), global at x=85 height 98.
                const p1 = 70 * Math.exp(-Math.pow((x - 25) / 10, 2));
                const p2 = 80 * Math.exp(-Math.pow((x - 55) / 12, 2));
                const pGoal = 98 * Math.exp(-Math.pow((x - 85) / 8, 2));
                return Math.max(10, p1 + p2 + pGoal);
            }
            case 'needle': {
                // Needle in a haystack: 10 everywhere except sharp spike at x=85
                if (Math.abs(x - 85) <= 1.5) return 98;
                return 15;
            }
            default:
                return 20;
        }
    }

    const EXPLANATIONS = {
        moat: "🏰 <strong>חפיר עמוק:</strong> עמק בעל ערך נמוך מאוד מקיף את היעד. כל וריאנט של Hill Climbing מסרב לרדת ומסתיים בתבוסה. רק <strong>Simulated Annealing</strong> יורד לחפיר הודות לחום ומתגבר אל המטרה!",
        plateau: "🏞️ <strong>מישור שטוח:</strong> רמה רחבה ללא שיפוע. Hill Climbing רגיל נבלם מיד בכניסה למישור. רק <strong>SAHC עם מהלכי צד</strong> חוצה את המישור השטוח ומגיע לפסגה!",
        peaks: "⛰️ <strong>גבעות דמה:</strong> ריבוי מקסימומים מקומיים מושכים ולוכדים מטפסים בודדים. רק <strong>אתחולים אקראיים (Random Restarts)</strong> נוטש גבעות כוזבות ונוחת בסמוך לפסגה הגלובלית!",
        needle: "🎯 <strong>מחט בערימה:</strong> שטח שטוח ללא שום גרדיאנט. כל אלגוריתמי החיפוש המקומי ישוטטו באקראי עיוור. רק <strong>חיפוש ממצה (Exhaustive)</strong> סורק שיטתית ומבטיח הגעה!"
    };

    // -------------------------------------------------------------
    // Canvas Visualization
    // -------------------------------------------------------------
    const canvas = document.getElementById('sim32-terrain-canvas');
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    // Agent positions on X (0-100)
    let agents = {
        ex: { x: 5, steps: 0, val: 0, done: false, color: '#c084fc', name: 'Exhaustive' },
        sw: { x: 10, steps: 0, val: 0, done: false, sidewaysCount: 0, color: '#38bdf8', name: 'Sideways' },
        rr: { x: 10, steps: 0, val: 0, done: false, restarts: 0, color: '#f43f5e', name: 'Restarts' },
        sa: { x: 10, steps: 0, val: 0, done: false, temp: 100, color: '#fbbf24', name: 'Annealing' }
    };

    function drawScene() {
        const w = canvas.getBoundingClientRect().width;
        const h = canvas.getBoundingClientRect().height;
        ctx.clearRect(0, 0, w, h);

        const padX = 30;
        const padY = 25;

        // Draw terrain curve
        ctx.beginPath();
        ctx.moveTo(padX, h - padY);

        for (let px = 0; px <= 100; px++) {
            const screenX = padX + (px / 100) * (w - padX * 2);
            const height = getTerrainHeight(px, currentTerrain);
            const screenY = h - padY - (height / 100) * (h - padY * 2);
            ctx.lineTo(screenX, screenY);
        }

        ctx.lineTo(w - padX, h - padY);
        ctx.closePath();

        // Fill terrain gradient
        const grad = ctx.createLinearGradient(0, padY, 0, h);
        grad.addColorStop(0, "rgba(30, 41, 59, 0.9)");
        grad.addColorStop(1, "rgba(15, 23, 42, 0.95)");
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Draw Goal Flag at GOAL_X
        const goalScreenX = padX + (GOAL_X / 100) * (w - padX * 2);
        const goalScreenY = h - padY - (getTerrainHeight(GOAL_X, currentTerrain) / 100) * (h - padY * 2);

        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(goalScreenX, goalScreenY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#34d399";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("יעד (G)", goalScreenX, goalScreenY - 10);

        // Draw Agents
        Object.entries(agents).forEach(([key, ag]) => {
            const agScreenX = padX + (ag.x / 100) * (w - padX * 2);
            const agScreenY = h - padY - (getTerrainHeight(ag.x, currentTerrain) / 100) * (h - padY * 2);

            ctx.fillStyle = ag.color;
            ctx.beginPath();
            ctx.arc(agScreenX, agScreenY, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
    }

    // -------------------------------------------------------------
    // Simulation Race Logic
    // -------------------------------------------------------------
    let raceInterval = null;
    let isRacing = false;

    function resetAgents() {
        if (raceInterval) clearInterval(raceInterval);
        isRacing = false;

        agents.ex = { x: 0, steps: 0, val: getTerrainHeight(0, currentTerrain), done: false, color: '#c084fc' };
        agents.sw = { x: 10, steps: 0, val: getTerrainHeight(10, currentTerrain), done: false, sidewaysCount: 0, color: '#38bdf8' };
        agents.rr = { x: 10, steps: 0, val: getTerrainHeight(10, currentTerrain), done: false, restarts: 0, color: '#f43f5e' };
        agents.sa = { x: 10, steps: 0, val: getTerrainHeight(10, currentTerrain), done: false, temp: 100, color: '#fbbf24' };

        ['ex', 'sw', 'rr', 'sa'].forEach(k => {
            document.getElementById(`sim32-res-${k}`).innerText = "ממתין";
            document.getElementById(`sim32-res-${k}`).className = "text-[10px] font-bold text-slate-400";
        });

        document.getElementById('sim32-steps-ex').innerText = "0";
        document.getElementById('sim32-val-ex').innerText = agents.ex.val.toFixed(1);

        document.getElementById('sim32-steps-sw').innerText = "0";
        document.getElementById('sim32-val-sw').innerText = agents.sw.val.toFixed(1);

        document.getElementById('sim32-steps-rr').innerText = "0/0";
        document.getElementById('sim32-val-rr').innerText = agents.rr.val.toFixed(1);

        document.getElementById('sim32-steps-sa').innerText = "100/0";
        document.getElementById('sim32-val-sa').innerText = agents.sa.val.toFixed(1);

        document.getElementById('sim32-btn-race').innerHTML = "<span>🏁 הזנק מרוץ מתחרים!</span>";
        document.getElementById('sim32-status-badge').innerText = "מוכן להזנקה";
        document.getElementById('sim32-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700";

        drawScene();
    }

    function stepRace() {
        let allDone = true;

        // 1. Exhaustive Step (scans sequentially from 0 to 100)
        if (!agents.ex.done) {
            agents.ex.x += 1;
            agents.ex.steps++;
            agents.ex.val = getTerrainHeight(agents.ex.x, currentTerrain);
            if (agents.ex.val >= 94 || agents.ex.x >= 100) {
                agents.ex.done = true;
                markResult('ex', agents.ex.val >= 94);
            } else {
                allDone = false;
            }
        }

        // 2. SAHC + Sideways (moves if better, or equal up to 100 moves)
        if (!agents.sw.done) {
            agents.sw.steps++;
            const curH = getTerrainHeight(agents.sw.x, currentTerrain);
            const nextX = agents.sw.x + 1;
            const nextH = getTerrainHeight(nextX, currentTerrain);

            if (nextH > curH) {
                agents.sw.x = nextX;
                agents.sw.sidewaysCount = 0;
            } else if (Math.abs(nextH - curH) < 0.05 && agents.sw.sidewaysCount < 100) {
                agents.sw.x = nextX;
                agents.sw.sidewaysCount++;
            } else {
                agents.sw.done = true;
                markResult('sw', curH >= 94);
            }
            agents.sw.val = getTerrainHeight(agents.sw.x, currentTerrain);
            if (agents.sw.val >= 94) {
                agents.sw.done = true;
                markResult('sw', true);
            }
            if (!agents.sw.done) allDone = false;
        }

        // 3. Random Restarts (standard HC; when stuck, restart from random x)
        if (!agents.rr.done) {
            agents.rr.steps++;
            const curH = getTerrainHeight(agents.rr.x, currentTerrain);
            const nextX = agents.rr.x + 1;
            const nextH = getTerrainHeight(nextX, currentTerrain);

            if (nextH > curH) {
                agents.rr.x = nextX;
            } else {
                // Stuck! Restart if under 12 restarts
                if (agents.rr.restarts < 12) {
                    agents.rr.restarts++;
                    agents.rr.x = Math.floor(Math.random() * 95);
                } else {
                    agents.rr.done = true;
                    markResult('rr', curH >= 94);
                }
            }
            agents.rr.val = getTerrainHeight(agents.rr.x, currentTerrain);
            if (agents.rr.val >= 94) {
                agents.rr.done = true;
                markResult('rr', true);
            }
            if (!agents.rr.done) allDone = false;
        }

        // 4. Simulated Annealing (accepts worse moves with P = exp(deltaE / T))
        if (!agents.sa.done) {
            agents.sa.steps++;
            agents.sa.temp = Math.max(0.5, agents.sa.temp * 0.96);
            const curH = getTerrainHeight(agents.sa.x, currentTerrain);

            // Candidate: step +1 or +2
            const stepDir = Math.random() < 0.85 ? 1 : -1;
            const candX = Math.max(0, Math.min(100, agents.sa.x + stepDir * (Math.floor(Math.random() * 2) + 1)));
            const candH = getTerrainHeight(candX, currentTerrain);
            const delta = candH - curH;

            if (delta > 0) {
                agents.sa.x = candX;
            } else {
                const prob = Math.exp(delta / agents.sa.temp);
                if (Math.random() < prob) {
                    agents.sa.x = candX;
                }
            }

            agents.sa.val = getTerrainHeight(agents.sa.x, currentTerrain);
            if (agents.sa.val >= 94) {
                agents.sa.done = true;
                markResult('sa', true);
            } else if (agents.sa.steps > 150) {
                agents.sa.done = true;
                markResult('sa', false);
            } else {
                allDone = false;
            }
        }

        // Update UI counters
        document.getElementById('sim32-steps-ex').innerText = agents.ex.steps;
        document.getElementById('sim32-val-ex').innerText = agents.ex.val.toFixed(1);

        document.getElementById('sim32-steps-sw').innerText = agents.sw.steps;
        document.getElementById('sim32-val-sw').innerText = agents.sw.val.toFixed(1);

        document.getElementById('sim32-steps-rr').innerText = `${agents.rr.restarts}/${agents.rr.steps}`;
        document.getElementById('sim32-val-rr').innerText = agents.rr.val.toFixed(1);

        document.getElementById('sim32-steps-sa').innerText = `${agents.sa.temp.toFixed(1)}/${agents.sa.steps}`;
        document.getElementById('sim32-val-sa').innerText = agents.sa.val.toFixed(1);

        drawScene();

        if (allDone) {
            clearInterval(raceInterval);
            isRacing = false;
            document.getElementById('sim32-btn-race').innerHTML = "<span>🏁 המרוץ הסתיים! הרץ שוב</span>";
            document.getElementById('sim32-status-badge').innerText = "המרוץ הסתיים";
        }
    }

    function markResult(key, success) {
        const badge = document.getElementById(`sim32-res-${key}`);
        if (success) {
            badge.innerText = "🏆 ניצח (מטרה)!";
            badge.className = "text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded";
        } else {
            badge.innerText = "🛑 נתקע במלכודת";
            badge.className = "text-[10px] font-bold text-rose-400 bg-rose-950/60 px-1.5 py-0.5 rounded";
        }
    }

    function selectTerrain(type) {
        currentTerrain = type;
        document.querySelectorAll('.sim32-terrain-btn').forEach(b => {
            b.className = "sim32-terrain-btn p-2.5 rounded-xl border text-right transition-all bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600";
        });
        const activeBtn = document.getElementById(`sim32-terrain-${type}`);
        activeBtn.className = "sim32-terrain-btn active-terrain p-2.5 rounded-xl border text-right transition-all bg-amber-950/40 border-amber-500/50 text-amber-200";

        document.getElementById('sim32-terrain-explanation').innerHTML = EXPLANATIONS[type];
        resetAgents();
    }

    // Event Listeners
    document.getElementById('sim32-terrain-moat').addEventListener('click', () => selectTerrain('moat'));
    document.getElementById('sim32-terrain-plateau').addEventListener('click', () => selectTerrain('plateau'));
    document.getElementById('sim32-terrain-peaks').addEventListener('click', () => selectTerrain('peaks'));
    document.getElementById('sim32-terrain-needle').addEventListener('click', () => selectTerrain('needle'));

    document.getElementById('sim32-btn-race').addEventListener('click', () => {
        if (isRacing) return;
        resetAgents();
        isRacing = true;
        document.getElementById('sim32-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
        document.getElementById('sim32-status-badge').innerText = "מרוץ בעיצומו...";
        raceInterval = setInterval(stepRace, 40);
    });

    document.getElementById('sim32-btn-reset').addEventListener('click', resetAgents);

    window.addEventListener('resize', () => {
        resizeCanvas();
        drawScene();
    });

    // Initial setup
    resizeCanvas();
    selectTerrain('moat');
};
