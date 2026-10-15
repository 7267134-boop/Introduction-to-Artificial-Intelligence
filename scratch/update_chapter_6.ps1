# UTF-8 encoded script to update chapter_6.html
$filePath = ".\chapter_6.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. In Tab 2: Insert Advanced Resolution Strategies before Horn clauses and renumber
$target1 = '                <!-- Section 3: Horn Clauses & Forward/Backward Chaining -->'
if ($content.IndexOf($target1) -lt 0) {
    Write-Error "target1 not found!"
    exit 1
}

$sectionResolutionStrategies = @'
                <!-- Section 3: 5 Advanced Resolution Strategies -->
                <div class="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                    <div class="flex items-center justify-between flex-wrap gap-2">
                        <h3 class="text-2xl font-black text-slate-900 flex items-center gap-2.5">
                            <span class="w-2.5 h-7 bg-indigo-600 rounded-full inline-block"></span>
                            3. חמש אסטרטגיות רזולוציה מתקדמות (Advanced Resolution Strategies)
                        </h3>
                        <span class="text-xs px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
                            ניר אדר סעיף 7.3 & שאלות מבחן
                        </span>
                    </div>

                    <p class="text-sm md:text-base text-slate-700 leading-relaxed">
                        הפעלת רזולוציה נאיבית מובילה לפיצוץ קומבינטורי של פסוקיות חדשות. כדי לנווט ביעילות במרחב החיפוש ולהגיע לפסוקית הריקה ($\square$) במינימום צעדים, פותחו <strong>5 אסטרטגיות בקרה מובנות</strong> בעלות תכונות מתמטיות קריטיות:
                    </p>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Strategy 1: BFS / Level Saturation -->
                        <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-bold text-sm text-slate-900 flex items-center gap-2">
                                    <span>🌊</span>
                                    <span>1. חיפוש לרוחב / רוויה לפי רמות (Level Saturation)</span>
                                </span>
                                <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">שלם (Complete)</span>
                            </div>
                            <p class="text-xs text-slate-600 leading-relaxed">
                                מתחילים מקבוצת הפסוקיות ההתחלתית $S_0$. בכל שלב גוזרים את <strong>כל הרזולבנטות האפשריות</strong> מכל זוגות הפסוקיות ברמה הנוכחית ומצרפים אותן ל-$S_1, S_2, \dots$ לפני מעבר לרמה הבאה.
                            </p>
                            <div class="p-2.5 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                                <span class="font-bold text-slate-800 block">יתרון וחיסרון:</span>
                                • <strong>שלמות מובטחת:</strong> תמיד ימצא את ההוכחה הקצרה ביותר (מינימום עומק).<br>
                                • <strong>פיצוץ קומבינטורי:</strong> מספר הפסוקיות גדל מעריכית עם העומק, וגורם לצריכת זיכרון וזמן עצומים.
                            </div>
                        </div>

                        <!-- Strategy 2: Pure Literal Elimination -->
                        <div class="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-bold text-sm text-amber-950 flex items-center gap-2">
                                    <span>🧹</span>
                                    <span>2. הסרת ליטרלים טהורים (Pure Literal Elimination)</span>
                                </span>
                                <span class="px-2 py-0.5 rounded bg-amber-200 text-amber-900 text-[11px] font-bold">Preprocessing</span>
                            </div>
                            <p class="text-xs text-slate-700 leading-relaxed">
                                ליטרל נקרא <strong>טהור (Pure)</strong> אם הוא מופיע באותו מופע בלבד (רק חיובי, או רק שלילי) בכל הפסוקיות ב-$KB$, ואין לו ליטרל משלים נגדי באף פסוקית.
                            </p>
                            <div class="p-2.5 bg-white rounded-xl border border-amber-300 text-[11px] text-amber-950 space-y-1">
                                <span class="font-bold text-amber-900 block">📌 משפט המפתח של ניר אדר:</span>
                                <em>ליטרל טהור אינו יכול להיווצר כתוצאה מצעד רזולוציה!</em> רזולוציה רק מבטלת ליטרלים משלימים ומעתיקה ליטרלים קיימים. לכן, בדיקת ליטרלים טהורים מבוצעת <strong>פעם אחת בלבד בתחילת האלגוריתם</strong>. כל פסוקית שמכילה ליטרל טהור ניתנת לסיפוק מיידי (השמת ערך אמת המאפס אותה) ומוסרת מהמאגר!
                            </div>
                        </div>

                        <!-- Strategy 3: Tautology Elimination -->
                        <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-bold text-sm text-slate-900 flex items-center gap-2">
                                    <span>🚫</span>
                                    <span>3. הסרת טאוטולוגיות (Tautology Elimination)</span>
                                </span>
                                <span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[11px] font-bold">צמצום מרחב</span>
                            </div>
                            <p class="text-xs text-slate-600 leading-relaxed">
                                פסוקית המכילה ליטרל ואת שלילתו בעת ובעונה אחת ($P \vee \neg P \vee \dots$) היא טאוטולוגיה, שכן ערך האמת שלה הוא תמיד $True$ בכל מודל אפשרי.
                            </p>
                            <div class="p-2.5 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                                <span class="font-bold text-slate-800 block">ההצדקה המתמטית:</span>
                                טאוטולוגיה אינה מטילה שום אילוץ על העולם ואינה יכולה לתרום ליצירת סתירה ($\square$). הסרתה המיידית מקבוצת הפסוקיות מונעת גזירות סרק ומצמצמת דרמטית את מספר הזוגות המועמדים לרזולוציה.
                            </div>
                        </div>

                        <!-- Strategy 4: Unit Resolution -->
                        <div class="p-5 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-bold text-sm text-purple-950 flex items-center gap-2">
                                    <span>🎯</span>
                                    <span>4. רזולוציית יחידה (Unit Resolution)</span>
                                </span>
                                <span class="px-2 py-0.5 rounded bg-purple-200 text-purple-900 text-[11px] font-bold">שלם עבור הורן!</span>
                            </div>
                            <p class="text-xs text-slate-700 leading-relaxed">
                                בכל צעד רזולוציה, <strong>לפחות אחת משתי הפסוקיות הנבחרות חייבת להיות פסוקית יחידה (Unit Clause)</strong> – כלומר פסוקית המורכבת מליטרל בודד (אורך 1).
                            </p>
                            <div class="p-2.5 bg-white rounded-xl border border-purple-300 text-[11px] text-purple-950 space-y-1">
                                <span class="font-bold text-purple-900 block">📌 משפט השלמות של רזולוציית יחידה:</span>
                                • <strong>באופן כללי:</strong> אינה שלמה (Incomplete) עבור פסוקיות CNF כלליות (למשל, עבור $\{P \vee Q, \neg P \vee Q, P \vee \neg Q, \neg P \vee \neg Q\}$ אין אף פסוקית יחידה ולכן האלגוריתם ייתקע מיד).<br>
                                • <strong>עבור פסוקיות הורן (Horn Clauses):</strong> רזולוציית יחידה <strong>שלמה תמיד</strong> ומוצאת סתירה בזמן פולינומיאלי/לינארי!
                            </div>
                        </div>
                    </div>

                    <!-- Strategy 5: Set of Support (SOS) Full Card -->
                    <div class="p-5 rounded-2xl bg-gradient-to-r from-indigo-50/80 via-blue-50/60 to-white border border-indigo-200 space-y-3">
                        <div class="flex items-center justify-between flex-wrap gap-2">
                            <span class="font-black text-sm md:text-base text-indigo-950 flex items-center gap-2">
                                <span>🛡️</span>
                                <span>5. אסטרטגיית קבוצת התמיכה (Set of Support - SOS)</span>
                            </span>
                            <span class="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-bold">
                                האסטרטגיה המנצחת במבחנים
                            </span>
                        </div>
                        <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                            מחלקים את קבוצת הפסוקיות לשתי קבוצות זרות: <strong>קבוצת האקסיומות וההנחות ($A$)</strong> המייצגת את עובדות העולם, ו<strong>קבוצת התמיכה ($B$)</strong> המתחילה משלילת השאילתה אותה אנו מבקשים להוכיח ($\neg Q$).
                        </p>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div class="p-3 bg-white rounded-xl border border-indigo-200 space-y-1">
                                <span class="font-bold text-indigo-900 block">כלל הפעולה של SOS:</span>
                                בכל צעד רזולוציה, <strong>לפחות אחת משתי הפסוקיות המשתתפות חייבת להילקח מקבוצת התמיכה ($B$)!</strong> הרזולבנטה החדשה שנוצרת מתווספת מיד לקבוצת התמיכה $B$. <em>חל איסור מוחלט לבצע רזולוציה בין שתי פסוקיות מ-$A$ בלבד.</em>
                            </div>
                            <div class="p-3 bg-white rounded-xl border border-indigo-200 space-y-1">
                                <span class="font-bold text-indigo-900 block">משפט השלמות של SOS:</span>
                                אסטרטגיית SOS היא <strong>שלמה (Refutation Complete)</strong> אם ורק אם קבוצת האקסיומות $A$ בפני עצמה היא <strong>ספיקה (Satisfiable / עקבית)</strong>. מכיוון שבסיסי ידע אמורפיים בעולם האמיתי אינם מכילים סתירה פנימית בפני עצמם, שלמות ה-SOS מובטחת במלואה!
                            </div>
                        </div>
                    </div>
                </div>

'@

$content = $content.Substring(0, $content.IndexOf($target1)) + $sectionResolutionStrategies + $content.Substring($content.IndexOf($target1))

# Renumber old Section 3 to Section 4, and old Section 4 to Section 5
$content = $content.Replace('3. פסוקיות הורן (Horn Clauses) והיסק בזמן לינארי', '4. פסוקיות הורן (Horn Clauses) והיסק בזמן לינארי')
$content = $content.Replace('4. סימולציה אינטראקטיבית 6.2: מעבדת הרזולוציה ומפלי השרשור', '5. סימולציה אינטראקטיבית 6.2: מעבדת הרזולוציה ומפלי השרשור')

# 2. In Tab 5 Section 1: Expand Herbrand & Semi-Decidability box
$targetHerbrand = '                    <!-- Herbrand Theorem -->'
$idxHerbrand = $content.IndexOf($targetHerbrand)
if ($idxHerbrand -lt 0) {
    Write-Error "targetHerbrand not found!"
    exit 1
}

# We want to replace the Herbrand concept-box with a rich, formal mathematical card
$oldHerbrandEnd = $content.IndexOf('                <!-- Section 2: Unification (MGU) & Occurs Check -->')
if ($oldHerbrandEnd -lt 0) {
    Write-Error "oldHerbrandEnd not found!"
    exit 1
}

$newHerbrandSection = @'
                    <!-- Herbrand Theorem & Semi-Decidability Formal Deep Dive -->
                    <div class="concept-box p-6 rounded-2xl space-y-4 border-r-4 border-violet-500">
                        <div class="flex items-center justify-between flex-wrap gap-2">
                            <h4 class="text-base md:text-lg font-black text-purple-950 flex items-center gap-2">
                                <span>🌌</span>
                                <span>משפט ארברנד (Herbrand's Theorem), משפט צ'רץ'-טיורינג ואי-כריעות למחצה (Semi-Decidability)</span>
                            </h4>
                            <span class="px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800 text-xs font-bold">
                                יסודות החישוביות בלוגיקה
                            </span>
                        </div>

                        <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                            כאשר בסיס הידע ב-FOL מכיל פונקציות (למשל $\text{Father}(x)$ או $s(x)$), יקום המונחים (Herbrand Universe) הופך לאינסופי בן-מנייה: 
                            $\{\text{John}, \text{Father}(\text{John}), \text{Father}(\text{Father}(\text{John})), \dots\}$.
                            כיצד מחשב סופי יכול להוכיח נביעה לוגית מעל יקום אינסופי?
                        </p>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div class="p-4 rounded-xl bg-white border border-purple-200 space-y-1.5">
                                <span class="font-bold text-purple-950 text-sm block">משפט ארברנד (Jacques Herbrand, 1930):</span>
                                <p class="text-slate-600 leading-relaxed">
                                    אם קבוצת פסוקיות ב-FOL אינה ספיקה (כלומר מכילה סתירה), אזי קיימת <strong>תת-קבוצה סופית</strong> של מונחי קרקע (Ground Terms) מתוך יקום ארברנד שהשמתם בפסוקיות יוצרת סתירה בתחשיב הפסוקים!
                                </p>
                            </div>
                            <div class="p-4 rounded-xl bg-white border border-purple-200 space-y-1.5">
                                <span class="font-bold text-purple-950 text-sm block">משפט צ'רץ'-טיורינג (Church-Turing, 1936):</span>
                                <p class="text-slate-600 leading-relaxed">
                                    לוגיקה מסדר ראשון היא <strong>חצי-כריעה (Semi-Decidable) בלבד</strong> (ואינה כריעה באופן מלא - Undecidable). הוכחת המשפט מתבססת על רדוקציה מלאה מבעיית העצירה של טיורינג (Halting Problem) לבעיית הנביעה הלוגית ב-FOL.
                                </p>
                            </div>
                        </div>

                        <!-- Formal Comparison Table of Decidability -->
                        <div class="overflow-x-auto pt-1">
                            <table class="w-full text-xs border-collapse border border-purple-200 rounded-xl overflow-hidden">
                                <thead class="bg-purple-900 text-white font-bold text-center">
                                    <tr>
                                        <th class="p-2 border border-purple-800">ענף לוגי</th>
                                        <th class="p-2 border border-purple-800">סטטוס כריעות</th>
                                        <th class="p-2 border border-purple-800">התנהגות כאשר $KB \models \alpha$</th>
                                        <th class="p-2 border border-purple-800">התנהגות כאשר $KB \not\models \alpha$</th>
                                    </tr>
                                </thead>
                                <tbody class="bg-white divide-y divide-purple-100 text-center">
                                    <tr>
                                        <td class="p-2 font-bold border border-purple-200 text-slate-800">תחשיב הפסוקים (PL)</td>
                                        <td class="p-2 border border-purple-200 font-bold text-emerald-700">כריע לחלוטין (Decidable)</td>
                                        <td class="p-2 border border-purple-200 text-slate-700">מוצא הוכחה ועוצר (סופי, $2^n$ שורות)</td>
                                        <td class="p-2 border border-purple-200 text-slate-700">קובע אי-נביעה ועוצר בהכרח</td>
                                    </tr>
                                    <tr>
                                        <td class="p-2 font-bold border border-purple-200 text-slate-800">FOL מונו-אדי (Monadic FOL - ללא פונקציות)</td>
                                        <td class="p-2 border border-purple-200 font-bold text-emerald-700">כריע (Decidable)</td>
                                        <td class="p-2 border border-purple-200 text-slate-700">מוצא הוכחה ועוצר</td>
                                        <td class="p-2 border border-purple-200 text-slate-700">קובע אי-נביעה ועוצר (מרחב מודלים חסום)</td>
                                    </tr>
                                    <tr class="bg-purple-50/50">
                                        <td class="p-2 font-bold border border-purple-200 text-purple-900">FOL כללי (כולל יחסים וסמלי פונקציות)</td>
                                        <td class="p-2 border border-purple-200 font-bold text-amber-700">חצי-כריע בלבד (Semi-Decidable)</td>
                                        <td class="p-2 border border-purple-200 text-emerald-700 font-bold">מובטח למצוא הוכחה ולעצור! (שלמות גדל)</td>
                                        <td class="p-2 border border-purple-200 text-rose-700 font-bold">עלול לרוץ לנצח בלולאה אינסופית!</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div class="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
                            <strong>משמעות מעשית בבינה מלאכותית:</strong> אם שאילתה נכונה לוגית, מנוע הרזולוציה יגיע בסופו של דבר לסתירה $\square$. אך אם השאילתה שגויה או שאינה נובעת מ-$KB$, האלגוריתם עלול להמשיך להרחיב מונחי פונקציות עמוקים יותר ויותר מבלי לדעת לעולם האם "ההוכחה מעבר לפינה" או שאין הוכחה כלל.
                        </div>
                    </div>
                </div>

'@

$content = $content.Substring(0, $idxHerbrand) + $newHerbrandSection + $content.Substring($oldHerbrandEnd)

# 3. In Tab 5 Section 2: Insert formal UNIFY Algorithm Pseudocode and Occurs Check deep-dive
$targetUnifyTable = '                    <!-- Unification Examples Table -->'
$idxUnifyTable = $content.IndexOf($targetUnifyTable)
if ($idxUnifyTable -lt 0) {
    Write-Error "targetUnifyTable not found!"
    exit 1
}

$unifyPseudocode = @'
                    <!-- Formal UNIFY Algorithm Pseudocode & Occurs Check -->
                    <div class="space-y-4">
                        <div class="flex items-center justify-between flex-wrap gap-2">
                            <h4 class="text-base font-black text-slate-900 flex items-center gap-2">
                                <span>💻</span>
                                <span>הפסאודוקוד הפורמלי של אלגוריתם ההאחדה (UNIFY Algorithm)</span>
                            </h4>
                            <span class="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono font-bold border border-slate-300">
                                Russell & Norvig / Nir Adar
                            </span>
                        </div>

                        <div class="p-5 rounded-2xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto shadow-lg border border-slate-800 space-y-2" dir="ltr">
<span class="text-amber-400 font-bold">// Recursive Unification Algorithm returning MGU substitution θ or failure</span>
<span class="text-sky-400">function</span> <span class="text-yellow-300 font-bold">UNIFY</span>(x, y, θ = {}) <span class="text-sky-400">returns</span> substitution or failure:
    <span class="text-purple-400">if</span> θ == failure:
        <span class="text-purple-400">return</span> failure
    <span class="text-purple-400">else if</span> x == y:
        <span class="text-purple-400">return</span> θ
    <span class="text-purple-400">else if</span> is_variable(x):
        <span class="text-purple-400">return</span> <span class="text-yellow-300">UNIFY_VAR</span>(x, y, θ)
    <span class="text-purple-400">else if</span> is_variable(y):
        <span class="text-purple-400">return</span> <span class="text-yellow-300">UNIFY_VAR</span>(y, x, θ)
    <span class="text-purple-400">else if</span> is_compound(x) <span class="text-purple-400">and</span> is_compound(y):
        <span class="text-purple-400">if</span> x.operator != y.operator <span class="text-purple-400">or</span> length(x.args) != length(y.args):
            <span class="text-purple-400">return</span> failure
        <span class="text-purple-400">return</span> <span class="text-yellow-300">UNIFY</span>(x.args, y.args, <span class="text-yellow-300">UNIFY</span>(x.operator, y.operator, θ))
    <span class="text-purple-400">else if</span> is_list(x) <span class="text-purple-400">and</span> is_list(y):
        <span class="text-purple-400">return</span> <span class="text-yellow-300">UNIFY</span>(rest(x), rest(y), <span class="text-yellow-300">UNIFY</span>(first(x), first(y), θ))
    <span class="text-purple-400">else</span>:
        <span class="text-purple-400">return</span> failure

<span class="text-sky-400">function</span> <span class="text-yellow-300 font-bold">UNIFY_VAR</span>(var, x, θ) <span class="text-sky-400">returns</span> substitution:
    <span class="text-purple-400">if</span> {var / val} <span class="text-purple-400">in</span> θ:
        <span class="text-purple-400">return</span> <span class="text-yellow-300">UNIFY</span>(val, x, θ)
    <span class="text-purple-400">else if</span> {x / val} <span class="text-purple-400">in</span> θ:
        <span class="text-purple-400">return</span> <span class="text-yellow-300">UNIFY</span>(var, val, θ)
    <span class="text-purple-400">else if</span> <span class="text-rose-400 font-bold">OCCURS_CHECK</span>(var, x):  <span class="text-slate-400">// CRITICAL CHECK: prevents circular x = f(x)</span>
        <span class="text-purple-400">return</span> failure
    <span class="text-purple-400">else</span>:
        <span class="text-purple-400">return</span> θ ∪ {var / x}
                        </div>

                        <!-- Occurs Check Deep Dive Card -->
                        <div class="warning-box p-4 rounded-xl space-y-2">
                            <div class="font-bold text-xs text-amber-950 flex items-center gap-2">
                                <span>⚠️</span>
                                <span>בקרת מופעים (Occurs Check): מדוע אסור לוותר עליה?</span>
                            </div>
                            <p class="text-xs text-slate-700 leading-relaxed">
                                הפונקציה <code>OCCURS_CHECK(var, x)</code> סורקת את הביטוי $x$ ובודקת האם המשתנה $var$ מוכל בתוכו.
                                אם ננסה לאחד את המשתנה $x$ עם הביטוי $f(x)$, ללא Occurs Check תיווצר ההצבה $\{x / f(x)\}$. 
                                הצבה זו מובילה למבנה אינסופי מעגלי בלתי אפשרי: $x = f(f(f(\dots)))$!
                            </p>
                            <div class="text-[11px] text-slate-600 bg-white p-2.5 rounded-lg border border-amber-200">
                                <strong>דילמת היעילות מול נאותות (Soundness):</strong> בדיקת Occurs Check דורשת זמן $O(n)$ ביחס לאורך הביטוי בכל צעד השמה, מה שמעלה את סיבוכיות ההאחדה לריבועית $O(n^2)$. מסיבה זו, חלק ממערכות Prolog הקלאסיות דילגו על הבדיקה לטובת מהירות – אולם הדבר גורם לפגיעה בנאותות (Soundness) ועלול לגרום למערכת "להוכיח" טענות שגויות לחלוטין!
                            </div>
                        </div>
                    </div>

'@

$content = $content.Substring(0, $idxUnifyTable) + $unifyPseudocode + $content.Substring($idxUnifyTable)

[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Host "Successfully updated chapter_6.html"
