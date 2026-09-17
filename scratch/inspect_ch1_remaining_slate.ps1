# Inspect remaining slate in sim_1_2 to 1_5
$ErrorActionPreference = "Stop"

@('sim_1_2.js', 'sim_1_3.js', 'sim_1_4.js', 'sim_1_5.js') | ForEach-Object {
    $f = "simulations/$_"
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    Write-Host "=== $_ ===" -ForegroundColor Yellow
    [regex]::Matches($c, '<[^>]+class="[^"]*bg-slate-(?:900|950)[^"]*"') | ForEach-Object {
        Write-Host "  $($_.Value)"
    }
}
