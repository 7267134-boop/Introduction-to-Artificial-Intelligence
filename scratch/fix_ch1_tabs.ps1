# Polish inactive tab button classes in sim_1_3 and sim_1_4
$ErrorActionPreference = "Stop"

$f13 = "simulations/sim_1_3.js"
$c13 = [System.IO.File]::ReadAllText($f13, [System.Text.Encoding]::UTF8)
$c13 = $c13.Replace("bg-slate-950 text-slate-400 font-bold text-center text-xs transition-all border border-slate-800 hover:border-slate-700", "bg-white/85 text-stone-600 font-bold text-center text-xs transition-all border border-amber-200/80 hover:bg-amber-50")
[System.IO.File]::WriteAllText($f13, $c13, [System.Text.Encoding]::UTF8)

$f14 = "simulations/sim_1_4.js"
$c14 = [System.IO.File]::ReadAllText($f14, [System.Text.Encoding]::UTF8)
$c14 = $c14.Replace("bg-slate-950 text-slate-400 font-bold text-xs shadow-md transition-all", "bg-white/85 text-stone-600 font-bold text-xs shadow-xs transition-all border border-amber-200/80")
[System.IO.File]::WriteAllText($f14, $c14, [System.Text.Encoding]::UTF8)

Write-Host "Inactive tab classes polished!" -ForegroundColor Green
