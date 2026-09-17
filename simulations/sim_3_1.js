/**
 * 20551 - מבוא לבינה מלאכותית | פרק 3: חיפוש מקומי מתקדם ומשחקים יריבותיים
 * סימולציה 3.1: מעבדת אלגוריתם גנטי אינטראקטיבי (פתרון בעיית 10 הקלפים)
 * -------------------------------------------------------------
 * מדמה אוכלוסיית כרומוזומים, בחירת הורים (גלגל רולטה),
 * הצלבה (Crossover), מוטציה (Mutation) וגרף התכנסות לאופטימום הגלובלי.
 */

window.initSim3_1 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">
            <!-- Header & Problem Statement -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-lg font-black text-stone-900 flex items-center gap-2">
                        <span class="text-xl">🧬</span> מעבדת אלגוריתם גנטי: פתרון בעיית 10 הקלפים
                    </h3>
                    <p class="text-xs text-stone-600 mt-1 font-medium">
                        חלוקת קלפים 1-10 לשתי חמישיות: <strong class="text-emerald-400">קבוצה 1 (סכום 36)</strong> ו-<strong class="text-blue-400">קבוצה 2 (מכפלה 360)</strong>
                    </p>
                </div>
                <div class="flex items-center gap-3">
                    <span id="sim31-status-badge" class="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                        <span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                        מוכן להרצה
                    </span>
                    <span class="text-xs text-stone-600 font-mono">דור: <strong id="sim31-gen-counter" class="text-stone-900 text-sm font-bold">0</strong></span>
                </div>
            </div>

            <!-- Dashboard / Metrics Row -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">כושר שיא (Best Fitness)</span>
                    <span id="sim31-best-fitness" class="text-lg font-black text-emerald-800 font-mono font-bold">0.000</span>
                </div>
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">סכום קבוצה 1 (יעד: 36)</span>
                    <span id="sim31-best-sum" class="text-lg font-black text-emerald-800 font-mono font-bold">-</span>
                </div>
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">מכפלת קבוצה 2 (יעד: 360)</span>
                    <span id="sim31-best-prod" class="text-lg font-black text-amber-800 font-mono font-bold">-</span>
                </div>
                <div class="bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-center">
                    <span class="text-[11px] text-stone-600 block font-medium mb-1">גודל חמישיות</span>
                    <span id="sim31-best-sizes" class="text-lg font-black text-amber-900 font-mono font-bold">-</span>
                </div>
            </div>

            <!-- Visual Split: Left = Best Chromosome View, Right = Fitness Graph -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Best Individual Card Breakdown -->
                <div class="bg-white/85 p-4 rounded-xl border border-amber-200/80 shadow-xs space-y-4">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-slate-300">הפרט המוביל בדור הנוכחי</span>
                        <span id="sim31-optimal-alert" class="hidden text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/40">
                            🎉 נמצא אופטימום גלובלי מושלם!
                        </span>
                    </div>

                    <!-- Chromosome Bit Vector -->
                    <div>
                        <span class="text-[11px] text-stone-600 block font-medium mb-1">ייצוג כרומוזום (0 = קבוצה 1, 1 = קבוצה 2):</span>
                        <div id="sim31-chromosome-bits" class="grid grid-cols-10 gap-1 font-mono text-center text-xs">
                            <!-- Injected dynamically -->
                        </div>
                    </div>

                    <!-- Groups Breakdown -->
                    <div class="grid grid-cols-2 gap-3 pt-2">
                        <div class="bg-emerald-950/30 p-3 rounded-lg border border-emerald-500/30">
                            <span class="text-xs font-bold text-emerald-300 block mb-1">🟢 קבוצה 1 (סכום)</span>
                            <div id="sim31-group1-cards" class="flex flex-wrap gap-1.5 my-2"></div>
                            <span class="text-[11px] text-slate-300">סכום: <strong id="sim31-calc-sum" class="text-emerald-800 font-mono font-bold">0</strong> (שגיאה: <span id="sim31-err-sum" class="font-mono">0</span>)</span>
                        </div>
                        <div class="bg-blue-950/30 p-3 rounded-lg border border-blue-500/30">
                            <span class="text-xs font-bold text-blue-300 block mb-1">🔵 קבוצה 2 (מכפלה)</span>
                            <div id="sim31-group2-cards" class="flex flex-wrap gap-1.5 my-2"></div>
                            <span class="text-[11px] text-slate-300">מכפלה: <strong id="sim31-calc-prod" class="text-amber-800 font-mono font-bold">0</strong> (שגיאה: <span id="sim31-err-prod" class="font-mono">0</span>)</span>
                        </div>
                    </div>
                </div>

                <!-- Fitness Convergence Canvas -->
                <div class="bg-white/85 p-4 rounded-xl border border-amber-200/80 shadow-xs flex flex-col">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-bold text-slate-300">התכנסות הכושר (Fitness Over Generations)</span>
                        <div class="flex items-center gap-3 text-[10px]">
                            <span class="flex items-center gap-1 text-emerald-400"><span class="w-2.5 h-0.5 bg-emerald-400 inline-block"></span> שיא</span>
                            <span class="flex items-center gap-1 text-sky-400"><span class="w-2.5 h-0.5 bg-sky-400 inline-block"></span> ממוצע</span>
                        </div>
                    </div>
                    <div class="flex-1 min-h-[160px] relative">
                        <canvas id="sim31-fitness-canvas" class="w-full h-full block rounded-lg bg-[#fffefb] border border-amber-200/80 shadow-inner"></canvas>
                    </div>
                </div>
            </div>

            <!-- Parameters & Controls -->
            <div class="bg-slate-800/70 p-4 rounded-xl border border-slate-700/60 space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <div class="flex justify-between text-xs text-slate-300 mb-1">
                            <span>גודל אוכלוסייה (N):</span>
                            <strong id="sim31-val-pop" class="font-mono text-emerald-400">30</strong>
                        </div>
                        <input id="sim31-param-pop" type="range" min="10" max="80" step="5" value="30" class="w-full accent-emerald-500 cursor-pointer">
                    </div>
                    <div>
                        <div class="flex justify-between text-xs text-slate-300 mb-1">
                            <span>הסתברות הצלבה (P_c):</span>
                            <strong id="sim31-val-crossover" class="font-mono text-sky-400">0.85</strong>
                        </div>
                        <input id="sim31-param-crossover" type="range" min="0.3" max="1.0" step="0.05" value="0.85" class="w-full accent-sky-500 cursor-pointer">
                    </div>
                    <div>
                        <div class="flex justify-between text-xs text-slate-300 mb-1">
                            <span>הסתברות מוטציה (P_m):</span>
                            <strong id="sim31-val-mutation" class="font-mono text-amber-400">0.05</strong>
                        </div>
                        <input id="sim31-param-mutation" type="range" min="0.01" max="0.30" step="0.01" value="0.05" class="w-full accent-amber-500 cursor-pointer">
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-700/60">
                    <div class="flex items-center gap-2">
                        <button id="sim31-btn-start" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                            <span>▶ הרצה אוטומטית</span>
                        </button>
                        <button id="sim31-btn-step" class="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs transition-all flex items-center gap-1.5">
                            <span>⏭ צעד דור בודד</span>
                        </button>
                        <button id="sim31-btn-reset" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-medium text-xs transition-all">
                            איפוס
                        </button>
                    </div>
                    <div class="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <span>💡 יעד אופטימלי:</span>
                        <code class="text-emerald-800 font-mono font-bold">[2, 7, 8, 9, 10]</code> + <code class="text-amber-800 font-mono font-bold">[1, 3, 4, 5, 6]</code>
                    </div>
                </div>
            </div>
        </div>
    `;

    // -------------------------------------------------------------
    // Core Genetic Algorithm State & Math
    // -------------------------------------------------------------
    const CARDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const TARGET_SUM = 36;
    const TARGET_PROD = 360;
    const TARGET_SIZE = 5;
    const BETA_PENALTY = 20;

    let popSize = 30;
    let probCrossover = 0.85;
    let probMutation = 0.05;

    let population = [];
    let generation = 0;
    let isRunning = false;
    let animId = null;
    let historyBest = [];
    let historyAvg = [];

    // Evaluate chromosome
    function evaluate(chromo) {
        let sum1 = 0;
        let prod2 = 1;
        let size2 = 0;

        for (let i = 0; i < 10; i++) {
            const card = CARDS[i];
            if (chromo[i] === 0) {
                sum1 += card;
            } else {
                prod2 *= card;
                size2++;
            }
        }

        const size1 = 10 - size2;
        const errSum = Math.abs(sum1 - TARGET_SUM);
        const errProd = Math.abs(prod2 - TARGET_PROD);
        const errSize = Math.abs(size2 - TARGET_SIZE);

        // Fitness function: high when errors are low
        const rawScore = errSum + errProd + (BETA_PENALTY * errSize);
        const fitness = 1 / (rawScore + 0.001);

        return {
            chromo,
            sum1,
            prod2,
            size1,
            size2,
            errSum,
            errProd,
            errSize,
            rawScore,
            fitness
        };
    }

    // Initialize population
    function initPopulation() {
        population = [];
        for (let i = 0; i < popSize; i++) {
            const chromo = [];
            for (let j = 0; j < 10; j++) {
                chromo.push(Math.random() < 0.5 ? 0 : 1);
            }
            population.push(evaluate(chromo));
        }
        generation = 0;
        historyBest = [];
        historyAvg = [];
    }

    // Selection: Roulette Wheel
    function selectParent(evaluatedPop) {
        const totalFitness = evaluatedPop.reduce((acc, ind) => acc + ind.fitness, 0);
        let rand = Math.random() * totalFitness;
        for (let ind of evaluatedPop) {
            rand -= ind.fitness;
            if (rand <= 0) return ind.chromo;
        }
        return evaluatedPop[evaluatedPop.length - 1].chromo;
    }

    // Crossover: 1-point crossover
    function crossover(p1, p2) {
        if (Math.random() > probCrossover) {
            return [p1.slice(), p2.slice()];
        }
        const point = Math.floor(Math.random() * 9) + 1; // 1 to 9
        const c1 = p1.slice(0, point).concat(p2.slice(point));
        const c2 = p2.slice(0, point).concat(p1.slice(point));
        return [c1, c2];
    }

    // Mutation: Bit flip
    function mutate(chromo) {
        return chromo.map(bit => (Math.random() < probMutation ? (bit === 0 ? 1 : 0) : bit));
    }

    // Run one generation step
    function stepGeneration() {
        population.sort((a, b) => b.fitness - a.fitness);

        const best = population[0];
        const avg = population.reduce((acc, ind) => acc + ind.fitness, 0) / population.length;

        historyBest.push(best.fitness);
        historyAvg.push(avg);
        if (historyBest.length > 80) {
            historyBest.shift();
            historyAvg.shift();
        }

        const isOptimal = (best.errSum === 0 && best.errProd === 0 && best.errSize === 0);

        updateUI(best, isOptimal);

        if (isOptimal) {
            stopRunning();
            document.getElementById('sim31-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5";
            document.getElementById('sim31-status-badge').innerHTML = "✨ הושג פתרון מושלם!";
            document.getElementById('sim31-optimal-alert').classList.remove('hidden');
            return;
        }

        // Elitism (keep top 2)
        const nextGen = [best, population[1]];
        while (nextGen.length < popSize) {
            const p1 = selectParent(population);
            const p2 = selectParent(population);
            const [c1, c2] = crossover(p1, p2);
            nextGen.push(evaluate(mutate(c1)));
            if (nextGen.length < popSize) {
                nextGen.push(evaluate(mutate(c2)));
            }
        }

        population = nextGen;
        generation++;
    }

    // -------------------------------------------------------------
    // Canvas Graph Drawing
    // -------------------------------------------------------------
    const canvas = document.getElementById('sim31-fitness-canvas');
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    function drawGraph() {
        const w = canvas.getBoundingClientRect().width;
        const h = canvas.getBoundingClientRect().height;
        ctx.clearRect(0, 0, w, h);

        if (historyBest.length < 2) return;

        const maxFit = Math.max(...historyBest, 1);
        const padding = 15;

        // Draw grid lines
        ctx.strokeStyle = "rgba(51, 65, 85, 0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 1; i <= 3; i++) {
            const y = h - padding - (i / 4) * (h - padding * 2);
            ctx.moveTo(padding, y);
            ctx.lineTo(w - padding, y);
        }
        ctx.stroke();

        // Draw Average Fitness (Sky line)
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < historyAvg.length; i++) {
            const x = padding + (i / (historyAvg.length - 1)) * (w - padding * 2);
            const y = h - padding - (historyAvg[i] / maxFit) * (h - padding * 2);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Draw Best Fitness (Emerald line)
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < historyBest.length; i++) {
            const x = padding + (i / (historyBest.length - 1)) * (w - padding * 2);
            const y = h - padding - (historyBest[i] / maxFit) * (h - padding * 2);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    // -------------------------------------------------------------
    // UI Updates
    // -------------------------------------------------------------
    function updateUI(best, isOptimal) {
        document.getElementById('sim31-gen-counter').innerText = generation;
        document.getElementById('sim31-best-fitness').innerText = best.fitness.toFixed(4);
        document.getElementById('sim31-best-sum').innerText = `${best.sum1} (יעד: 36)`;
        document.getElementById('sim31-best-prod').innerText = `${best.prod2} (יעד: 360)`;
        document.getElementById('sim31-best-sizes').innerText = `${best.size1} ו-${best.size2}`;

        // Chromosome Bits Row
        const bitsContainer = document.getElementById('sim31-chromosome-bits');
        bitsContainer.innerHTML = '';
        best.chromo.forEach((bit, idx) => {
            const cardVal = CARDS[idx];
            const bitDiv = document.createElement('div');
            bitDiv.className = `p-1 rounded ${bit === 0 ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40' : 'bg-blue-950/80 text-blue-300 border border-blue-500/40'}`;
            bitDiv.innerHTML = `
                <div class="text-[9px] text-slate-400">${cardVal}</div>
                <div class="font-bold">${bit}</div>
            `;
            bitsContainer.appendChild(bitDiv);
        });

        // Group 1 Cards
        const g1Container = document.getElementById('sim31-group1-cards');
        g1Container.innerHTML = '';
        CARDS.filter((_, idx) => best.chromo[idx] === 0).forEach(card => {
            const span = document.createElement('span');
            span.className = "px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-800 font-mono font-bold font-bold text-xs border border-emerald-500/30";
            span.innerText = card;
            g1Container.appendChild(span);
        });
        document.getElementById('sim31-calc-sum').innerText = best.sum1;
        document.getElementById('sim31-err-sum').innerText = best.errSum;

        // Group 2 Cards
        const g2Container = document.getElementById('sim31-group2-cards');
        g2Container.innerHTML = '';
        CARDS.filter((_, idx) => best.chromo[idx] === 1).forEach(card => {
            const span = document.createElement('span');
            span.className = "px-2 py-0.5 rounded bg-blue-500/20 text-amber-800 font-mono font-bold font-bold text-xs border border-blue-500/30";
            span.innerText = card;
            g2Container.appendChild(span);
        });
        document.getElementById('sim31-calc-prod').innerText = best.prod2;
        document.getElementById('sim31-err-prod').innerText = best.errProd;

        drawGraph();
    }

    // -------------------------------------------------------------
    // Animation & Controls Logic
    // -------------------------------------------------------------
    function startRunning() {
        if (isRunning) return;
        isRunning = true;
        document.getElementById('sim31-btn-start').innerHTML = "⏸ השהה";
        document.getElementById('sim31-btn-start').className = "px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5";
        document.getElementById('sim31-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5";
        document.getElementById('sim31-status-badge').innerHTML = "<span class='w-2 h-2 rounded-full bg-emerald-400 animate-pulse'></span> רץ אבולוציונית...";

        function loop() {
            if (!isRunning) return;
            stepGeneration();
            animId = setTimeout(loop, 50);
        }
        loop();
    }

    function stopRunning() {
        isRunning = false;
        if (animId) clearTimeout(animId);
        document.getElementById('sim31-btn-start').innerHTML = "▶ הרצה אוטומטית";
        document.getElementById('sim31-btn-start').className = "px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5";
    }

    document.getElementById('sim31-btn-start').addEventListener('click', () => {
        if (isRunning) stopRunning();
        else startRunning();
    });

    document.getElementById('sim31-btn-step').addEventListener('click', () => {
        stopRunning();
        stepGeneration();
    });

    document.getElementById('sim31-btn-reset').addEventListener('click', () => {
        stopRunning();
        document.getElementById('sim31-status-badge').className = "px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5";
        document.getElementById('sim31-status-badge').innerHTML = "<span class='w-2 h-2 rounded-full bg-amber-400 animate-pulse'></span> מוכן להרצה";
        document.getElementById('sim31-optimal-alert').classList.add('hidden');
        initPopulation();
        population.sort((a, b) => b.fitness - a.fitness);
        updateUI(population[0], false);
    });

    document.getElementById('sim31-param-pop').addEventListener('input', (e) => {
        popSize = parseInt(e.target.value);
        document.getElementById('sim31-val-pop').innerText = popSize;
    });

    document.getElementById('sim31-param-crossover').addEventListener('input', (e) => {
        probCrossover = parseFloat(e.target.value);
        document.getElementById('sim31-val-crossover').innerText = probCrossover.toFixed(2);
    });

    document.getElementById('sim31-param-mutation').addEventListener('input', (e) => {
        probMutation = parseFloat(e.target.value);
        document.getElementById('sim31-val-mutation').innerText = probMutation.toFixed(2);
    });

    window.addEventListener('resize', () => {
        resizeCanvas();
        drawGraph();
    });

    resizeCanvas();
    initPopulation();
    population.sort((a, b) => b.fitness - a.fitness);
    updateUI(population[0], false);
};
