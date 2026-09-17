# Verification script for Phase 2 (Chapters 3, 4, 5)
$ErrorActionPreference = "Stop"

@('chapter_3.html', 'chapter_4.html', 'chapter_5.html') | ForEach-Object {
    $c = [System.IO.File]::ReadAllText($_, [System.Text.Encoding]::UTF8)
    $dark = [regex]::Matches($c, 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"') | Where-Object { -not ($_.Value.Contains('modal') -or $_.Value.Contains('fixed inset-0')) }
    Write-Host "$_ : Remaining dark containers = $($dark.Count)"
}

3..5 | ForEach-Object {
    $ch = $_
    1..5 | ForEach-Object {
        $sim = "simulations/sim_${ch}_$_.js"
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)
        $dark = [regex]::Matches($c, 'bg-slate-900|bg-slate-950').Count
        $darkFill = [regex]::Matches($c, "ctx\.fillStyle\s*=\s*['""]#(?:0f172a|020617)['""]").Count
        $darkBorder = [regex]::Matches($c, 'border-2 border-stone-700/80').Count
        Write-Host "$sim : Slate=$dark, DarkFills=$darkFill, DarkBorder=$darkBorder"
    }
}
