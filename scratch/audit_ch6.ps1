$utf8 = [System.Text.Encoding]::UTF8
$html = [System.IO.File]::ReadAllText("chapter_6.html", $utf8)

Write-Host "=== CHAPTER 6 MASTER QA AUDIT ==="
Write-Host "Total File Size:" (Get-Item "chapter_6.html").Length "bytes"
Write-Host "Total Lines:" ($html -split "`n").Count

# 1. Tag Balancing
$tags = @("details", "div", "button", "section", "p", "span", "table")
foreach ($t in $tags) {
    $openCount = ([regex]::Matches($html, "<$t(\s+[^>]*)?>", "IgnoreCase")).Count
    $closeCount = ([regex]::Matches($html, "</$t>", "IgnoreCase")).Count
    $delta = $openCount - $closeCount
    $status = if ($delta -eq 0) { "PASS" } else { "FAIL (Delta: $delta)" }
    Write-Host "Tag <$t>: Open=$openCount, Close=$closeCount -> $status"
}

# 2. Mojibake Checks
$mojibakePattern = [regex]"[\u00C0-\u00FF\u0100-\u017F\uFFFD\u00C3\u00D7\u009F]"
$mojibakeMatches = $mojibakePattern.Matches($html)
Write-Host "Mojibake Matches Count:" $mojibakeMatches.Count
if ($mojibakeMatches.Count -gt 0) {
    Write-Host "Sample Mojibake found:"
    $mojibakeMatches | Select-Object -First 5 | ForEach-Object { Write-Host $_.Value }
}

# 3. Question Counts
$openDetails = [regex]::Matches($html, '<details class="group bg-white[^>]*>').Count
$mcqItems = [regex]::Matches($html, 'class="q-item-box').Count
Write-Host "Open Questions Count:" $openDetails " (Expected: 30)"
Write-Host "MCQ Questions Count:" $mcqItems " (Expected: 30)"

# 4. Simulation Containers
for ($i = 1; $i -le 5; $i++) {
    $cName = "sim-6-$i-container"
    $hasC = $html.Contains($cName)
    Write-Host "Container #$cName : $(if ($hasC) {'FOUND'} else {'MISSING'})"
}

# 5. Check Inline Question Leaks in Tabs 1-6
$mainPart = $html.Substring(0, $html.IndexOf('<div id="questions-modal"'))
$inlineOpenMatches = [regex]::Matches($mainPart, "<details class=""group bg-white rounded-2xl").Count
Write-Host "Inline Open Questions in Tabs:" $inlineOpenMatches " (Expected: 0)"

$inlineMcqMatches = [regex]::Matches($mainPart, "class=""q-item-box").Count
Write-Host "Inline MCQs in Tabs:" $inlineMcqMatches " (Expected: 0)"

Write-Host "=== END OF AUDIT ==="
