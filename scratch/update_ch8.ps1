$ErrorActionPreference = "Stop"

$descJson = [System.IO.File]::ReadAllText("scratch\descriptions.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$templates = [System.IO.File]::ReadAllText("scratch\sidebar_templates.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json

$file = "chapter_8.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# 1. CSS
$cssPattern = '(?s)#sidebar-toggle-btn\s*\{.*?(?=\s*(\/\*\s*Callout|\/\*\s*MCQ|\.concept-box|\.mcq-option-btn))'
if ($c -match $cssPattern) {
    $c = [regex]::Replace($c, $cssPattern, $templates.cssBlock, 1)
}

# 2. Aside tag
$asidePattern = '(?s)<aside\s+id="sidebar"\s+class="w-80\s+flex-shrink-0[^"]*">'
$newAsideTag = @"
<aside id="sidebar" class="sidebar-animated-mesh w-80 text-stone-700 flex flex-col h-full shadow-2xl z-20 flex-shrink-0 border-l border-amber-200/80 relative overflow-hidden transition-all duration-300">
        <!-- Ambient Silver Waves Shimmer Layer (Inspired by 'Other Courses' button) -->
        <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-30 z-0"></div>
"@
if ($c -match $asidePattern) {
    $c = [regex]::Replace($c, $asidePattern, $newAsideTag, 1)
}

# 3. Header
$headerPattern = '(?s)<div class="p-5 border-b border-slate-800/80 bg-slate-950/40">.*?<\/div>\s*<\/div>'
$newHeader = $templates.headerTemplate.Replace("{{DESC}}", $descJson.'8')
if ($c -match $headerPattern) {
    $c = [regex]::Replace($c, $headerPattern, $newHeader, 1)
}

# 4. Nav container
$c = $c.Replace('<div class="flex-1 overflow-y-auto p-4 space-y-1 dark-scroll">', '<div class="relative z-10 flex-1 overflow-y-auto warm-scroll p-3 space-y-1">')

# 5. Nav group title
$c = $c.Replace('<div class="nav-group-title">נושאי הלימוד (6 יחידות לימוד)</div>', '<div class="nav-group-title">נושאי הלימוד של פרק 8</div>')

# 6. Replace tabs block
$tabsPattern = '(?s)<!-- Tab 8\.1 -->.*?<!-- Quick Cheat-Sheet Card -->'
$newTabs = @"
<!-- Tab 8.1 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-1')" id="btn-tab-1" class="nav-btn active-nav">
                    <span>🎲 8.1 כימות אי-ודאות ויסודות ההסתברות</span>
                </button>
                <button onclick="showQuestions('tab-1', '8.1 כימות אי-ודאות ויסודות תורת ההסתברות', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות פתוחות ואמריקאיות">
                    ❓
                </button>
            </div>

            <!-- Tab 8.2 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-2')" id="btn-tab-2" class="nav-btn">
                    <span>🦷 8.2 הסקה במנייה, רופא שיניים ובייס</span>
                </button>
                <button onclick="showQuestions('tab-2', '8.2 הסקה במנייה, עולם רופא השיניים וחוק בייס', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות פתוחות ואמריקאיות">
                    ❓
                </button>
            </div>

            <!-- Tab 8.3 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-3')" id="btn-tab-3" class="nav-btn">
                    <span>🔔 8.3 רשתות בייסיאניות ורשת האזעקה</span>
                </button>
                <button onclick="showQuestions('tab-3', '8.3 רשתות בייסיאניות: מבנה ורשת האזעקה של פרל', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות פתוחות ואמריקאיות">
                    ❓
                </button>
            </div>

            <!-- Tab 8.4 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-4')" id="btn-tab-4" class="nav-btn">
                    <span>🔀 8.4 אלגוריתם d-separation ואי-תלות</span>
                </button>
                <button onclick="showQuestions('tab-4', '8.4 אלגוריתם d-separation ואי-תלות מותנית', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות פתוחות ואמריקאיות">
                    ❓
                </button>
            </div>

            <!-- Tab 8.5 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-5')" id="btn-tab-5" class="nav-btn">
                    <span>⚙️ 8.5 אלגוריתמי הסקה מדויקת ומקורבת</span>
                </button>
                <button onclick="showQuestions('tab-5', '8.5 אלגוריתמי הסקה מדויקת ומקורבת', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות פתוחות ואמריקאיות">
                    ❓
                </button>
            </div>

            <!-- Tab 8.6 -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('tab-6')" id="btn-tab-6" class="nav-btn">
                    <span>⏳ 8.6 רשתות דינמיות (DBNs) וסיבתיות</span>
                </button>
                <button onclick="showQuestions('tab-6', '8.6 רשתות דינמיות, למידה וסולם הסיבתיות של פרל', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות פתוחות ואמריקאיות">
                    ❓
                </button>
            </div>

            <!-- Quick Cheat-Sheet Card -->
"@
if ($c -match $tabsPattern) {
    $c = [regex]::Replace($c, $tabsPattern, $newTabs, 1)
}

# 7. Cheat sheet styling
$cheatOld = 'bg-gradient-to-br from-slate-800/80 to-slate-900 border border-slate-700/60 text-xs space-y-2'
$cheatNew = 'bg-white/60 border border-amber-200/80 text-xs space-y-2 text-stone-700 shadow-xs backdrop-blur-xs'
$c = $c.Replace($cheatOld, $cheatNew)
$c = $c.Replace('font-black text-amber-400 flex items-center gap-1.5', 'font-black text-amber-800 flex items-center gap-1.5')
$c = $c.Replace('text-slate-300 space-y-1 list-disc list-inside text-[11px] leading-relaxed', 'text-stone-600 space-y-1 list-disc list-inside text-[11px] leading-relaxed font-medium')

# 8. Footer
$footerPattern = '(?s)(<!--\s*Sidebar Footer.*?-->\s*)?<div class="p-4 border-t border-slate-800 bg-slate-950/60">.*?<\/aside>'
$newFooter = @"
<div class="relative z-10 p-2.5 border-t border-amber-200/70 bg-white/50 backdrop-blur-md space-y-1.5 mt-auto">
            <!-- Row 1: Previous (Soft Rose) & Next (Soft Sage/Emerald) Buttons with Subtle Shimmer -->
            <div class="grid grid-cols-2 gap-1.5">
                <a href="chapter_7.html" class="relative overflow-hidden py-1.5 px-2 rounded-lg bg-gradient-to-r from-rose-100 via-rose-50 to-rose-100 hover:from-rose-200 hover:to-rose-100 text-rose-900 font-bold text-[11px] shadow-xs hover:shadow-rose-400/20 transition-all flex items-center justify-center gap-1 group border border-rose-300/80 text-center">
                    <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                    <span class="relative z-10 transform group-hover:translate-x-0.5 transition-transform font-mono text-xs">→</span>
                    <span class="relative z-10">לפרק הקודם</span>
                </a>
                <a href="chapter_9.html" class="relative overflow-hidden py-1.5 px-2 rounded-lg bg-gradient-to-r from-emerald-100 via-emerald-50 to-teal-100 hover:from-emerald-200 hover:to-teal-100 text-emerald-950 font-bold text-[11px] shadow-xs hover:shadow-emerald-400/20 transition-all flex items-center justify-center gap-1 group border border-emerald-300/80 text-center">
                    <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                    <span class="relative z-10">לפרק הבא</span>
                    <span class="relative z-10 transform group-hover:-translate-x-0.5 transition-transform font-mono text-xs">←</span>
                </a>
            </div>
            <!-- Row 2: Back to Main Menu (Soft Sky/Blue Full-Width Button with Subtle Shimmer) -->
            <a href="index.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-blue-100 via-sky-50 to-indigo-100 hover:from-blue-200 hover:to-indigo-100 text-blue-950 font-bold text-[11px] shadow-xs hover:shadow-blue-400/20 transition-all flex items-center justify-center border border-blue-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10">בחזרה לתפריט הראשי</span>
            </a>
        </div>
    </aside>
"@
if ($c -match $footerPattern) {
    $c = [regex]::Replace($c, $footerPattern, $newFooter, 1)
}

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Chapter 8 updated successfully!" -ForegroundColor Green
