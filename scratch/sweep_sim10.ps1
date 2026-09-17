1..5 | ForEach-Object {
    $sim = "simulations/sim_10_$_.js"
    $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)

    $c = [regex]::Replace($c, 'border-amber-200/80/\d+', 'border-amber-200/80')
    $c = $c.Replace('bg-slate-950', 'bg-white/90')
    $c = $c.Replace('bg-slate-900/90', 'bg-white/90')
    $c = $c.Replace('bg-slate-900', 'bg-amber-50/80')
    $c = $c.Replace('border-slate-700', 'border-amber-200/80')

    [System.IO.File]::WriteAllText($sim, $c, [System.Text.Encoding]::UTF8)
    Write-Host "$sim swept successfully!"
}
