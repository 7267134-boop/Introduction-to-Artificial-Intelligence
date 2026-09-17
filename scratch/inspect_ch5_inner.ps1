# Inspect remaining slate in sim_5_*.js
$ErrorActionPreference = "Stop"

1..5 | ForEach-Object {
    $file = "simulations/sim_5_$_.js"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Host "=== $file ===" -ForegroundColor Yellow
    [regex]::Matches($c, '<[^>]+class="[^"]*bg-slate-(?:900|950)[^"]*"') | ForEach-Object {
        Write-Host "  $($_.Value)"
    }
}
