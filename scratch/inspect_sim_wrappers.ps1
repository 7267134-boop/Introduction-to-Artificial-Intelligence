# Inspect wrappers and canvas fills across simulations
$ErrorActionPreference = "Stop"

$sampleSims = @('sim_3_1.js', 'sim_4_1.js', 'sim_6_1.js', 'sim_8_1.js', 'sim_10_1.js', 'sim_11_1.js')
foreach ($s in $sampleSims) {
    $c = [System.IO.File]::ReadAllText("simulations/$s", [System.Text.Encoding]::UTF8)
    $wrapperMatch = [regex]::Match($c, '<div[^>]*class="[^"]*(?:bg-slate-900|bg-slate-950|sim-wrapper)[^"]*"')
    $canvasBgMatch = [regex]::Match($c, 'ctx\.fillStyle\s*=\s*[''"][#0-9a-zA-Z]+[''"]')
    Write-Host "=== $s ===" -ForegroundColor Yellow
    if ($wrapperMatch.Success) { Write-Host "  Wrapper: $($wrapperMatch.Value)" }
    if ($canvasBgMatch.Success) { Write-Host "  Canvas fill: $($canvasBgMatch.Value)" }
}
