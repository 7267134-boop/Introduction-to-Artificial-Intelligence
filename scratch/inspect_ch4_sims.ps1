# Inspect sim_4_*.js
$ErrorActionPreference = "Stop"

1..5 | ForEach-Object {
    $f = "simulations/sim_4_$_.js"
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $hasCanvas = $c.Contains("getContext('2d')")
    $dark = [regex]::Matches($c, 'bg-slate-900|bg-slate-950|#0f172a|#020617').Count
    Write-Host "$f : Canvas=$hasCanvas, DarkMatches=$dark"
    [regex]::Matches($c, '<div[^>]*class="[^"]*(?:bg-slate-900|sim-wrapper)[^"]*"') | Select-Object -First 2 | ForEach-Object {
        Write-Host "  Wrapper: $($_.Value)"
    }
}
