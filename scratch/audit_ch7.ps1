$html = [System.IO.File]::ReadAllText("chapter_7.html", [System.Text.Encoding]::UTF8)

Write-Host "======================================================"
Write-Host "CHAPTER 7 AUTOMATED QUALITY ASSURANCE AUDIT"
Write-Host "======================================================"

$allPassed = $true

# 1. Tag Balancing Check
$tagsToCheck = @("div", "section", "details", "button", "table", "thead", "tbody", "tr", "td", "th")
Write-Host "`n1. HTML Tag Balance Check:"
foreach ($tag in $tagsToCheck) {
    $openCount = ([regex]::Matches($html, "<$tag(\s+[^>]*)?>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $closeCount = ([regex]::Matches($html, "</$tag>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $diff = $openCount - $closeCount
    $status = if ($diff -eq 0) { "OK (Delta=0)" } else { "FAILED (Open=$openCount, Close=$closeCount, Diff=$diff)" }
    if ($diff -ne 0) { $allPassed = $false }
    Write-Host "   <$tag>: $openCount open vs $closeCount close -> $status"
}

# 2. Mojibake / Corrupted Character Check
Write-Host "`n2. Mojibake / Corrupted Character Check:"
$mojibakePatterns = @("ï»¿", "Ã", "Â", "â€", "???")
$mojibakeFound = 0
foreach ($pat in $mojibakePatterns) {
    $c = ([regex]::Matches($html, [regex]::Escape($pat))).Count
    if ($c -gt 0) {
        Write-Host "   Warning: Found $c instances of potential mojibake pattern '$pat'"
        $mojibakeFound += $c
    }
}
if ($mojibakeFound -eq 0) {
    Write-Host "   PASS: Zero mojibake characters found!"
} else {
    Write-Host "   FAILED: Total $mojibakeFound suspicious sequences"
    $allPassed = $false
}

# 3. Question Count Audit
Write-Host "`n3. Question Count Verification:"
# Find open questions using span class pattern
$openQuestions = ([regex]::Matches($html, '<span class="text-sm md:text-base">[^\d]*\d+\.\d+:')).Count
$mcqQuestions = ([regex]::Matches($html, 'class="mcq-card[^"]*"')).Count
Write-Host "   Open Questions count: $openQuestions (Expected: 30)"
Write-Host "   MCQ Questions count: $mcqQuestions (Expected: 30)"

if ($openQuestions -eq 30 -and $mcqQuestions -eq 30) {
    Write-Host "   PASS: Exact 30/30 question distribution confirmed!"
} else {
    Write-Host "   FAILED: Expected exactly 30 open and 30 mcq questions."
    $allPassed = $false
}

# 4. Simulation Containers Check
Write-Host "`n4. Simulation Containers Check:"
for ($i = 1; $i -le 5; $i++) {
    $containerId = "sim-7-$i-container"
    if ($html.Contains("id=`"$containerId`"")) {
        Write-Host "   PASS: Container #$containerId exists."
    } else {
        Write-Host "   FAILED: Container #$containerId NOT found!"
        $allPassed = $false
    }
}

# 5. Inline Leak Check (Ensure questions are NOT inside content tabs)
Write-Host "`n5. Inline Questions Leak Check:"
$modalIndex = $html.IndexOf('<div id="questions-modal"')
$contentPart = $html.Substring(0, $modalIndex)
$inlineOpen = ([regex]::Matches($contentPart, '<span class="text-sm md:text-base">[^\d]*\d+\.\d+: ')).Count
$inlineMcq = ([regex]::Matches($contentPart, 'class="mcq-card')).Count
Write-Host "   Inline Open Questions in content tabs: $inlineOpen (Expected: 0)"
Write-Host "   Inline MCQ cards in content tabs: $inlineMcq (Expected: 0)"
if ($inlineOpen -eq 0 -and $inlineMcq -eq 0) {
    Write-Host "   PASS: Zero inline question leaks into content tabs!"
} else {
    Write-Host "   FAILED: Questions leaked into content tabs!"
    $allPassed = $false
}

# 6. Modal Backdrop Click Dismiss Check
Write-Host "`n6. Modal Backdrop Click Dismiss Check:"
if ($html.Contains('onclick="if(event.target === this) closeQuestionsModal()"')) {
    Write-Host "   PASS: Backdrop click handler is correctly installed on #questions-modal."
} else {
    Write-Host "   FAILED: Backdrop click handler missing from #questions-modal!"
    $allPassed = $false
}

# 7. Navigation Buttons Styling Check
Write-Host "`n7. Navigation Buttons Uniformity Check:"
$nextBtns = ([regex]::Matches($html, 'bg-blue-600 hover:bg-blue-700 text-white font-black')).Count
$prevBtns = ([regex]::Matches($html, 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold')).Count
Write-Host "   Uniform Blue Next Buttons found: $nextBtns"
Write-Host "   Uniform Slate Previous Buttons found: $prevBtns"

Write-Host "`n======================================================"
if ($allPassed) {
    Write-Host "AUDIT RESULT: 100% PASSED! PERFECT GOLDEN STANDARD."
} else {
    Write-Host "AUDIT RESULT: SOME CHECKS FAILED. PLEASE REVIEW ABOVE."
}
Write-Host "======================================================"
