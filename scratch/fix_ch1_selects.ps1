# Clean up remaining selects and badges in sim_1_2, 1_4, 1_5
$ErrorActionPreference = "Stop"

# sim_1_2
$f12 = "simulations/sim_1_2.js"
$c12 = [System.IO.File]::ReadAllText($f12, [System.Text.Encoding]::UTF8)
$c12 = $c12.Replace('bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200', 'bg-white border border-amber-200/90 rounded-lg p-1.5 text-stone-800 font-bold')
$c12 = $c12.Replace('bg-slate-900/90 backdrop-blur-sm rounded-xl flex items-center justify-center text-slate-400', 'bg-stone-800/75 backdrop-blur-sm rounded-xl flex items-center justify-center text-stone-100 font-bold')
[System.IO.File]::WriteAllText($f12, $c12, [System.Text.Encoding]::UTF8)

# sim_1_4
$f14 = "simulations/sim_1_4.js"
$c14 = [System.IO.File]::ReadAllText($f14, [System.Text.Encoding]::UTF8)
$c14 = $c14.Replace('px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-cyan-300 font-bold', 'px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-[11px] text-amber-900 font-bold')
[System.IO.File]::WriteAllText($f14, $c14, [System.Text.Encoding]::UTF8)

# sim_1_5
$f15 = "simulations/sim_1_5.js"
$c15 = [System.IO.File]::ReadAllText($f15, [System.Text.Encoding]::UTF8)
$c15 = $c15.Replace('bg-slate-900/90 border border-slate-750 rounded-lg p-2 text-slate-200 text-xs font-medium outline-none', 'bg-white border border-amber-200/90 rounded-lg p-2 text-stone-800 text-xs font-bold outline-none')
[System.IO.File]::WriteAllText($f15, $c15, [System.Text.Encoding]::UTF8)

Write-Host "Selects and badges polished!" -ForegroundColor Green
