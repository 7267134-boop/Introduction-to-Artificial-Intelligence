# Comprehensive Global Audit across ALL 11 Chapters and ALL 55 Simulations
$ErrorActionPreference = "Stop"

Write-Host "============================================================"
Write-Host "   GLOBAL AUDIT: 11 CHAPTERS & 55 SIMULATIONS"
Write-Host "============================================================"

$totalDarkBoxes = 0
1..11 | ForEach-Object {
    $f = "chapter_$_.html"
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $ms = [regex]::Matches($c, 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"')
    $dark = 0
    foreach ($m in $ms) {
        if (-not ($m.Value -match 'modal|fixed inset-0')) {
            $dark++
            Write-Host ("  [" + $f + "] Dark box: " + $m.Value)
        }
    }
    $totalDarkBoxes += $dark
    Write-Host ("  [Ch " + $_ + "] " + $f + " : Non-modal dark boxes = " + $dark)
}
Write-Host "------------------------------------------------------------"
Write-Host ("Total non-modal dark boxes across all 11 chapters: " + $totalDarkBoxes)

Write-Host ""
Write-Host "============================================================"
Write-Host "   AUDIT OF 55 SIMULATIONS"
Write-Host "============================================================"

$missingBorderCount = 0
$totalSimSlate = 0
$totalDarkFills = 0

1..11 | ForEach-Object {
    $ch = $_
    1..5 | ForEach-Object {
        $s = $_
        $sim = "simulations/sim_${ch}_${s}.js"
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)
        
        $hasBorder = $c.Contains('border-2 border-stone-700/80')
        if (-not $hasBorder) { 
            $missingBorderCount++ 
            Write-Host ("  [SIM ${ch}.${s}] MISSING DARK BORDER!")
        }

        $slateCount = [regex]::Matches($c, 'bg-slate-900|bg-slate-950').Count
        $totalSimSlate += $slateCount
        if ($slateCount -gt 0) {
            Write-Host ("  [SIM ${ch}.${s}] Remaining Slate = " + $slateCount)
        }

        $darkFills = [regex]::Matches($c, "fillStyle\s*=\s*['""]#(?:0f172a|020617|1e293b|090d16)['""]").Count
        $totalDarkFills += $darkFills
        if ($darkFills -gt 0) {
            Write-Host ("  [SIM ${ch}.${s}] Dark Canvas Fills = " + $darkFills)
        }
    }
}

Write-Host "------------------------------------------------------------"
Write-Host ("Simulations with dark border: " + (55 - $missingBorderCount) + "/55")
Write-Host ("Total remaining slate in simulations: " + $totalSimSlate)
Write-Host ("Total remaining dark canvas fills: " + $totalDarkFills)
Write-Host "============================================================"
