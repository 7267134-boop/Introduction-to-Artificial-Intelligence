$html = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html", [System.Text.Encoding]::UTF8)
$bak = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html.bak_before_overhaul", [System.Text.Encoding]::UTF8)

Write-Host "================ QA VALIDATION REPORT: CHAPTER 11 ================"

# 1. Div Balance
$openDivsHtml = [regex]::Matches($html, '<div(\s|>)').Count
$closeDivsHtml = [regex]::Matches($html, '</div>').Count
$diffHtml = $openDivsHtml - $closeDivsHtml

$openDivsBak = [regex]::Matches($bak, '<div(\s|>)').Count
$closeDivsBak = [regex]::Matches($bak, '</div>').Count
$diffBak = $openDivsBak - $closeDivsBak

Write-Host "1. DIV Balance:"
Write-Host "   Original HTML: Opens=$openDivsBak, Closes=$closeDivsBak, Diff=$diffBak"
Write-Host "   Updated HTML:  Opens=$openDivsHtml, Closes=$closeDivsHtml, Diff=$diffHtml"
if ($diffHtml -eq $diffBak) {
    Write-Host "   [PASS] Div balance preserved exactly (diff change = 0)!"
} else {
    Write-Host "   [FAIL] Div balance discrepancy: was $diffBak, now $diffHtml"
}

# 2. Check for forbidden phrase using .NET Unicode escapes
# 'דברי המורה הפרטי'
$forbiddenPattern = '\u05D3\u05D1\u05E8\u05D9\s+\u05D4\u05DE\u05D5\u05E8\u05D4\s+\u05D4\u05E4\u05E8\u05D8\u05D9'
$hasForbidden = [regex]::IsMatch($html, $forbiddenPattern)
Write-Host "2. Forbidden phrase check:"
if (-not $hasForbidden) {
    Write-Host "   [PASS] Zero occurrences of forbidden phrase!"
} else {
    Write-Host "   [FAIL] Found forbidden phrase in HTML!"
}

# 3. Pedagogical Boxes (1 to 6)
Write-Host "3. Pedagogical Boxes (1 to 6):"
$allBoxesPresent = $true
for ($i = 1; $i -le 6; $i++) {
    $boxId = "pedagogy-box-tab-$i"
    $hasBox = $html.Contains($boxId)
    if (-not $hasBox) { $allBoxesPresent = $false }
    Write-Host "   Tab $($i) Box ($boxId): $(if ($hasBox) { 'FOUND' } else { 'MISSING' })"
}
if ($allBoxesPresent) {
    Write-Host "   [PASS] All 6 pedagogical boxes present!"
} else {
    Write-Host "   [FAIL] Some pedagogical boxes are missing!"
}

# 4. SVG Diagrams (1 to 6)
Write-Host "4. Vector SVG Diagrams (1 to 6):"
$totalSvgs = [regex]::Matches($html, '<svg(\s|>)').Count
Write-Host "   Total <svg> elements: $totalSvgs"
$allSvgsPresent = $true
for ($i = 1; $i -le 6; $i++) {
    $svgId = "svg-diagram-tab-$i"
    $hasSvg = $html.Contains($svgId)
    if (-not $hasSvg) { $allSvgsPresent = $false }
    Write-Host "   Tab $($i) SVG ($svgId): $(if ($hasSvg) { 'FOUND' } else { 'MISSING' })"
}
if ($allSvgsPresent -and $totalSvgs -eq 7) {
    Write-Host "   [PASS] All 6 diagrams + 1 close icon present (total = 7)!"
} else {
    Write-Host "   [WARNING] Total SVGs = $totalSvgs, All 6 present = $allSvgsPresent"
}

# 5. Layout & Sidebar Containment
Write-Host "5. Layout & Sidebar Containment:"
$hasBodyClass = $html.Contains('class="text-slate-800 bg-slate-50 flex h-screen overflow-hidden antialiased"')
$hasSidebarId = $html.Contains('id="sidebar"')
$hasMainId = $html.Contains('id="main-content"')
$hasNavGroupTitle = $html.Contains('class="nav-group-title"')

Write-Host "   Body h-screen overflow-hidden: $hasBodyClass"
Write-Host "   Sidebar id='sidebar': $hasSidebarId"
Write-Host "   Main id='main-content': $hasMainId"
Write-Host "   Nav-group-title present: $hasNavGroupTitle"
if ($hasBodyClass -and $hasSidebarId -and $hasMainId -and $hasNavGroupTitle) {
    Write-Host "   [PASS] Layout and sidebar containment verified!"
} else {
    Write-Host "   [FAIL] Layout attributes missing!"
}

# 6. Tab 11.6 Expanded Content
Write-Host "6. Tab 11.6 Expanded Content Sections:"
$hasMatrix = $html.Contains('Algorithm Comparison Matrix')
$hasTraps = $html.Contains('10 Critical Exam Traps & Pitfalls')
$hasGlossary = $html.Contains('Professional Glossary')
$hasBridge = $html.Contains('Pedagogical Bridge to Next Horizons')
Write-Host "   Matrix present: $hasMatrix"
Write-Host "   Traps present: $hasTraps"
Write-Host "   Glossary present: $hasGlossary"
Write-Host "   Bridge present: $hasBridge"
if ($hasMatrix -and $hasTraps -and $hasGlossary -and $hasBridge) {
    Write-Host "   [PASS] Tab 11.6 fully expanded with all required pedagogical sections!"
} else {
    Write-Host "   [FAIL] Missing sections in Tab 11.6!"
}

# 7. Questions Repo Verification
Write-Host "7. Questions Repo Verification:"
$totalOpenQ = [regex]::Matches($html, 'class="open-q-item').Count
$totalMcq = [regex]::Matches($html, 'class="mcq-card').Count
Write-Host "   Total Open Questions: $totalOpenQ (Expected: 35 = 25 in tabs 1-5 + 10 in tab 6)"
Write-Host "   Total MCQs: $totalMcq (Expected: 35 = 25 in tabs 1-5 + 10 in tab 6)"
if ($totalOpenQ -eq 35 -and $totalMcq -eq 35) {
    Write-Host "   [PASS] Questions count matches exactly 35 Open and 35 MCQs!"
} else {
    Write-Host "   [FAIL] Questions count mismatch: Open=$totalOpenQ, MCQ=$totalMcq"
}

# 8. Open Question Titles Check (tabs 1 to 5)
Write-Host "8. Question Titles Check:"
$qReplacements = ConvertFrom-Json ([System.IO.File]::ReadAllText("$PSScriptRoot\ch11_q_replacements.json", [System.Text.Encoding]::UTF8))
$foundCount = 0
foreach ($item in $qReplacements) {
    if ($html.Contains($item.new)) {
        $foundCount++
    }
}
Write-Host "   Found $($foundCount) of $($qReplacements.Count) updated question titles."
if ($foundCount -eq $qReplacements.Count) {
    Write-Host "   [PASS] All 25 open question titles successfully updated!"
} else {
    Write-Host "   [WARNING] Missing some updated titles!"
}

# 9. Simulation Contrast Check
Write-Host "9. Simulation Contrast Check:"
$simFiles = Get-ChildItem -Path "$PSScriptRoot\..\simulations" -Filter "sim_11_*.js"
$totalRemainingStone = 0
foreach ($f in $simFiles) {
    $fc = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    $sc = [regex]::Matches($fc, 'stone-').Count
    $totalRemainingStone += $sc
}
Write-Host "   Remaining 'stone-' classes in sim_11_*.js: $totalRemainingStone"
if ($totalRemainingStone -eq 0) {
    Write-Host "   [PASS] Zero stone- classes remaining in simulations!"
} else {
    Write-Host "   [FAIL] Found $totalRemainingStone stone- classes in simulations!"
}

Write-Host "=================================================================="
