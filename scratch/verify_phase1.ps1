# Pure ASCII verification script for Phase 1
$ErrorActionPreference = "Stop"

$sims = Get-ChildItem simulations/sim_1_*.js, simulations/sim_2_*.js -Exclude *.bak
foreach ($s in $sims) {
    $c = [System.IO.File]::ReadAllText($s.FullName, [System.Text.Encoding]::UTF8)
    $hasSlate = [regex]::Matches($c, 'bg-slate-900|bg-slate-950').Count
    $hasDarkFill = [regex]::Matches($c, "ctx\.fillStyle\s*=\s*['""]#(?:0f172a|020617)['""]").Count
    $hasDarkBorder = [regex]::Matches($c, 'border-2 border-stone-700/80').Count
    Write-Host "$($s.Name) : SlateContainers=$hasSlate, DarkCanvasFills=$hasDarkFill, DarkBorder=$hasDarkBorder"
}
