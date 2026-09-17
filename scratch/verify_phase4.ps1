# Pure ASCII verification for Phase 4 (Chapters 8 & 9 + Sims)
$ErrorActionPreference = "Stop"

Write-Host "=== Phase 4 Verification Audit ==="

# 1. Chapters
foreach ($f in @('chapter_8.html', 'chapter_9.html')) {
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $ms = [regex]::Matches($c, 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"')
    $dark = 0
    foreach ($m in $ms) {
        if (-not ($m.Value -match 'modal|fixed inset-0')) {
            $dark++
            Write-Host ("  [" + $f + "] Non-modal dark container: " + $m.Value)
        }
    }
    Write-Host ($f + " : Dark non-modal containers = " + $dark)
}

# 2. Simulations 8 and 9
for ($ch = 8; $ch -le 9; $ch++) {
    for ($s = 1; $s -le 5; $s++) {
        $sim = "simulations/sim_${ch}_${s}.js"
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)
        $hasBorder = $c.Contains('border-2 border-stone-700/80 shadow-2xl')
        $slateCount = [regex]::Matches($c, 'bg-slate-900|bg-slate-950').Count
        $darkFill = [regex]::Matches($c, "fillStyle\s*=\s*['""]#(?:0f172a|020617|1e293b)['""]").Count
        Write-Host ($sim + " : DarkBorder=" + $hasBorder + " | SlateCount=" + $slateCount + " | DarkFills=" + $darkFill)
    }
}
