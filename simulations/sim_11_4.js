/**
 * sim_11_4.js
 * מזמרת הגיזום ופרמטר ה-Alpha (The Alpha Pruner)
 * פרק 11 - למידה מונחית ועצי החלטה | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי להמחשת:
 * 1. גיזום מורכבות-עלות (Cost-Complexity Pruning - CCP) בעצי החלטה: R_alpha(T) = R(T) + alpha * |T_tilde|.
 * 2. מאזן הטיה-שונות (Bias-Variance Tradeoff) ועקומת U של שגיאת המבחן.
 * 3. קיצוץ אינטראקטיבי של החוליות החלשות והחלקת גבולות ההחלטה.
 */

class AlphaPrunerLab {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        // Pruning stages from full overfitted tree (alpha=0) to root stump
        this.stages = [
            {
                alpha: 0.0,
                leaves: 14,
                trainErr: 0.0,
                testErr: 32.0,
                status: 'התאמת-יתר קיצונית (Severe Overfitting)',
                desc: 'העץ מכיל 14 עלים ומפצל עד לרמת הדוגמה הבודדת. שגיאת אימון 0% אך שגיאת מבחן 32% עקב שינון רעשים!',
                treeLevel: 4,
                color: '#ec4899'
            },
            {
                alpha: 0.015,
                leaves: 9,
                trainErr: 2.5,
                testErr: 18.0,
                status: 'גיזום ראשוני של עלים מבודדים',
                desc: 'קוצצו 5 עלים של דוגמאות בודדות. שגיאת המבחן צנחה ל-18% עם עלייה מזערית בשגיאת האימון.',
                treeLevel: 3,
                color: '#f59e0b'
            },
            {
                alpha: 0.035,
                leaves: 5,
                trainErr: 5.0,
                testErr: 7.5,
                status: 'נקודת הזהב האופטימלית (Optimal Sweet Spot)',
                desc: 'עץ מאוזן ויציב בן 5 עלים. שגיאת המבחן בשפל מינימלי של 7.5%! הכללה אופטימלית לפי תערו של אוקאם.',
                treeLevel: 2,
                color: '#10b981'
            },
            {
                alpha: 0.065,
                leaves: 3,
                trainErr: 12.0,
                testErr: 15.0,
                status: 'גיזום יתר מתון',
                desc: 'העץ קוצץ לענפים ראשיים בלבד. שגיאת האימון והמבחן עולות במקביל כתוצאה מאיבוד תבניות עדינות.',
                treeLevel: 1,
                color: '#f97316'
            },
            {
                alpha: 0.12,
                leaves: 1,
                trainErr: 38.0,
                testErr: 40.0,
                status: 'תת-התאמה (Underfitting / Decision Stump)',
                desc: 'העץ כורת לחלוטין ונשאר שורש בודד המבצע הצבעת רוב בלבד. שגיאה גבוהה בשני המדדים עקב הטיה (Bias) עצומה.',
                treeLevel: 0,
                color: '#f43f5e'
            }
        ];

        this.currentStageIndex = 0;

        this.initDOM();
        this.render();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-slate-800 rounded-3xl p-6 border-2 border-slate-700/80 shadow-2xl space-y-6 font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div class="flex items-center gap-3">
                        <span class="p-2.5 rounded-2xl bg-rose-500/20 text-rose-400 text-xl font-black">✂️</span>
                        <div>
                            <h3 class="text-lg md:text-xl font-black text-slate-900">מזמרת הגיזום ופרמטר ה-Alpha</h3>
                            <p class="text-xs text-slate-600">חקר Cost-Complexity Pruning $R_\\alpha(T) = R(T) + \\alpha |\\tilde{T}|$ ומאזן Bias-Variance</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-xs text-slate-600 font-mono">נוסחת העלות:</span>
                        <span class="px-2.5 py-1 rounded-full text-xs font-black bg-purple-500/20 text-purple-300 border border-purple-500/30 font-mono">
                            R_α(T) = R(T) + α|T|
                        </span>
                    </div>
                </div>

                <!-- Main Layout: Canvas on Left (7 cols), Interactive Controls & Pruning Curve on Right (5 cols) -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <!-- Left: Interactive Tree & Boundary Canvas (7 cols) -->
                    <div class="lg:col-span-7 space-y-3">
                        <div class="relative bg-amber-50/80 rounded-2xl border border-amber-200/80 overflow-hidden shadow-inner flex flex-col items-center p-3">
                            <canvas id="prune-canvas" width="560" height="380" class="block max-w-full h-auto"></canvas>
                        </div>
                        <div class="flex justify-between text-[11px] text-slate-600 px-1 font-mono">
                            <span>צד שמאל: מבנה העץ המגודל</span>
                            <span>צד ימין: מפת גבולות החלטה (2D)</span>
                        </div>
                    </div>

                    <!-- Right: Controls, Metrics & Bias-Variance Curves (5 cols) -->
                    <div class="lg:col-span-5 space-y-4">
                        <!-- Alpha Slider Control -->
                        <div class="p-4 rounded-2xl bg-slate-100/60 border border-amber-200/80 space-y-3">
                            <div class="flex items-center justify-between">
                                <label class="text-xs font-bold text-slate-700">פרמטר עונש מורכבות (α - Penalty):</label>
                                <span id="prune-alpha-val" class="text-sm font-black text-rose-400 font-mono">α = 0.000</span>
                            </div>
                            <input id="slider-alpha" type="range" min="0" max="4" value="0" step="1" class="w-full accent-rose-500 cursor-pointer">
                            <div class="flex justify-between text-[10px] text-slate-500 font-mono">
                                <span>α=0 (עץ מלא)</span>
                                <span>נקודת זהב (Sweet Spot)</span>
                                <span>α מקסימלי (שורש)</span>
                            </div>
                        </div>

                        <!-- Metrics Scoreboard -->
                        <div class="grid grid-cols-3 gap-2.5 text-center">
                            <div class="p-3 rounded-xl bg-slate-100/80 border border-amber-200/80">
                                <span class="text-[10px] text-slate-600 block font-bold">מספר עלים (|T|)</span>
                                <span id="metric-leaves" class="text-lg font-black text-purple-400 font-mono">14</span>
                            </div>
                            <div class="p-3 rounded-xl bg-slate-100/80 border border-amber-200/80">
                                <span class="text-[10px] text-slate-600 block font-bold">שגיאת אימון</span>
                                <span id="metric-train" class="text-lg font-black text-emerald-400 font-mono">0.0%</span>
                            </div>
                            <div class="p-3 rounded-xl bg-slate-100/80 border border-amber-200/80">
                                <span class="text-[10px] text-slate-600 block font-bold">שגיאת מבחן</span>
                                <span id="metric-test" class="text-lg font-black text-rose-400 font-mono">32.0%</span>
                            </div>
                        </div>

                        <!-- Status & Explanation Card -->
                        <div class="p-4 rounded-2xl bg-slate-100/70 border border-amber-200/80 space-y-2">
                            <div class="flex items-center gap-2">
                                <span class="w-2.5 h-2.5 rounded-full" id="prune-status-dot" style="background-color: #ec4899;"></span>
                                <span id="prune-status-title" class="text-xs font-black text-rose-300">
                                    התאמת-יתר קיצונית (Severe Overfitting)
                                </span>
                            </div>
                            <p id="prune-status-desc" class="text-xs text-slate-700 leading-relaxed">
                                העץ מכיל 14 עלים ומפצל עד לרמת הדוגמה הבודדת. שגיאת אימון 0% אך שגיאת מבחן 32% עקב שינון רעשים!
                            </p>
                        </div>

                        <!-- Quick Stage Preset Buttons -->
                        <div class="grid grid-cols-3 gap-2">
                            <button id="btn-stage-full" class="py-2 px-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-700 border border-amber-200/80 text-slate-700 transition-all cursor-pointer">
                                עץ מלא (α=0)
                            </button>
                            <button id="btn-stage-optimal" class="py-2 px-2 rounded-xl text-xs font-black bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/50 text-emerald-300 shadow-md transition-all cursor-pointer">
                                נקודת זהב ⭐
                            </button>
                            <button id="btn-stage-stump" class="py-2 px-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-700 border border-amber-200/80 text-slate-700 transition-all cursor-pointer">
                                גזום לשורש
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.canvas = document.getElementById('prune-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.setupEvents();
    }

    setupEvents() {
        const slider = document.getElementById('slider-alpha');
        slider?.addEventListener('input', (e) => {
            this.currentStageIndex = parseInt(e.target.value, 10);
            this.render();
        });

        document.getElementById('btn-stage-full')?.addEventListener('click', () => {
            this.currentStageIndex = 0;
            if (slider) slider.value = 0;
            this.render();
        });

        document.getElementById('btn-stage-optimal')?.addEventListener('click', () => {
            this.currentStageIndex = 2;
            if (slider) slider.value = 2;
            this.render();
        });

        document.getElementById('btn-stage-stump')?.addEventListener('click', () => {
            this.currentStageIndex = 4;
            if (slider) slider.value = 4;
            this.render();
        });
    }

    render() {
        const stage = this.stages[this.currentStageIndex];

        // 1. Update DOM Elements
        const alphaEl = document.getElementById('prune-alpha-val');
        const leavesEl = document.getElementById('metric-leaves');
        const trainEl = document.getElementById('metric-train');
        const testEl = document.getElementById('metric-test');
        const statusTitle = document.getElementById('prune-status-title');
        const statusDesc = document.getElementById('prune-status-desc');
        const statusDot = document.getElementById('prune-status-dot');

        if (alphaEl) alphaEl.textContent = `α = ${stage.alpha.toFixed(3)}`;
        if (leavesEl) leavesEl.textContent = stage.leaves;
        if (trainEl) trainEl.textContent = `${stage.trainErr.toFixed(1)}%`;
        if (testEl) testEl.textContent = `${stage.testErr.toFixed(1)}%`;
        if (statusTitle) {
            statusTitle.textContent = stage.status;
            statusTitle.style.color = stage.color;
        }
        if (statusDesc) statusDesc.textContent = stage.desc;
        if (statusDot) statusDot.style.backgroundColor = stage.color;

        // 2. Draw Visuals on Canvas
        this.drawCanvas(stage);
    }

    drawCanvas(stage) {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // Divider down the middle
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(w * 0.52, 10);
        ctx.lineTo(w * 0.52, h - 10);
        ctx.stroke();

        // Left Pane: Draw Tree Representation
        this.drawTree(ctx, stage, w * 0.52, h);

        // Right Pane: Draw 2D Decision Map & Boundary
        this.drawBoundaryMap(ctx, stage, w * 0.52, 0, w * 0.48, h);
    }

    drawTree(ctx, stage, paneW, paneH) {
        ctx.save();
        ctx.textAlign = 'center';

        // Root node
        const rx = paneW * 0.5;
        const ry = 40;

        ctx.fillStyle = '#fffefb';
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rx, ry, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('X₁', rx, ry + 4);

        if (stage.treeLevel === 0) {
            // Only stump leaf
            ctx.fillStyle = '#f43f5e';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('עלה יחיד (Majority Vote)', rx, ry + 35);
            ctx.restore();
            return;
        }

        // Level 1 Nodes
        const l1y = 110;
        const l1x1 = rx - 65;
        const l1x2 = rx + 65;

        ctx.strokeStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(rx, ry + 14);
        ctx.lineTo(l1x1, l1y - 12);
        ctx.moveTo(rx, ry + 14);
        ctx.lineTo(l1x2, l1y - 12);
        ctx.stroke();

        // Draw L1 nodes
        [l1x1, l1x2].forEach((x, i) => {
            ctx.fillStyle = '#fffefb';
            ctx.strokeStyle = stage.treeLevel >= 2 ? '#a78bfa' : '#10b981';
            ctx.beginPath();
            ctx.arc(x, l1y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText(i === 0 ? 'X₂' : 'X₃', x, l1y + 3);
        });

        if (stage.treeLevel === 1) {
            ctx.fillStyle = '#94a3b8';
            ctx.font = '10px sans-serif';
            ctx.fillText('עלים סופיים (3)', rx, l1y + 40);
            ctx.restore();
            return;
        }

        // Level 2 Nodes / Leaves
        const l2y = 190;
        const xs = [l1x1 - 35, l1x1 + 35, l1x2 - 35, l1x2 + 35];

        ctx.strokeStyle = '#475569';
        xs.forEach((x, idx) => {
            const parentX = idx < 2 ? l1x1 : l1x2;
            ctx.beginPath();
            ctx.moveTo(parentX, l1y + 12);
            ctx.lineTo(x, l2y - 10);
            ctx.stroke();

            // Node or leaf
            const isLeaf = stage.treeLevel === 2;
            ctx.fillStyle = isLeaf ? (idx % 2 === 0 ? '#10b981' : '#f43f5e') : '#1e293b';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(x, l2y, isLeaf ? 9 : 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });

        if (stage.treeLevel >= 3) {
            // Level 3 & 4: Jagged micro-branches
            const l3y = 270;
            ctx.strokeStyle = '#ec4899';
            ctx.setLineDash([2, 2]);

            xs.forEach((x) => {
                [-14, 14].forEach(off => {
                    ctx.beginPath();
                    ctx.moveTo(x, l2y + 10);
                    ctx.lineTo(x + off, l3y - 6);
                    ctx.stroke();

                    ctx.fillStyle = off > 0 ? '#10b981' : '#f43f5e';
                    ctx.beginPath();
                    ctx.arc(x + off, l3y, 5, 0, Math.PI * 2);
                    ctx.fill();
                });
            });

            // Scissors icon / prune prompt
            ctx.fillStyle = '#ec4899';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('✂️ חוליות חלשות (שינון רעש)', rx, l3y + 35);
        }

        ctx.restore();
    }

    drawBoundaryMap(ctx, stage, ox, oy, pw, ph) {
        ctx.save();
        const pad = 20;
        const mx = ox + pad;
        const my = oy + pad + 25;
        const mw = pw - pad * 2;
        const mh = ph - pad * 2 - 40;

        // Label
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('גבול ההחלטה (Decision Boundaries)', mx + mw / 2, oy + 22);

        // Map box
        ctx.fillStyle = '#fffefb';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.fillRect(mx, my, mw, mh);
        ctx.strokeRect(mx, my, mw, mh);

        // Draw boundaries based on stage
        if (stage.treeLevel === 4) {
            // Severe overfit: jagged islands and holes
            ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.fillRect(mx, my, mw, mh);

            // Red jagged islands
            ctx.fillStyle = 'rgba(244, 63, 94, 0.4)';
            ctx.fillRect(mx + mw * 0.45, my + mh * 0.15, mw * 0.5, mh * 0.7);

            // Micro islands
            ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
            ctx.fillRect(mx + mw * 0.6, my + mh * 0.35, mw * 0.15, mh * 0.18);
            ctx.fillStyle = 'rgba(244, 63, 94, 0.5)';
            ctx.fillRect(mx + mw * 0.15, my + mh * 0.6, mw * 0.18, mh * 0.18);

            ctx.strokeStyle = '#ec4899';
            ctx.lineWidth = 2;
            ctx.strokeRect(mx + mw * 0.6, my + mh * 0.35, mw * 0.15, mh * 0.18);
            ctx.strokeRect(mx + mw * 0.15, my + mh * 0.6, mw * 0.18, mh * 0.18);
        } else if (stage.treeLevel === 2) {
            // Optimal smooth rectangular partitions
            ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.fillRect(mx, my, mw * 0.5, mh);

            ctx.fillStyle = 'rgba(244, 63, 94, 0.3)';
            ctx.fillRect(mx + mw * 0.5, my, mw * 0.5, mh);

            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(mx + mw * 0.5, my);
            ctx.lineTo(mx + mw * 0.5, my + mh);
            ctx.stroke();
        } else if (stage.treeLevel === 0) {
            // Underfitting: whole plane one color
            ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
            ctx.fillRect(mx, my, mw, mh);
        } else {
            // Moderate partitions
            ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.fillRect(mx, my, mw * 0.45, mh);
            ctx.fillStyle = 'rgba(244, 63, 94, 0.3)';
            ctx.fillRect(mx + mw * 0.45, my, mw * 0.55, mh);
        }

        ctx.restore();
    }
}

// Global initialization function
window.initChap11Sim4 = function () {
    const container = document.getElementById('sim-11-4-container');
    if (container && !container.dataset.initialized) {
        new AlphaPrunerLab('sim-11-4-container');
        container.dataset.initialized = 'true';
    }
};

// Safe auto-run
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap11Sim4);
} else {
    window.initChap11Sim4();
}
