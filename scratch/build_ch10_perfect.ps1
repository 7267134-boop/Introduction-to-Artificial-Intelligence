# Pure ASCII script to assemble Chapter 10 overhaul
$srcPath = "chapter_10.html.bak_before_overhaul"
$dstPath = "chapter_10.html"

Write-Host "Reading base file and components..."
$c = [System.IO.File]::ReadAllText($srcPath, [System.Text.Encoding]::UTF8)
$sideGroup = [System.IO.File]::ReadAllText("scratch\ch10_sidebar_group.html", [System.Text.Encoding]::UTF8)
$bAll = [System.IO.File]::ReadAllText("scratch\ch10_boxes.html", [System.Text.Encoding]::UTF8)
$sAll = [System.IO.File]::ReadAllText("scratch\ch10_svgs.html", [System.Text.Encoding]::UTF8)
$t6 = [System.IO.File]::ReadAllText("scratch\ch10_tab6_expanded.html", [System.Text.Encoding]::UTF8)
$rep6 = [System.IO.File]::ReadAllText("scratch\ch10_repo_tab6.html", [System.Text.Encoding]::UTF8)
$repJson = [System.IO.File]::ReadAllText("scratch\ch10_q_replacements.json", [System.Text.Encoding]::UTF8)

# 1. Layout: Body, Aside, Main, Sidebar Group
Write-Host "1. Updating layout and sidebar..."
$c = $c.Replace('<body class="bg-slate-50 text-slate-800 antialiased flex min-h-screen">', '<body class="text-slate-800 bg-slate-50 flex h-screen overflow-hidden antialiased">')
$c = $c.Replace('<aside class="sidebar-animated-mesh w-80 text-stone-700 flex flex-col h-full shadow-2xl z-20 flex-shrink-0 border-l border-amber-200/80 relative overflow-hidden">', '<aside id="sidebar" class="sidebar-animated-mesh w-80 text-stone-700 flex flex-col h-full shadow-2xl z-20 flex-shrink-0 border-l border-amber-200/80 relative overflow-hidden transition-all duration-300">')
$c = $c.Replace('<main class="flex-1 overflow-y-auto p-4 md:p-10 min-h-screen">', '<main id="main-content" class="flex-1 overflow-y-auto scroll-smooth bg-slate-50 relative h-full p-4 md:p-8 lg:p-12">')
$c = $c.Replace('</div>            <!-- tab-6 -->', $sideGroup.Trim())

# 2. Insert Pedagogy Boxes and SVGs into Tabs 1-5
Write-Host "2. Inserting pedagogy boxes and SVGs into Tabs 1-5..."
for ($i = 1; $i -le 5; $i++) {
    $next = $i + 1
    if ($i -lt 6) {
        $bPattern = '(?s)<div id="pedagogy-box-tab-' + $i + '".*?(?=(<!-- =+\s*TAB|$)|\s*<div id="pedagogy-box-tab-' + $next + '")'
    } else {
        $bPattern = '(?s)<div id="pedagogy-box-tab-' + $i + '".*'
    }
    $bm = [regex]::Match($bAll, $bPattern)
    $boxHtml = $bm.Value.Trim()

    $sPattern = '(?s)<div id="svg-diagram-tab-' + $i + '"[^>]*>.*?</svg>\s*</div>'
    $sm = [regex]::Match($sAll, $sPattern)
    $svgHtml = $sm.Value.Trim()

    # Find section tab-$i
    $secPattern = '(?s)(<section id="tab-' + $i + '"[^>]*>.*?<!-- Unit Header Card -->\s*<div class="bg-gradient-to-r from-blue-950[^"]*"[^>]*>.*?</div>\s*</div>)'
    $mSec = [regex]::Match($c, $secPattern)
    if ($mSec.Success) {
        $bannerWithSection = $mSec.Value
        $insertContent = "`r`n`r`n" + $boxHtml + "`r`n`r`n" + $svgHtml + "`r`n"
        $newSec = $bannerWithSection + $insertContent
        $c = $c.Replace($bannerWithSection, $newSec)
        Write-Host "  Tab $($i): Successfully inserted box and SVG!"
    } else {
        Write-Error "  Tab $($i): Banner pattern failed to match!"
    }
}

# 3. Replace Tab 6 section with overhauled content
Write-Host "3. Replacing Tab 6 section..."
$sec6Pattern = '(?s)<section id="tab-6" class="tab-content space-y-8 hidden">.*?</section>'
$sec6Replacement = "<section id=`"tab-6`" class=`"tab-content space-y-8 hidden`">`r`n" + $t6.Trim() + "`r`n</section>"
$sec6Match = [regex]::Match($c, $sec6Pattern)
if ($sec6Match.Success) {
    $c = $c.Replace($sec6Match.Value, $sec6Replacement)
    Write-Host "  Tab 6 section replaced successfully!"
} else {
    Write-Error "  Tab 6 section match failed!"
}

# 4. Replace Tab 6 Questions in repo
Write-Host "4. Replacing Questions Repo for Tab 6..."
$idx = $c.IndexOf('<div id="repo-open-tab-6"')
$endIdx = $c.IndexOf('</div><!-- /questions-repo -->')
if ($idx -gt 0 -and $endIdx -gt $idx) {
    $c = $c.Substring(0, $idx) + $rep6.Trim() + "`r`n    " + $c.Substring($endIdx)
    Write-Host "  Questions Repo for Tab 6 replaced successfully!"
} else {
    Write-Error "  Questions Repo indices failed!"
}

# 5. Rephrase all 25 Open Question Titles
Write-Host "5. Rephrasing open question titles..."
$items = ConvertFrom-Json $repJson
$replacedCount = 0
foreach ($item in $items) {
    if ($c.Contains($item.orig)) {
        $c = $c.Replace($item.orig, $item.new)
        $replacedCount++
    } else {
        Write-Warning "  Title not found: $($item.orig)"
    }
}
Write-Host "  Replaced $replacedCount / $($items.Count) titles successfully!"

# 6. Write out result
Write-Host "Writing result to $dstPath..."
[System.IO.File]::WriteAllText($dstPath, $c, [System.Text.Encoding]::UTF8)
Write-Host "Done! New chapter_10.html size: $((Get-Item $dstPath).Length) bytes."
