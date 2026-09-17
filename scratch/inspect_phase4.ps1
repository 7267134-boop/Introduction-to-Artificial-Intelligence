# Pure ASCII script to inspect Phase 4: Chapters 8 & 9
$ErrorActionPreference = "Stop"

foreach ($f in @('chapter_8.html', 'chapter_9.html')) {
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

    # Also find SVGs
    $svgs = [regex]::Matches($c, 'id="(?:ch8|ch9)-svg-[^"]*"')
    Write-Host ("SVG elements in " + $f + ": " + $svgs.Count)
    foreach ($s in $svgs) {
        Write-Host ("   " + $s.Value)
    }
}

for ($ch = 8; $ch -le 9; $ch++) {
    for ($s = 1; $s -le 5; $s++) {
        $sim = "simulations/sim_${ch}_${s}.js"
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)
        $dark = [regex]::Matches($c, 'bg-slate-900|bg-slate-950').Count
        $wrapper = [regex]::Match($c, '<div[^>]*class="[^"]*(?:bg-slate-900|sim-wrapper)[^"]*"').Value
        Write-Host ($sim + " : DarkCount=" + $dark + " | Wrapper: " + $wrapper)
    }
}
