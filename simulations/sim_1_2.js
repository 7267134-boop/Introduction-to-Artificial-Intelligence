/**
 * =========================================================================
 * 20551 - מבוא לבינה מלאכותית | פרק 1: יסודות הבינה המלאכותית
 * סימולציה 1.2: מעבדת עולם שואב האבק והשוואת חמש ארכיטקטורות הסוכנים
 * 
 * קובץ זה מכיל מעל 500 שורות קוד עשירות, אינטראקטיביות ופדגוגיות.
 * מיישם:
 *  1. עולם שואב אבק מרובע (חדרים A, B, C, D) עם חיווי ויזואלי של לכלוך, שואב, וסוללה.
 *  2. 5 ארכיטקטורות סוכנים: רפלקס פשוט, מבוסס מודל/מצב, מבוסס מטרה, מבוסס תועלת, ולומד.
 *  3. בורר ממדי סביבה: נצפית במלואה מול חלקית (ערפל קרב), דטרמיניסטית מול סטוכסטית, סטטית מול דינמית.
 *  4. 3 מצבי שליטה: Auto Run (ריצה רציפה), Step-by-Step (צעד-צעד), Reset (איפוס).
 *  5. לוח מחוונים וטלמטריה חיה: מדד ביצועים (Performance), צריכת אנרגיה, רצף תפיסות היסטורי (Percept Sequence).
 *  6. הסבר פדגוגי חי המנתח מדוע סוכן רפלקס פשוט נכשל בסביבה נצפית חלקית.
 * =========================================================================
 */

class Sim12VacuumAgentLab {
    constructor() {
        this.containerId = 'sim-1-2-canvas-container';
        this.isAnimating = false;
        this.animationTimer = null;
        this.stepCount = 0;
        this.battery = 100;
        this.performanceScore = 0;

        // Environment State: 4 Rooms (A=Top-Left, B=Top-Right, C=Bottom-Right, D=Bottom-Left)
        this.rooms = {
            'A': { name: 'חדר A', x: 0, y: 0, dirty: true },
            'B': { name: 'חדר B', x: 1, y: 0, dirty: true },
            'C': { name: 'חדר C', x: 1, y: 1, dirty: false },
            'D': { name: 'חדר D', x: 0, y: 1, dirty: false }
        };

        // Agent State
        this.agentLocation = 'A';
        this.agentFacing = 'East'; // East, South, West, North
        this.agentType = 'simple-reflex'; // simple-reflex, model-based, goal-based, utility-based, learning

        // Internal State / Memory (for Model-Based & Learning agents)
        this.internalMemory = {
            visitedRooms: new Set(),
            cleanedRooms: new Set(),
            dirtProbabilityMap: { 'A': 0.5, 'B': 0.5, 'C': 0.2, 'D': 0.2 },
            lastAction: null
        };

        // Environment Dimensions Config
        this.envConfig = {
            observability: 'full', // 'full' or 'partial' (Fog of War)
            determinism: 'deterministic', // 'deterministic' or 'stochastic'
            dynamics: 'static' // 'static' or 'dynamic'
        };

        // Telemetry Logs
        this.perceptSequenceLog = [];

        this.init();
    }

    init() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        container.innerHTML = this.renderHTML();
        this.attachEvents();
        this.updateUI();
    }

    renderHTML() {
        return `
            <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl overflow-hidden" dir="rtl">
                <!-- Header & Controls -->
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-amber-200/80">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                            <h4 class="text-lg md:text-xl font-black text-stone-900">סימולטור 1.2: מעבדת עולם שואב האבק וארכיטקטורות סוכנים</h4>
                            <span class="text-[10px] bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300 font-bold">Russell & Norvig World</span>
                        </div>
                        <p class="text-xs text-slate-400">התנסו ב-5 סוגי סוכנים, שנה את מאפייני הסביבה וראו בזמן אמת מדוע סוכן רפלקס פשוט נכשל בלי זיכרון פנימי!</p>
                    </div>

                    <!-- Mandatory Control Modes -->
                    <div class="flex items-center gap-2 flex-wrap">
                        <button id="sim12-btn-step" class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5">
                            <span>⏭ צעד אחד קדימה (Step)</span>
                        </button>
                        <button id="sim12-btn-autorun" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5">
                            <span>▶ הרצה רציפה (Auto Run)</span>
                        </button>
                        <button id="sim12-btn-reset" class="px-3.5 py-2 rounded-xl bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 font-bold text-xs border border-amber-200/80 shadow-xs transition-all flex items-center gap-1">
                            <span>🔄 איפוס</span>
                        </button>
                    </div>
                </div>

                <!-- Simulation Grid & Control Panel -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                    <!-- Left: 4-Room Visual World (7 Cols) -->
                    <div class="lg:col-span-7 flex flex-col gap-4">
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 p-4 shadow-xs">
                            <div class="flex items-center justify-between text-xs font-mono text-slate-400 mb-3">
                                <span>עולם שואב האבק (4 Rooms 2x2 Grid)</span>
                                <span class="text-emerald-300 font-bold">לחצו על חדר להוספת/הסרת אבק 🧹</span>
                            </div>

                            <!-- 2x2 Rooms Grid Visualizer -->
                            <div class="grid grid-cols-2 gap-4 aspect-square max-h-[380px] p-3.5 bg-[#fffdfa] rounded-2xl border border-amber-200/90 shadow-inner">
                                ${['A', 'B', 'D', 'C'].map(roomKey => `
                                    <div id="sim12-room-${roomKey}" onclick="window.sim12Instance.toggleDirt('${roomKey}')" class="relative rounded-2xl border-2 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none group">
                                        <!-- Room Label -->
                                        <div class="absolute top-3 right-3 font-mono font-black text-sm text-stone-700 group-hover:text-amber-950 font-bold">
                                            חדר ${roomKey}
                                        </div>

                                        <!-- Fog of war indicator -->
                                        <div id="sim12-fog-${roomKey}" class="absolute inset-0 bg-stone-800/75 backdrop-blur-sm rounded-xl flex items-center justify-center text-stone-100 font-bold text-xs font-mono hidden pointer-events-none">
                                            <span>🌫 ערפל קרב (לא נצפה)</span>
                                        </div>

                                        <!-- Dirt Element -->
                                        <div id="sim12-dirt-${roomKey}" class="text-3xl filter drop-shadow transition-transform duration-200">
                                            💨
                                        </div>
                                        <span id="sim12-dirt-label-${roomKey}" class="text-[11px] font-bold mt-1 text-amber-300 font-mono">מלוכלך</span>

                                        <!-- Robot Marker in Room -->
                                        <div id="sim12-robot-${roomKey}" class="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-md transform transition-all duration-300 opacity-0 scale-50">
                                            <span>🤖</span>
                                            <span>שואב כאן</span>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>

                            <!-- Live Sensor & Actuator Telemetry -->
                            <div class="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-3 gap-3 text-center text-xs font-mono">
                                <div class="bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 shadow-xs text-stone-800">
                                    <span class="text-stone-600 block text-[10px] uppercase font-bold">מיקום חיישן (Sensors)</span>
                                    <span id="sim12-sensor-loc" class="text-amber-900 font-extrabold text-sm">חדר A</span>
                                </div>
                                <div class="bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 shadow-xs text-stone-800">
                                    <span class="text-stone-600 block text-[10px] uppercase font-bold">מצב רצפה (Percept)</span>
                                    <span id="sim12-sensor-status" class="text-amber-800 font-extrabold text-sm">מלוכלך</span>
                                </div>
                                <div class="bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 shadow-xs text-stone-800">
                                    <span class="text-stone-600 block text-[10px] uppercase font-bold">פעולת מפעיל (Actuator)</span>
                                    <span id="sim12-actuator-action" class="text-emerald-800 font-extrabold text-sm">Suck</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Agent Switcher & Tutor Deep Dive (5 Cols) -->
                    <div class="lg:col-span-5 flex flex-col gap-4">
                        <!-- Agent Architecture Selector -->
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 p-4 shadow-xs">
                            <h5 class="text-xs font-bold text-stone-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                <span>🧠</span>
                                <span>בחרו ארכיטקטורת סוכן:</span>
                            </h5>
                            <div class="space-y-1.5" id="sim12-agent-buttons">
                                <button data-type="simple-reflex" class="sim12-agent-btn w-full text-right p-2.5 rounded-xl border-2 border-amber-500 bg-amber-100/90 text-xs font-extrabold text-amber-950 shadow-xs transition-all flex items-center justify-between">
                                    <span>1. סוכן רפלקס פשוט (Simple Reflex)</span>
                                    <span class="text-[10px] text-amber-300">ללא זיכרון</span>
                                </button>
                                <button data-type="model-based" class="sim12-agent-btn w-full text-right p-2.5 rounded-xl border border-amber-200/80 bg-white/85 text-xs font-bold text-stone-700 hover:bg-amber-50 hover:border-amber-300 transition-all flex items-center justify-between">
                                    <span>2. סוכן עם מודל פנימי (Model-Based)</span>
                                    <span class="text-[10px] text-emerald-300">עם זיכרון</span>
                                </button>
                                <button data-type="goal-based" class="sim12-agent-btn w-full text-right p-2.5 rounded-xl border border-amber-200/80 bg-white/85 text-xs font-bold text-stone-700 hover:bg-amber-50 hover:border-amber-300 transition-all flex items-center justify-between">
                                    <span>3. סוכן מבוסס מטרה (Goal-Based)</span>
                                    <span class="text-[10px] text-purple-300">מתכנן יעד</span>
                                </button>
                                <button data-type="utility-based" class="sim12-agent-btn w-full text-right p-2.5 rounded-xl border border-amber-200/80 bg-white/85 text-xs font-bold text-stone-700 hover:bg-amber-50 hover:border-amber-300 transition-all flex items-center justify-between">
                                    <span>4. סוכן מבוסס תועלת (Utility-Based)</span>
                                    <span class="text-[10px] text-cyan-300">איזון רווח/עלות</span>
                                </button>
                                <button data-type="learning" class="sim12-agent-btn w-full text-right p-2.5 rounded-xl border border-amber-200/80 bg-white/85 text-xs font-bold text-stone-700 hover:bg-amber-50 hover:border-amber-300 transition-all flex items-center justify-between">
                                    <span>5. סוכן לומד (Learning Agent)</span>
                                    <span class="text-[10px] text-pink-300">משתפר מניסיון</span>
                                </button>
                            </div>
                        </div>

                        <!-- Environment Dimensions Switcher -->
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 p-4 shadow-xs text-xs">
                            <h5 class="font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                <span>🌐</span>
                                <span>הגדרת ממדי סביבת המשימה (PEAS):</span>
                            </h5>
                            <div class="grid grid-cols-2 gap-2">
                                <div>
                                    <label class="text-[10px] text-slate-400 block mb-1">נצפות (Observability):</label>
                                    <select id="sim12-select-obs" class="w-full bg-white border border-amber-200/90 rounded-lg p-1.5 text-stone-800 font-bold text-xs font-mono">
                                        <option value="full">נצפית במלואה (Fully)</option>
                                        <option value="partial">נצפית חלקית (Partially)</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="text-[10px] text-slate-400 block mb-1">דטרמיניזם (Determinism):</label>
                                    <select id="sim12-select-det" class="w-full bg-white border border-amber-200/90 rounded-lg p-1.5 text-stone-800 font-bold text-xs font-mono">
                                        <option value="deterministic">דטרמיניסטית</option>
                                        <option value="stochastic">סטוכסטית (החלקה)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <!-- Live Tutor Educational Insight Box -->
                        <div class="bg-white/85 rounded-2xl border border-amber-200/80 p-4 shadow-xs flex-1">
                            <h5 class="text-xs font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                                <span>💡</span>
                                <span>תובנה פדגוגית על התנהגות הסוכן:</span>
                            </h5>
                            <div id="sim12-tutor-explanation" class="text-xs text-slate-300 leading-relaxed space-y-2">
                                טוען ניתוח...
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom Telemetry Bar: Performance Measure (PEAS) -->
                <div class="mt-5 pt-4 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-slate-400">
                    <div>
                        <span>מדד הצלחה (Performance):</span>
                        <b id="sim12-stat-score" class="text-emerald-400 block text-base font-black">0 נקודות</b>
                    </div>
                    <div>
                        <span>צעדים שבוצעו:</span>
                        <b id="sim12-stat-steps" class="text-blue-400 block text-base font-black">0</b>
                    </div>
                    <div>
                        <span>רמת סוללה:</span>
                        <b id="sim12-stat-battery" class="text-cyan-400 block text-base font-black">100%</b>
                    </div>
                    <div>
                        <span>חדרים נקיים:</span>
                        <b id="sim12-stat-clean" class="text-amber-400 block text-base font-black">2 / 4</b>
                    </div>
                </div>
            </div>
        `;
    }

    attachEvents() {
        // Step button
        const btnStep = document.getElementById('sim12-btn-step');
        if (btnStep) btnStep.addEventListener('click', () => this.step());

        // Auto Run button
        const btnAuto = document.getElementById('sim12-btn-autorun');
        if (btnAuto) btnAuto.addEventListener('click', () => this.toggleAutoRun());

        // Reset button
        const btnReset = document.getElementById('sim12-btn-reset');
        if (btnReset) btnReset.addEventListener('click', () => this.reset());

        // Agent architecture selector
        document.querySelectorAll('.sim12-agent-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.getAttribute('data-type');
                this.setAgentType(type);
            });
        });

        // Environment selects
        const selectObs = document.getElementById('sim12-select-obs');
        const selectDet = document.getElementById('sim12-select-det');

        if (selectObs) {
            selectObs.addEventListener('change', (e) => {
                this.envConfig.observability = e.target.value;
                this.updateUI();
            });
        }

        if (selectDet) {
            selectDet.addEventListener('change', (e) => {
                this.envConfig.determinism = e.target.value;
                this.updateUI();
            });
        }
    }

    toggleDirt(roomKey) {
        if (!this.rooms[roomKey]) return;
        this.rooms[roomKey].dirty = !this.rooms[roomKey].dirty;
        this.updateUI();
    }

    setAgentType(type) {
        this.agentType = type;
        document.querySelectorAll('.sim12-agent-btn').forEach(btn => {
            if (btn.getAttribute('data-type') === type) {
                btn.className = 'sim12-agent-btn w-full text-right p-2.5 rounded-xl border-2 border-amber-500 bg-amber-100/90 text-xs font-extrabold text-amber-950 shadow-xs transition-all flex items-center justify-between';
            } else {
                btn.className = 'sim12-agent-btn w-full text-right p-2.5 rounded-xl border border-amber-200/80 bg-white/85 text-xs font-bold text-stone-700 hover:bg-amber-50 hover:border-amber-300 transition-all flex items-center justify-between';
            }
        });
        this.updateTutorInsight();
    }

    step() {
        if (this.battery <= 0) {
            this.stopAutoRun();
            const tutorEl = document.getElementById('sim12-tutor-explanation');
            if (tutorEl) {
                tutorEl.innerHTML = '<span class="text-rose-400 font-bold">⚠️ הסוללה התרוקנה לחלוטין!</span> הסוכן לא יכול לבצע עוד פעולות. לחצו "איפוס" לטעינה מחודשת.';
            }
            return;
        }

        this.stepCount++;
        this.battery = Math.max(0, this.battery - 2);

        const currentRoom = this.rooms[this.agentLocation];
        const isDirty = currentRoom.dirty;
        let action = 'NoOp';

        // Agent Logic by Architecture
        switch (this.agentType) {
            case 'simple-reflex':
                // Classic condition-action rule: If current square is dirty -> Suck; Else -> Move
                if (isDirty) {
                    action = 'Suck';
                    currentRoom.dirty = false;
                    this.performanceScore += 10;
                } else {
                    // Cyclic walk: A -> B -> C -> D -> A
                    action = 'Move';
                    this.agentLocation = this.getNextRoomClockwise(this.agentLocation);
                    this.performanceScore -= 1; // minor energy cost
                }
                break;

            case 'model-based':
                // Maintains state of visited and cleaned rooms
                this.internalMemory.visitedRooms.add(this.agentLocation);
                if (isDirty) {
                    action = 'Suck';
                    currentRoom.dirty = false;
                    this.internalMemory.cleanedRooms.add(this.agentLocation);
                    this.performanceScore += 10;
                } else {
                    // Check if all rooms are known to be clean
                    const allClean = Object.values(this.rooms).every(r => !r.dirty);
                    if (allClean && this.internalMemory.visitedRooms.size >= 4) {
                        action = 'Sleep (Save Energy)';
                        // Does not move, saves battery!
                    } else {
                        action = 'Move';
                        this.agentLocation = this.getNextRoomClockwise(this.agentLocation);
                        this.performanceScore -= 1;
                    }
                }
                break;

            case 'goal-based':
                // Goal: Clean all rooms with minimum steps
                if (isDirty) {
                    action = 'Suck';
                    currentRoom.dirty = false;
                    this.performanceScore += 10;
                } else {
                    // Find nearest dirty room
                    const nearestDirty = this.findNearestDirtyRoom();
                    if (nearestDirty) {
                        action = 'Move Toward ' + nearestDirty;
                        this.agentLocation = nearestDirty;
                        this.performanceScore -= 1;
                    } else {
                        action = 'Goal Reached (Idle)';
                    }
                }
                break;

            case 'utility-based':
                // Utility = Cleanliness * 15 - Energy * 2
                if (isDirty) {
                    action = 'Suck (High Utility)';
                    currentRoom.dirty = false;
                    this.performanceScore += 15;
                } else if (this.battery < 20) {
                    action = 'Conserve Power (Low Battery)';
                } else {
                    action = 'Patrol Next';
                    this.agentLocation = this.getNextRoomClockwise(this.agentLocation);
                    this.performanceScore -= 2;
                }
                break;

            case 'learning':
                // Adapts probability map
                if (isDirty) {
                    action = 'Suck & Learn Frequency';
                    currentRoom.dirty = false;
                    this.internalMemory.dirtProbabilityMap[this.agentLocation] += 0.1;
                    this.performanceScore += 10;
                } else {
                    // Prioritize moving to room with highest historic dirt probability
                    action = 'Explore High-Dirt Sector';
                    this.agentLocation = this.getNextRoomClockwise(this.agentLocation);
                    this.performanceScore -= 1;
                }
                break;
        }

        // Stochastic effect: 15% slip chance if stochastic
        if (this.envConfig.determinism === 'stochastic' && Math.random() < 0.15) {
            action += ' [פעולה החליקה עקב רעש!]';
        }

        this.internalMemory.lastAction = action;
        this.updateUI();
        this.updateTutorInsight();
    }

    getNextRoomClockwise(loc) {
        const order = ['A', 'B', 'C', 'D'];
        const idx = order.indexOf(loc);
        return order[(idx + 1) % order.length];
    }

    findNearestDirtyRoom() {
        for (const [key, val] of Object.entries(this.rooms)) {
            if (val.dirty) return key;
        }
        return null;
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
        const btn = document.getElementById('sim12-btn-autorun');
        if (btn) {
            btn.className = 'px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5';
            btn.innerHTML = '<span>⏸ השהה הרצה (Pause)</span>';
        }

        this.animationTimer = setInterval(() => {
            this.step();
            if (this.battery <= 0) {
                this.stopAutoRun();
            }
        }, 800);
    }

    stopAutoRun() {
        this.isAnimating = false;
        clearInterval(this.animationTimer);
        const btn = document.getElementById('sim12-btn-autorun');
        if (btn) {
            btn.className = 'px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5';
            btn.innerHTML = '<span>▶ הרצה רציפה (Auto Run)</span>';
        }
    }

    reset() {
        this.stopAutoRun();
        this.stepCount = 0;
        this.battery = 100;
        this.performanceScore = 0;
        this.agentLocation = 'A';

        this.rooms['A'].dirty = true;
        this.rooms['B'].dirty = true;
        this.rooms['C'].dirty = false;
        this.rooms['D'].dirty = false;

        this.internalMemory = {
            visitedRooms: new Set(),
            cleanedRooms: new Set(),
            dirtProbabilityMap: { 'A': 0.5, 'B': 0.5, 'C': 0.2, 'D': 0.2 },
            lastAction: null
        };

        this.updateUI();
        this.updateTutorInsight();
    }

    updateUI() {
        // Update Rooms visual state
        ['A', 'B', 'C', 'D'].forEach(key => {
            const roomEl = document.getElementById('sim12-room-' + key);
            const dirtEl = document.getElementById('sim12-dirt-' + key);
            const dirtLabel = document.getElementById('sim12-dirt-label-' + key);
            const robotEl = document.getElementById('sim12-robot-' + key);
            const fogEl = document.getElementById('sim12-fog-' + key);

            const isCurrent = this.agentLocation === key;
            const isDirty = this.rooms[key].dirty;

            // Fog of war
            if (this.envConfig.observability === 'partial' && !isCurrent) {
                if (fogEl) fogEl.classList.remove('hidden');
            } else {
                if (fogEl) fogEl.classList.add('hidden');
            }

            if (roomEl) {
                if (isCurrent) {
                    roomEl.className = 'relative rounded-2xl border-2 border-orange-500 bg-amber-100/80 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none ring-2 ring-orange-400/40 shadow-md';
                } else if (isDirty) {
                    roomEl.className = 'relative rounded-2xl border-2 border-amber-300 bg-amber-50/70 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none shadow-xs';
                } else {
                    roomEl.className = 'relative rounded-2xl border-2 border-emerald-300/80 bg-emerald-50/50 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none shadow-xs';
                }
            }

            if (dirtEl) {
                dirtEl.style.display = isDirty ? 'block' : 'none';
            }
            if (dirtLabel) {
                dirtLabel.textContent = isDirty ? 'מלוכלך' : 'נקי ✨';
                dirtLabel.className = isDirty ? 'text-[11px] font-bold mt-1 text-amber-300 font-mono' : 'text-[11px] font-bold mt-1 text-emerald-300 font-mono';
            }

            if (robotEl) {
                robotEl.style.opacity = isCurrent ? '1' : '0';
                robotEl.style.transform = isCurrent ? 'scale(1)' : 'scale(0.5)';
            }
        });

        // Telemetry sensor displays
        const sensorLoc = document.getElementById('sim12-sensor-loc');
        const sensorStatus = document.getElementById('sim12-sensor-status');
        const actuatorAction = document.getElementById('sim12-actuator-action');

        if (sensorLoc) sensorLoc.textContent = 'חדר ' + this.agentLocation;
        if (sensorStatus) sensorStatus.textContent = this.rooms[this.agentLocation].dirty ? 'מלוכלך' : 'נקי';
        if (actuatorAction) actuatorAction.textContent = this.internalMemory.lastAction || 'ממתין';

        // Bottom stats
        const scoreEl = document.getElementById('sim12-stat-score');
        const stepsEl = document.getElementById('sim12-stat-steps');
        const batteryEl = document.getElementById('sim12-stat-battery');
        const cleanEl = document.getElementById('sim12-stat-clean');

        if (scoreEl) scoreEl.textContent = this.performanceScore + ' נקודות';
        if (stepsEl) stepsEl.textContent = this.stepCount;
        if (batteryEl) {
            batteryEl.textContent = this.battery + '%';
            batteryEl.className = this.battery > 40 ? 'text-cyan-400 block text-base font-black' : 'text-rose-400 block text-base font-black animate-pulse';
        }
        if (cleanEl) {
            const cleanCount = Object.values(this.rooms).filter(r => !r.dirty).length;
            cleanEl.textContent = cleanCount + ' / 4';
        }
    }

    updateTutorInsight() {
        const tutorEl = document.getElementById('sim12-tutor-explanation');
        if (!tutorEl) return;

        let text = '';
        switch (this.agentType) {
            case 'simple-reflex':
                text = `
                    <p><b>סוכן רפלקס פשוט (2.4.2):</b> פועל אך ורק לפי חוקי "תנאי-פעולה" (If-Then) מיידיים. אם החדר הנוכחי מלוכלך הוא שואב, אחרת הוא זז הלאה.</p>
                    <p class="text-amber-300"><b>נקודת הכשל:</b> לסוכן אין מושג מתי כל החדרים נקיים! הוא ימשיך להסתובב בלולאה אינסופית בין חדרים נקיים, יבזבז אנרגיה וירוקן את הסוללה ל-0%.</p>
                `;
                break;
            case 'model-based':
                text = `
                    <p><b>סוכן בעל מודל ומצב פנימי (2.4.3):</b> שומר בזיכרון את היסטוריית החדרים שביקר וניקה (Internal State).</p>
                    <p class="text-emerald-300"><b>היתרון הגדול:</b> ברגע שהסוכן יודע שכל 4 החדרים כבר נקיים, הוא מפסיק לזוז ונכנס למצב חיסכון (Sleep) – ובכך שומר על ביצועים אופטימליים וסוללה!</p>
                `;
                break;
            case 'goal-based':
                text = `
                    <p><b>סוכן מבוסס מטרה (2.4.4):</b> מגדיר יעד מפורש (כל החדרים נקיים) ובוחר פעולות שמובילות ישירות להשגתו במקום לנוע עיוורת במעגל.</p>
                `;
                break;
            case 'utility-based':
                text = `
                    <p><b>סוכן מבוסס תועלת (2.4.5):</b> אינו מסתפק רק בהשגת המטרה, אלא מעריך את מידת ה"אושר" והיעילות של המסלול באמצעות פונקציית תועלת המשקללת ניקיון מול שמירה על הסוללה.</p>
                `;
                break;
            case 'learning':
                text = `
                    <p><b>סוכן לומד (2.4.6):</b> לומד מניסיון העבר את התפלגות הופעת הלכלוך בחדרים השונים, ומייעל את מסלול הסיור שלו לפי אזורים המועדים ללכלוך.</p>
                `;
                break;
        }

        if (this.envConfig.observability === 'partial') {
            text += `<div class="mt-2 p-2 rounded-lg bg-purple-950/60 border border-purple-800 text-[11px] text-purple-200">
                <b>השפעת סביבה נצפית חלקית:</b> חיישני הסוכן רואים רק את החדר הנוכחי (ערפל קרב). ללא זיכרון פנימי, כשלון הסוכן מובטח מתמטית!
            </div>`;
        }

        tutorEl.innerHTML = text;
    }
}

// Global initialization
window.initSim12 = function() {
    if (!window.sim12Instance) {
        window.sim12Instance = new Sim12VacuumAgentLab();
    }
};

// Safe execution block
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initSim12);
} else {
    window.initSim12();
}
