# Comprehensive Script to apply all Chapter 3 expansions
$ErrorActionPreference = "Stop"

$file = "chapter_3.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# Backup first
Copy-Item $file "$file.bak" -Force
Write-Host "Created backup $file.bak"

# -------------------------------------------------------------
# 1. Central Minimax Theorem in Tab 5
# -------------------------------------------------------------
$anchor1 = "<!-- 2. Step-by-Step Numerical Walkthrough: 12 Leaves from Lesson -->"
$idx1 = $c.IndexOf($anchor1)
if ($idx1 -lt 0) { throw "anchor1 not found!" }

$minimaxTheoremHtml = @'
                            <!-- 1.5 The Central Minimax Theorem (Nir Adar p. 26) -->
                            <div class="theory-box p-5 md:p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 my-6 shadow-sm">
                                <div class="flex items-center gap-3 mb-3">
                                    <span class="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center font-bold text-lg border border-amber-500/30">📜</span>
                                    <div>
                                        <h4 class="text-base md:text-lg font-black text-slate-900">משפט המינימקס המרכזי והבטחת התועלת (The Central Minimax Theorem)</h4>
                                        <span class="text-xs text-amber-900/80 font-medium">סיכום ניר אדר (עמ' 26) | משפט ג'ון פון נוימן לתורת המשחקים</span>
                                    </div>
                                </div>
                                <div class="space-y-3 text-slate-700 text-xs md:text-sm leading-relaxed">
                                    <div class="p-4 rounded-xl bg-white/90 border border-amber-200 shadow-xs font-mono text-xs md:text-sm text-amber-950">
                                        $$\text{אם שחקן MAX משחק לפי אסטרטגיית מינימקס לעומק } D, \text{ אזי מובטחת לו תועלת של לפחות } M$$
                                        $$\forall \pi_{MIN}: \quad V(MAX) \ge M = Minimax(s_0, D)$$
                                    </div>
                                    <p>
                                        <strong>משמעות המשפט ופרשנות אסטרטגית מקיפה:</strong>
                                    </p>
                                    <ul class="list-disc list-inside space-y-1.5 mr-2 text-slate-700">
                                        <li><strong>חסינות מוחלטת ללא תלות באסטרטגיית היריב:</strong> ההבטחה לתועלת $M$ (ערך המינימקס של מצב ההתחלה) מתקיימת <em>ללא תלות באסטרטגיה שיבחר היריב MIN</em>! היריב אינו מסוגל בשום תרחיש להוריד את התועלת של MAX מתחת ל-$M$.</li>
                                        <li><strong>יריב רציונלי ואופטימלי:</strong> אם היריב MIN משחק ללא רבב ומממש את המהלכים הממזערים ביותר בכל צעד, המשחק יסתיים בתועלת של <strong>בדיוק $M$</strong>.</li>
                                        <li><strong>יריב שוגה או תת-אופטימלי:</strong> אם היריב MIN שוגה או בוחר מהלך פחות מאידיאלי, התועלת שתתקבל עבור MAX <strong>רק תעלה מעבר ל-$M$ ($V > M$)</strong>! שגיאות היריב לעולם אינן פוגעות ב-MAX כשהוא משחק מינימקס.</li>
                                        <li><strong>עקרון המשחק הבטוח ביותר (Worst-Case Guarantee / Maximin):</strong> אלגוריתם מינימקס אינו מהמר ואינו מסתמך על "מזל" או קריאת מחשבות. הוא מתוכנן מול תרחיש היריב המסוכן ביותר (Pessimistic Worst-Case), ולכן מספק רשת ביטחון מתמטית מוחלטת.</li>
                                    </ul>
                                </div>
                            </div>

                        
'@

$c = $c.Substring(0, $idx1) + $minimaxTheoremHtml + $c.Substring($idx1)
Write-Host "Injected Central Minimax Theorem!"

# -------------------------------------------------------------
# 2. Move Ordering Impact & Heuristics in Tab 6 Section 2
# -------------------------------------------------------------
$anchor2_start = "<!-- 2. Move Ordering Impact -->"
$anchor2_end = "<!-- 3. Resource-Limited Search and Real World Engineering -->"
$idx2_s = $c.IndexOf($anchor2_start)
$idx2_e = $c.IndexOf($anchor2_end)
if ($idx2_s -lt 0 -or $idx2_e -lt 0) { throw "anchor2 not found!" }

$newSec2 = @'
<!-- 2. Move Ordering Impact -->
                        <div class="pt-6 border-t border-slate-200">
                            <div class="flex items-center justify-between mb-3">
                                <h3 class="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                                    <span>⚡</span>
                                    <span>2. השפעת סדר פתיחת הבנים (Move Ordering): מכפיל העומק וגורם הסיעוף האפקטיבי</span>
                                </h3>
                                <span
                                    class="px-3 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-800 border border-purple-200 font-mono">$O(b^{d/2})$</span>
                            </div>

                            <p class="text-slate-700 leading-relaxed text-sm md:text-base mb-4">
                                יעילות הגיזום תלויה באופן דרמטי בסדר שבו אנו סורקים את מהלכי הבנים בכל צומת:
                            </p>

                            <!-- Perfect vs Worst Ordering Comparison -->
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-5 my-6">
                                <div class="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                                    <div class="flex items-center justify-between">
                                        <h4 class="font-black text-emerald-950 text-sm">סדר אופטימלי (Perfect Ordering)
                                        </h4>
                                        <span
                                            class="text-xs font-mono font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">$O(b^{d/2})$</span>
                                    </div>
                                    <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                                        בצמתי MAX אנו בודקים קודם את המהלכים הטובים ביותר ל-MAX, ובצמתי MIN אנו בודקים
                                        קודם את המהלכים הטובים ביותר ל-MIN.
                                        <br>
                                        <strong>התוצאה:</strong> החסמים מתהדקים בשיא המהירות, ורוב הענפים המיותרים
                                        נגזמים מיד. סיבוכיות הזמן יורדת בחצי במעריך!
                                        <br>
                                        💡 <strong>המשמעות המעשית:</strong> המחשב מסוגל לחקור <strong>עמוק פי
                                            שניים</strong> באותו תקציב זמן ריצה! (למשל, עומק 12 במקום עומק 6 בשחמט!).
                                    </p>
                                </div>

                                <div class="p-5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2">
                                    <div class="flex items-center justify-between">
                                        <h4 class="font-black text-rose-950 text-sm">סדר גרוע ביותר (Worst Ordering)
                                        </h4>
                                        <span
                                            class="text-xs font-mono font-bold text-rose-800 bg-white px-2 py-0.5 rounded border border-rose-200">$O(b^d)$</span>
                                    </div>
                                    <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                                        אנו בודקים תמיד את המהלכים הגרועים ביותר תחילה.
                                        <br>
                                        <strong>התוצאה:</strong> תנאי הגיזום לעולם אינם מתקיימים! האלגוריתם נאלץ לסרוק
                                        את כל העלים בעץ המשחק, בדיוק כמו מינימקס נאיבי ללא שום חיסכון.
                                    </p>
                                </div>
                            </div>

                            <!-- Mathematical Derivation Box (Nir Adar pp. 28-29) -->
                            <div class="theory-box p-5 rounded-2xl bg-slate-50 border border-slate-200 my-6 space-y-3">
                                <h4 class="text-sm md:text-base font-black text-slate-900 flex items-center gap-2">
                                    <span>📐</span>
                                    <span>הניתוח המתמטי של מספר העלים וגורם הסיעוף האפקטיבי (ניר אדר עמ' 28-29)</span>
                                </h4>
                                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                                    <div class="p-3 bg-white rounded-xl border border-emerald-300 space-y-1">
                                        <span class="text-emerald-900 font-bold block">1. סדר בנים אידיאלי</span>
                                        <div class="text-slate-800 text-xs">
                                            $$N_{leaves} = b^{\lceil d/2 \rceil} + b^{\lfloor d/2 \rfloor} - 1 \approx 2 \cdot b^{d/2}$$
                                            $$b_{eff} = \sqrt{b}, \quad O(b^{d/2})$$
                                        </div>
                                        <span class="text-[11px] text-slate-500 font-sans block">במקום $b$ בנים, כאילו לכל צומת יש רק $\sqrt{b}$ בנים!</span>
                                    </div>
                                    <div class="p-3 bg-white rounded-xl border border-amber-300 space-y-1">
                                        <span class="text-amber-900 font-bold block">2. סדר בנים אקראי (ממוצע)</span>
                                        <div class="text-slate-800 text-xs">
                                            $$O\left( \left(\frac{b}{\ln b}\right)^d \right)$$
                                            $$b_{eff} \approx \frac{b}{\ln b}$$
                                        </div>
                                        <span class="text-[11px] text-slate-500 font-sans block">שיפור משמעותי גם ללא יוריסטיקה מושלמת.</span>
                                    </div>
                                    <div class="p-3 bg-white rounded-xl border border-rose-300 space-y-1">
                                        <span class="text-rose-900 font-bold block">3. סדר בנים גרוע ביותר</span>
                                        <div class="text-slate-800 text-xs">
                                            $$N_{leaves} = b^d$$
                                            $$b_{eff} = b, \quad O(b^d)$$
                                        </div>
                                        <span class="text-[11px] text-slate-500 font-sans block">אין שום גיזום, שקול למינימקס מלא.</span>
                                    </div>
                                </div>
                                <div class="p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-amber-950 font-sans leading-relaxed">
                                    <strong>המחשה מספרית לשחמט ($b \approx 35, d = 10$):</strong><br>
                                    • במינימקס מלא נדרש לחשב $35^{10} \approx 2.75 \times 10^{15}$ צמתים.<br>
                                    • באלפא-בטא אידיאלי גורם הסיעוף צונח ל-$\sqrt{35} \approx 5.91$, ומספר העלים הצפוי הוא רק $2 \cdot 35^5 \approx 105,000,000$ צמתים – <strong>חיסכון בלתי נתפס של פי $26,000,000$ בזמן הריצה!</strong>
                                </div>
                            </div>

                            <!-- Practical Move Ordering Heuristics for Board Games -->
                            <div class="concept-box p-5 rounded-2xl bg-white border border-blue-200/80 my-6 space-y-3">
                                <h4 class="text-sm md:text-base font-black text-blue-950 flex items-center gap-2">
                                    <span>🎯</span>
                                    <span>חמש היוריסטיקות מעשיות לסידור מסעים במשחקי לוח (Move Ordering Hierarchy)</span>
                                </h4>
                                <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                                    בפועל אין לנו "אורקל" שיודע מראש איזה מהלך הוא הטוב ביותר. לכן מנועי שחמט ודמקה מתקדמים משתמשים בהיררכיית עדיפויות יוריסטית:
                                </p>
                                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">1. לכידות כלים (MVV-LVA)</strong>
                                        <p class="text-slate-600 leading-relaxed">
                                            <em>Most Valuable Victim - Least Valuable Attacker</em>: מכה של כלי בעל ערך גבוה עם כלי זול (למשל רגלי מכה מלכה) נבדקת ראשונה, לפני הכאת רגלי עם צריח.
                                        </p>
                                    </div>
                                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">2. שח ואיומים טקטיים ישירים</strong>
                                        <p class="text-slate-600 leading-relaxed">
                                            מהלכי שח כופים על היריב תגובות מוגבלות מאוד, ולכן מצמצמים את ענפי התגובה ומאיצים חיתוכי אלפא וביתא חדים.
                                        </p>
                                    </div>
                                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">3. טבלאות טרנספוזיציה (TT)</strong>
                                        <p class="text-slate-600 leading-relaxed">
                                            מטמון (Hash Table) הזוכר עמדות שכבר נותחו בענף קודם. אם העמדה נראתה, המהלך הטוב ביותר שנרשם נבדק ראשון מיד.
                                        </p>
                                    </div>
                                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">4. היוריסטיקת מהלכי רוצח (Killer Move)</strong>
                                        <p class="text-slate-600 leading-relaxed">
                                            מהלך שקט (לא לכידה) שגרם לגיזום ביתא בעומק $d$ בענף שכן זוכה לעדיפות בדיקה ראשונה בכל שאר הצמתים באותו עומק.
                                        </p>
                                    </div>
                                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">5. היוריסטיקת היסטוריה (History Heuristic)</strong>
                                        <p class="text-slate-600 leading-relaxed">
                                            שמירת מונה הצלחות לכל צמד משבצות $(from, to)$. מהלכים שיצרו גיזומים תכופים בכל רחבי העץ נבדקים מוקדם.
                                        </p>
                                    </div>
                                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">6. העמקה איטרטיבית (Iterative Deepening)</strong>
                                        <p class="text-slate-600 leading-relaxed">
                                            הרצת חיפוש לעומק $1, 2, 3 \dots$ תוך שימוש בסדר המהלכים המנצח של איטרציה $k-1$ כסדר הבדיקה הראשי של איטרציה $k$.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        
'@

$c = $c.Substring(0, $idx2_s) + $newSec2 + $c.Substring($idx2_e)
Write-Host "Updated Move Ordering Section with Math and Heuristics!"

# -------------------------------------------------------------
# 3. The Horizon Effect & Quiescence Search in Tab 6 Section 3
# -------------------------------------------------------------
$anchor3_start = "<!-- Horizon Effect & Quiescence Search -->"
$idx3_s = $c.IndexOf($anchor3_start)
if ($idx3_s -lt 0) { throw "anchor3_start not found!" }
$idx3_p = $c.IndexOf("</p>", $idx3_s)
$idx3_end_div = $c.IndexOf("</div>", $idx3_p) + 6

$newHorizon = @'
<!-- Horizon Effect & Quiescence Search -->
                                <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 to-rose-50/70 border border-amber-200 space-y-4 shadow-sm">
                                    <div class="flex items-center gap-2">
                                        <span class="text-xl">🦤</span>
                                        <strong class="text-sm md:text-base font-black text-amber-950 block">ב. אפקט האופק ("תופעת בת-היענה" - The Horizon Effect) וחיפוש השקט (Quiescence Search)</strong>
                                    </div>

                                    <div class="space-y-3 text-xs md:text-sm text-slate-700 leading-relaxed">
                                        <div class="p-3.5 bg-white rounded-xl border border-rose-200 text-rose-950 space-y-1.5">
                                            <strong class="text-rose-900 font-bold block text-sm">תופעת בת-היענה (The Ostrich Effect):</strong>
                                            <p>
                                                בת-היענה טומנת ראשה בחול מתוך אשליית שווא שאם אינה רואה את הסכנה – הסכנה אינה קיימת!
                                                באופן דומה, כאשר אסון טקטי בלתי-נמנע (כגון לכידת מלכה על ידי היריב) עומד להתרחש בדיוק צעד אחד מעבר לעומק החיתוך $D$ ($d = D+1$), אלגוריתם חיתוך עיוור אינו "רואה" את האסון.
                                            </p>
                                            <p class="font-semibold text-rose-900">
                                                <strong>מלכודת מהלכי ההשהיה:</strong> האלגוריתם מגלה שאם יבצע מהלכי סרק חסרי ערך – כגון מתן סדרת שחים חסרי תוחלת או הקרבת רגלים ופרשים – הוא יכול <em>לדחות</em> את לכידת המלכה אל מעבר לאופק החיתוך (לעומק $D+2$). כתוצאה מכך, בעומק $D$ המלכה עדיין על הלוח, והאלגוריתם "שמח" ובוחר במסלול ההרסני שבו בזבז את כל כליו, במקום להשלים עם לכידת המלכה מוקדם ולשמור על שאר צבאו!
                                            </p>
                                        </div>

                                        <div class="p-3.5 bg-white rounded-xl border border-emerald-200 text-emerald-950 space-y-1.5">
                                            <strong class="text-emerald-900 font-bold block text-sm">הפתרון: חיפוש השקט (Waiting for Quiescence / Quiescence Search):</strong>
                                            <p>
                                                במקום לחתוך את העץ באופן נוקשה ושרירותי בעומק $D$, האלגוריתם בודק האם המצב בעומק $D$ הוא <strong>מצב סוער (Turbulent State)</strong> – למשל: קיים שח פעיל, כלי יקר מאוים, או בעיצומה של החלפת כלים (שרשרת לכידות).
                                            </p>
                                            <ul class="list-disc list-inside space-y-1 mr-2 text-slate-700">
                                                <li>אם המצב אינו שקט ($\text{Quiescent}(s) = \text{False}$), האלגוריתם <strong>מרחיב באופן דינמי את עומק החיפוש</strong>.</li>
                                                <li>במהלך חיפוש השקט נחקרים <em>אך ורק מהלכים טקטיים</em> (לכידות כלים ושחים), ללא הרחבת מהלכים עיוורים.</li>
                                                <li>רק כאשר מגיעים ל<strong>מצב שקט ויציב</strong> שבו אין לכידות פעילות, מופעלת פונקציית ההערכה היוריסטית $h(s)$ ומחזירה ציון אמין המשקף שיווי משקל אמיתי על הלוח.</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
'@

$c = $c.Substring(0, $idx3_s) + $newHorizon + $c.Substring($idx3_end_div)
Write-Host "Updated Horizon Effect and Quiescence Search!"

# -------------------------------------------------------------
# 4. Dvir's Complete 31-Leaf Alpha-Beta Game Tree Trace in Tab 6 Section 4
# -------------------------------------------------------------
$anchor4 = "<!-- Live Simulation 3.5 Embed Container -->"
$idx4 = $c.IndexOf($anchor4)
if ($idx4 -lt 0) { throw "anchor4 not found!" }

$dvirExerciseHtml = @'
                    <!-- 4. Comprehensive Exam Problem: Complete 31-Leaf Alpha-Beta Tree Trace (Dvir Lesson 4) -->
                    <div class="my-10 pt-8 border-t-2 border-slate-200">
                        <div class="flex items-center gap-3 mb-4">
                            <span class="px-3 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-800 border border-purple-300">תרגיל מופת מהמבחן</span>
                            <span class="text-xs text-slate-500 font-bold">סיכום שיעורי דביר (שיעור 4) | מעקב חישוב אלפא-בטא מלא</span>
                        </div>
                        <h3 class="text-2xl font-black text-slate-900 mb-4 tracking-tight flex items-center gap-2">
                            <span>🌳</span>
                            <span>מעקב שלב-אחר-שלב: עץ משחק שלם בן 31 עלים, 18 נבדקים ו-13 נגזמים</span>
                        </h3>

                        <p class="text-slate-700 leading-relaxed text-sm md:text-base mb-6">
                            נתון עץ משחק אדברסרי מלא בעומק 3.
                            השורש הוא צומת <strong>MAX (צומת A)</strong>. מ-A יוצאים 3 ענפים לצמתי <strong>MIN (צמתים B, C, D)</strong>.
                            מתחת לכל צומת MIN נמצאים צמתי <strong>MAX</strong>, ומתחתם עלי תועלת סופיים.
                            בסך הכל, עץ המשחק השלם מכיל <strong>31 עלי תועלת</strong> (משמאל לימין).
                            <br>
                            אלגוריתם גיזום אלפא-בטא סורק את העץ בסדר <strong>עומק משמאל לימין (DFS)</strong>, תוך עדכון חסמי $[\alpha, \beta]$.
                            בסיום הסריקה, <strong>נבדקים בדיוק 18 עלים ונחתכים 13 עלים</strong> באמצעות 4 אירועי גיזום (2 גיזומי אלפא ו-2 גיזומי ביתא)!
                        </p>

                        <!-- High-Level Statistics Cards -->
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6 font-mono text-center">
                            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 shadow-xs">
                                <span class="text-xs text-slate-500 font-sans block mb-1">סה"כ עלים בעץ מלא</span>
                                <span class="text-2xl font-black text-slate-800">31</span>
                            </div>
                            <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 shadow-xs">
                                <span class="text-xs text-emerald-800 font-sans block mb-1">עלים שנבדקו בפועל</span>
                                <span class="text-2xl font-black text-emerald-900">18</span>
                                <span class="text-[10px] text-emerald-700 font-sans block">(58% מהעץ)</span>
                            </div>
                            <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 shadow-xs">
                                <span class="text-xs text-rose-800 font-sans block mb-1">עלים שנחתכו (נגזמו)</span>
                                <span class="text-2xl font-black text-rose-900">13</span>
                                <span class="text-[10px] text-rose-700 font-sans block">(42% חיסכון!)</span>
                            </div>
                            <div class="p-4 rounded-2xl bg-blue-50 border border-blue-200 shadow-xs">
                                <span class="text-xs text-blue-800 font-sans block mb-1">ערך המינימקס בשורש A</span>
                                <span class="text-2xl font-black text-blue-900">V = 6</span>
                                <span class="text-[10px] text-blue-700 font-sans block">ענף נבחר: B</span>
                            </div>
                        </div>

                        <!-- Topological Tree Layout Visualizer -->
                        <div class="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 my-8 shadow-xl overflow-x-auto">
                            <div class="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                                <span class="font-extrabold text-sm text-emerald-400">שרטוט טופולוגי: מבנה עץ המשחק ומוקדי הגיזום</span>
                                <span class="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded font-mono font-bold">3 Branches: B (Left), C (Center), D (Right)</span>
                            </div>

                            <!-- Visual ASCII/Box Layout -->
                            <div class="min-w-[700px] space-y-6 text-center font-mono text-xs">
                                <!-- Root A -->
                                <div class="inline-block p-3 rounded-2xl bg-blue-600 text-white font-black text-sm border-2 border-blue-400 shadow-lg">
                                    [MAX] שורש A: [α = 6, β = +∞] ⟵ מקבל ערך 6 מענף B
                                </div>

                                <!-- Level 1: MIN Nodes B, C, D -->
                                <div class="grid grid-cols-3 gap-6 pt-2">
                                    <!-- Branch B -->
                                    <div class="p-4 rounded-2xl bg-slate-800/90 border border-blue-500/50 space-y-2">
                                        <div class="font-bold text-sky-400 text-sm">[MIN] צומת B: β = 6</div>
                                        <div class="text-slate-300 text-[11px]">בנים: MAX1, MAX2</div>
                                        <div class="p-2 bg-slate-900/80 rounded-xl border border-slate-700 text-left text-[11px] space-y-1">
                                            <div>• MAX1: עלים [5, 6, 2] ⟹ v = 6</div>
                                            <div>• MAX2: עלים [7, 4, 8, 3] ⟹ עלה ראשון 7 $\ge \beta=6$</div>
                                            <div class="text-rose-400 font-bold">✂️ גיזום ביתא! נחתכים 3 עלים: [4, 8, 3]</div>
                                        </div>
                                        <div class="text-emerald-400 text-[11px] font-bold">נבדקו: 4 | נגזמו: 3</div>
                                    </div>

                                    <!-- Branch C -->
                                    <div class="p-4 rounded-2xl bg-slate-800/90 border border-amber-500/50 space-y-2">
                                        <div class="font-bold text-amber-400 text-sm">[MIN] צומת C: α = 6</div>
                                        <div class="text-slate-300 text-[11px]">בנים: MAX3, MAX4, MAX5</div>
                                        <div class="p-2 bg-slate-900/80 rounded-xl border border-slate-700 text-left text-[11px] space-y-1">
                                            <div>• MAX3: עלים [3, 4, 1, 2] ⟹ v = 4</div>
                                            <div>• מכיוון ש-v = 4 $\le \alpha = 6$:</div>
                                            <div class="text-rose-400 font-bold">✂️ גיזום אלפא! נחתכים ענפי MAX4 ו-MAX5</div>
                                            <div class="text-slate-400 text-[10px]">נחתכים 6 עלים של MAX4 ו-MAX5</div>
                                        </div>
                                        <div class="text-emerald-400 text-[11px] font-bold">נבדקו: 4 | נגזמו: 6</div>
                                    </div>

                                    <!-- Branch D -->
                                    <div class="p-4 rounded-2xl bg-slate-800/90 border border-purple-500/50 space-y-2">
                                        <div class="font-bold text-purple-400 text-sm">[MIN] צומת D: α = 6</div>
                                        <div class="text-slate-300 text-[11px]">בנים: MAX6, MAX7</div>
                                        <div class="p-2 bg-slate-900/80 rounded-xl border border-slate-700 text-left text-[11px] space-y-1">
                                            <div>• MAX6: עלים [2, 5, 4, 3, 1] ⟹ v = 5</div>
                                            <div>• מכיוון ש-v = 5 $\le \alpha = 6$:</div>
                                            <div class="text-rose-400 font-bold">✂️ גיזום אלפא! נחתך ענף MAX7 (4 עלים)</div>
                                            <div>• במקום 14 עלים נבדקים 10 בלבד בענף הימני</div>
                                        </div>
                                        <div class="text-emerald-400 text-[11px] font-bold">נבדקו: 10 | נגזמו: 4</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Step-by-Step Complete Trace Table -->
                        <div class="overflow-x-auto my-6">
                            <table class="w-full text-xs text-right border-collapse rounded-2xl overflow-hidden shadow-sm">
                                <thead>
                                    <tr class="bg-amber-100/90 text-stone-900 font-bold border-b border-amber-300 text-center">
                                        <th class="p-3 border border-amber-200/80 w-12">צעד</th>
                                        <th class="p-3 border border-amber-200/80 w-28">צומת / עלה</th>
                                        <th class="p-3 border border-amber-200/80 w-20">סוג צומת</th>
                                        <th class="p-3 border border-amber-200/80 w-24 font-mono">ערך מחושב</th>
                                        <th class="p-3 border border-amber-200/80 w-36 font-mono">חלון [α, β]</th>
                                        <th class="p-3 border border-amber-200/80 text-right">פעולה אלגוריתמית, עדכון חסמים וגיזום</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-200 font-sans">
                                    <tr class="bg-white">
                                        <td class="p-3 text-center font-mono font-bold text-slate-500">1-3</td>
                                        <td class="p-3 font-bold text-slate-900">MAX1 (עלים 1, 2, 3)</td>
                                        <td class="p-3 text-center"><span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[11px] font-bold">MAX</span></td>
                                        <td class="p-3 text-center font-mono font-bold text-emerald-700">v = 6</td>
                                        <td class="p-3 text-center font-mono text-slate-600">[-∞, +∞]</td>
                                        <td class="p-3 text-slate-700 leading-relaxed">נבדקים עלים 5, 6, 2. המקסימום הוא 6. ערך 6 מוחזר לצומת האב MIN ב-B.</td>
                                    </tr>
                                    <tr class="bg-slate-50/60">
                                        <td class="p-3 text-center font-mono font-bold text-slate-500">4</td>
                                        <td class="p-3 font-bold text-blue-900">עדכון צומת B</td>
                                        <td class="p-3 text-center"><span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">MIN</span></td>
                                        <td class="p-3 text-center font-mono font-bold text-amber-700">β = 6</td>
                                        <td class="p-3 text-center font-mono font-bold text-blue-800">[-∞, 6]</td>
                                        <td class="p-3 text-slate-700 leading-relaxed">צומת B מעדכן את חסם ביתא: $\beta = \min(+\infty, 6) = 6$. החלון מועבר לבן הבא MAX2.</td>
                                    </tr>
                                    <tr class="bg-rose-50/50">
                                        <td class="p-3 text-center font-mono font-bold text-rose-600">5</td>
                                        <td class="p-3 font-bold text-rose-950">MAX2 (עלה 4)</td>
                                        <td class="p-3 text-center"><span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[11px] font-bold">MAX</span></td>
                                        <td class="p-3 text-center font-mono font-bold text-rose-700">v = 7</td>
                                        <td class="p-3 text-center font-mono text-slate-600">[-∞, 6]</td>
                                        <td class="p-3 text-rose-900 font-medium leading-relaxed">
                                            <strong>אירוע גיזום 1 (Beta Cutoff):</strong> נבדק עלה ראשון בעל ערך 7. מאחר ש-$v = 7 \ge \beta = 6$, מתקיים תנאי גיזום ביתא!
                                            <span class="text-rose-700 font-bold block mt-0.5">✂️ 3 עלים נגזמים מיד ב-MAX2 [עלים 5, 6, 7]!</span>
                                        </td>
                                    </tr>
                                    <tr class="bg-white">
                                        <td class="p-3 text-center font-mono font-bold text-slate-500">6</td>
                                        <td class="p-3 font-bold text-emerald-950">עדכון שורש A</td>
                                        <td class="p-3 text-center"><span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[11px] font-bold">MAX</span></td>
                                        <td class="p-3 text-center font-mono font-bold text-emerald-700">α = 6</td>
                                        <td class="p-3 text-center font-mono font-bold text-emerald-800">[6, +∞]</td>
                                        <td class="p-3 text-slate-700 leading-relaxed">ענף B סיים והחזיר 6 לשורש A. שורש A מעדכן את חסם אלפא שלו: $\alpha = \max(-\infty, 6) = 6$.</td>
                                    </tr>
                                    <tr class="bg-slate-50/60">
                                        <td class="p-3 text-center font-mono font-bold text-slate-500">7-10</td>
                                        <td class="p-3 font-bold text-slate-900">ענף C: MAX3</td>
                                        <td class="p-3 text-center"><span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[11px] font-bold">MAX</span></td>
                                        <td class="p-3 text-center font-mono font-bold text-slate-800">v = 4</td>
                                        <td class="p-3 text-center font-mono text-slate-600">[6, +∞]</td>
                                        <td class="p-3 text-slate-700 leading-relaxed">נבדקים 4 עלים מתחת ל-MAX3 שערכיהם [3, 4, 1, 2]. ערך המקסימום המוחזר הוא 4.</td>
                                    </tr>
                                    <tr class="bg-rose-50/50">
                                        <td class="p-3 text-center font-mono font-bold text-rose-600">11</td>
                                        <td class="p-3 font-bold text-rose-950">בדיקת צומת C</td>
                                        <td class="p-3 text-center"><span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">MIN</span></td>
                                        <td class="p-3 text-center font-mono font-bold text-rose-700">v = 4</td>
                                        <td class="p-3 text-center font-mono text-slate-600">[6, +∞]</td>
                                        <td class="p-3 text-rose-900 font-medium leading-relaxed">
                                            <strong>אירוע גיזום 2 (Alpha Cutoff):</strong> צומת C מקבל ערך 4 ומעדכן $\beta = \min(+\infty, 4) = 4$.
                                            כעת מתקיים $\beta = 4 \le \alpha = 6$!
                                            <span class="text-rose-700 font-bold block mt-0.5">✂️ גיזום אלפא ענקי! נחתכים כל שאר בניו של C (הצמתים MAX4 ו-MAX5 המכילים 6 עלים)!</span>
                                        </td>
                                    </tr>
                                    <tr class="bg-white">
                                        <td class="p-3 text-center font-mono font-bold text-slate-500">12-16</td>
                                        <td class="p-3 font-bold text-slate-900">ענף D: MAX6</td>
                                        <td class="p-3 text-center"><span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[11px] font-bold">MAX</span></td>
                                        <td class="p-3 text-center font-mono font-bold text-slate-800">v = 5</td>
                                        <td class="p-3 text-center font-mono text-slate-600">[6, +∞]</td>
                                        <td class="p-3 text-slate-700 leading-relaxed">נבדקים 5 עלים מתחת ל-MAX6: [2, 5, 4, 3, 1]. ערך המקסימום הוא 5.</td>
                                    </tr>
                                    <tr class="bg-rose-50/50">
                                        <td class="p-3 text-center font-mono font-bold text-rose-600">17-18</td>
                                        <td class="p-3 font-bold text-rose-950">בדיקת צומת D</td>
                                        <td class="p-3 text-center"><span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">MIN</span></td>
                                        <td class="p-3 text-center font-mono font-bold text-rose-700">v = 5</td>
                                        <td class="p-3 text-center font-mono text-slate-600">[6, +∞]</td>
                                        <td class="p-3 text-rose-900 font-medium leading-relaxed">
                                            <strong>אירוע גיזום 3 (Alpha Cutoff):</strong> צומת D מעדכן $\beta = \min(+\infty, 5) = 5$.
                                            מתקיים שוב $\beta = 5 \le \alpha = 6$!
                                            <span class="text-rose-700 font-bold block mt-0.5">✂️ גיזום אלפא! נחתך הבן MAX7 (המכיל 4 עלים נוספים)!</span>
                                        </td>
                                    </tr>
                                    <tr class="bg-emerald-100/70 font-bold text-slate-900">
                                        <td class="p-3 text-center font-mono text-emerald-800">סיום</td>
                                        <td class="p-3 font-black text-emerald-950">הכרעת שורש A</td>
                                        <td class="p-3 text-center"><span class="px-2 py-0.5 rounded bg-blue-600 text-white text-[11px] font-bold">MAX</span></td>
                                        <td class="p-3 text-center font-mono text-emerald-900 font-black">V = 6</td>
                                        <td class="p-3 text-center font-mono text-emerald-900">[6, 6]</td>
                                        <td class="p-3 text-emerald-950 leading-relaxed">
                                            <strong>החלטת MAX:</strong> מהלך שמאלה אל צומת B!
                                            ערך התועלת המובטח לשחקן MAX הוא לפחות 6.
                                            נבדקו בסך הכל: 3+1+4+5+5 = <strong>18 עלים בלבד</strong>. נגזמו: 3+6+4 = <strong>13 עלים</strong>.
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Pedagogical Takeaway Box -->
                        <div class="concept-box p-5 rounded-2xl bg-amber-500/10 border border-amber-300 text-xs md:text-sm text-amber-950 space-y-2">
                            <h4 class="font-bold flex items-center gap-2">
                                <span>💡</span>
                                <span>תובנות מפתח לפתרון שאלות גיזום אלפא-בטא במבחן (טיפים של דביר):</span>
                            </h4>
                            <ul class="list-disc list-inside space-y-1 mr-2 text-slate-800">
                                <li><strong>העברת חסמים כלפי מטה:</strong> כאשר יורדים לצומת בן, הוא תמיד <strong>יורש במדויק את חלון $[\alpha, \beta]$</strong> של האב שהוליד אותו.</li>
                                <li><strong>חזרת ערכים כלפי מעלה:</strong> צומת MAX מעדכן אך ורק את החסם $\alpha = \max(\alpha, v)$. צומת MIN מעדכן אך ורק את החסם $\beta = \min(\beta, v)$.</li>
                                <li><strong>זיהוי מידי של גיזום:</strong> בכל צומת (MAX או MIN), ברגע שמתקיים $\alpha \ge \beta$, <strong>עוצרים מיד</strong> את בדיקת שאר הבנים וגוזמים את התת-עץ כולו!</li>
                                <li><strong>עלים שלא נבדקו:</strong> ערכם המספרי של העלים הנגזמים אינו ידוע ואינו רלוונטי כלל – אפילו אם בעלה הנגזם היה רשום $+1,000,000$, היריב (או אנחנו) לעולם לא היינו מגיעים לשם!</li>
                            </ul>
                        </div>
                    </div>

                    
'@

$c = $c.Substring(0, $idx4) + $dvirExerciseHtml + $c.Substring($idx4)
Write-Host "Injected Dvir's Complete 31-Leaf Alpha-Beta Game Tree Walkthrough!"

# Save updated content
[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Saved updated chapter_3.html successfully!"
