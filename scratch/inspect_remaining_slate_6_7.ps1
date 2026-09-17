6..7 | ForEach-Object {
    $ch = $_
    1..5 | ForEach-Object {
        $sim = "simulations/sim_${ch}_$_.js"
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)
        $matches = [regex]::Matches($c, 'class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"')
        if ($matches.Count -gt 0) {
            Write-Host "=== $sim ==="
            foreach ($m in $matches) {
                Write-Host "   $($m.Value)"
            }
        }
    }
}
