# Add Case Study 3 (Campus 4-Building 6-Cell CSP with AC-3) to chapter_5.html Tab 5
$ErrorActionPreference = "Stop"

$file = "chapter_5.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# Backup first
Copy-Item $file "$file.bak" -Force
Write-Host "Created backup $file.bak"

# Target anchor in Tab 5: before <!-- Embedded Interactive Simulation 5.5 -->
$anchor = "<!-- Embedded Interactive Simulation 5.5 -->"
$idx = $c.IndexOf($anchor)
if ($idx -lt 0) { throw "anchor not found in chapter_5.html!" }

$caseStudy3Html = @'
                        <!-- Case Study 3: The 4-Building 6-Cell Campus Grid CSP (Dvir Lesson 4) -->
                        <div class="concept-box p-6 rounded-2xl space-y-4 my-8 border-2 border-purple-200 bg-gradient-to-br from-purple-50/40 via-white to-amber-50/30 shadow-md">
                            <div class="flex items-center justify-between border-b border-purple-200 pb-3">
                                <h3 class="text-lg font-black text-slate-900 flex items-center gap-2">
                                    <span>🏛️</span>
                                    <span>מקרה בוחן 3: שיבוץ 4 מבנים ברשת 6 משבצות קמפוס והרצת AC-3 מלאה (תרגיל המופת משיעורי דביר)</span>
                                </h3>
                                <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-300">תרגיל מופת מהמבחן</span>
                            </div>

                            <p class="text-slate-700 leading-relaxed text-sm md:text-base">
                                תרגיל זה מהווה את שאלת המפתח הקלאסית ביותר בקורס להבנה הרמטית של <strong>אלגוריתם עקביות קשת AC-3</strong> בשילוב <strong>חיפוש נסיגה (Backtracking) עם Forward Checking ו-MRV</strong>.
                            </p>

                            <!-- Problem Specification & Grid Layout -->
                            <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-center my-4">
                                <div class="lg:col-span-2 space-y-2 text-xs md:text-sm text-slate-700">
                                    <strong class="text-blue-950 font-bold block text-sm">תיאור מרחב הקמפוס והמשתנים:</strong>
                                    <p>
                                        הנהלת הקמפוס מעוניינת לשבץ 4 מבנים חדשים: <strong>$A$</strong> (אודיטוריום), <strong>$B$</strong> (ספרייה), <strong>$C$</strong> (קפיטריה) ו-<strong>$D$</strong> (מעבדות מחשבים) בתוך רשת של 6 מגרשים ממוספרים ($2 \times 3$).
                                        <br>
                                        • <strong>משתנים:</strong> $\mathcal{X} = \{A, B, C, D\}$.<br>
                                        • <strong>תחומים ראשוניים:</strong> $D_A = D_B = D_C = D_D = \{1, 2, 3, 4, 5, 6\}$.
                                    </p>
                                    <div class="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                                        <span class="text-slate-500 font-bold block text-[11px]">קואורדינטות הרשת:</span>
                                        <div>• שורה 1 (עליונה): $\{1, 2, 3\}$ | שורה 2 (תחתונה): $\{4, 5, 6\}$.</div>
                                        <div>• עמודה 1: $\{1, 4\}$ | עמודה 2: $\{2, 5\}$ | עמודה 3: $\{3, 6\}$.</div>
                                        <div>• שכנות (צמידות): שני מגרשים צמודים אם הם חולקים צלע משותפת (אופקית או אנכית, ללא אלכסונים).</div>
                                    </div>
                                </div>

                                <!-- Visual Grid Diagram -->
                                <div class="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-center font-mono shadow-inner">
                                    <div class="text-xs text-amber-400 font-bold mb-2">מפת המגרשים (2x3 Grid)</div>
                                    <div class="grid grid-cols-3 gap-2 text-sm font-black">
                                        <div class="p-3 bg-slate-800 text-slate-200 rounded-lg border border-slate-700">1</div>
                                        <div class="p-3 bg-slate-800 text-slate-200 rounded-lg border border-slate-700">2</div>
                                        <div class="p-3 bg-slate-800 text-slate-200 rounded-lg border border-slate-700">3</div>
                                        <div class="p-3 bg-slate-800 text-slate-200 rounded-lg border border-slate-700">4</div>
                                        <div class="p-3 bg-slate-800 text-slate-200 rounded-lg border border-slate-700">5</div>
                                        <div class="p-3 bg-slate-800 text-slate-200 rounded-lg border border-slate-700">6</div>
                                    </div>
                                    <div class="text-[10px] text-slate-400 mt-2">שורות: עליונה [1,2,3], תחתונה [4,5,6]</div>
                                </div>
                            </div>

                            <!-- 7 Explicit Constraints Cards -->
                            <div class="space-y-3 pt-2">
                                <h4 class="text-sm font-black text-slate-900 flex items-center gap-2">
                                    <span>📜</span>
                                    <span>שבעת האילוצים הפורמליים של הבעיה:</span>
                                </h4>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                    <div class="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">1. שונות מקומות (AllDifferent):</strong>
                                        <p class="text-slate-600">כל מבנה חייב להיות במגרש נפרד: $A \neq B, A \neq C, A \neq D, B \neq C, B \neq D, C \neq D$.</p>
                                    </div>
                                    <div class="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">2. מיקום מבנה A:</strong>
                                        <p class="text-slate-600">מבנה $A$ חייב להימצא בשורה העליונה: $A \in \{1, 2, 3\}$.</p>
                                    </div>
                                    <div class="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">3. מיקום מבנה B:</strong>
                                        <p class="text-slate-600">מבנה $B$ חייב להימצא בשורה התחתונה: $B \in \{4, 5, 6\}$.</p>
                                    </div>
                                    <div class="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">4. יחס עמודות B ו-A:</strong>
                                        <p class="text-slate-600">עמודת מבנה $B$ גדולה מעמודת מבנה $A$: $col(B) > col(A)$.</p>
                                    </div>
                                    <div class="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">5. צמידות מבנה C למבנה A:</strong>
                                        <p class="text-slate-600">מבנה $C$ חייב להיות שכן צמוד של $A$: $Adjacent(A, C) = True$.</p>
                                    </div>
                                    <div class="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">6. אי-צמידות מבנה D למבנה A:</strong>
                                        <p class="text-slate-600">מבנה $D$ אסור שיהיה צמוד למבנה $A$: $Adjacent(A, D) = False$.</p>
                                    </div>
                                    <div class="p-3 bg-white rounded-xl border border-slate-200 space-y-1 md:col-span-2">
                                        <strong class="text-blue-900 block font-bold">7. מיקום עמודה למבנה C:</strong>
                                        <p class="text-slate-600">מבנה $C$ חייב להימצא בעמודה 2 או 3 בלבד: $col(C) \in \{2, 3\} \implies C \in \{2, 3, 5, 6\}$.</p>
                                    </div>
                                </div>
                            </div>

                            <!-- Step-by-Step AC-3 Execution -->
                            <div class="p-5 bg-white rounded-2xl border border-purple-200 shadow-xs space-y-4">
                                <h4 class="text-sm md:text-base font-black text-purple-950 flex items-center gap-2">
                                    <span>⚙️</span>
                                    <span>שלב א': הרצת אלגוריתם AC-3 על תור הקשתות וצמצום התחומים</span>
                                </h4>
                                <p class="text-xs text-slate-700 leading-relaxed">
                                    תחילה מופעלת עקביות צומת (אילוצים אונאריים 2, 3, 7):
                                    <br>
                                    $D_A = \{1, 2, 3\}, \quad D_B = \{4, 5, 6\}, \quad D_C = \{2, 3, 5, 6\}, \quad D_D = \{1, 2, 3, 4, 5, 6\}$.
                                    <br>
                                    כעת נכנסות הקשתות הבינאריות לתור ומעובדות בסדר AC-3:
                                </p>

                                <div class="overflow-x-auto">
                                    <table class="w-full text-xs text-right border-collapse border border-slate-200 rounded-xl overflow-hidden">
                                        <thead class="bg-purple-100 text-purple-950 font-bold">
                                            <tr>
                                                <th class="p-2.5 border-b border-purple-200">קשת שנבדקת</th>
                                                <th class="p-2.5 border-b border-purple-200">בדיקת תמיכה והסבר לוגי</th>
                                                <th class="p-2.5 border-b border-purple-200">ערכים שנמחקים</th>
                                                <th class="p-2.5 border-b border-purple-200 font-mono">תחום מעודכן</th>
                                            </tr>
                                        </thead>
                                        <tbody class="divide-y divide-slate-200 text-slate-700">
                                            <tr class="hover:bg-slate-50">
                                                <td class="p-2.5 font-mono font-bold text-blue-900">(A, B)</td>
                                                <td class="p-2.5 leading-relaxed">
                                                    עבור $a \in D_A$, נדרש $b \in D_B$ כך ש-$col(b) > col(a)$.<br>
                                                    אם $a=3$, עמודתו היא 3 (העמודה המרבית). אין ב-$D_B$ שום משבצת עם עמודה גדולה מ-3!
                                                </td>
                                                <td class="p-2.5 font-bold text-rose-700 font-mono">מחיקת 3 מ-D_A</td>
                                                <td class="p-2.5 font-mono font-bold text-emerald-700">D_A = {1, 2}</td>
                                            </tr>
                                            <tr class="hover:bg-slate-50">
                                                <td class="p-2.5 font-mono font-bold text-blue-900">(B, A)</td>
                                                <td class="p-2.5 leading-relaxed">
                                                    עבור $b \in D_B$, נדרש $a \in D_A = \{1, 2\}$ כך ש-$col(b) > col(a)$.<br>
                                                    אם $b=4$, עמודתו היא 1. אין ב-$D_A$ אף משבצת עם עמודה קטנה מ-1!
                                                </td>
                                                <td class="p-2.5 font-bold text-rose-700 font-mono">מחיקת 4 מ-D_B</td>
                                                <td class="p-2.5 font-mono font-bold text-emerald-700">D_B = {5, 6}</td>
                                            </tr>
                                            <tr class="hover:bg-slate-50">
                                                <td class="p-2.5 font-mono font-bold text-blue-900">(C, A)</td>
                                                <td class="p-2.5 leading-relaxed">
                                                    עבור $c \in D_C$, נדרש $a \in D_A = \{1, 2\}$ כך ש-$Adjacent(a, c)$.<br>
                                                    השכנים של 1 הם $\{2, 4\}$; השכנים של 2 הם $\{1, 3, 5\}$.<br>
                                                    משבצת 6 אינה שכנה של 1 ואינה שכנה של 2! אין לה שום תומך ב-$D_A$.
                                                </td>
                                                <td class="p-2.5 font-bold text-rose-700 font-mono">מחיקת 6 מ-D_C</td>
                                                <td class="p-2.5 font-mono font-bold text-emerald-700">D_C = {2, 3, 5}</td>
                                            </tr>
                                            <tr class="hover:bg-slate-50">
                                                <td class="p-2.5 font-mono font-bold text-blue-900">(A, C)</td>
                                                <td class="p-2.5 leading-relaxed">
                                                    לכל $a \in \{1, 2\}$ קיים לפחות שכן אחד ב-$D_C = \{2, 3, 5\}$ (עבור 1 יש את 2; עבור 2 יש את 3 ו-5).
                                                </td>
                                                <td class="p-2.5 text-slate-400">אין מחיקות</td>
                                                <td class="p-2.5 font-mono text-slate-600">D_A = {1, 2}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                <div class="p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs font-mono font-bold text-purple-950 text-center">
                                    תחומים בתום ריצת AC-3: $D_A = \{1, 2\}, \quad D_B = \{5, 6\}, \quad D_C = \{2, 3, 5\}, \quad D_D = \{1, 2, 3, 4, 5, 6\}$
                                </div>
                            </div>

                            <!-- Backtracking & Forward Checking Search Tree -->
                            <div class="p-5 bg-white rounded-2xl border border-blue-200 shadow-xs space-y-4">
                                <h4 class="text-sm md:text-base font-black text-blue-950 flex items-center gap-2">
                                    <span>🌳</span>
                                    <span>שלב ב': חיפוש נסיגה (Backtracking) מונחה MRV ו-Forward Checking</span>
                                </h4>

                                <div class="space-y-3 text-xs md:text-sm text-slate-700 leading-relaxed">
                                    <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                                        <strong class="text-blue-900 block font-bold">1. בחירת משתנה ראשון ע"י MRV ו-Degree Heuristic:</strong>
                                        <p>
                                            התחומים הקטנים ביותר הם של $A$ (גודל 2) ושל $B$ (גודל 2). שוויון ב-MRV.<br>
                                            לפי Degree Heuristic, על המשתנה <strong>$A$</strong> חלים 4 אילוצים פעילים (מול $B, C, D$ ושונות), לעומת 3 על $B$. לכן בוחרים ב-<strong>$A$</strong>.
                                        </p>
                                    </div>

                                    <!-- Branching on A -->
                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <!-- Branch A=1 -->
                                        <div class="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2">
                                            <strong class="text-amber-950 font-bold block text-sm">ענף 1: נסיון השמה $A = 1$</strong>
                                            <p class="text-xs text-slate-700 leading-relaxed">
                                                • מציבים $A = 1$.<br>
                                                • <strong>Forward Checking על C:</strong> $C$ חייב להיות שכן של 1 $\implies C \in \{2, 4\} \cap \{2, 3, 5\} = \{2\}$.<br>
                                                נקבע $C = 2$ בכפייה!<br>
                                                • <strong>Forward Checking על D:</strong> $D$ אסור שיהיה שכן של 1 (אסור 2, 4), ואינו יכול להיות 1 או 2 (AllDiff) $\implies D \in \{3, 5, 6\}$.<br>
                                                • <strong>Forward Checking על B:</strong> $col(B) > 1 \implies B \in \{5, 6\}$.<br>
                                                אם $B=5$, נותר $D \in \{3, 6\}$. אולם $C=2$ מחייב שונות ומיקום חוקי. ענף זה מייצר פתרון חלופי או נסיגה לפי אילוצי המשך.
                                            </p>
                                        </div>

                                        <!-- Branch A=2 (The Golden Open University Exam Solution) -->
                                        <div class="p-4 rounded-xl bg-emerald-50/80 border border-emerald-300 space-y-2">
                                            <div class="flex items-center justify-between">
                                                <strong class="text-emerald-950 font-bold block text-sm">ענף 2: השמה $A = 2$ (מסלול הפתרון המוביל)</strong>
                                                <span class="px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 font-bold text-[10px]">פתרון מלא!</span>
                                            </div>
                                            <p class="text-xs text-slate-700 leading-relaxed">
                                                • מציבים $A = 2$.<br>
                                                • <strong>Forward Checking על B:</strong> $col(B) > col(A)=2 \implies col(B)=3$. מאחר ש-$B \in \{5, 6\}$, המגרש היחיד בעמודה 3 הוא <strong>$B = 6$</strong>!<br>
                                                • <strong>Forward Checking על D:</strong> $D$ אסור שיהיה שכן של $A=2$ (אסור $\{1, 3, 5\}$). כמו כן אסור שיהיה 2 או 6 (AllDiff).<br>
                                                מתוך $\{1, 2, 3, 4, 5, 6\}$ נפסלים: $\{1, 2, 3, 5, 6\}$.<br>
                                                <strong>נותר עבור D ערך יחיד בלבד: $D = 4$!</strong><br>
                                                • <strong>Forward Checking על C:</strong> $C$ חייב להיות שכן של $A=2 \implies C \in \{1, 3, 5\}$. המגרשים 1, 3 נפסלים או נתפסים, והמגרש הפנוי היחיד הוא <strong>$C = 5$</strong>!
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Final Solution Map Box -->
                            <div class="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-blue-500/15 border-2 border-emerald-400 space-y-3">
                                <div class="flex items-center justify-between">
                                    <h4 class="text-base font-black text-emerald-950 flex items-center gap-2">
                                        <span>🏆</span>
                                        <span>הפתרון הסופי המאומת של בעיית הקמפוס:</span>
                                    </h4>
                                    <span class="text-xs font-mono font-bold bg-emerald-200 text-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-300">A=2, B=6, C=5, D=4</span>
                                </div>

                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                                    <div class="space-y-1.5 text-xs text-slate-800">
                                        <div>• <strong>A (אודיטוריום):</strong> מגרש 2 (שורה עליונה, עמודה 2).</div>
                                        <div>• <strong>B (ספרייה):</strong> מגרש 6 (שורה תחתונה, עמודה 3 $\implies col(B)=3 > col(A)=2$).</div>
                                        <div>• <strong>C (קפיטריה):</strong> מגרש 5 (שורה תחתונה, עמודה 2 $\implies$ שכן צמוד אנכית ל-A!).</div>
                                        <div>• <strong>D (מחשבים):</strong> מגרש 4 (שורה תחתונה, עמודה 1 $\implies$ אינו שכן של A!).</div>
                                        <div class="text-emerald-900 font-bold pt-1">כל 7 האילוצים מתקיימים במלואם ללא רבב!</div>
                                    </div>

                                    <!-- Visual Board Solution -->
                                    <div class="p-4 bg-slate-900 rounded-xl border border-slate-800 text-center font-mono">
                                        <div class="text-xs text-emerald-400 font-bold mb-2">שיבוץ המבנים על לוח הקמפוס</div>
                                        <div class="grid grid-cols-3 gap-2 text-xs font-black">
                                            <div class="p-3 bg-slate-800/80 text-slate-500 rounded border border-slate-700">1: ריק</div>
                                            <div class="p-3 bg-blue-600 text-white rounded border border-blue-400 shadow-md">2: [A]</div>
                                            <div class="p-3 bg-slate-800/80 text-slate-500 rounded border border-slate-700">3: ריק</div>
                                            <div class="p-3 bg-purple-600 text-white rounded border border-purple-400 shadow-md">4: [D]</div>
                                            <div class="p-3 bg-amber-500 text-white rounded border border-amber-400 shadow-md">5: [C]</div>
                                            <div class="p-3 bg-emerald-600 text-white rounded border border-emerald-400 shadow-md">6: [B]</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

'@

$c = $c.Substring(0, $idx) + $caseStudy3Html + $c.Substring($idx)
Write-Host "Injected Case Study 3 into chapter_5.html!"

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Saved chapter_5.html successfully!"
