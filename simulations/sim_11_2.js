/**
 * sim_11_2.js
 * מפל הנתונים החזותי (Visual Data Cascade)
 * פרק 11 - למידה מונחית ועצי החלטה | מבוא לבינה מלאכותית 20551
 * 
 * סימולטור אינטראקטיבי להמחשת:
 * 1. פיצול נתונים באלגוריתם DTL/ID3 כמפל כדורים כבידתי.
 * 2. זיהוי "עלים טהורים" (Pure Leaves) הננעלים מיד.
 * 3. פיצול רקורסיבי של תעלות מעורבות והדגמת 3 תנאי העצירה של האלגוריתם.
 */

class DataCascadeLab {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        // Dataset: 12 restaurant waiting examples
        this.examples = [
            { id: 1, patrons: 'Some', hungry: 'Yes', type: 'French', wait: true },
            { id: 2, patrons: 'Full', hungry: 'Yes', type: 'Thai', wait: false },
            { id: 3, patrons: 'Some', hungry: 'No', type: 'Burger', wait: true },
            { id: 4, patrons: 'Full', hungry: 'Yes', type: 'Thai', wait: true },
            { id: 5, patrons: 'Full', hungry: 'No', type: 'French', wait: false },
            { id: 6, patrons: 'Some', hungry: 'Yes', type: 'Italian', wait: true },
            { id: 7, patrons: 'None', hungry: 'No', type: 'Burger', wait: false },
            { id: 8, patrons: 'Some', hungry: 'Yes', type: 'Thai', wait: true },
            { id: 9, patrons: 'Full', hungry: 'No', type: 'Burger', wait: false },
            { id: 10, patrons: 'Full', hungry: 'Yes', type: 'Italian', wait: false },
            { id: 11, patrons: 'None', hungry: 'No', type: 'Thai', wait: false },
            { id: 12, patrons: 'Full', hungry: 'Yes', type: 'Burger', wait: true }
        ];

        this.selectedRootAttr = 'patrons'; // 'patrons', 'type', 'hungry'
        this.secondSplitAttr = 'hungry'; // for 'Full' branch
        this.isAnimating = false;
        this.balls = [];

        this.initDOM();
        this.initBalls();
        this.startCascade();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 font-sans" dir="rtl">
                <!-- Header -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                    <div class="flex items-center gap-3">
                        <span class="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-400 text-xl font-black">⚙️</span>
                        <div>
                            <h3 class="text-lg md:text-xl font-black text-stone-900">מפל הנתונים החזותי: סימולטור DTL</h3>
                            <p class="text-xs text-stone-600">המחשת החלוקה ההיררכית, ענפים טהורים ותנאי העצירה של ID3</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-xs text-stone-600 font-mono">12 דוגמאות אימון:</span>
                        <span class="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">6 ממתינים (Yes)</span>
                        <span class="px-2.5 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-400 border border-rose-500/30">6 עוזבים (No)</span>
                    </div>
                </div>

                <!-- Control Bar -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white/90 p-4 rounded-2xl border border-amber-200/80">
                    <div>
                        <label class="text-xs font-bold text-stone-700 block mb-1.5">תכונת פיצול ראשי (שורש העץ):</label>
                        <select id="cascade-root-attr" class="w-full py-2 px-3 rounded-xl bg-stone-100 text-stone-900 text-xs font-bold border border-amber-200/80 cursor-pointer">
                            <option value="patrons" selected>מספר סועדים (Patrons) - מומלץ (IG=0.541)</option>
                            <option value="type">סוג מסעדה (Type) - נחות (IG=0.000)</option>
                            <option value="hungry">רעב (Hungry) - בינוני (IG=0.196)</option>
                        </select>
                    </div>

                    <div id="cascade-second-container">
                        <label class="text-xs font-bold text-stone-700 block mb-1.5">פיצול משנה לתעלת Full המעורבת:</label>
                        <select id="cascade-second-attr" class="w-full py-2 px-3 rounded-xl bg-stone-100 text-stone-900 text-xs font-bold border border-amber-200/80 cursor-pointer">
                            <option value="hungry" selected>רעב (Hungry)</option>
                            <option value="type">סוג מסעדה (Type)</option>
                        </select>
                    </div>

                    <div class="flex items-end gap-2">
                        <button id="btn-cascade-restart" class="w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-stone-900 font-black text-xs shadow-lg shadow-indigo-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5">
                            <span>הפעל מפל כדורים ↺</span>
                        </button>
                    </div>
                </div>

                <!-- Simulation Canvas Viewport -->
                <div class="relative bg-amber-50/80 rounded-2xl border border-amber-200/80 overflow-hidden shadow-inner flex flex-col items-center p-4">
                    <canvas id="cascade-canvas" width="720" height="420" class="block max-w-full h-auto"></canvas>
                </div>

                <!-- Interactive DTL State & Rule Cards -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div class="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 space-y-1">
                        <span class="font-black text-emerald-400 block text-sm">תנאי 2: עלה טהור (Pure Leaf)</span>
                        <p class="text-stone-700">
                            כאשר כל הכדורים בערוץ מסוים הם באותו צבע (למשל 4 כדורים ירוקים ב-Some), חוסר הוודאות נעלם ($H=0$) והעץ נועל עלה סופי מיד ללא פיצול נוסף.
                        </p>
                    </div>
                    <div class="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/30 space-y-1">
                        <span class="font-black text-amber-400 block text-sm">פיצול רקורסיבי (Recursion)</span>
                        <p class="text-stone-700">
                            ערוץ מעורב (כמו Full עם 2 ירוקים ו-4 אדומים) שומר על אנטרופיה ($H=0.918$). האלגוריתם קורא לעצמו רקורסיבית ומפצל שוב לפי התכונה הבאה!
                        </p>
                    </div>
                    <div class="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 space-y-1">
                        <span class="font-black text-indigo-300 block text-sm">תנאי 3: הצבעת רוב (MODE)</span>
                        <p class="text-stone-700">
                            אם תכונות נגמרו או שיש רעש סותר, האלגוריתם עוצר ומכריע לפי סיווג הרוב בקרב הדוגמאות שהגיעו לאותו עלה (טיפול מובנה באי-שלמות).
                        </p>
                    </div>
                </div>
            </div>
        `;

        this.canvas = document.getElementById('cascade-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.setupEvents();
    }

    setupEvents() {
        const rootSelect = document.getElementById('cascade-root-attr');
        const secondSelect = document.getElementById('cascade-second-attr');
        const restartBtn = document.getElementById('btn-cascade-restart');
        const secondContainer = document.getElementById('cascade-second-container');

        rootSelect?.addEventListener('change', (e) => {
            this.selectedRootAttr = e.target.value;
            if (secondContainer) {
                secondContainer.style.display = this.selectedRootAttr === 'patrons' ? 'block' : 'none';
            }
            this.startCascade();
        });

        secondSelect?.addEventListener('change', (e) => {
            this.secondSplitAttr = e.target.value;
            this.startCascade();
        });

        restartBtn?.addEventListener('click', () => {
            this.startCascade();
        });
    }

    initBalls() {
        this.balls = this.examples.map((ex, i) => ({
            id: ex.id,
            wait: ex.wait,
            patrons: ex.patrons,
            type: ex.type,
            hungry: ex.hungry,
            x: 360 + (Math.random() - 0.5) * 140,
            y: 40 + (Math.random() - 0.5) * 30,
            vx: (Math.random() - 0.5) * 1.5,
            vy: 1 + Math.random() * 1.5,
            radius: 8,
            channel: null,
            targetX: 360,
            targetY: 340,
            isLocked: false
        }));
    }

    startCascade() {
        this.initBalls();

        // Calculate target destinations for each ball
        const w = this.canvas.width;

        if (this.selectedRootAttr === 'patrons') {
            // 3 Channels: None (x=160), Some (x=360), Full (x=560)
            this.balls.forEach(b => {
                if (b.patrons === 'None') {
                    b.targetX = 160 + (Math.random() - 0.5) * 40;
                    b.targetY = 280;
                    b.channel = 'None';
                } else if (b.patrons === 'Some') {
                    b.targetX = 360 + (Math.random() - 0.5) * 50;
                    b.targetY = 280;
                    b.channel = 'Some';
                } else {
                    // Full channel splits further into Hungry (x=500) vs Not Hungry (x=620)
                    if (this.secondSplitAttr === 'hungry') {
                        b.targetX = (b.hungry === 'Yes') ? 510 + (Math.random() - 0.5) * 30 : 630 + (Math.random() - 0.5) * 30;
                    } else {
                        b.targetX = 570 + (Math.random() - 0.5) * 50;
                    }
                    b.targetY = 350;
                    b.channel = 'Full';
                }
            });
        } else if (this.selectedRootAttr === 'type') {
            // 4 Channels: French, Italian, Thai, Burger
            this.balls.forEach(b => {
                if (b.type === 'French') b.targetX = 130 + (Math.random() - 0.5) * 30;
                else if (b.type === 'Italian') b.targetX = 280 + (Math.random() - 0.5) * 30;
                else if (b.type === 'Thai') b.targetX = 440 + (Math.random() - 0.5) * 30;
                else b.targetX = 590 + (Math.random() - 0.5) * 30;
                b.targetY = 320;
            });
        } else {
            // 2 Channels: Hungry Yes (x=240), Hungry No (x=480)
            this.balls.forEach(b => {
                b.targetX = (b.hungry === 'Yes') ? 240 + (Math.random() - 0.5) * 60 : 480 + (Math.random() - 0.5) * 60;
                b.targetY = 320;
            });
        }

        if (!this.isAnimating) {
            this.isAnimating = true;
            this.animate();
        }
    }

    animate() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // 1. Draw Mechanical Chutes and Dividers
        this.drawFunnelStructure();

        // 2. Update and Draw Balls
        let allSettled = true;
        this.balls.forEach(b => {
            // Physics update
            const dx = b.targetX - b.x;
            const dy = b.targetY - b.y;

            if (Math.abs(dy) > 2 || Math.abs(dx) > 2) {
                allSettled = false;
                b.x += dx * 0.05;
                b.y += dy * 0.05 + 1.2;
            } else {
                b.isLocked = true;
            }

            // Draw ball
            ctx.save();
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fillStyle = b.wait ? '#10b981' : '#f43f5e';
            ctx.fill();

            // Glow / 3D specular
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(b.x - 2.5, b.y - 2.5, b.radius * 0.35, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        });

        // 3. Draw Channel Badges & Purity Banners
        this.drawBadges();

        if (this.isAnimating) {
            requestAnimationFrame(() => this.animate());
        }
    }

    drawFunnelStructure() {
        const ctx = this.ctx;
        ctx.save();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#334155';

        // Top Funnel
        ctx.beginPath();
        ctx.moveTo(250, 20);
        ctx.lineTo(310, 80);
        ctx.lineTo(310, 110);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(470, 20);
        ctx.lineTo(410, 80);
        ctx.lineTo(410, 110);
        ctx.stroke();

        // Attribute Splitter Gate
        ctx.fillStyle = '#fffefb';
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 2.5;
        this.roundRect(ctx, 300, 95, 120, 36, 10, true, true);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        const label = this.selectedRootAttr === 'patrons' ? 'Patrons?' : (this.selectedRootAttr === 'type' ? 'Type?' : 'Hungry?');
        ctx.fillText(label, 360, 117);

        // Chute branches
        if (this.selectedRootAttr === 'patrons') {
            // Left to None (160)
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(320, 131);
            ctx.bezierCurveTo(280, 170, 180, 190, 160, 240);
            ctx.stroke();

            // Middle to Some (360)
            ctx.beginPath();
            ctx.moveTo(360, 131);
            ctx.lineTo(360, 240);
            ctx.stroke();

            // Right to Full (560)
            ctx.beginPath();
            ctx.moveTo(400, 131);
            ctx.bezierCurveTo(450, 170, 540, 190, 560, 240);
            ctx.stroke();

            // Branch labels
            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('None (2)', 200, 190);
            ctx.fillText('Some (4)', 395, 190);
            ctx.fillText('Full (6)', 515, 190);

            // If Full has second split
            if (this.secondSplitAttr === 'hungry') {
                ctx.fillStyle = '#fffefb';
                ctx.strokeStyle = '#eab308';
                this.roundRect(ctx, 510, 240, 100, 30, 8, true, true);
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 11px sans-serif';
                ctx.fillText('Hungry?', 560, 260);

                ctx.strokeStyle = '#475569';
                ctx.beginPath();
                ctx.moveTo(530, 270);
                ctx.lineTo(510, 310);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(590, 270);
                ctx.lineTo(630, 310);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    drawBadges() {
        const ctx = this.ctx;
        ctx.save();
        ctx.textAlign = 'center';

        if (this.selectedRootAttr === 'patrons') {
            // Bin 1: None -> Pure Leaf (No)
            ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 1.5;
            this.roundRect(ctx, 100, 290, 120, 60, 12, true, true);

            ctx.fillStyle = '#f43f5e';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText('עלה טהור: No', 160, 315);
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '10px sans-serif';
            ctx.fillText('100% עוזבים (0+, 2-)', 160, 335);

            // Bin 2: Some -> Pure Leaf (Yes)
            ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
            ctx.strokeStyle = '#10b981';
            this.roundRect(ctx, 300, 290, 120, 60, 12, true, true);

            ctx.fillStyle = '#10b981';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText('עלה טהור: Yes', 360, 315);
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '10px sans-serif';
            ctx.fillText('100% ממתינים (4+, 0-)', 360, 335);

            // Bin 3: Full -> Sub-leaves
            if (this.secondSplitAttr === 'hungry') {
                // Hungry=Yes -> 2+, 2- (Mixed/Majority)
                ctx.fillStyle = 'rgba(234, 179, 8, 0.15)';
                ctx.strokeStyle = '#eab308';
                this.roundRect(ctx, 455, 360, 110, 45, 10, true, true);
                ctx.fillStyle = '#facc15';
                ctx.font = 'bold 11px sans-serif';
                ctx.fillText('Hungry: Yes', 510, 380);
                ctx.font = '9px sans-serif';
                ctx.fillText('(2+, 2-) תיקו', 510, 395);

                // Hungry=No -> 0+, 2- (Pure No)
                ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
                ctx.strokeStyle = '#f43f5e';
                this.roundRect(ctx, 580, 360, 110, 45, 10, true, true);
                ctx.fillStyle = '#f43f5e';
                ctx.font = 'bold 11px sans-serif';
                ctx.fillText('עלה: No', 635, 380);
                ctx.font = '9px sans-serif';
                ctx.fillText('100% עוזבים (0+, 2-)', 635, 395);
            }
        }

        ctx.restore();
    }

    roundRect(ctx, x, y, width, height, radius, fill, stroke) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        if (fill) ctx.fill();
        if (stroke) ctx.stroke();
    }
}

// Global initialization function
window.initChap11Sim2 = function () {
    const container = document.getElementById('sim-11-2-container');
    if (container && !container.dataset.initialized) {
        new DataCascadeLab('sim-11-2-container');
        container.dataset.initialized = 'true';
    }
};

// Safe auto-run
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap11Sim2);
} else {
    window.initChap11Sim2();
}
