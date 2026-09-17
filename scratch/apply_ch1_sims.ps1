# Pure ASCII script to apply Golden-Amber design + dark outer framing border to Chapter 1 simulations (1.1 - 1.5)
$ErrorActionPreference = "Stop"

function Backup-File($f) {
    Copy-Item $f "$f.bak" -Force
}

# -------------------------------------------------------------
# SIM 1.1
# -------------------------------------------------------------
$file11 = "simulations/sim_1_1.js"
Backup-File $file11
$c11 = [System.IO.File]::ReadAllText($file11, [System.Text.Encoding]::UTF8)

# Outer wrapper
$c11 = $c11.Replace(
    '<div class="sim-wrapper bg-slate-900/95 text-slate-200 rounded-3xl p-5 md:p-7 border border-slate-800 shadow-xl overflow-hidden" dir="rtl">',
    '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl overflow-hidden" dir="rtl">'
)
$c11 = $c11.Replace('border-b border-slate-800/80', 'border-b border-amber-200/80')
$c11 = $c11.Replace('text-lg md:text-xl font-black text-white', 'text-lg md:text-xl font-black text-stone-900')
$c11 = $c11.Replace('bg-indigo-500/20 text-indigo-300 border border-indigo-500/30', 'bg-amber-100 text-amber-900 border border-amber-300/80 font-bold')

# Mode switcher
$c11 = $c11.Replace('bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 text-xs flex items-center gap-1.5', 'bg-white/85 p-1.5 rounded-xl border border-amber-200/80 text-xs flex items-center gap-1.5 shadow-xs')
$c11 = $c11.Replace('px-3 py-1.5 rounded-lg font-bold transition-all bg-blue-600 text-white shadow', 'px-3 py-1.5 rounded-lg font-bold transition-all bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs')
$c11 = $c11.Replace('text-slate-400 hover:text-white', 'text-stone-600 hover:text-amber-900')
$c11 = $c11.Replace('bg-slate-800 hover:bg-slate-700 text-slate-300', 'bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80')

# Canvas & systems list
$c11 = $c11.Replace('bg-slate-950/90 rounded-2xl border border-slate-800', 'bg-[#fffefb] rounded-2xl border border-amber-200/80 shadow-inner')
$c11 = $c11.Replace('bg-slate-950/60 rounded-xl border border-slate-800/80', 'bg-white/85 rounded-xl border border-amber-200/80 shadow-xs')
$c11 = $c11.Replace('border border-slate-800 bg-slate-900/80 hover:bg-slate-800 hover:border-slate-700', 'border border-amber-200/80 bg-white/90 hover:bg-amber-50 hover:border-amber-300 shadow-xs')
$c11 = $c11.Replace('text-xs font-bold text-slate-200 group-hover:text-sky-300', 'text-xs font-bold text-stone-800 group-hover:text-amber-900')
$c11 = $c11.Replace('text-[10px] text-slate-400 truncate', 'text-[10px] text-stone-600 truncate font-medium')

# Details card
$c11 = $c11.Replace('bg-slate-850/80 rounded-2xl border border-slate-800/90', 'bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs')
$c11 = $c11.Replace('text-sm font-black text-white mb-1', 'text-sm font-black text-stone-900 mb-1')
$c11 = $c11.Replace('text-xs text-slate-300 leading-relaxed mb-3', 'text-xs text-stone-700 leading-relaxed mb-3 font-medium')
$c11 = $c11.Replace('bg-indigo-950 text-indigo-300 border border-indigo-800/50', 'bg-amber-100 text-amber-900 border border-amber-300 font-bold')
$c11 = $c11.Replace('bg-indigo-950/40 border border-indigo-800/50 text-xs text-indigo-200 leading-relaxed', 'bg-amber-50/90 border border-amber-300/80 text-xs text-stone-800 leading-relaxed font-medium')

# Telemetry
$c11 = $c11.Replace('text-xs text-slate-400 gap-3 font-mono', 'text-xs text-stone-600 gap-3 font-mono font-medium')

# Canvas logic
$c11 = $c11.Replace("ctx.fillStyle = '#0f172a';", "ctx.fillStyle = '#fffefb';")
$c11 = $c11.Replace("ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';", "ctx.strokeStyle = 'rgba(217, 119, 6, 0.12)';")
$c11 = $c11.Replace("ctx.strokeStyle = '#475569';", "ctx.strokeStyle = '#78350f';")
$c11 = $c11.Replace("drawArrowhead(ctx, w - 25, cy, 0, '#64748b')", "drawArrowhead(ctx, w - 25, cy, 0, '#d97706')")
$c11 = $c11.Replace("drawArrowhead(ctx, 25, cy, Math.PI, '#64748b')", "drawArrowhead(ctx, 25, cy, Math.PI, '#d97706')")
$c11 = $c11.Replace("drawArrowhead(ctx, cx, 20, -Math.PI / 2, '#64748b')", "drawArrowhead(ctx, cx, 20, -Math.PI / 2, '#d97706')")
$c11 = $c11.Replace("drawArrowhead(ctx, cx, h - 20, Math.PI / 2, '#64748b')", "drawArrowhead(ctx, cx, h - 20, Math.PI / 2, '#d97706')")
$c11 = $c11.Replace("ctx.fillStyle = '#94a3b8';", "ctx.fillStyle = '#1c1917';")

# Quadrant titles
$c11 = $c11.Replace("ctx.fillStyle = 'rgba(196, 181, 253, 0.45)';", "ctx.fillStyle = 'rgba(107, 33, 168, 0.85)';")
$c11 = $c11.Replace("ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';", "ctx.fillStyle = 'rgba(3, 105, 161, 0.85)';")
$c11 = $c11.Replace("ctx.fillStyle = 'rgba(253, 230, 138, 0.45)';", "ctx.fillStyle = 'rgba(180, 83, 9, 0.85)';")
$c11 = $c11.Replace("ctx.fillStyle = 'rgba(167, 243, 208, 0.45)';", "ctx.fillStyle = 'rgba(4, 120, 87, 0.85)';")

# Placed system nodes
$c11 = $c11.Replace("ctx.fillStyle = isSelected ? '#fcd34d' : '#93c5fd';", "ctx.fillStyle = isSelected ? '#d97706' : '#2563eb';")
$c11 = $c11.Replace("ctx.fillStyle = isSelected ? '#fef08a' : '#cbd5e1';", "ctx.fillStyle = '#1c1917';")

[System.IO.File]::WriteAllText($file11, $c11, [System.Text.Encoding]::UTF8)
Write-Host "sim_1_1.js updated successfully!" -ForegroundColor Green

# -------------------------------------------------------------
# SIM 1.2
# -------------------------------------------------------------
$file12 = "simulations/sim_1_2.js"
Backup-File $file12
$c12 = [System.IO.File]::ReadAllText($file12, [System.Text.Encoding]::UTF8)

# Outer wrapper
$c12 = $c12.Replace(
    '<div class="sim-wrapper bg-slate-900/95 text-slate-200 rounded-3xl p-5 md:p-7 border border-slate-800 shadow-xl overflow-hidden" dir="rtl">',
    '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl overflow-hidden" dir="rtl">'
)
$c12 = $c12.Replace('border-b border-slate-800/80', 'border-b border-amber-200/80')
$c12 = $c12.Replace('text-lg md:text-xl font-black text-white', 'text-lg md:text-xl font-black text-stone-900')
$c12 = $c12.Replace('bg-indigo-950 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-750', 'bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300 font-bold')

# Controls
$c12 = $c12.Replace('bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md', 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-xs')
$c12 = $c12.Replace('bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md', 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs')
$c12 = $c12.Replace('bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 font-bold text-xs border border-slate-700 hover:border-rose-700', 'bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 font-bold text-xs border border-amber-200/80 shadow-xs')

# Visual rooms grid
$c12 = $c12.Replace('bg-slate-850/80 rounded-2xl border border-slate-800/90 p-4 shadow-inner', 'bg-white/85 rounded-2xl border border-amber-200/80 p-4 shadow-xs')
$c12 = $c12.Replace('bg-[#0f172a] rounded-2xl border border-slate-750', 'bg-[#fffdfa] rounded-2xl border border-amber-200/90 shadow-inner')
$c12 = $c12.Replace('text-slate-400 group-hover:text-white', 'text-stone-700 group-hover:text-amber-950 font-bold')

# Telemetry
$c12 = $c12.Replace('bg-slate-900/90 p-2.5 rounded-xl border border-slate-800', 'bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 shadow-xs text-stone-800')
$c12 = $c12.Replace('text-slate-400 block text-[10px] uppercase', 'text-stone-600 block text-[10px] uppercase font-bold')
$c12 = $c12.Replace('text-sky-300 font-bold text-sm', 'text-amber-900 font-extrabold text-sm')
$c12 = $c12.Replace('text-amber-300 font-bold text-sm', 'text-amber-800 font-extrabold text-sm')
$c12 = $c12.Replace('text-emerald-300 font-bold text-sm', 'text-emerald-800 font-extrabold text-sm')

# Right panels
$c12 = $c12.Replace('bg-slate-900/90 rounded-2xl border border-slate-800 p-4', 'bg-white/85 rounded-2xl border border-amber-200/80 p-4 shadow-xs')
$c12 = $c12.Replace('text-xs font-bold text-slate-300 uppercase tracking-wider mb-2', 'text-xs font-bold text-stone-800 uppercase tracking-wider mb-2')
$c12 = $c12.Replace('border border-slate-800 bg-slate-950 text-xs font-bold text-slate-300 hover:border-slate-700', 'border border-amber-200/80 bg-white/85 text-xs font-bold text-stone-700 hover:bg-amber-50 hover:border-amber-300')
$c12 = $c12.Replace('border border-blue-500 bg-blue-950/40 text-xs font-bold text-white', 'border-2 border-amber-500 bg-amber-100/90 text-xs font-extrabold text-amber-950 shadow-xs')

# JS dynamic room styles in updateUI
$c12 = $c12.Replace(
    "roomEl.className = 'relative rounded-2xl border-2 border-sky-400 bg-sky-950/30 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none ring-2 ring-sky-400/30 shadow-md';",
    "roomEl.className = 'relative rounded-2xl border-2 border-orange-500 bg-amber-100/80 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none ring-2 ring-orange-400/40 shadow-md';"
)
$c12 = $c12.Replace(
    "roomEl.className = 'relative rounded-2xl border-2 border-amber-400/40 bg-amber-950/20 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none';",
    "roomEl.className = 'relative rounded-2xl border-2 border-amber-300 bg-amber-50/70 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none shadow-xs';"
)
$c12 = $c12.Replace(
    "roomEl.className = 'relative rounded-2xl border-2 border-slate-700/60 bg-slate-800/40 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none';",
    "roomEl.className = 'relative rounded-2xl border-2 border-emerald-300/80 bg-emerald-50/50 transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none shadow-xs';"
)

[System.IO.File]::WriteAllText($file12, $c12, [System.Text.Encoding]::UTF8)
Write-Host "sim_1_2.js updated successfully!" -ForegroundColor Green

# -------------------------------------------------------------
# SIM 1.3
# -------------------------------------------------------------
$file13 = "simulations/sim_1_3.js"
Backup-File $file13
$c13 = [System.IO.File]::ReadAllText($file13, [System.Text.Encoding]::UTF8)

# Wrapper
$c13 = $c13.Replace(
    '<div class="sim-wrapper bg-slate-900/95 text-slate-200 rounded-3xl p-5 md:p-7 border border-slate-800 shadow-xl overflow-hidden" dir="rtl">',
    '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl overflow-hidden" dir="rtl">'
)
$c13 = $c13.Replace('border-b border-slate-800/80', 'border-b border-amber-200/80')
$c13 = $c13.Replace('text-lg md:text-xl font-black text-white', 'text-lg md:text-xl font-black text-stone-900')
$c13 = $c13.Replace('bg-cyan-950 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-800/50', 'bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300 font-bold')

# Controls
$c13 = $c13.Replace('bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md', 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-xs')
$c13 = $c13.Replace('bg-slate-800 hover:bg-slate-700 text-slate-300', 'bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 shadow-xs')

# Canvas & panels
$c13 = $c13.Replace('bg-slate-950/90 rounded-2xl border border-slate-800', 'bg-[#fffefb] rounded-2xl border border-amber-200/80 shadow-inner')
$c13 = $c13.Replace('bg-slate-850/80 rounded-2xl border border-slate-800/90', 'bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs')
$c13 = $c13.Replace('bg-slate-900/80 text-slate-300 font-bold text-center text-xs transition-all border border-slate-700 hover:border-slate-600', 'bg-white/90 text-stone-700 font-bold text-center text-xs transition-all border border-amber-200/80 hover:bg-amber-50')
$c13 = $c13.Replace('bg-sky-600 text-white font-bold text-center text-xs transition-all border border-sky-400', 'bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-center text-xs transition-all shadow-xs')

# Mini map & Inspector
$c13 = $c13.Replace('p-3 bg-slate-900/80 rounded-xl border border-slate-750 flex items-center justify-around text-xs font-mono font-bold', 'p-3 bg-white/85 rounded-xl border border-amber-200/80 flex items-center justify-around text-xs font-mono font-bold shadow-xs')
$c13 = $c13.Replace('bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex-1', 'bg-white/85 rounded-2xl border border-amber-200/80 p-4 flex-1 shadow-xs')
$c13 = $c13.Replace('bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-xs space-y-2', 'bg-amber-50/90 p-3 rounded-xl border border-amber-200/80 font-mono text-xs space-y-2 text-stone-900 shadow-xs')
$c13 = $c13.Replace('text-amber-300 mb-2 flex items-center gap-1.5', 'text-amber-950 font-bold mb-2 flex items-center gap-1.5')
$c13 = $c13.Replace('text-cyan-400 font-bold">S<', 'text-amber-900 font-black">S<')

# Telemetry
$c13 = $c13.Replace('border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-slate-400', 'border-t border-amber-200/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-stone-600')
$c13 = $c13.Replace('text-cyan-400 block text-base font-black', 'text-amber-900 block text-base font-black')
$c13 = $c13.Replace('text-blue-400 block text-base font-black', 'text-amber-800 block text-base font-black')
$c13 = $c13.Replace('text-purple-400 block text-base font-black', 'text-purple-900 block text-base font-black')
$c13 = $c13.Replace('text-amber-400 block text-base font-black', 'text-orange-800 block text-base font-black')

# Canvas logic
$c13 = $c13.Replace("ctx.fillStyle = '#0f172a';", "ctx.fillStyle = '#fffefb';")
$c13 = $c13.Replace("ctx.strokeStyle = node.pruned ? 'rgba(251, 113, 133, 0.4)' : 'rgba(148, 163, 184, 0.35)';", "ctx.strokeStyle = node.pruned ? '#f43f5e' : '#d97706';")

$c13 = $c13.Replace("ctx.fillStyle = '#3f1b24'; // soft muted rose`n                ctx.strokeStyle = '#fb7185';", "ctx.fillStyle = '#fee2e2';`n                ctx.strokeStyle = '#e11d48';")
$c13 = $c13.Replace("ctx.fillStyle = '#064e3b'; // soft emerald`n                ctx.strokeStyle = '#6ee7b7';", "ctx.fillStyle = '#d1fae5';`n                ctx.strokeStyle = '#059669';")
$c13 = $c13.Replace("ctx.fillStyle = '#1e293b'; // soft slate`n                ctx.strokeStyle = '#818cf8'; // soft lavender", "ctx.fillStyle = '#fef3c7';`n                ctx.strokeStyle = '#d97706';")
$c13 = $c13.Replace("ctx.fillStyle = '#0f172a'; // deep soft slate`n                ctx.strokeStyle = '#94a3b8'; // soft muted gray", "ctx.fillStyle = '#ffffff';`n                ctx.strokeStyle = '#fcd34d';")
$c13 = $c13.Replace("ctx.fillStyle = node.pruned ? '#fda4af' : (isGoal ? '#a7f3d0' : '#f8fafc');", "ctx.fillStyle = '#1c1917';")

[System.IO.File]::WriteAllText($file13, $c13, [System.Text.Encoding]::UTF8)
Write-Host "sim_1_3.js updated successfully!" -ForegroundColor Green

# -------------------------------------------------------------
# SIM 1.4
# -------------------------------------------------------------
$file14 = "simulations/sim_1_4.js"
Backup-File $file14
$c14 = [System.IO.File]::ReadAllText($file14, [System.Text.Encoding]::UTF8)

# Wrapper
$c14 = $c14.Replace(
    '<div class="sim-wrapper bg-slate-900/95 text-slate-200 rounded-3xl p-5 md:p-7 border border-slate-800 shadow-xl overflow-hidden" dir="rtl">',
    '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl overflow-hidden" dir="rtl">'
)
$c14 = $c14.Replace('border-b border-slate-800/80', 'border-b border-amber-200/80')
$c14 = $c14.Replace('text-lg md:text-xl font-black text-white', 'text-lg md:text-xl font-black text-stone-900')
$c14 = $c14.Replace('bg-amber-950 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-800/50', 'bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300 font-bold')

# Controls
$c14 = $c14.Replace('bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md', 'bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-xs shadow-xs')
$c14 = $c14.Replace('bg-slate-800 hover:bg-slate-700 text-slate-300', 'bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 shadow-xs')

# Left / Right panels
$c14 = $c14.Replace('bg-slate-850/80 rounded-2xl border border-slate-800/90', 'bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs')
$c14 = $c14.Replace('bg-slate-950/90 rounded-2xl border border-slate-800', 'bg-[#fffefb] rounded-2xl border border-amber-200/80 shadow-inner')
$c14 = $c14.Replace('bg-slate-900/80 p-2.5 rounded-xl border border-slate-750 font-mono text-xs text-slate-300', 'bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 font-mono text-xs text-stone-800 shadow-xs')
$c14 = $c14.Replace('bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex-1', 'bg-white/85 rounded-2xl border border-amber-200/80 p-4 flex-1 shadow-xs')
$c14 = $c14.Replace('border border-slate-800 bg-slate-950 text-xs font-bold text-slate-300', 'border border-amber-200/80 bg-white/85 text-xs font-bold text-stone-700 hover:bg-amber-50')
$c14 = $c14.Replace('bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-xs space-y-3 font-mono', 'bg-amber-50/90 p-3 rounded-xl border border-amber-200/80 text-xs space-y-3 font-mono shadow-xs')

# Telemetry
$c14 = $c14.Replace('border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-slate-400', 'border-t border-amber-200/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-stone-600')

# Canvas logic
$c14 = $c14.Replace("ctx.fillStyle = '#0f172a';", "ctx.fillStyle = '#fffefb';")
$c14 = $c14.Replace("ctx.fillStyle = '#065f46'; // soft emerald`n                ctx.strokeStyle = '#6ee7b7';", "ctx.fillStyle = '#d1fae5';`n                ctx.strokeStyle = '#059669';")
$c14 = $c14.Replace("ctx.fillStyle = '#1e3a8a'; // soft blue`n                ctx.strokeStyle = '#93c5fd';", "ctx.fillStyle = '#fef3c7';`n                ctx.strokeStyle = '#d97706';")
$c14 = $c14.Replace("ctx.fillStyle = '#854d0e'; // soft warm amber`n                ctx.strokeStyle = '#fde68a';", "ctx.fillStyle = '#fed7aa';`n                ctx.strokeStyle = '#ea580c';")
$c14 = $c14.Replace("ctx.fillStyle = '#1e293b'; // soft slate`n                ctx.strokeStyle = '#475569';", "ctx.fillStyle = '#ffffff';`n                ctx.strokeStyle = '#fcd34d';")
$c14 = $c14.Replace("ctx.fillStyle = node.status === 'unvisited' ? '#94a3b8' : '#f8fafc';", "ctx.fillStyle = '#1c1917';")

[System.IO.File]::WriteAllText($file14, $c14, [System.Text.Encoding]::UTF8)
Write-Host "sim_1_4.js updated successfully!" -ForegroundColor Green

# -------------------------------------------------------------
# SIM 1.5
# -------------------------------------------------------------
$file15 = "simulations/sim_1_5.js"
Backup-File $file15
$c15 = [System.IO.File]::ReadAllText($file15, [System.Text.Encoding]::UTF8)

# Wrapper
$c15 = $c15.Replace(
    '<div class="sim-wrapper bg-slate-900/95 text-slate-100 rounded-3xl p-5 md:p-7 border border-slate-800/90 shadow-xl overflow-hidden" dir="rtl">',
    '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl overflow-hidden" dir="rtl">'
)
$c15 = $c15.Replace('border-b border-slate-800/80', 'border-b border-amber-200/80')
$c15 = $c15.Replace('text-lg md:text-xl font-black text-white', 'text-lg md:text-xl font-black text-stone-900')
$c15 = $c15.Replace('bg-emerald-950 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-800/50', 'bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300 font-bold')

# Controls
$c15 = $c15.Replace('bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md', 'bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-xs shadow-xs')
$c15 = $c15.Replace('bg-slate-800 hover:bg-slate-700 text-slate-300', 'bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80 shadow-xs')

# Left / Right panels
$c15 = $c15.Replace('bg-slate-850/80 rounded-2xl border border-slate-800/90', 'bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs')
$c15 = $c15.Replace('bg-slate-950/90 rounded-2xl border border-slate-800', 'bg-[#fffefb] rounded-2xl border border-amber-200/80 shadow-inner')
$c15 = $c15.Replace('bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex-1', 'bg-white/85 rounded-2xl border border-amber-200/80 p-4 flex-1 shadow-xs')
$c15 = $c15.Replace('bg-slate-900/80 p-2.5 rounded-xl border border-slate-800', 'bg-amber-50/90 p-2.5 rounded-xl border border-amber-200/80 shadow-xs text-stone-800')

# Canvas grid logic
$c15 = $c15.Replace("ctx.fillStyle = '#0f172a';", "ctx.fillStyle = '#fffefb';")
$c15 = $c15.Replace("ctx.fillStyle = '#334155'; // Soft slate wall", "ctx.fillStyle = '#78716c'; // Stone wall")
$c15 = $c15.Replace("ctx.fillStyle = 'rgba(52, 211, 153, 0.25)'; // Soft mint path", "ctx.fillStyle = 'rgba(234, 88, 12, 0.35)'; // Amber path")
$c15 = $c15.Replace("ctx.fillStyle = 'rgba(99, 102, 241, 0.20)'; // Soft indigo closed", "ctx.fillStyle = 'rgba(217, 119, 6, 0.15)'; // Soft amber closed")
$c15 = $c15.Replace("ctx.fillStyle = 'rgba(245, 158, 11, 0.22)'; // Soft warm amber open", "ctx.fillStyle = 'rgba(251, 191, 36, 0.35)'; // Golden open")
$c15 = $c15.Replace("ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';", "ctx.strokeStyle = 'rgba(217, 119, 6, 0.12)';")

[System.IO.File]::WriteAllText($file15, $c15, [System.Text.Encoding]::UTF8)
Write-Host "sim_1_5.js updated successfully!" -ForegroundColor Green

Write-Host "=== Phase 1: All Chapter 1 and Chapter 2 simulations updated! ===" -ForegroundColor Cyan
