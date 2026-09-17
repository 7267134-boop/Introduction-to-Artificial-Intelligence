# Polish inner panels of sim_5_*.js
$ErrorActionPreference = "Stop"

1..5 | ForEach-Object {
    $file = "simulations/sim_5_$_.js"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    $c = $c.Replace('bg-slate-950/80', 'bg-white/85')
    $c = $c.Replace('bg-slate-950/70', 'bg-white/85')
    $c = $c.Replace('bg-slate-950/60', 'bg-white/85')
    $c = $c.Replace('bg-slate-950', 'bg-[#fffefb]')
    $c = $c.Replace('bg-slate-900/80', 'bg-amber-50/80')
    $c = $c.Replace('bg-slate-900/60', 'bg-amber-50/60')
    $c = $c.Replace('bg-slate-900/50', 'bg-amber-50/50')
    $c = $c.Replace('bg-slate-900', 'bg-amber-50')
    $c = $c.Replace('border-slate-800/80', 'border-amber-200/80')
    $c = $c.Replace('border-slate-800/60', 'border-amber-200/80')
    $c = $c.Replace('border-slate-800', 'border-amber-200/80')
    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
}
Write-Host "sim_5 inner panels polished!" -ForegroundColor Green
