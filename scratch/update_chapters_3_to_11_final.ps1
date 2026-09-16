$ErrorActionPreference = "Stop"

$descJson = [System.IO.File]::ReadAllText("scratch\descriptions.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$templates = [System.IO.File]::ReadAllText("scratch\sidebar_templates.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$tabsJson = [System.IO.File]::ReadAllText("scratch\chapters_8_11_tabs.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json

function Get-FooterReplacement($ch) {
    if ($ch -eq 1) {
        return $templates.footerCh1
    } elseif ($ch -eq 11) {
        return $templates.footerCh11
    } else {
        $prev = $ch - 1
        $next = $ch + 1
        return $templates.footerMidTemplate.Replace("{{PREV}}", "$prev").Replace("{{NEXT}}", "$next")
    }
}

function Build-TabHtml($tab) {
    $activeCls = if ($tab.isActive) { " active-nav" } else { "" }
    return @"
            <!-- $($tab.id) -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('$($tab.id)')" id="btn-$($tab.id)" class="nav-btn$activeCls">
                    <span>$($tab.emoji) $($tab.title)</span>
                </button>
                <button onclick="showQuestions('$($tab.id)', '$($tab.modalTitle)', event)"
                    class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-white/90 hover:bg-amber-500 hover:text-white text-amber-700 group-hover/nav:text-amber-800 hover:border-amber-400 flex items-center justify-center text-xs font-bold transition-all border border-amber-200/80 shadow-xs cursor-pointer z-10"
                    title="שאלות ותרגול יחידה $($tab.id)">
                    ❓
                </button>
            </div>
"@
}

# ==========================================
# 1. PROCESS CHAPTERS 3 TO 7
# ==========================================
3..7 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    Write-Host "Updating Chapter $ch..." -ForegroundColor Cyan

    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

    # 1. CSS update
    $cssPattern = '(?s)#sidebar-toggle-btn\s*\{.*?(?=\s*(\/\*\s*Callout|\/\*\s*MCQ|\.concept-box|\.mcq-option-btn))'
    if ($c -match $cssPattern) {
        $c = [regex]::Replace($c, $cssPattern, $templates.cssBlock, 1)
    }

    # 2. Aside tag update
    $asidePattern = '(?s)<aside\s+class="w-80\s+bg-darker[^"]*">'
    if ($c -match $asidePattern) {
        $c = [regex]::Replace($c, $asidePattern, $templates.asideOpeningTag, 1)
    }

    # 3. Header update
    $chStr = "$ch"
    $desc = $descJson.$chStr
    $newHeader = $templates.headerTemplate.Replace("{{DESC}}", $desc)
    $headerPattern = '(?s)<div class="p-5 border-b border-slate-800/90 bg-darker">\s*<h1 class="text-xl font-black text-white[^>]*>.*?<\/div>'
    if ($c -match $headerPattern) {
        $c = [regex]::Replace($c, $headerPattern, $newHeader, 1)
    }

    # 4. Links container
    $c = $c.Replace('<div class="flex-1 overflow-y-auto dark-scroll p-4 pb-20 space-y-1">', '<div class="relative z-10 flex-1 overflow-y-auto warm-scroll p-3 space-y-1">')

    # 5. Dividers
    $c = $c.Replace('<hr class="border-slate-800/80 my-3 opacity-60">', '<hr class="border-amber-200/60 my-2.5 opacity-80">')

    # 6. Question buttons
    $oldBtnCls = 'absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-slate-800/90 hover:bg-blue-600 text-slate-400 group-hover/nav:text-slate-200 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-slate-700/60 shadow-sm cursor-pointer z-10'
    $c = $c.Replace($oldBtnCls, $templates.questionBtnClass)

    # 7. Footer update (matches both original dark footer and any previously inserted footer before </aside>)
    $footerPattern = '(?s)(<!--\s*Sidebar Footer.*?-->\s*)?<div class="[^"]*border-t[^"]*">.*?<\/aside>'
    $newFooter = Get-FooterReplacement $ch
    if ($c -match $footerPattern) {
        $c = [regex]::Replace($c, $footerPattern, $newFooter, 1)
    }

    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    Write-Host "Chapter $ch finished successfully!" -ForegroundColor Green
}

# ==========================================
# 2. PROCESS CHAPTER 8
# ==========================================
Write-Host "Updating Chapter 8..." -ForegroundColor Cyan
$file8 = "chapter_8.html"
$c8 = [System.IO.File]::ReadAllText($file8, [System.Text.Encoding]::UTF8)

# 1. CSS
$cssPattern8 = '(?s)#sidebar-toggle-btn\s*\{.*?(?=\s*(\/\*\s*Callout|\/\*\s*MCQ|\.concept-box|\.mcq-option-btn))'
if ($c8 -match $cssPattern8) {
    $c8 = [regex]::Replace($c8, $cssPattern8, $templates.cssBlock, 1)
}

# 2. Aside tag
$asidePattern8 = '(?s)<aside\s+id="sidebar"\s+class="w-80\s+flex-shrink-0[^"]*">'
if ($c8 -match $asidePattern8) {
    $c8 = [regex]::Replace($c8, $asidePattern8, $templates.asideOpeningTagWithId, 1)
}

# 3. Header
$desc8 = $descJson.'8'
$newHeader8 = $templates.headerTemplate.Replace("{{DESC}}", $desc8)
$headerPattern8 = '(?s)<div class="p-5 border-b border-slate-800/80 bg-slate-950/40">.*?<\/div>\s*<\/div>'
if ($c8 -match $headerPattern8) {
    $c8 = [regex]::Replace($c8, $headerPattern8, $newHeader8, 1)
}

# 4. Nav container
$c8 = $c8.Replace('<div class="flex-1 overflow-y-auto p-4 space-y-1 dark-scroll">', '<div class="relative z-10 flex-1 overflow-y-auto warm-scroll p-3 space-y-1">')

# 5. Nav group title
$c8 = $c8.Replace('<div class="nav-group-title">נושאי הלימוד (6 יחידות לימוד)</div>', '<div class="nav-group-title">נושאי הלימוד של פרק 8</div>')

# 6. Build tabs for Ch 8
$ch8TabsHtml = ""
foreach ($tab in $tabsJson.'8') {
    $ch8TabsHtml += Build-TabHtml $tab
}

$tabsPattern8 = '(?s)<!-- Tab 8\.1 -->.*?<!-- Quick Cheat-Sheet Card -->'
$replacementTabs8 = "$ch8TabsHtml`n            <!-- Quick Cheat-Sheet Card -->"
if ($c8 -match $tabsPattern8) {
    $c8 = [regex]::Replace($c8, $tabsPattern8, $replacementTabs8, 1)
}

# 7. Cheat sheet styling
$cheatOld = 'bg-gradient-to-br from-slate-800/80 to-slate-900 border border-slate-700/60 text-xs space-y-2'
$cheatNew = 'bg-white/60 border border-amber-200/80 text-xs space-y-2 text-stone-700 shadow-xs backdrop-blur-xs'
$c8 = $c8.Replace($cheatOld, $cheatNew)
$c8 = $c8.Replace('font-black text-amber-400 flex items-center gap-1.5', 'font-black text-amber-800 flex items-center gap-1.5')
$c8 = $c8.Replace('text-slate-300 space-y-1 list-disc list-inside text-[11px] leading-relaxed', 'text-stone-600 space-y-1 list-disc list-inside text-[11px] leading-relaxed font-medium')

# 8. Footer
$footerPattern8 = '(?s)(<!--\s*Sidebar Footer.*?-->\s*)?<div class="[^"]*border-t[^"]*">.*?<\/aside>'
$newFooter8 = Get-FooterReplacement 8
if ($c8 -match $footerPattern8) {
    $c8 = [regex]::Replace($c8, $footerPattern8, $newFooter8, 1)
}

[System.IO.File]::WriteAllText($file8, $c8, [System.Text.Encoding]::UTF8)
Write-Host "Chapter 8 finished successfully!" -ForegroundColor Green

# ==========================================
# 3. PROCESS CHAPTERS 9, 10, 11
# ==========================================
9..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    Write-Host "Updating Chapter $ch..." -ForegroundColor Cyan

    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

    # 1. CSS
    $cssPattern = '(?s)#sidebar-toggle-btn\s*\{.*?(?=\s*(\/\*\s*Callout|\/\*\s*MCQ|\.concept-box|\.mcq-option-btn))'
    if ($c -match $cssPattern) {
        $c = [regex]::Replace($c, $cssPattern, $templates.cssBlock, 1)
    }

    # 2. Build tabs
    $chStr = "$ch"
    $tabsHtml = ""
    foreach ($tab in $tabsJson.$chStr) {
        $tabsHtml += Build-TabHtml $tab
    }

    # 3. Replace entire aside
    $desc = $descJson.$chStr
    $headerHtml = $templates.headerTemplate.Replace("{{DESC}}", $desc)
    $footerHtml = Get-FooterReplacement $ch

    $asideInnerHtml = @"
$($templates.asideOpeningTag)
        $headerHtml

        <!-- Navigation Links List -->
        <div class="relative z-10 flex-1 overflow-y-auto warm-scroll p-3 space-y-1">
            <div class="nav-group-title">נושאי הלימוד של פרק $ch</div>
$tabsHtml
        </div>

        $footerHtml
"@

    $fullAsidePattern = '(?s)<aside\s+class="w-80\s+bg-slate-900[^"]*">.*?<\/aside>'
    if ($c -match $fullAsidePattern) {
        $c = [regex]::Replace($c, $fullAsidePattern, $asideInnerHtml, 1)
    }

    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    Write-Host "Chapter $ch finished successfully!" -ForegroundColor Green
}

Write-Host "ALL CHAPTERS 3-11 PROCESSED!" -ForegroundColor Magenta
