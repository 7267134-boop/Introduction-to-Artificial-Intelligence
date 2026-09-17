# Inspect sim_3_*.js
$ErrorActionPreference = "Stop"

Get-ChildItem simulations/sim_3_*.js | ForEach-Object {
    $c = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    $hasCanvas = $c.Contains("getContext('2d')")
    $dark = [regex]::Matches($c, 'bg-slate-900|bg-slate-950|#0f172a|#020617').Count
    Write-Host "$($_.Name) : Canvas=$hasCanvas, DarkMatches=$dark"
}
