$ErrorActionPreference = "Stop"

$descJson = [System.IO.File]::ReadAllText("scratch\descriptions.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$templates = [System.IO.File]::ReadAllText("scratch\sidebar_templates.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json

function Get-Footer($ch) {
    $prev = $ch - 1
    $next = $ch + 1

    if ($ch -eq 1) {
        return @"
<div class="relative z-10 p-2.5 border-t border-amber-200/70 bg-white/50 backdrop-blur-md space-y-1.5 mt-auto">
            <!-- Row 1: Next Chapter (Soft Emerald Pastel with Silver Waves) -->
            <a href="chapter_2.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-emerald-100 via-emerald-50 to-teal-100 hover:from-emerald-200 hover:to-teal-100 text-emerald-950 font-bold text-[11px] shadow-xs hover:shadow-emerald-400/20 transition-all flex items-center justify-center gap-1 group border border-emerald-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10">לפרק הבא</span>
                <span class="relative z-10 transform group-hover:-translate-x-0.5 transition-transform font-mono text-xs">←</span>
            </a>
            <!-- Row 2: Back to Main Menu (Soft Sky/Blue Full-Width Button) -->
            <a href="index.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-blue-100 via-sky-50 to-indigo-100 hover:from-blue-200 hover:to-indigo-100 text-blue-950 font-bold text-[11px] shadow-xs hover:shadow-blue-400/20 transition-all flex items-center justify-center border border-blue-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10">בחזרה לתפריט הראשי</span>
            </a>
        </div>
    </aside>
"@
    } elseif ($ch -eq 11) {
        return @"
<div class="relative z-10 p-2.5 border-t border-amber-200/70 bg-white/50 backdrop-blur-md space-y-1.5 mt-auto">
            <!-- Row 1: Previous Chapter (Soft Rose Pastel with Silver Waves) -->
            <a href="chapter_10.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-rose-100 via-rose-50 to-rose-100 hover:from-rose-200 hover:to-rose-100 text-rose-900 font-bold text-[11px] shadow-xs hover:shadow-rose-400/20 transition-all flex items-center justify-center gap-1 group border border-rose-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10 transform group-hover:translate-x-0.5 transition-transform font-mono text-xs">→</span>
                <span class="relative z-10">לפרק הקודם</span>
            </a>
            <!-- Row 2: Back to Main Menu (Soft Sky/Blue Full-Width Button) -->
            <a href="index.html" class="relative overflow-hidden w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-blue-100 via-sky-50 to-indigo-100 hover:from-blue-200 hover:to-indigo-100 text-blue-950 font-bold text-[11px] shadow-xs hover:shadow-blue-400/20 transition-all flex items-center justify-center border border-blue-300/80 text-center">
                <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                <span class="relative z-10">בחזרה לתפריט הראשי</span>
            </a>
        </div>
    </aside>
"@
    } else {
        return @"
<div class="relative z-10 p-2.5 border-t border-amber-200/70 bg-white/50 backdrop-blur-md space-y-1.5 mt-auto">
            <!-- Row 1: Previous (Soft Rose) & Next (Soft Sage/Emerald) Buttons with Subtle Shimmer -->
            <div class="grid grid-cols-2 gap-1.5">
                <a href="chapter_$prev.html" class="relative overflow-hidden py-1.5 px-2 rounded-lg bg-gradient-to-r from-rose-100 via-rose-50 to-rose-100 hover:from-rose-200 hover:to-rose-100 text-rose-900 font-bold text-[11px] shadow-xs hover:shadow-rose-400/20 transition-all flex items-center justify-center gap-1 group border border-rose-300/80 text-center">
                    <div class="absolute inset-0 silver-waves-bg pointer-events-none opacity-40"></div>
                    <span class="relative z-10 transform group-hover:translate-x-0.5 transition-transform font-mono text-xs">→</span>
                    <span class="relative z-10">לפרק הקודם</span>
                </a>
                <a href="chapter_$next.html" class="relative overflow-hidden py-1.5 px-2 rounded-lg bg-gradient-to-r from-emerald-100 via-emerald-50 to-teal-100 hover:from-emerald-200 hover:to-teal-100 text-emerald-950 font-bold text-[11px] shadow-xs hover:shadow-emerald-400/20 transition-all flex items-center justify-center gap-1 group border border-emerald-300/80 text-center">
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
    }
}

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

    # 7. Footer
    $footerPattern = '(?s)(<!--\s*Sidebar Footer.*?-->\s*)?<div class="p-[346] border-t border-slate-800[^"]*">.*?<\/aside>'
    $newFooter = Get-Footer $ch
    if ($c -match $footerPattern) {
        $c = [regex]::Replace($c, $footerPattern, $newFooter, 1)
    }

    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    Write-Host "Chapter $ch finished successfully!" -ForegroundColor Green
}
