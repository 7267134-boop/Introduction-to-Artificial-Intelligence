# Apply Golden-Amber design to dark boxes in chapter_2.html
$ErrorActionPreference = "Stop"

$file = "chapter_2.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# Backup first
Copy-Item $file "$file.bak" -Force
Write-Host "Created backup $file.bak"

# 1. Box 1: Counterexample Graph
$oldBox1 = '(?s)<div class="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 my-6 shadow-md">.*?<div>• <b>מסלול תחתון:.*?<\/div>\s*<\/div>\s*<\/div>'
$newBox1 = @'
<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 border border-amber-200/90 my-6 shadow-md">
                                <div class="flex items-center justify-between mb-4 border-b border-amber-200/80 pb-3">
                                    <span class="font-extrabold text-sm text-amber-950">שרטוט טופולוגי: גרף הדוגמה הנגדית</span>
                                    <span class="text-xs bg-amber-100 text-amber-900 border border-amber-300/80 px-2.5 py-1 rounded font-mono font-bold">Counterexample Graph</span>
                                </div>

                                <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-center text-center font-mono text-xs">
                                    <!-- S -->
                                    <div class="p-3 rounded-2xl bg-blue-50/90 border border-blue-300/80 space-y-1 shadow-xs">
                                        <div class="text-lg font-black text-blue-900">S</div>
                                        <div class="text-amber-800 font-bold">h(S) = 0</div>
                                        <div class="text-[11px] text-stone-600">צומת התחלה</div>
                                    </div>

                                    <!-- Middle Nodes: A and B -->
                                    <div class="space-y-3">
                                        <div class="p-2.5 rounded-xl bg-rose-50/90 border border-rose-300/80 space-y-0.5 shadow-xs">
                                            <div class="font-black text-rose-950">A</div>
                                            <div class="text-rose-800 font-bold">h(A) = 10</div>
                                            <div class="text-[10px] text-stone-600">קשת מ-S בעלות 1</div>
                                        </div>
                                        <div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-300/80 space-y-0.5 shadow-xs">
                                            <div class="font-black text-amber-950">B</div>
                                            <div class="text-amber-800 font-bold">h(B) = 0</div>
                                            <div class="text-[10px] text-stone-600">קשת מ-S בעלות 1</div>
                                        </div>
                                    </div>

                                    <!-- C -->
                                    <div class="p-3 rounded-2xl bg-purple-50/90 border border-purple-300/80 space-y-1 shadow-xs">
                                        <div class="text-lg font-black text-purple-950">C</div>
                                        <div class="text-purple-800 font-bold">h(C) = 5</div>
                                        <div class="text-[10px] text-stone-600">קשת מ-A (עלות 1)<br>קשת מ-B (עלות 2)</div>
                                    </div>

                                    <!-- G -->
                                    <div class="p-3 rounded-2xl bg-emerald-50/90 border border-emerald-300/80 space-y-1 shadow-xs">
                                        <div class="text-lg font-black text-emerald-950">G</div>
                                        <div class="text-emerald-800 font-bold">h(G) = 0</div>
                                        <div class="text-[10px] text-stone-600">קשת מ-C בעלות 10<br>(צומת מטרה)</div>
                                    </div>
                                </div>

                                <div class="mt-4 pt-3 border-t border-amber-200/80 text-xs text-stone-700 leading-relaxed space-y-1 text-right font-medium">
                                    <div>• <b class="text-stone-900">מסלול עליון:</b> $S \to A \to C \to G$ בעלות כוללת: $1 + 1 + 10 = \mathbf{12}$ (<span class="text-emerald-700 font-bold">המסלול האופטימלי האמיתי!</span>).</div>
                                    <div>• <b class="text-stone-900">מסלול תחתון:</b> $S \to B \to C \to G$ בעלות כוללת: $1 + 2 + 10 = \mathbf{13}$ (<span class="text-rose-700 font-bold">מסלול סאב-אופטימלי נחות!</span>).</div>
                                </div>
                            </div>
'@

if ($c -match $oldBox1) {
    $c = [regex]::Replace($c, $oldBox1, $newBox1, 1)
    Write-Host "Updated Box 1 (Counterexample graph)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 1"
}

# 2. Box 2: Math Spec Box (line 854)
$oldBox2 = '(?s)<div class="p-5 rounded-2xl bg-slate-900 text-white font-mono text-xs md:text-sm space-y-2 my-4 shadow-md">.*?<div>• <b>עלות צעד:</b> עלות אחידה של \$1\$ לכל מעבר קשת\.<\/div>\s*<\/div>'
$newBox2 = @'
<div class="p-5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 font-mono text-xs md:text-sm space-y-2 my-4 shadow-md border border-amber-200/90">
                                <div class="text-amber-950 font-bold border-b border-amber-200/80 pb-2">מפרט מרחב המצבים:</div>
                                <div>• <b class="text-stone-900">מצב התחלה (Initial State):</b> $S_0 = 1$ (המספר 1 כשורש העץ).</div>
                                <div>• <b class="text-stone-900">אופרטורים חוקיים (Successor Function):</b> מכל מצב $k \in \mathbb{N}$ קיימות בדיוק שתי פעולות:
                                    <div class="mr-4 text-amber-800 font-bold mt-1">1. ענף שמאל: מעבר למצב $2k$ (הכפלה ב-2)</div>
                                    <div class="mr-4 text-emerald-800 font-bold">2. ענף ימין: מעבר למצב $2k + 1$ (הכפלה ב-2 והוספת 1)</div>
                                </div>
                                <div>• <b class="text-stone-900">מצב מטרה (Goal State):</b> להגיע למספר מסוים (למשל, $G = 11$).</div>
                                <div>• <b class="text-stone-900">עלות צעד:</b> עלות אחידה של $1$ לכל מעבר קשת.</div>
                            </div>
'@

if ($c -match $oldBox2) {
    $c = [regex]::Replace($c, $oldBox2, $newBox2, 1)
    Write-Host "Updated Box 2 (Math Spec Box)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 2"
}

# 3. Box 3: Binary Decoder Card (line 998)
$oldBox3 = '(?s)<div class="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 my-6 shadow-lg">.*?מנגנון הפיענוח הבינארי הישיר.*?<\/div>\s*<\/div>\s*<\/div>'
$newBox3 = @'
<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 my-6 shadow-lg">
                                <div class="flex items-center justify-between border-b border-amber-200/80 pb-3 mb-4">
                                    <span class="font-extrabold text-amber-950 text-sm">מנגנון הפיענוח הבינארי הישיר</span>
                                    <span class="text-xs bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-full font-mono font-bold">Zero-Search Algorithm</span>
                                </div>

                                <div class="space-y-4 text-xs md:text-sm">
                                    <div>
                                        <b class="text-amber-950 font-bold">שלב 1:</b> נמיר את מספר המטרה $G = 11$ לבסיס בינארי:
                                        <div class="font-mono text-base text-stone-900 mt-1 bg-white/90 border border-amber-200/80 p-2.5 rounded-xl inline-block shadow-xs">
                                            $11_{10} = \mathbf{1}011_2$
                                        </div>
                                    </div>

                                    <div>
                                        <b class="text-amber-950 font-bold">שלב 2:</b> נשמיט את הביט השמאלי ביותר (ה-MSB שהוא תמיד '1' עבור מספר חיובי, ומייצג את שורש העץ $S_0 = 1$):
                                        <div class="font-mono text-base text-amber-900 mt-1 bg-white/90 border border-amber-200/80 p-2.5 rounded-xl inline-block shadow-xs">
                                            רצף הפקודות הנותר: $\mathbf{0, 1, 1}$
                                        </div>
                                    </div>

                                    <div>
                                        <b class="text-amber-950 font-bold">שלב 3:</b> פירוש הסיביות כפקודות ניווט מדויקות בעץ:
                                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2 font-mono text-xs">
                                            <div class="p-3 rounded-xl bg-white/80 border border-amber-200/80 shadow-xs">
                                                <span class="text-blue-700 font-bold">ביט '0':</span> הכפל ב-2 $\implies$ <b class="text-stone-900">פנה שמאלה</b> בעץ!
                                            </div>
                                            <div class="p-3 rounded-xl bg-white/80 border border-amber-200/80 shadow-xs">
                                                <span class="text-emerald-700 font-bold">ביט '1':</span> הכפל ב-2 והוסף 1 $\implies$ <b class="text-stone-900">פנה ימינה</b> בעץ!
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
'@

if ($c -match $oldBox3) {
    $c = [regex]::Replace($c, $oldBox3, $newBox3, 1)
    Write-Host "Updated Box 3 (Binary Decoder)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 3"
}

# 4. Box 4: Arrows Formal Spec Card (line 1131)
$oldBox4 = '(?s)<div class="p-6 rounded-3xl bg-slate-900 text-white font-mono text-xs md:text-sm space-y-3 shadow-md">.*?מפרט פורמלי של בעיית החצים:.*?לכן תמיד: \$b = \\mathbf\{5\}\$\.<\/div>\s*<\/div>'
$newBox4 = @'
<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 font-mono text-xs md:text-sm space-y-3 shadow-md border border-amber-200/90">
                                <div class="text-amber-950 font-bold border-b border-amber-200/80 pb-2">מפרט פורמלי של בעיית החצים:</div>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div class="p-3 bg-white/85 rounded-xl border border-amber-200/80 shadow-xs">
                                        <b class="text-amber-900 block mb-1">מצב התחלה ($S_0$):</b>
                                        שלושת החצים הראשונים פונים ימינה, שלושת האחרונים שמאלה:
                                        <div class="text-base text-stone-900 mt-1 tracking-widest font-black">
                                            → → → ← ← ← &nbsp; (111000)
                                        </div>
                                    </div>
                                    <div class="p-3 bg-white/85 rounded-xl border border-amber-200/80 shadow-xs">
                                        <b class="text-emerald-800 block mb-1">מצב מטרה ($G$):</b>
                                        תבנית סירוגית המתחילה בימינה:
                                        <div class="text-base text-emerald-800 mt-1 tracking-widest font-black">
                                            → ← → ← → ← &nbsp; (101010)
                                        </div>
                                    </div>
                                </div>
                                <div>• <b>אופרטורים חוקיים:</b> היפוך בו-זמני של כיווני <b>שני חצים סמוכים</b> (פעולת NOT על שני ביטים צמודים).</div>
                                <div>• <b>עלות פעולה:</b> עלות אחידה של $1$ לכל היפוך זוג.</div>
                                <div>• <b>גודל מרחב המצבים הכולל:</b> $2^6 = \mathbf{64}$ מצבים אפשריים בלבד!</div>
                                <div>• <b>דרגת הסתעפות (Branching Factor):</b> מתוך שורה של 6 חצים, קיימים בדיוק <b>5 זוגות סמוכים</b>: (1-2, 2-3, 3-4, 4-5, 5-6). לכן תמיד: $b = \mathbf{5}$.</div>
                            </div>
'@

if ($c -match $oldBox4) {
    $c = [regex]::Replace($c, $oldBox4, $newBox4, 1)
    Write-Host "Updated Box 4 (Arrows Spec Card)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 4"
}

# 5. Box 5: Graph Spec Cards (line 1397)
$oldBox5 = '(?s)<div class="p-6 rounded-3xl bg-slate-900 text-white font-mono text-xs md:text-sm space-y-4 shadow-lg">.*?נתוני הצמתים והקשתות בגרף.*?שוברים שוויון לפי סדר אלפביתי\.\s*<\/div>\s*<\/div>'
$newBox5 = @'
<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 font-mono text-xs md:text-sm space-y-4 shadow-lg border border-amber-200/90">
                                <div class="flex items-center justify-between border-b border-amber-200/80 pb-3">
                                    <span class="font-bold text-amber-950">נתוני הצמתים והקשתות בגרף</span>
                                    <span class="text-xs bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded font-bold">10 Nodes, 12 Edges</span>
                                </div>

                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div class="p-3.5 bg-white/85 rounded-2xl border border-amber-200/80 space-y-1 shadow-xs">
                                        <b class="text-amber-900 block mb-1">ערכי ההיוריסטיקה $h(n)$:</b>
                                        <div>• $S(8), \quad A(9), \quad B(1), \quad C(7)$</div>
                                        <div>• $D(4), \quad E(1), \quad F(5), \quad H(1)$</div>
                                        <div>• $G_1(0), \quad G_2(0) \quad (\text{צמתי מטרה})$</div>
                                    </div>
                                    <div class="p-3.5 bg-white/85 rounded-2xl border border-amber-200/80 space-y-1 shadow-xs">
                                        <b class="text-emerald-800 block mb-1">עלויות הקשתות והמעברים:</b>
                                        <div>• $S \to A = 3, \quad S \to B = 1, \quad S \to C = 5$</div>
                                        <div>• $B \to D = 4, \quad D \to B = 4, \quad D \to S = 3$</div>
                                        <div>• $A \to H = 10, \quad A \to E = 7, \quad E \to H = 2$</div>
                                        <div>• $C \to G_2 = 11, \quad G_2 \to F = 0$</div>
                                        <div>• $D \to G_1 = 5, \quad F \to D = 1, \quad F \to G_1 = 5$</div>
                                    </div>
                                </div>
                                <div class="text-stone-600 text-xs pt-1 border-t border-amber-200/80">
                                    * הנחות העבודה במבחן: משתמשים ב-Explored Set למניעת חזרות ומעגלים. במקרה של שוויון בעדיפות, שוברים שוויון לפי סדר אלפביתי.
                                </div>
                            </div>
'@

if ($c -match $oldBox5) {
    $c = [regex]::Replace($c, $oldBox5, $newBox5, 1)
    Write-Host "Updated Box 5 (Graph Spec Cards)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 5"
}

# 6. Box 6: SA Algorithmic Mechanism (line 1905)
$oldBox6 = '(?s)<div class="p-5 rounded-2xl bg-slate-900 text-white font-mono text-xs md:text-sm space-y-3 shadow-md">.*?מנגנון קבלת ההחלטות בחישול מדומה:.*?כאשר \$T > 0\$ הוא פרמטר הטמפרטורה הנוכחית של המערכת\.\s*<\/div>\s*<\/div>'
$newBox6 = @'
<div class="p-5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 font-mono text-xs md:text-sm space-y-3 shadow-md border border-amber-200/90">
                                <div class="text-amber-950 font-bold border-b border-amber-200/80 pb-2">מנגנון קבלת ההחלטות בחישול מדומה:</div>
                                <div>בכל צעד נבחר שכן אקראי $n'$ ומחושב ההפרש: $\Delta E = f(n') - f(n)$.</div>
                                <div class="p-3 bg-emerald-50/90 rounded-xl border border-emerald-300/80 text-emerald-950 shadow-xs">
                                    • <b class="text-emerald-900">אם השכן טוב יותר ($\Delta E > 0$):</b> המעבר מתבצע <b>תמיד בוודאות ($P = 1$)</b>!
                                </div>
                                <div class="p-3 bg-rose-50/90 rounded-xl border border-rose-300/80 text-rose-950 shadow-xs">
                                    • <b class="text-rose-900">אם השכן גרוע יותר ($\Delta E \le 0$):</b> המעבר <b>אינו נפסל אוטומטית</b>! הוא מתבצע בהסתברות בולצמן:
                                    <div class="text-base font-black text-amber-900 my-1 text-center font-mono">
                                        $$P = e^{\frac{\Delta E}{T}}$$
                                    </div>
                                    כאשר $T > 0$ הוא פרמטר הטמפרטורה הנוכחית של המערכת.
                                </div>
                            </div>
'@

if ($c -match $oldBox6) {
    $c = [regex]::Replace($c, $oldBox6, $newBox6, 1)
    Write-Host "Updated Box 6 (SA Mechanism)" -ForegroundColor Green
} else {
    Write-Warning "Could not match Box 6"
}

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Successfully updated chapter_2.html with Golden-Amber design!" -ForegroundColor Green
