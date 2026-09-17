$c = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html", [System.Text.Encoding]::UTF8)

# Check 1: Remainder formula card (Image 1)
$hasWhiteRemainder = $c.Contains('text-slate-200')
Write-Host "Contains text-slate-200: $hasWhiteRemainder"
if ($hasWhiteRemainder) {
    # Replace directly
    $c = $c.Replace('text-sm md:text-base text-slate-200', 'text-base md:text-lg text-slate-900 font-bold')
    $c = $c.Replace('text-base md:text-lg text-emerald-400', 'text-base md:text-lg text-emerald-800 font-bold')
    $c = $c.Replace('text-amber-400 font-sans text-xs', 'text-amber-900 font-bold font-sans text-xs')
    Write-Host "Replaced Remainder formula card classes!"
}

# Check 2: Tab 11.5 full tree card
$hasFaintTree = $c.Contains('leading-relaxed pl-2 text-slate-300')
Write-Host "Contains faint tree text-slate-300: $hasFaintTree"
if ($hasFaintTree) {
    $c = $c.Replace('text-emerald-400 font-bold font-sans', 'text-emerald-800 font-bold font-sans')
    $c = $c.Replace('leading-relaxed pl-2 text-slate-300', 'leading-relaxed pl-2 text-slate-900 font-medium')
    Write-Host "Replaced Tab 11.5 tree classes!"
}

# Check 3: Alpha edge cases card
$hasAlphaEdge = $c.Contains('text-emerald-400 font-bold')
Write-Host "Contains text-emerald-400: $hasAlphaEdge"
if ($hasAlphaEdge) {
    $c = $c.Replace('text-emerald-400 font-bold', 'text-emerald-800 font-bold')
    Write-Host "Replaced all text-emerald-400 with text-emerald-800!"
}

[System.IO.File]::WriteAllText("$PSScriptRoot\..\chapter_11.html", $c, [System.Text.Encoding]::UTF8)
Write-Host "Saved updated chapter_11.html!"
