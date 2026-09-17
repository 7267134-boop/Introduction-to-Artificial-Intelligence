# Inspect sim_1_*.js for dark classes and canvas usage
$ErrorActionPreference = "Stop"

Get-ChildItem simulations/sim_1_*.js | ForEach-Object {
    $f = $_.Name
    $c = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    $hasCanvas = $c.Contains("getContext('2d')")
    $darkClasses = [regex]::Matches($c, 'bg-slate-\d+|bg-darker|#0f172a|#020617|#1e293b').Count
    Write-Host "$f : Canvas=$hasCanvas, Dark matches=$darkClasses"
}
