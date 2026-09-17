$c = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html", [System.Text.Encoding]::UTF8)

# Find all blocks with formulas $$...$$ or \[...\]
$formulaMatches = [regex]::Matches($c, '(?s)<div[^>]*class="[^"]*(?:bg-gradient-to-br|bg-gradient-to-r|border-amber|p-4|p-5|p-6)[^"]*"[^>]*>.*?(\$\$.*?\$\$).*?</div>')

Write-Host "Formula container matches: $($formulaMatches.Count)"

$issues = @()
for ($i = 0; $i -lt $formulaMatches.Count; $i++) {
    $m = $formulaMatches[$i]
    $val = $m.Value
    # Check if container has light background (amber-50, white, slate-50) AND light text (slate-200, slate-300, emerald-400, amber-400, text-white, text-stone-400)
    $hasLightBg = $val -match 'from-amber-50|via-\[#fffdfa\]|bg-amber-50|bg-white|bg-slate-50'
    $hasLightText = $val -match 'text-slate-200|text-slate-300|text-stone-300|text-stone-400|text-white|text-emerald-400|text-amber-400'
    
    if ($hasLightBg -and $hasLightText) {
        $startIdx = $m.Index
        Write-Host "`n=== Issue at index $startIdx ==="
        Write-Host $val.Substring(0, [Math]::Min(400, $val.Length))
        $issues += $val
    }
}

Write-Host "`nTotal contrast issues found: $($issues.Count)"
