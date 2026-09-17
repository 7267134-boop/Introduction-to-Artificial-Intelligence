# Inspect Phase 3: chapter_6, chapter_7, sim_6, sim_7
$ErrorActionPreference = "Stop"

@('chapter_6.html', 'chapter_7.html') | ForEach-Object {
    $f = $_
    $lines = [System.IO.File]::ReadAllLines($f, [System.Text.Encoding]::UTF8)
    Write-Host "=== $f ===" -ForegroundColor Yellow
    for ($i=0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"' -and -not ($lines[$i] -match 'modal|fixed inset-0')) {
            Write-Host "  Line $($i+1): $($lines[$i].Trim())"
        }
    }
}

6..7 | ForEach-Object {
    $ch = $_
    1..5 | ForEach-Object {
        $sim = "simulations/sim_${ch}_$_.js"
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)
        $dark = [regex]::Matches($c, 'bg-slate-900|bg-slate-950').Count
        $wrapper = [regex]::Match($c, '<div[^>]*class="[^"]*(?:bg-slate-900|sim-wrapper)[^"]*"').Value
        Write-Host "$sim : DarkCount=$dark | Wrapper: $wrapper"
    }
}
