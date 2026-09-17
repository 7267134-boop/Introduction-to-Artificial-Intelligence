# Inspect wrappers of sim_3_2 to sim_3_5
$ErrorActionPreference = "Stop"

2..5 | ForEach-Object {
    $f = "simulations/sim_3_$_.js"
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    Write-Host "=== $f ===" -ForegroundColor Yellow
    [regex]::Matches($c, '<div[^>]*class="[^"]*(?:bg-slate-900|sim-wrapper)[^"]*"') | ForEach-Object {
        Write-Host "  $($_.Value)"
    }
}
