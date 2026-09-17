# PowerShell script to fix sidebar navigation in chapter_7.html
$path = "c:\Users\72671\Desktop\מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\סיכום\chapter_7.html"
$content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

$sidebarNav = @"
        <!-- Navigation Links List -->
        <div class="relative z-10 flex-1 overflow-y-auto warm-scroll p-3 space-y-1">
            <div class="nav-group-title">נושאי הלימוד של פרק 7</div>

            <!-- Tab 1 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-1')" id="btn-tab-1" class="nav-btn active-nav">
                    <span>⚡ 7.1 תחשיב הפסוקים: טאוטולוגיה ו-CNF</span>
                </button>
                <button onclick="showQuestions('tab-1', '7.1 תחשיב הפסוקים: טאוטולוגיה ו-CNF', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות מנחות ותרגול יחידה 7.1">
                    ❓
                </button>
            </div>

            <!-- Tab 2 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-2')" id="btn-tab-2" class="nav-btn">
                    <span>☢️ 7.2 מידול עולמות: מתקן גרעיני והמרק</span>
                </button>
                <button onclick="showQuestions('tab-2', '7.2 מידול עולמות: מתקן גרעיני והמרק', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות מנחות ותרגול יחידה 7.2">
                    ❓
                </button>
            </div>

            <!-- Tab 3 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-3')" id="btn-tab-3" class="nav-btn">
                    <span>🔍 7.3 פתרון תעלומות: תעלומת הרצח של דן</span>
                </button>
                <button onclick="showQuestions('tab-3', '7.3 פתרון תעלומות: תעלומת הרצח של דן', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות מנחות ותרגול יחידה 7.3">
                    ❓
                </button>
            </div>

            <!-- Tab 4 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-4')" id="btn-tab-4" class="nav-btn">
                    <span>👥 7.4 לוגיקה מסדר ראשון: אנשים בחדר</span>
                </button>
                <button onclick="showQuestions('tab-4', '7.4 לוגיקה מסדר ראשון: אנשים בחדר', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות מנחות ותרגול יחידה 7.4">
                    ❓
                </button>
            </div>

            <!-- Tab 5 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-5')" id="btn-tab-5" class="nav-btn">
                    <span>🧬 7.5 רזולוציה ב-FOL: סקולם והדר המאושרת</span>
                </button>
                <button onclick="showQuestions('tab-5', '7.5 רזולוציה ב-FOL: סקולם והדר המאושרת', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות מנחות ותרגול יחידה 7.5">
                    ❓
                </button>
            </div>

            <hr class="border-amber-200/60 my-2.5 opacity-80">

            <div class="nav-group-title">סיכום ואינדקס מושגים</div>

            <!-- Tab 6: Summary & Master Cheat Sheet -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-6')" id="btn-tab-6" class="nav-btn">
                    <span>📖 7.6 צ'יט-שיט מאסטר, מילון מונחים וגשר</span>
                </button>
                <button onclick="showQuestions('tab-6', '7.6 צ\'יט-שיט מאסטר, מילון מונחים וגשר', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות ותרגול יחידה 7.6">
                    ❓
                </button>
            </div>
        </div>
"@

$startMarker = '<!-- Navigation Links List -->'
$endMarker = '<div class="relative z-10 p-2.5 border-t border-amber-200/70 bg-white/50 backdrop-blur-md space-y-1.5 mt-auto">'

$startIndex = $content.IndexOf($startMarker)
$endIndex = $content.IndexOf($endMarker)

if ($startIndex -ge 0 -and $endIndex -gt $startIndex) {
    $newContent = $content.Substring(0, $startIndex) + $sidebarNav + "`r`n`r`n        " + $content.Substring($endIndex)
    [System.IO.File]::WriteAllText($path, $newContent, [System.Text.Encoding]::UTF8)
    Write-Output "SUCCESS: Sidebar navigation replaced successfully."
} else {
    Write-Error "Could not find markers: startIndex=$startIndex, endIndex=$endIndex"
}
