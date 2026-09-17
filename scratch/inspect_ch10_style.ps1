$c10 = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_10.html", [System.Text.Encoding]::UTF8)

# Find pedagogy boxes in chapter_10.html
$m = [regex]::Match($c10, '(?s)<section id="tab-1"[^>]*>.*?(<div[^>]*>.*?להבין את האינטואיציה.*?</div>\s*</div>\s*</div>)')
if ($m.Success) {
    Write-Host "Found Tab 1 pedagogy box in Ch10:"
    Write-Host $m.Groups[1].Value.Substring(0, [Math]::Min(1200, $m.Groups[1].Value.Length))
} else {
    Write-Host "Searching for 'להבין את האינטואיציה' in Ch10:"
    $idx = $c10.IndexOf("להבין את האינטואיציה")
    if ($idx -ge 0) {
        Write-Host $c10.Substring($idx - 300, 1000)
    }
}

# Also find SVG 1 in chapter_10.html
Write-Host "`n--- Checking SVGs in Ch10 ---"
$svgMatches = [regex]::Matches($c10, '(?s)<div class="[^"]*svg-container[^"]*"[^>]*>.*?</div>\s*</div>')
if ($svgMatches.Count -gt 0) {
    Write-Host "SVG Container 1 in Ch10 (first 600 chars):"
    Write-Host $svgMatches[0].Value.Substring(0, [Math]::Min(600, $svgMatches[0].Value.Length))
} else {
    # Check any svg container in Ch10
    $idxSvg = $c10.IndexOf("<svg")
    if ($idxSvg -ge 0) {
        Write-Host "Around first <svg> in Ch10:"
        Write-Host $c10.Substring($idxSvg - 300, 600)
    }
}
