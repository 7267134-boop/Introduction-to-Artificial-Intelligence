# Add AC-3 Campus Example Box to chapter_4.html Tab 5
$ErrorActionPreference = "Stop"

$file = "chapter_4.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# Backup first
Copy-Item $file "$file.bak" -Force
Write-Host "Created backup $file.bak"

$anchor = "<!-- 3. Evolution: AC-3 -> AC-4 -> AC-2001 -->"
$idx = $c.IndexOf($anchor)
if ($idx -lt 0) { throw "anchor not found in chapter_4.html!" }

$ac3ExampleHtml = @'
                        <!-- Applied Example: 4-Building Campus Grid Trace with AC-3 (Dvir Lesson 4) -->
                        <div class="theory-box p-5 md:p-6 rounded-2xl bg-gradient-to-br from-amber-50/80 via-white to-orange-50/40 border border-amber-300 my-6 shadow-sm space-y-3">
                            <div class="flex items-center justify-between border-b border-amber-200/80 pb-2">
                                <h4 class="text-sm md:text-base font-black text-amber-950 flex items-center gap-2">
                                    <span>🏛️</span>
                                    <span>דוגמה יישומית מלאה להרצת AC-3: שיבוץ 4 מבנים ב-6 משבצות קמפוס (משיעורי דביר)</span>
                                </h4>
                                <span class="text-xs font-mono font-bold bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded border border-amber-300">Dvir Lesson 4</span>
                            </div>

                            <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
                                נתונה רשת של 6 מגרשים ($2 \times 3$, שורה עליונה: $\{1, 2, 3\}$, שורה תחתונה: $\{4, 5, 6\}$) ו-4 מבנים $\mathcal{X} = \{A, B, C, D\}$.
                                התחומים ההתחלתיים: $\{1, 2, 3, 4, 5, 6\}$.
                                האילוצים: $AllDiff$, $A \in \{1, 2, 3\}$, $B \in \{4, 5, 6\}$, $col(B) > col(A)$, $C$ צמוד ל-$A$, $D$ לא צמוד ל-$A$, ו-$col(C) \in \{2, 3\}$.
                            </p>

                            <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
                                <div class="p-3 bg-white rounded-xl border border-amber-200 space-y-1">
                                    <span class="text-blue-900 font-bold block">1. בדיקת קשת (A, B)</span>
                                    <p class="text-slate-700 font-sans">
                                        למשבצת $a=3$ אין שום משבצת ב-$D_B$ עם עמודה גדולה מ-3.<br>
                                        <strong class="text-rose-700 font-mono">3 נמחק מ-D_A!</strong><br>
                                        נותר: $D_A = \{1, 2\}$.
                                    </p>
                                </div>
                                <div class="p-3 bg-white rounded-xl border border-amber-200 space-y-1">
                                    <span class="text-blue-900 font-bold block">2. בדיקת קשת (B, A)</span>
                                    <p class="text-slate-700 font-sans">
                                        למשבצת $b=4$ (עמודה 1) אין שום משבצת ב-$D_A$ עם עמודה קטנה מ-1.<br>
                                        <strong class="text-rose-700 font-mono">4 נמחק מ-D_B!</strong><br>
                                        נותר: $D_B = \{5, 6\}$.
                                    </p>
                                </div>
                                <div class="p-3 bg-white rounded-xl border border-amber-200 space-y-1">
                                    <span class="text-blue-900 font-bold block">3. בדיקת קשת (C, A)</span>
                                    <p class="text-slate-700 font-sans">
                                        השכנים של $D_A=\{1, 2\}$ הם $\{1, 2, 3, 4, 5\}$. משבצת 6 אינה שכנה של אף אחד מהם.<br>
                                        <strong class="text-rose-700 font-mono">6 נמחק מ-D_C!</strong><br>
                                        נותר: $D_C = \{2, 3, 5\}$.
                                    </p>
                                </div>
                            </div>

                            <div class="p-3 bg-white rounded-xl border border-emerald-300 text-xs text-slate-700 space-y-1">
                                <strong>המשך חיפוש Backtracking מונחה MRV:</strong>
                                בוחרים $A=2$ (תחום קטן ודרגה מרבית) $\implies$ Forward Checking כופה מיד $B=6$ (עמודה 3 יחידה), שפוסל את 2, 6 מ-$D$ ומותיר עבורו ערך בודד $D=4$, ולבסוף $C=5$ (שכן צמוד אנכית ל-A!).
                                <div class="font-bold text-emerald-800 pt-1">
                                    פתרון מוגמר מאומת: $A=2, B=6, C=5, D=4$.
                                </div>
                            </div>
                        </div>

                        
'@

$c = $c.Substring(0, $idx) + $ac3ExampleHtml + $c.Substring($idx)
Write-Host "Injected AC-3 Campus Example Box into chapter_4.html!"

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Saved chapter_4.html successfully!"
