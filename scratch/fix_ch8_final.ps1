# Pure ASCII PowerShell Script to assemble pristine aside for Chapter 8
$ErrorActionPreference = "Stop"

$descJson = [System.IO.File]::ReadAllText("scratch\descriptions.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$templates = [System.IO.File]::ReadAllText("scratch\sidebar_templates.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$tabsJson = [System.IO.File]::ReadAllText("scratch\chapters_8_11_tabs.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$cheatSheet = [System.IO.File]::ReadAllText("scratch\ch8_cheat_sheet.html", [System.Text.Encoding]::UTF8)

function Build-TabHtml($tab) {
    $activeCls = if ($tab.isActive) { " active-nav" } else { "" }
    $titleAttr = $templates.questionBtnTitleTemplate.Replace("{{TAB}}", $tab.id)
    $qMark = $templates.questionMark
    return @"
            <!-- $($tab.id) -->
            <div class="relative group/nav mb-1">
                <button onclick="showTab('$($tab.id)')" id="btn-$($tab.id)" class="nav-btn$activeCls">
                    <span>$($tab.emoji) $($tab.title)</span>
                </button>
                <button onclick="showQuestions('$($tab.id)', '$($tab.modalTitle)', event)"
                    class="$($templates.questionBtnClass)"
                    title="$titleAttr">
                    $qMark
                </button>
            </div>
"@
}

$file8 = "chapter_8.html"
$c8 = [System.IO.File]::ReadAllText($file8, [System.Text.Encoding]::UTF8)

# 1. Clean any old blue active-nav css if present
$c8 = [regex]::Replace($c8, '(?s)\.nav-btn\.active-nav\s*\{[^}]*background:\s*#2563eb[^}]*\}', '')
$c8 = [regex]::Replace($c8, '(?s)\.nav-btn\.active-nav\s*\{[^}]*background:\s*linear-gradient\(135deg,\s*#2563eb[^}]*\}', '')

# 2. Build 6 tabs
$tabsHtml = ""
foreach ($tab in $tabsJson.'8') {
    $tabsHtml += (Build-TabHtml $tab) + "`n"
}

$headerHtml = $templates.headerTemplate.Replace("{{DESC}}", $descJson.'8')
$groupTitle = $templates.navGroupTitleTemplate.Replace("{{CH}}", "8")
$footerHtml = $templates.footerMidTemplate.Replace("{{PREV}}", "7").Replace("{{NEXT}}", "9")

$fullAsideHtml = @"
$($templates.asideOpeningTagWithId)
        $headerHtml

        <!-- Navigation Links List -->
        <div class="relative z-10 flex-1 overflow-y-auto warm-scroll p-3 space-y-1">
            $groupTitle
$tabsHtml
$cheatSheet
        </div>

        $footerHtml
"@

$asidePattern = '(?s)<aside\s+id="sidebar"[^>]*>.*?<\/aside>'
if ($c8 -match $asidePattern) {
    $c8 = [regex]::Replace($c8, $asidePattern, $fullAsideHtml, 1)
    Write-Host "Replaced aside in chapter_8.html" -ForegroundColor Green
} else {
    Write-Error "Could not find aside tag in chapter_8.html"
}

[System.IO.File]::WriteAllText($file8, $c8, [System.Text.Encoding]::UTF8)
Write-Host "Successfully saved chapter_8.html with pristine UTF-8!" -ForegroundColor Green
