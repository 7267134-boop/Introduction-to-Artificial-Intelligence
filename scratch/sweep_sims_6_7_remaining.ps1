# Pure ASCII script to sweep remaining slate classes in sims 6 and 7
$ErrorActionPreference = "Stop"

for ($ch = 6; $ch -le 7; $ch++) {
    for ($s = 1; $s -le 5; $s++) {
        $sim = "simulations/sim_${ch}_${s}.js"
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)

        # Fix double slash borders if any
        $c = [regex]::Replace($c, 'border-amber-200/80/\d+', 'border-amber-200/80')

        # Slate 950 opacities
        $c = [regex]::Replace($c, 'bg-slate-950/\d+', 'bg-white/90')
        $c = $c.Replace('bg-slate-950', 'bg-amber-100/90')

        # Slate 900 opacities
        $c = [regex]::Replace($c, 'bg-slate-900/\d+', 'bg-amber-50/80')
        $c = $c.Replace('bg-slate-900', 'bg-amber-50/90')

        # Hover slate
        $c = [regex]::Replace($c, 'hover:bg-slate-800/\d+', 'hover:bg-amber-100')

        [System.IO.File]::WriteAllText($sim, $c, [System.Text.Encoding]::UTF8)
        Write-Host "$sim swept successfully!"
    }
}
