$ErrorActionPreference = "Stop"

# Paths
$mainHtmlPath = ".\chapter_9.html"
$boxesPath = ".\scratch\ch9_boxes.html"
$svgsPath = ".\scratch\ch9_svgs.html"
$tab6Path = ".\scratch\ch9_tab6_expanded.html"
$repoTab6Path = ".\scratch\ch9_repo_tab6.html"
$replacementsJsonPath = ".\scratch\ch9_q_replacements.json"
$sidebarGroupPath = ".\scratch\ch9_sidebar_group.html"

# Load files with UTF-8
$html = [System.IO.File]::ReadAllText($mainHtmlPath, [System.Text.Encoding]::UTF8)
$boxesHtml = [System.IO.File]::ReadAllText($boxesPath, [System.Text.Encoding]::UTF8)
$svgsHtml = [System.IO.File]::ReadAllText($svgsPath, [System.Text.Encoding]::UTF8)
$tab6Expanded = [System.IO.File]::ReadAllText($tab6Path, [System.Text.Encoding]::UTF8)
$repoTab6Html = [System.IO.File]::ReadAllText($repoTab6Path, [System.Text.Encoding]::UTF8)
$qReplacements = [System.IO.File]::ReadAllText($replacementsJsonPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$sidebarGroup = [System.IO.File]::ReadAllText($sidebarGroupPath, [System.Text.Encoding]::UTF8)

Write-Output "Extracting modular components..."

function Extract-DivById($content, $id) {
    $startTag = '<div id="' + $id + '"'
    $startIndex = $content.IndexOf($startTag)
    if ($startIndex -lt 0) {
        throw "Could not find element with id: $id"
    }
    $curr = $startIndex + $startTag.Length
    $openCount = 1
    while ($curr -lt $content.Length -and $openCount -gt 0) {
        $nextOpen = $content.IndexOf('<div', $curr)
        $nextClose = $content.IndexOf('</div>', $curr)
        
        if ($nextClose -lt 0) { break }
        
        if ($nextOpen -ge 0 -and $nextOpen -lt $nextClose) {
            $openCount++
            $curr = $nextOpen + 4
        } else {
            $openCount--
            $curr = $nextClose + 6
            if ($openCount -eq 0) {
                return $content.Substring($startIndex, $curr - $startIndex)
            }
        }
    }
    throw "Failed to match closing div for: $id"
}

$box1 = Extract-DivById $boxesHtml "pedagogy-box-tab-1"
$box2 = Extract-DivById $boxesHtml "pedagogy-box-tab-2"
$box3 = Extract-DivById $boxesHtml "pedagogy-box-tab-3"
$box4 = Extract-DivById $boxesHtml "pedagogy-box-tab-4"
$box5 = Extract-DivById $boxesHtml "pedagogy-box-tab-5"
$box6 = Extract-DivById $boxesHtml "pedagogy-box-tab-6"

$svg1 = Extract-DivById $svgsHtml "svg-diagram-tab-1"
$svg2 = Extract-DivById $svgsHtml "svg-diagram-tab-2"
$svg3 = Extract-DivById $svgsHtml "svg-diagram-tab-3"
$svg4 = Extract-DivById $svgsHtml "svg-diagram-tab-4"
$svg5 = Extract-DivById $svgsHtml "svg-diagram-tab-5"
$svg6 = Extract-DivById $svgsHtml "svg-diagram-tab-6"

Write-Output "Applying Step 1: Layout & Sidebar..."
# 1. Body tag
$oldBody = '<body class="bg-slate-50 text-slate-800 flex flex-row min-h-screen">'
$newBody = '<body class="text-slate-800 bg-slate-50 flex h-screen overflow-hidden antialiased">'
$html = $html.Replace($oldBody, $newBody)

# 2. Aside tag
$oldAside = '<aside class="sidebar-animated-mesh w-80 text-stone-700 flex flex-col h-full shadow-2xl z-20 flex-shrink-0 border-l border-amber-200/80 relative overflow-hidden">'
$newAside = '<aside id="sidebar" class="sidebar-animated-mesh w-80 text-stone-700 flex flex-col h-full shadow-2xl z-20 flex-shrink-0 border-l border-amber-200/80 relative overflow-hidden transition-all duration-300">'
$html = $html.Replace($oldAside, $newAside)

# 3. Sidebar grouping before tab-6
$oldNavTab6 = '</div>            <!-- tab-6 -->'
$html = $html.Replace($oldNavTab6, $sidebarGroup)

# 4. Main content area tag
$oldMain = '<main id="main-content" class="flex-1 min-h-screen p-4 md:p-8 lg:p-12 overflow-y-auto">'
$newMain = '<main id="main-content" class="flex-1 overflow-y-auto scroll-smooth bg-slate-50 relative h-full p-4 md:p-8 lg:p-12">'
$html = $html.Replace($oldMain, $newMain)

Write-Output "Applying Step 2 & 3: Banners, Button Removal, Pedagogy Boxes and SVGs..."

$boxes = @($box1, $box2, $box3, $box4, $box5)
$svgs = @($svg1, $svg2, $svg3, $svg4, $svg5)

for ($i = 1; $i -le 5; $i++) {
    $bannerContent = [System.IO.File]::ReadAllText(".\scratch\ch9_banner_$i.html", [System.Text.Encoding]::UTF8)
    $currentBox = $boxes[$i - 1]
    $currentSvg = $svgs[$i - 1]
    
    $bannerRegex = '(?s)(<section id="tab-' + $i + '"[^>]*>\s*<!-- Unit Header Card -->\s*)<div class="bg-gradient-to-r[^"]*backdrop-blur-sm">.*?<\/button>\s*<\/div>\s*<\/div>\s*<\/div>'
    
    $replacement = '$1' + $bannerContent + "`r`n`r`n                " + $currentBox + "`r`n`r`n                " + $currentSvg
    
    if ($html -match $bannerRegex) {
        $html = [regex]::Replace($html, $bannerRegex, $replacement, 1)
        Write-Output "Tab $i Banner, Boxes & SVG applied successfully."
    } else {
        Write-Warning "Tab $i regex match failed!"
    }
}

Write-Output "Applying Step 4: Tab 9.6 Complete Overhaul..."
$tab6Final = $tab6Expanded.Replace("<!-- INSERT:pedagogy-box-tab-6 -->", $box6)
$tab6Final = $tab6Final.Replace("<!-- INSERT:svg-diagram-tab-6 -->", $svg6)

$tab6SectionRegex = '(?s)<section id="tab-6" class="tab-content space-y-8">.*?</section>'
if ($html -match $tab6SectionRegex) {
    $newTab6Section = '<section id="tab-6" class="tab-content space-y-8">' + "`r`n" + $tab6Final + "`r`n            </section>"
    $html = [regex]::Replace($html, $tab6SectionRegex, $newTab6Section, 1)
    Write-Output "Tab 6 Section Overhauled successfully."
} else {
    Write-Warning "Tab 6 section regex did not match!"
}

Write-Output "Applying Step 5: Rephrasing Open Question Titles..."
$replacedCount = 0
foreach ($item in $qReplacements) {
    $origSnippet = '<span class="text-sm md:text-base">' + $item.orig + '</span>'
    $newSnippet = '<span class="text-sm md:text-base">' + $item.new + '</span>'
    if ($html.Contains($origSnippet)) {
        $html = $html.Replace($origSnippet, $newSnippet)
        $replacedCount++
    } else {
        Write-Warning "Could not find exact title snippet: $($item.orig)"
    }
}
Write-Output "Replaced $replacedCount open question titles out of $($qReplacements.Count)."

Write-Output "Applying Step 6: Overhauling Tab 9.6 Repositories (10 Open + 10 MCQ)..."
$repoStart = '<div id="repo-open-tab-6"'
$repoIndex = $html.IndexOf($repoStart)
if ($repoIndex -ge 0) {
    $repoEndMarker = '</div><!-- /questions-repo -->'
    $repoEndIndex = $html.IndexOf($repoEndMarker, $repoIndex)
    if ($repoEndIndex -ge 0) {
        $before = $html.Substring(0, $repoIndex)
        $after = $html.Substring($repoEndIndex)
        $html = $before + $repoTab6Html + "`r`n`r`n    " + $after
        Write-Output "Tab 6 Repositories Replaced successfully."
    } else {
        Write-Warning "Could not find /questions-repo marker!"
    }
} else {
    Write-Warning "Could not find repo-open-tab-6 start!"
}

# Save updated HTML with UTF-8 encoding
[System.IO.File]::WriteAllText($mainHtmlPath, $html, [System.Text.Encoding]::UTF8)
Write-Output "chapter_9.html successfully updated and saved!"
