# Pure ASCII script to inspect Phase 5: Chapters 10 & 11
$ErrorActionPreference = "Stop"

foreach ($f in @('chapter_10.html', 'chapter_11.html')) {
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $ms = [regex]::Matches($c, 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"')
    $dark = 0
    Write-Host ("=== " + $f + " ===")
    foreach ($m in $ms) {
        if (-not ($m.Value -match 'modal|fixed inset-0')) {
            $dark++
            Write-Host ("   " + $m.Value)
        }
    }
    Write-Host ("Total non-modal dark containers in " + $f + ": " + $dark)
}

for ($ch = 10; $ch -le 11; $ch++) {
    for ($s = 1; $s -le 5; $s++) {
        $sim = "simulations/sim_${ch}_${s}.js"
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)
        $dark = [regex]::Matches($c, 'bg-slate-900|bg-slate-950').Count
        $wrapper = [regex]::Match($c, '<div[^>]*class="[^"]*(?:bg-slate-900|bg-slate-950|sim-wrapper)[^"]*"').Value
        Write-Host ($sim + " : DarkCount=" + $dark + " | Wrapper: " + $wrapper)
    }
}
