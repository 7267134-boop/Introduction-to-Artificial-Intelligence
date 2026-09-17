# Inspect sim_1_3, 1_4, 1_5
$ErrorActionPreference = "Stop"

@('sim_1_3.js', 'sim_1_4.js', 'sim_1_5.js') | ForEach-Object {
    $f = "simulations/$_"
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    Write-Host "=== $_ ===" -ForegroundColor Yellow
    [regex]::Matches($c, '<div[^>]*class="[^"]*(?:bg-slate-900|sim-wrapper)[^"]*"') | ForEach-Object { Write-Host "  Wrapper: $($_.Value)" }
    [regex]::Matches($c, 'ctx\.fillStyle\s*=\s*[''"][^''"]+[''"]') | Select-Object -First 5 | ForEach-Object { Write-Host "  Fill: $($_.Value)" }
}
