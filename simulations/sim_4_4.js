/**
 * 20551 - מבוא לבינה מלאכותית | פרק 4: חיפוש יריבותי ו-CSP
 * סימולציה 4.4: מעבדת מפת אוסטרליה, גרף אילוצים וטרנספורמציית Dual Graph
 * ---------------------------------------------------------------------
 * מדמה:
 * 1. צביעת מפת אוסטרליה (Map Coloring) עם בדיקת אילוצים בינאריים בזמן אמת (WA, NT, SA, Q, NSW, V, T)
 * 2. זיהוי טסמניה כרכיב קשיר עצמאי (Independent Component)
 * 3. סימולטור אינטראקטיבי של טרנספורמציית Dual Graph ו-Hidden Variable
 */

window.initSim4_4 = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let activeTab = 'map'; // 'map' or 'transform'
    let selectedColor = 'red'; // 'red', 'green', 'blue'

    // Map Coloring State
    // Territories: WA, NT, SA, Q, NSW, V, T
    const ADJACENCY = {
        WA: ['NT', 'SA'],
        NT: ['WA', 'SA', 'Q'],
        SA: ['WA', 'NT', 'Q', 'NSW', 'V'],
        Q: ['NT', 'SA', 'NSW'],
        NSW: ['Q', 'SA', 'V'],
        V: ['SA', 'NSW'],
        T: [] // Tasmania is isolated!
    };

    let territoryColors = {
        WA: null,
        NT: null,
        SA: null,
        Q: null,
        NSW: null,
        V: null,
        T: null
    };

    const COLOR_HEX = {
        red: '#f43f5e',
        green: '#10b981',
        blue: '#3b82f6',
        empty: '#1e293b'
    };

    container.innerHTML = `
        <div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none" dir="rtl">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/80 pb-4">
                <div>
                    <h3 class="text-xl font-black text-white flex items-center gap-2">
                        <span class="text-2xl">🗺️</span> מעבדת מפת אוסטרליה (CSP Graph) וטרנספורמציות
                    </h3>
                    <p class="text-xs md:text-sm text-slate-400 mt-1">
                        התנסו בפתרון בעיית ה-CSP הקלאסית, זיהוי תת-בעיות מבודדות, והמרת אילוצים מסדר גבוה לרשתות בינאריות.
                    </p>
                </div>
                <!-- Tab Controls -->
                <div class="flex items-center gap-2 bg-slate-800 p-1 rounded-2xl border border-slate-700/60">
                    <button id="sim44-tab-map" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-sm">
                        צביעת מפת אוסטרליה
                    </button>
                    <button id="sim44-tab-trans" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white">
                        טרנספורמציות (Dual Graph)
                    </button>
                </div>
            </div>

            <!-- VIEW 1: MAP COLORING -->
            <div id="sim44-view-map" class="space-y-6">
                <!-- Color Palette & Controls -->
                <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 flex flex-wrap items-center justify-between gap-4">
                    <div class="flex items-center gap-2">
                        <span class="text-xs font-bold text-slate-300">בחר צבע להשמה:</span>
                        <button id="sim44-c-red" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-rose-600 text-white shadow-md flex items-center gap-1.5">
                            <span class="w-2.5 h-2.5 rounded-full bg-white"></span> אדום (Red)
                        </button>
                        <button id="sim44-c-green" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1.5">
                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> ירוק (Green)
                        </button>
                        <button id="sim44-c-blue" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1.5">
                            <span class="w-2.5 h-2.5 rounded-full bg-blue-400"></span> כחול (Blue)
                        </button>
                    </div>

                    <div class="flex items-center gap-2">
                        <button id="sim44-btn-solve" class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all">
                            פתור אוטומטית (Consistent Assignment)
                        </button>
                        <button id="sim44-btn-clear" class="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-bold transition-all">
                            נקה מפה
                        </button>
                    </div>
                </div>

                <!-- Map SVG Display -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-center">
                    <!-- SVG Map Display -->
                    <div class="lg:col-span-2 p-4 rounded-2xl bg-white border border-slate-800 flex flex-col items-center justify-center relative">
                        <div class="w-full max-w-[540px] h-[340px]">
                            <svg id="sim44-map-svg" viewBox="0 0 540 340" class="w-full h-full select-none cursor-pointer">
                                <!-- Borders and territories defined here -->
                            </svg>
                        </div>
                        <div class="text-[11px] text-slate-500 mt-2">
                            לחצו על שטח במפה כדי לצבוע אותו בצבע הנבחר.
                        </div>
                    </div>

                    <!-- Side Insights & Constraint Monitor -->
                    <div class="space-y-4">
                        <!-- Conflict Alert Box -->
                        <div id="sim44-status-box" class="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="text-xs font-bold text-slate-300">סטטוס השמה עקבית:</span>
                                <span id="sim44-stat-badge" class="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                    חוקי (0 קונפליקטים)
                                </span>
                            </div>
                            <p id="sim44-stat-desc" class="text-xs text-stone-600 font-medium leading-relaxed">
                                כל ההשמות הנוכחיות תואמות את האילוצים הבינאריים ($X_i \ne X_j$).
                            </p>
                        </div>

                        <!-- Tasmania Insight Card -->
                        <div class="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/60 space-y-2 text-xs leading-relaxed">
                            <div class="font-black text-indigo-300 flex items-center gap-1.5">
                                <span>🏝️</span>
                                <span>תובנה מרכזית: טסמניה כרכיב מבודד (Independent Component)</span>
                            </div>
                            <p class="text-slate-300">
                                שימו לב לטסמניה (T): בגרף האילוצים אין אף קשת המחברת אותה לשאר המדינות!
                                <br><br>
                                אלגוריתמי CSP מודרניים מזהים זאת ומפצלים את הבעיה: ניתן לבחור לטסמניה כל אחד מ-3 הצבעים מבלי להקצות אפילו שבריר שנייה של חיפוש יחד עם היבשת הראשית!
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- VIEW 2: DUAL GRAPH & HIDDEN VARIABLE -->
            <div id="sim44-view-trans" class="hidden space-y-6">
                <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
                    <div>
                        <span class="font-black text-cyan-400 block text-sm">המרת אילוץ טרנארי (X + Y + Z = 5) לגרף בינארי</span>
                        <span class="text-slate-300">עברו בין שתי הטכניקות המובילות וראו כיצד המשתנים והקשתות משתנים:</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <button id="sim44-btn-dual" class="px-3.5 py-1.5 rounded-xl font-bold bg-blue-600 text-white shadow-sm">
                            Dual Graph (גרף דואלי)
                        </button>
                        <button id="sim44-btn-hidden" class="px-3.5 py-1.5 rounded-xl font-bold bg-slate-700 text-slate-300 hover:text-white">
                            Hidden Variable (משתנה חסוי)
                        </button>
                    </div>
                </div>

                <!-- Dual vs Hidden Diagram -->
                <div class="p-6 rounded-2xl bg-white border border-slate-800 space-y-4">
                    <div id="sim44-trans-svg-wrap" class="w-full h-64 flex items-center justify-center">
                        <svg id="sim44-trans-svg" viewBox="0 0 640 240" class="w-full h-full select-none"></svg>
                    </div>
                    <div id="sim44-trans-explanation" class="p-4 rounded-xl bg-white/85 border border-amber-200/80 shadow-xs text-xs text-slate-300 leading-relaxed">
                        טוען הסבר טרנספורמציה...
                    </div>
                </div>
            </div>
        </div>
    `;

    // References
    const tabMap = document.getElementById('sim44-tab-map');
    const tabTrans = document.getElementById('sim44-tab-trans');
    const viewMap = document.getElementById('sim44-view-map');
    const viewTrans = document.getElementById('sim44-view-trans');

    const cRed = document.getElementById('sim44-c-red');
    const cGreen = document.getElementById('sim44-c-green');
    const cBlue = document.getElementById('sim44-c-blue');
    const btnSolve = document.getElementById('sim44-btn-solve');
    const btnClear = document.getElementById('sim44-btn-clear');
    const mapSvg = document.getElementById('sim44-map-svg');

    const statBadge = document.getElementById('sim44-stat-badge');
    const statDesc = document.getElementById('sim44-stat-desc');

    const btnDual = document.getElementById('sim44-btn-dual');
    const btnHidden = document.getElementById('sim44-btn-hidden');
    const transSvg = document.getElementById('sim44-trans-svg');
    const transExp = document.getElementById('sim44-trans-explanation');

    // Tab Switching
    tabMap.addEventListener('click', () => {
        activeTab = 'map';
        tabMap.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-sm";
        tabTrans.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white";
        viewMap.classList.remove('hidden');
        viewTrans.classList.add('hidden');
    });

    tabTrans.addEventListener('click', () => {
        activeTab = 'trans';
        tabTrans.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-sm";
        tabMap.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white";
        viewTrans.classList.remove('hidden');
        viewMap.classList.add('hidden');
        renderTransformation('dual');
    });

    // Color Selector
    cRed.addEventListener('click', () => selectColor('red'));
    cGreen.addEventListener('click', () => selectColor('green'));
    cBlue.addEventListener('click', () => selectColor('blue'));

    function selectColor(c) {
        selectedColor = c;
        cRed.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1.5";
        cGreen.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1.5";
        cBlue.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1.5";

        if (c === 'red') cRed.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-rose-600 text-white shadow-md flex items-center gap-1.5";
        if (c === 'green') cGreen.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-emerald-600 text-white shadow-md flex items-center gap-1.5";
        if (c === 'blue') cBlue.className = "px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-blue-600 text-white shadow-md flex items-center gap-1.5";
    }

    // Geometry of Australia's 7 territories (Schematic Map)
    const TERRITORIES = {
        WA: { path: "M 20,40 L 160,40 L 160,260 L 20,260 Z", textX: 85, textY: 155, name: "WA" },
        NT: { path: "M 160,40 L 300,40 L 300,160 L 160,160 Z", textX: 230, textY: 105, name: "NT" },
        SA: { path: "M 160,160 L 300,160 L 300,260 L 160,260 Z", textX: 230, textY: 215, name: "SA" },
        Q:  { path: "M 300,40 L 440,40 L 440,160 L 300,160 Z", textX: 370, textY: 105, name: "Q" },
        NSW:{ path: "M 300,160 L 440,160 L 440,230 L 300,230 Z", textX: 370, textY: 198, name: "NSW" },
        V:  { path: "M 300,230 L 440,230 L 440,280 L 300,280 Z", textX: 370, textY: 260, name: "V" },
        T:  { path: "M 350,300 L 400,300 L 400,335 L 350,335 Z", textX: 375, textY: 322, name: "T" }
    };

    function renderMap() {
        let svg = '';
        const conflicts = checkConflicts();

        for (let key in TERRITORIES) {
            const t = TERRITORIES[key];
            const color = territoryColors[key];
            const hasConflict = conflicts.some(c => c.includes(key));

            let fillColor = color ? COLOR_HEX[color] : COLOR_HEX.empty;
            let strokeColor = hasConflict ? '#f43f5e' : '#475569';
            let strokeWidth = hasConflict ? '4' : '2';

            svg += `<path id="terr-${key}" d="${t.path}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" class="transition-all hover:opacity-90" />`;
            svg += `<text x="${t.textX}" y="${t.textY}" fill="#ffffff" font-size="14" font-weight="black" text-anchor="middle" pointer-events="none">${t.name}</text>`;
        }

        // Draw isolated badge on Tasmania
        svg += `<circle cx="420" cy="318" r="6" fill="#818cf8" />`;
        svg += `<text x="432" y="322" fill="#818cf8" font-size="10" font-weight="bold">אי מבודד</text>`;

        mapSvg.innerHTML = svg;

        // Re-attach listeners to paths
        for (let key in TERRITORIES) {
            const el = document.getElementById(`terr-${key}`);
            if (el) {
                el.addEventListener('click', () => {
                    territoryColors[key] = selectedColor;
                    renderMap();
                    updateStatus();
                });
            }
        }
    }

    function checkConflicts() {
        const list = [];
        for (let u in ADJACENCY) {
            const neighbors = ADJACENCY[u];
            for (let v of neighbors) {
                if (territoryColors[u] && territoryColors[v] && territoryColors[u] === territoryColors[v]) {
                    const pair = [u, v].sort().join('-');
                    if (!list.includes(pair)) list.push(pair);
                }
            }
        }
        return list;
    }

    function updateStatus() {
        const conflicts = checkConflicts();
        const unassigned = Object.values(territoryColors).filter(c => c === null).length;

        if (conflicts.length > 0) {
            statBadge.className = "px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/30";
            statBadge.textContent = `קונפליקט! (${conflicts.length} הפרות)`;
            statDesc.innerHTML = `<span class="text-rose-400 font-bold">הפרת אילוץ שכנים:</span> שטחים גובלים נצבעו באותו צבע: ${conflicts.join(', ')}!`;
        } else if (unassigned === 0) {
            statBadge.className = "px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
            statBadge.textContent = "פתרון שלם ועקבי! 🎉";
            statDesc.innerHTML = `<span class="text-emerald-400 font-bold">כל הכבוד!</span> כל 7 המשתנים קיבלו השמה חוקית מבלי להפר אף אילוץ בינארי.`;
        } else {
            statBadge.className = "px-2.5 py-0.5 rounded-full text-[11px] font-black bg-blue-500/20 text-blue-300 border border-blue-500/30";
            statBadge.textContent = `השמה חלקית (${7 - unassigned}/7)`;
            statDesc.textContent = `אין קונפליקטים עד כה. נותרו ${unassigned} שטחים לצביעה.`;
        }
    }

    btnSolve.addEventListener('click', () => {
        territoryColors = {
            WA: 'red',
            NT: 'green',
            SA: 'blue',
            Q: 'red',
            NSW: 'green',
            V: 'red',
            T: 'green'
        };
        renderMap();
        updateStatus();
    });

    btnClear.addEventListener('click', () => {
        for (let k in territoryColors) territoryColors[k] = null;
        renderMap();
        updateStatus();
    });

    // ----------------- DUAL GRAPH & HIDDEN VARIABLE RENDER -----------------
    let currentTransformMode = 'dual';

    btnDual.addEventListener('click', () => {
        currentTransformMode = 'dual';
        btnDual.className = "px-3.5 py-1.5 rounded-xl font-bold bg-blue-600 text-white shadow-sm";
        btnHidden.className = "px-3.5 py-1.5 rounded-xl font-bold bg-slate-700 text-slate-300 hover:text-white";
        renderTransformation('dual');
    });

    btnHidden.addEventListener('click', () => {
        currentTransformMode = 'hidden';
        btnHidden.className = "px-3.5 py-1.5 rounded-xl font-bold bg-blue-600 text-white shadow-sm";
        btnDual.className = "px-3.5 py-1.5 rounded-xl font-bold bg-slate-700 text-slate-300 hover:text-white";
        renderTransformation('hidden');
    });

    function renderTransformation(mode) {
        let svg = '';
        if (mode === 'dual') {
            // Dual Graph representation of 2 ternary constraints:
            // C1: X+Y+Z=5, C2: Z+W+V=6
            // The constraints become new nodes C1 and C2, with an edge between them because they share variable Z!
            svg = `
                <!-- Constraint Nodes (Variables in Dual Graph) -->
                <line x1="200" y1="120" x2="440" y2="120" stroke="#38bdf8" stroke-width="3" />
                <text x="320" y="110" fill="#38bdf8" font-size="12" font-weight="bold" text-anchor="middle">משתנה משותף: Z (אילוץ בינארי)</text>

                <!-- C1 Box -->
                <rect x="100" y="70" width="160" height="100" rx="16" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2.5" />
                <text x="180" y="105" fill="#ffffff" font-size="14" font-weight="black" text-anchor="middle">משתנה C1</text>
                <text x="180" y="125" fill="#93c5fd" font-size="11" text-anchor="middle">אילוץ: X + Y + Z = 5</text>
                <text x="180" y="145" fill="#cbd5e1" font-size="10" font-family="monospace" text-anchor="middle">Domain: {(1,2,2), (2,1,2)...}</text>

                <!-- C2 Box -->
                <rect x="380" y="70" width="160" height="100" rx="16" fill="#431407" stroke="#fb923c" stroke-width="2.5" />
                <text x="460" y="105" fill="#ffffff" font-size="14" font-weight="black" text-anchor="middle">משתנה C2</text>
                <text x="460" y="125" fill="#fdba74" font-size="11" text-anchor="middle">אילוץ: Z + W + V = 6</text>
                <text x="460" y="145" fill="#cbd5e1" font-size="10" font-family="monospace" text-anchor="middle">Domain: {(2,1,3), (2,2,2)...}</text>
            `;
            transExp.innerHTML = `
                <strong>במודל Dual Graph (גרף דואלי):</strong> האילוצים ה-n-אריים המקוריים הופכים בעצמם ל<strong>משתנים החדשים</strong> בבעיה!
                תחום הערכים שלהם מתנפח לרשימת כל הצירופים החוקיים (Tuples). קשת בינארית נמתחת ביניהם אם הם חולקים משתנה מקור משותף (בדוגמה זו: המשתנה $Z$).
            `;
        } else {
            // Hidden Variable: Central Hidden node H connected to original variables X, Y, Z
            svg = `
                <!-- Edges from Hidden Variable H to X, Y, Z -->
                <line x1="320" y1="130" x2="160" y2="60" stroke="#a855f7" stroke-width="2" stroke-dasharray="4,4" />
                <line x1="320" y1="130" x2="320" y2="40" stroke="#a855f7" stroke-width="2" stroke-dasharray="4,4" />
                <line x1="320" y1="130" x2="480" y2="60" stroke="#a855f7" stroke-width="2" stroke-dasharray="4,4" />

                <!-- Original Variable Nodes -->
                <circle cx="160" cy="60" r="24" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5" />
                <text x="160" y="65" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">X</text>

                <circle cx="320" cy="40" r="24" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5" />
                <text x="320" y="45" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">Y</text>

                <circle cx="480" cy="60" r="24" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5" />
                <text x="480" y="65" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">Z</text>

                <!-- Hidden Variable Node -->
                <rect x="240" y="140" width="160" height="70" rx="16" fill="#581c87" stroke="#c084fc" stroke-width="2.5" />
                <text x="320" y="168" fill="#ffffff" font-size="14" font-weight="black" text-anchor="middle">משתנה נסתר H</text>
                <text x="320" y="188" fill="#e9d5ff" font-size="10" text-anchor="middle">מחזיק טופלים חוקיים של (X,Y,Z)</text>
            `;
            transExp.innerHTML = `
                <strong>במודל Hidden Variable (משתנה חסוי):</strong> המשתנים המקוריים ($X, Y, Z$) נשמרים בדיוק כפי שהם!
                עבור כל אילוץ סבוך מתווסף משתנה עזר "נסתר" ($H$) שתחומו הוא אוסף הצירופים המקיימים את האילוץ, ונמתחות קשתות בינאריות ישירות בינו לבין המשתנים המקוריים.
            `;
        }
        transSvg.innerHTML = svg;
    }

    renderMap();
};
