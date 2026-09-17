$ErrorActionPreference = "Stop"

Write-Host "--- Loading source files ---"
$base = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html.bak_before_overhaul", [System.Text.Encoding]::UTF8)
$boxes = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_boxes.html", [System.Text.Encoding]::UTF8)
$svgs = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_svgs.html", [System.Text.Encoding]::UTF8)
$tab6Expanded = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)
$repoTab6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_repo_tab6.html", [System.Text.Encoding]::UTF8)
$qJson = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_q_replacements.json", [System.Text.Encoding]::UTF8)
$contrastJson = [System.IO.File]::ReadAllText("$PSScriptRoot\contrast_replacements.json", [System.Text.Encoding]::UTF8)
$navTitle = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_sidebar_nav_title.html", [System.Text.Encoding]::UTF8)

$content = $base

# 0. Fix In-Page Formula & Card Contrast Issues
Write-Host "0. Applying in-page contrast fixes from JSON..."
$contrastItems = ConvertFrom-Json $contrastJson
$cFixed = 0
foreach ($ci in $contrastItems) {
    if ($content.Contains($ci.orig)) {
        $content = $content.Replace($ci.orig, $ci.new)
        $cFixed++
    } else {
        Write-Host "   Notice: contrast item not directly found in base, continuing."
    }
}
Write-Host "   Applied $cFixed contrast replacements."

# 1. Update Body tag
Write-Host "1. Updating body tag..."
$oldBody = '<body class="bg-slate-50 text-slate-800 antialiased flex min-h-screen">'
$newBody = '<body class="text-slate-800 bg-slate-50 flex h-screen overflow-hidden antialiased">'
if ($content.Contains($oldBody)) {
    $content = $content.Replace($oldBody, $newBody)
    Write-Host "   Body tag updated successfully."
} else {
    $content = [regex]::Replace($content, '<body class="[^"]*">', $newBody, 1)
}

# 2. Update Aside tag
Write-Host "2. Updating aside tag..."
$oldAside = '<aside class="sidebar-animated-mesh w-80 text-stone-700 flex flex-col h-full shadow-2xl z-20 flex-shrink-0 border-l border-amber-200/80 relative overflow-hidden">'
$newAside = '<aside id="sidebar" class="sidebar-animated-mesh w-80 text-stone-700 flex flex-col h-full shadow-2xl z-20 flex-shrink-0 border-l border-amber-200/80 relative overflow-hidden transition-all duration-300">'
if ($content.Contains($oldAside)) {
    $content = $content.Replace($oldAside, $newAside)
    Write-Host "   Aside tag updated successfully."
} else {
    $content = [regex]::Replace($content, '<aside class="sidebar-animated-mesh[^"]*">', $newAside, 1)
}

# 3. Update Main tag
Write-Host "3. Updating main tag..."
$oldMain = '<main class="flex-1 overflow-y-auto p-4 md:p-10 min-h-screen">'
$newMain = '<main id="main-content" class="flex-1 overflow-y-auto scroll-smooth bg-slate-50 relative h-full p-4 md:p-8 lg:p-12">'
if ($content.Contains($oldMain)) {
    $content = $content.Replace($oldMain, $newMain)
    Write-Host "   Main tag updated successfully."
} else {
    $content = [regex]::Replace($content, '<main class="[^"]*">', $newMain, 1)
}

# 4. Insert sidebar nav group title
Write-Host "4. Inserting sidebar nav group title above Tab 11.6..."
$tab6SidebarTarget = '<!-- tab-6 -->'
if ($content.Contains($tab6SidebarTarget)) {
    $content = $content.Replace($tab6SidebarTarget, "$navTitle`n            $tab6SidebarTarget")
    Write-Host "   Sidebar nav group title inserted."
} else {
    Write-Host "   ERROR: <!-- tab-6 --> not found in sidebar!"
}

# 5. Insert Box $i and SVG $i in Tabs 1 to 5
Write-Host "5. Inserting Pedagogical Boxes and SVGs into Tabs 1 to 5..."
for ($i = 1; $i -le 5; $i++) {
    $boxStart = $boxes.IndexOf("<div id=""pedagogy-box-tab-$i""")
    $nextBoxStart = if ($i -lt 6) { $boxes.IndexOf("<div id=""pedagogy-box-tab-$($i+1)""") } else { $boxes.Length }
    $boxContent = $boxes.Substring($boxStart, $nextBoxStart - $boxStart).Trim()

    $svgStart = $svgs.IndexOf("<div id=""svg-diagram-tab-$i""")
    $nextSvgStart = if ($i -lt 6) { $svgs.IndexOf("<div id=""svg-diagram-tab-$($i+1)""") } else { $svgs.Length }
    $svgContent = $svgs.Substring($svgStart, $nextSvgStart - $svgStart).Trim()

    $pattern = '(?s)(<section id="tab-' + $i + '"[^>]*>.*?<!-- Unit Header Card -->\s*<div class="bg-gradient-to-r from-blue-950[^"]*"[^>]*>.*?</div>\s*</div>)'
    $insertBlock = "`n`n            $boxContent`n`n            $svgContent"
    
    $m = [regex]::Match($content, $pattern)
    if ($m.Success) {
        $insertIdx = $m.Index + $m.Length
        $content = $content.Substring(0, $insertIdx) + $insertBlock + $content.Substring($insertIdx)
        Write-Host "   Tab $i inserted successfully."
    } else {
        Write-Host "   ERROR: Banner pattern for Tab $i not matched!"
    }
}

# 6. Replace Tab 6 section with overhauled content
Write-Host "6. Replacing Tab 11.6 section..."
$tab6SectionPattern = '(?s)<section id="tab-6"[^>]*>.*?</section>'
$newTab6Section = "<section id=""tab-6"" class=""tab-content hidden space-y-8"">`n$tab6Expanded`n</section>"
$mTab6 = [regex]::Match($content, $tab6SectionPattern)
if ($mTab6.Success) {
    $content = $content.Substring(0, $mTab6.Index) + $newTab6Section + $content.Substring($mTab6.Index + $mTab6.Length)
    Write-Host "   Tab 11.6 section replaced successfully."
} else {
    Write-Host "   ERROR: Tab 6 section pattern not matched!"
}

# 7. Replace Tab 6 Questions Repo
Write-Host "7. Replacing Tab 11.6 Questions Repo..."
$repoPattern = '(?s)<div id="repo-open-tab-6">.*?</details>\s*</div>\s*</div>\s*</div>'
$mRepo = [regex]::Match($content, $repoPattern)
if ($mRepo.Success) {
    $content = $content.Substring(0, $mRepo.Index) + $repoTab6 + $content.Substring($mRepo.Index + $mRepo.Length)
    Write-Host "   Questions repo replaced successfully."
} else {
    Write-Host "   ERROR: Repo pattern not matched!"
}

# 8. Apply 25 question title replacements
Write-Host "8. Applying 25 Open Question title replacements..."
$qReplacements = ConvertFrom-Json $qJson
$replacedCount = 0
foreach ($item in $qReplacements) {
    if ($content.Contains($item.orig)) {
        $content = $content.Replace($item.orig, $item.new)
        $replacedCount++
    } else {
        Write-Host "   Notice: title replacement not found, continuing."
    }
}
Write-Host "   Replaced $replacedCount of $($qReplacements.Count) question titles."

# 9. Save to chapter_11.html
Write-Host "9. Writing updated content to chapter_11.html..."
$outPath = "$PSScriptRoot\..\chapter_11.html"
[System.IO.File]::WriteAllText($outPath, $content, [System.Text.Encoding]::UTF8)

$finalLength = (Get-Item $outPath).Length
Write-Host "SUCCESS! chapter_11.html saved with size: $finalLength bytes."
