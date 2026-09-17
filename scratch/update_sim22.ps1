# Pure ASCII script to update sim_2_2.js to Golden-Amber design
$ErrorActionPreference = "Stop"

$file = "simulations/sim_2_2.js"
Copy-Item $file "$file.bak" -Force
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# 1. Outer wrapper
$c = $c.Replace('bg-slate-900 text-white shadow-2xl border border-slate-800', 'bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 shadow-xl border border-amber-200/90')

# 2. Header & border
$c = $c.Replace('border-b border-slate-800', 'border-b border-amber-200/80')
$c = $c.Replace('bg-indigo-500/20 text-indigo-400 border border-indigo-500/30', 'bg-amber-100 text-amber-900 border border-amber-300/80 font-bold')
$c = $c.Replace('text-lg md:text-xl font-black text-white mt-1', 'text-lg md:text-xl font-black text-stone-900 mt-1')

# 3. Target selector box
$c = $c.Replace('bg-slate-800/90 px-3 py-1.5 rounded-xl border border-slate-700 text-xs', 'bg-white/85 px-3 py-1.5 rounded-xl border border-amber-200/80 text-xs shadow-xs')
$c = $c.Replace('text-slate-400 font-semibold', 'text-stone-700 font-bold')
$c = $c.Replace('bg-slate-950 text-white font-mono font-bold px-2.5 py-1 rounded border border-slate-700 cursor-pointer', 'bg-amber-50 text-stone-900 font-mono font-bold px-2.5 py-1 rounded border border-amber-300/80 cursor-pointer')

# 4. Tab switcher container & buttons
$c = $c.Replace('bg-slate-950/80 border border-slate-800 text-xs font-bold', 'bg-white/80 border border-amber-200/80 text-xs font-bold shadow-xs')
$c = $c.Replace('bg-blue-600 text-white shadow', 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs')
$c = $c.Replace('text-slate-400 hover:text-white', 'text-stone-600 hover:text-amber-900')

# 5. Canvas container
$c = $c.Replace('bg-slate-950/90 border border-slate-800 min-h-[330px]', 'bg-[#fffefb] border border-amber-200/80 min-h-[330px] shadow-inner')

# 6. Terminal and stat cards
$c = $c.Replace('bg-slate-950 border border-slate-800/90 p-4 rounded-2xl flex-1 flex flex-col justify-between font-mono text-xs space-y-3', 'bg-white/85 border border-amber-200/80 p-4 rounded-2xl flex-1 flex flex-col justify-between font-mono text-xs space-y-3 shadow-xs text-stone-800')
$c = $c.Replace('border-b border-slate-800 pb-2 text-cyan-400 font-bold', 'border-b border-amber-200/80 pb-2 text-amber-950 font-bold')
$c = $c.Replace('bg-slate-900 border border-slate-800 p-2.5 rounded-xl space-y-1', 'bg-amber-50/90 border border-amber-200/80 p-2.5 rounded-xl space-y-1 text-stone-800')
$c = $c.Replace('text-slate-400', 'text-stone-600')
$c = $c.Replace('text-white', 'text-stone-900')
$c = $c.Replace('text-blue-400', 'text-amber-800 font-bold')
$c = $c.Replace('text-emerald-400', 'text-emerald-800 font-bold')
$c = $c.Replace('text-cyan-300', 'text-amber-900 font-bold')
$c = $c.Replace('bg-slate-900 p-2 rounded border border-slate-800 font-sans text-slate-300', 'bg-amber-50/70 p-2 rounded-xl border border-amber-200/70 font-sans text-stone-800')

# 7. Controls bar
$c = $c.Replace('border-t border-slate-800', 'border-t border-amber-200/80')
$c = $c.Replace('bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-lg', 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white shadow-md')
$c = $c.Replace('bg-slate-800 hover:bg-slate-700 text-slate-300', 'bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80')
$c = $c.Replace('bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40', 'bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300/80 font-bold')
$c = $c.Replace('bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30', 'bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300/80')

# 8. JavaScript tab click handlers
$oldTabLogic = 'btn.className = ''sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all bg-blue-600 text-white shadow'';'
$newTabLogic = 'btn.className = ''sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs'';'
$c = $c.Replace($oldTabLogic, $newTabLogic)

$oldInactiveTab = 'b.className = ''sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all text-slate-400 hover:text-white'';'
$newInactiveTab = 'b.className = ''sim-2-2-tab-btn px-3 py-1.5 rounded-lg transition-all text-stone-600 hover:text-amber-900'';'
$c = $c.Replace($oldInactiveTab, $newInactiveTab)

# 9. Canvas drawTree background and colors
$oldDrawTreeStart = 'ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);'
$newDrawTreeStart = @'
ctx.fillStyle = '#fffefb';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
'@
$c = $c.Replace($oldDrawTreeStart, $newDrawTreeStart)

# Edges
$c = $c.Replace("ctx.strokeStyle = '#38bdf8';`n                    ctx.lineWidth = 3;", "ctx.strokeStyle = '#ea580c';`n                    ctx.lineWidth = 3.5;")
$c = $c.Replace("ctx.strokeStyle = '#334155';`n                    ctx.lineWidth = 1.5;", "ctx.strokeStyle = '#d97706';`n                    ctx.lineWidth = 1.8;")
$c = $c.Replace("ctx.fillStyle = isTraversed ? '#38bdf8' : '#64748b';", "ctx.fillStyle = isTraversed ? '#c2410c' : '#78350f';")

# Nodes
$oldNodeColors = @'
            if (isTarget) {
                ctx.fillStyle = isCurrent ? '#059669' : '#064e3b';
                ctx.strokeStyle = '#10b981';
                ctx.lineWidth = 3;
            } else if (isCurrent) {
                ctx.fillStyle = '#2563eb';
                ctx.strokeStyle = '#60a5fa';
                ctx.lineWidth = 2.5;
            } else if (isVisited) {
                ctx.fillStyle = '#1e3a8a';
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 2;
            } else {
                ctx.fillStyle = '#0f172a';
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 1.5;
            }
'@

$newNodeColors = @'
            if (isTarget) {
                ctx.fillStyle = isCurrent ? '#fef3c7' : '#ecfdf5';
                ctx.strokeStyle = '#059669';
                ctx.lineWidth = 3;
            } else if (isCurrent) {
                ctx.fillStyle = '#fed7aa';
                ctx.strokeStyle = '#ea580c';
                ctx.lineWidth = 2.5;
            } else if (isVisited) {
                ctx.fillStyle = '#fef08a';
                ctx.strokeStyle = '#ca8a04';
                ctx.lineWidth = 2;
            } else {
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#fcd34d';
                ctx.lineWidth = 1.5;
            }
'@
$c = $c.Replace($oldNodeColors, $newNodeColors)

$c = $c.Replace("ctx.fillStyle = isTarget ? '#a7f3d0' : (isVisited ? '#ffffff' : '#94a3b8');", "ctx.fillStyle = '#1c1917';")
$c = $c.Replace("ctx.fillStyle = 'rgba(56, 189, 248, 0.3)';", "ctx.fillStyle = 'rgba(234, 88, 12, 0.25)';")

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Successfully updated sim_2_2.js!" -ForegroundColor Green
