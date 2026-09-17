$c = [System.IO.File]::ReadAllText("chapter_10.html", [System.Text.Encoding]::UTF8)

# 1. Div balance
$opens = ([regex]::Matches($c, "<div\b")).Count
$closes = ([regex]::Matches($c, "</div>")).Count
Write-Host ("1. Div tags: opens=" + $opens + ", closes=" + $closes + ", diff=" + ($opens - $closes))

# 2. Check forbidden teacher phrase
$hasTeacher = $c.Contains([System.Text.Encoding]::UTF8.GetString([byte[]]@(0xD7,0x93,0xD7,0x91,0xD7,0xA8,0xD7,0x99,0x20,0xD7,0x94,0xD7,0x9E,0xD7,0x95,0xD7,0xA8,0xD7,0x94)))
Write-Host ("2. Forbidden teacher phrase found: " + $hasTeacher)

# 3. Check pedagogy boxes and SVGs
for ($i = 1; $i -le 6; $i++) {
    $bBox = $c.Contains('pedagogy-box-tab-' + $i)
    $bSvg = $c.Contains('svg-diagram-tab-' + $i)
    Write-Host ("3. Tab " + $i + ": Box=" + $bBox + ", SVG=" + $bSvg)
}

# 4. Total SVGs count
$svgCount = ([regex]::Matches($c, "<svg\b")).Count
Write-Host ("4. Total <svg> tags: " + $svgCount + " (Expected: 7)")

# 5. Question counts per tab in repo
for ($i = 1; $i -le 6; $i++) {
    $openTag = 'id="repo-open-tab-' + $i + '"'
    $mcqTag = 'id="repo-mcq-tab-' + $i + '"'
    $hasOpen = $c.Contains($openTag)
    $hasMcq = $c.Contains($mcqTag)
    Write-Host ("5. Tab " + $i + " Repo tags: open=" + $hasOpen + ", mcq=" + $hasMcq)
}

# 6. Check question mark on open question titles
$qMarkCount = ([regex]::Matches($c, '\?</span>|\?<\/span>')).Count
Write-Host ("6. Question mark spans in open questions: " + $qMarkCount)
