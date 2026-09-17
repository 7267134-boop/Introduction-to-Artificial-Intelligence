# Pure ASCII script to apply Phase 2: Chapters 3, 4, 5 (HTML + Simulations)
$ErrorActionPreference = "Stop"

function Backup-File($f) {
    Copy-Item $f "$f.bak" -Force
}

Write-Host "=== Starting Phase 2 Transformation ===" -ForegroundColor Cyan

# =========================================================================
# 1. chapter_3.html
# =========================================================================
$f3 = "chapter_3.html"
Backup-File $f3
$c3 = [System.IO.File]::ReadAllText($f3, [System.Text.Encoding]::UTF8)

# Box 1: Line 1040 (Game rules card)
$c3 = $c3.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 my-4 space-y-3">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 my-4 space-y-3 shadow-md">'
)
# Mini formula cards: Lines 1327, 1358, 1391, 1424
$c3 = $c3.Replace(
    '<div class="p-3.5 bg-slate-900 text-white rounded-xl font-mono text-xs md:text-sm">',
    '<div class="p-3.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 rounded-xl font-mono text-xs md:text-sm border border-amber-200/90 shadow-xs">'
)
$c3 = $c3.Replace(
    '<div class="p-3.5 bg-slate-900 text-white rounded-xl font-mono text-xs md:text-sm text-center">',
    '<div class="p-3.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 rounded-xl font-mono text-xs md:text-sm text-center border border-amber-200/90 shadow-xs">'
)

# Table headers: Line 2074 & 3086
$c3 = $c3.Replace(
    '<tr class="bg-slate-900 text-white font-bold">',
    '<tr class="bg-amber-100/90 text-stone-900 font-bold border-b border-amber-300">'
)
$c3 = $c3.Replace('border border-slate-800 w-1/4">', 'border border-amber-200/80 w-1/4 text-stone-900">')
$c3 = $c3.Replace('border border-slate-800 w-3/8 text-sky-400">', 'border border-amber-200/80 w-3/8 text-sky-950 font-black">')
$c3 = $c3.Replace('border border-slate-800 w-3/8 text-amber-400">', 'border border-amber-200/80 w-3/8 text-amber-950 font-black">')
$c3 = $c3.Replace('<th class="p-3 border border-slate-800">', '<th class="p-3 border border-amber-200/80 text-stone-900 font-bold">')

# Tree structure components: Line 2194
$c3 = $c3.Replace(
    '<div class="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 my-6 shadow-md">',
    '<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 my-6 shadow-md">'
)
$c3 = $c3.Replace('class="font-bold text-sm text-cyan-400">', 'class="font-extrabold text-sm text-amber-950">')
$c3 = $c3.Replace('class="text-xs bg-slate-800 px-2.5 py-1 rounded text-slate-400 font-mono">', 'class="text-xs bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded font-mono font-bold">')
$c3 = $c3.Replace('bg-emerald-950/80 border-2 border-emerald-500 text-center space-y-0.5 shadow-lg w-64', 'bg-emerald-50/90 border-2 border-emerald-600 text-center space-y-0.5 shadow-sm w-64 text-stone-800')
$c3 = $c3.Replace('text-emerald-400 font-bold block">', 'text-emerald-900 font-black block">')
$c3 = $c3.Replace('text-slate-300">MAX', 'text-stone-700">MAX')
$c3 = $c3.Replace('bg-blue-950/80 border-2 border-blue-500 text-center space-y-0.5 shadow-md w-72', 'bg-sky-50/90 border-2 border-sky-600 text-center space-y-0.5 shadow-sm w-72 text-stone-800')
$c3 = $c3.Replace('text-blue-400 font-bold block">', 'text-sky-900 font-black block">')
$c3 = $c3.Replace('text-slate-300">', 'text-stone-700">')
$c3 = $c3.Replace('text-slate-500 text-sm', 'text-stone-600 font-bold text-sm')

# Formula box: Line 2319
$c3 = $c3.Replace(
    'class="p-6 rounded-2xl bg-slate-900 text-white font-mono text-xs md:text-sm shadow-xl my-4 leading-relaxed overflow-x-auto">',
    'class="p-6 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 font-mono text-xs md:text-sm shadow-md my-4 leading-relaxed overflow-x-auto">'
)

# Second tree diagram: Line 2365
$c3 = $c3.Replace('bg-emerald-950 border-2 border-emerald-500 text-center shadow-lg w-56', 'bg-amber-100/90 border-2 border-amber-500 text-center shadow-sm w-56 text-stone-900')
$c3 = $c3.Replace('text-xl font-black text-emerald-400">', 'text-xl font-black text-amber-950">')
$c3 = $c3.Replace('text-[10px] text-emerald-300 block">', 'text-[10px] text-amber-900 font-bold block">')
$c3 = $c3.Replace('bg-blue-950 border-2 border-blue-500 shadow-md', 'bg-sky-50/90 border-2 border-sky-400 shadow-xs text-stone-900')
$c3 = $c3.Replace('text-base font-black text-blue-300">', 'text-base font-black text-sky-950">')
$c3 = $c3.Replace('bg-slate-800 border border-slate-700', 'bg-white/90 border border-amber-200/80 text-stone-800 shadow-xs')
$c3 = $c3.Replace('bg-emerald-950/60 border border-emerald-500/50', 'bg-amber-50 border border-amber-300/80 text-stone-900')
$c3 = $c3.Replace('text-emerald-400">+', 'text-amber-900 font-bold">+')

[System.IO.File]::WriteAllText($f3, $c3, [System.Text.Encoding]::UTF8)
Write-Host "chapter_3.html updated successfully!" -ForegroundColor Green

# =========================================================================
# 2. simulations/sim_3_1.js to sim_3_5.js
# =========================================================================
1..5 | ForEach-Object {
    $file = "simulations/sim_3_$_.js"
    Backup-File $file
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    
    # Outer wrapper with dark framing border
    $c = $c.Replace(
        '<div class="bg-slate-900 text-slate-100 rounded-2xl p-6 border border-slate-800 shadow-2xl space-y-6">',
        '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">'
    )
    $c = $c.Replace(
        '<div class="bg-slate-900 text-slate-100 rounded-2xl p-6 border border-slate-800 shadow-2xl space-y-6 select-none">',
        '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none" dir="rtl">'
    )
    
    # Toolbar & headers
    $c = $c.Replace('border-b border-slate-800 pb-4', 'border-b border-amber-200/80 pb-4')
    $c = $c.Replace('text-lg font-black text-white', 'text-lg font-black text-stone-900')
    $c = $c.Replace('text-lg md:text-xl font-black text-white', 'text-lg md:text-xl font-black text-stone-900')
    $c = $c.Replace('text-xs text-slate-400 mt-1', 'text-xs text-stone-600 mt-1 font-medium')
    $c = $c.Replace('text-xs text-slate-400', 'text-xs text-stone-600')
    $c = $c.Replace('text-slate-400 block', 'text-stone-600 block font-medium')
    $c = $c.Replace('text-white text-sm', 'text-stone-900 text-sm font-bold')
    
    # Inner cards
    $c = $c.Replace('bg-slate-800/80 p-3 rounded-xl border border-slate-700/60', 'bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-800/50 p-4 rounded-xl border border-slate-700/60', 'bg-white/85 p-4 rounded-xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-800/60 p-4 rounded-xl border border-slate-700/60', 'bg-white/85 p-4 rounded-xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-800/80 p-4 rounded-xl border border-slate-700/60', 'bg-white/85 p-4 rounded-xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-900/60 p-3 rounded-lg border border-slate-700/60', 'bg-amber-50/90 p-3 rounded-lg border border-amber-200/80 shadow-xs text-stone-800')
    $c = $c.Replace('bg-slate-900 shadow-inner', 'bg-white/90 shadow-inner border-amber-200/80')
    
    # Canvas
    $c = $c.Replace('rounded-lg bg-slate-900/80 border border-slate-800', 'rounded-lg bg-[#fffefb] border border-amber-200/80 shadow-inner')
    $c = $c.Replace("ctx.fillStyle = '#0f172a';", "ctx.fillStyle = '#fffefb';")
    $c = $c.Replace("ctx.fillStyle = '#020617';", "ctx.fillStyle = '#fffefb';")
    
    # Specific elements
    $c = $c.Replace('text-emerald-400 font-mono', 'text-emerald-800 font-mono font-bold')
    $c = $c.Replace('text-blue-400 font-mono', 'text-amber-800 font-mono font-bold')
    $c = $c.Replace('text-amber-400 font-mono', 'text-amber-900 font-mono font-bold')
    $c = $c.Replace('text-emerald-300 font-mono', 'text-emerald-800 font-mono font-bold')
    $c = $c.Replace('text-blue-300 font-mono', 'text-amber-800 font-mono font-bold')
    $c = $c.Replace('text-amber-300 font-mono', 'text-amber-900 font-mono font-bold')
    
    # Controls
    $c = $c.Replace('bg-emerald-600 hover:bg-emerald-500 text-white', 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white')
    $c = $c.Replace('bg-blue-600 hover:bg-blue-500 text-white', 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white')
    $c = $c.Replace('bg-slate-800 hover:bg-slate-700 text-slate-300', 'bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80')
    
    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    Write-Host "sim_3_$_.js updated successfully!" -ForegroundColor Green
}

# =========================================================================
# 3. chapter_4.html
# =========================================================================
$f4 = "chapter_4.html"
Backup-File $f4
$c4 = [System.IO.File]::ReadAllText($f4, [System.Text.Encoding]::UTF8)

# Replace dark boxes with golden amber cards
$c4 = $c4.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-2">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 shadow-md space-y-2">'
)
$c4 = $c4.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 font-mono text-xs space-y-3">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 font-mono text-xs space-y-3 shadow-md">'
)
$c4 = $c4.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-4 font-mono text-xs">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 space-y-4 font-mono text-xs shadow-md">'
)
$c4 = $c4.Replace(
    '<div class="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-4">',
    '<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 space-y-4 shadow-md">'
)
$c4 = $c4.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-3">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 space-y-3 shadow-md">'
)
$c4 = $c4.Replace(
    '<div class="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 font-mono text-xs space-y-4">',
    '<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 font-mono text-xs space-y-4 shadow-md">'
)
$c4 = $c4.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-3 font-mono text-xs">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 space-y-3 font-mono text-xs shadow-md">'
)

# Text and tags inside chapter 4 cards
$c4 = $c4.Replace('border-b border-slate-800 pb-2', 'border-b border-amber-200/80 pb-2')
$c4 = $c4.Replace('text-cyan-400 font-bold', 'text-amber-950 font-bold')
$c4 = $c4.Replace('text-cyan-400 text-sm', 'text-amber-950 text-sm font-bold')
$c4 = $c4.Replace('text-amber-400 font-bold text-sm tracking-wide uppercase', 'text-amber-900 font-black text-sm tracking-wide uppercase')
$c4 = $c4.Replace('bg-cyan-500/20 text-cyan-300', 'bg-amber-100 text-amber-900 border border-amber-300 font-bold')
$c4 = $c4.Replace('bg-amber-400/20 text-amber-300', 'bg-amber-100 text-amber-900 border border-amber-300 font-bold')
$c4 = $c4.Replace('bg-purple-500/20 text-purple-300', 'bg-purple-100 text-purple-900 border border-purple-300 font-bold')

[System.IO.File]::WriteAllText($f4, $c4, [System.Text.Encoding]::UTF8)
Write-Host "chapter_4.html updated successfully!" -ForegroundColor Green

# =========================================================================
# 4. simulations/sim_4_1.js to sim_4_5.js
# =========================================================================
1..5 | ForEach-Object {
    $file = "simulations/sim_4_$_.js"
    Backup-File $file
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    
    # Outer wrapper
    $c = $c.Replace(
        '<div class="bg-slate-900 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6 select-none">',
        '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none" dir="rtl">'
    )
    
    # Toolbar & headers
    $c = $c.Replace('border-b border-slate-800 pb-4', 'border-b border-amber-200/80 pb-4')
    $c = $c.Replace('text-lg md:text-xl font-black text-white', 'text-lg md:text-xl font-black text-stone-900')
    $c = $c.Replace('text-xs text-slate-400', 'text-xs text-stone-600 font-medium')
    $c = $c.Replace('bg-amber-500/20 text-amber-300 border border-amber-500/30', 'bg-amber-100 text-amber-900 border border-amber-300 font-bold')
    
    # Inner boxes
    $c = $c.Replace('bg-slate-900/60 p-3 rounded-xl border border-slate-700/40', 'bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-stone-800')
    $c = $c.Replace('bg-slate-900/60 border border-slate-800', 'bg-white/85 border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-900 p-2.5 rounded-xl border border-slate-800', 'bg-white/85 p-2.5 rounded-xl border border-amber-200/80 shadow-xs text-stone-800')
    $c = $c.Replace('bg-slate-900 p-3 rounded-xl border border-slate-800', 'bg-white/85 p-3 rounded-xl border border-amber-200/80 shadow-xs text-stone-800')
    $c = $c.Replace('bg-slate-900 border border-slate-800', 'bg-white/85 border border-amber-200/80 shadow-xs')
    
    # Controls
    $c = $c.Replace('bg-blue-600 hover:bg-blue-500 text-white', 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white')
    $c = $c.Replace('bg-emerald-600 hover:bg-emerald-500 text-white', 'bg-emerald-600 hover:bg-emerald-500 text-white')
    $c = $c.Replace('bg-slate-800 hover:bg-slate-700 text-slate-300', 'bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80')
    
    # Canvas
    $c = $c.Replace("ctx.fillStyle = '#0f172a';", "ctx.fillStyle = '#fffefb';")
    
    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    Write-Host "sim_4_$_.js updated successfully!" -ForegroundColor Green
}

# =========================================================================
# 5. simulations/sim_5_1.js to sim_5_5.js
# =========================================================================
1..5 | ForEach-Object {
    $file = "simulations/sim_5_$_.js"
    Backup-File $file
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    
    # Outer wrapper
    $c = $c.Replace(
        '<div class="bg-slate-900 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6 select-none font-sans">',
        '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">'
    )
    
    # Toolbar & headers
    $c = $c.Replace('border-b border-slate-800 pb-4', 'border-b border-amber-200/80 pb-4')
    $c = $c.Replace('text-lg md:text-xl font-black text-white', 'text-lg md:text-xl font-black text-stone-900')
    $c = $c.Replace('text-xs text-slate-400', 'text-xs text-stone-600 font-medium')
    $c = $c.Replace('bg-indigo-500/20 text-indigo-300 border border-indigo-500/30', 'bg-amber-100 text-amber-900 border border-amber-300 font-bold')
    
    # Inner boxes
    $c = $c.Replace('bg-slate-900/90 p-2.5 rounded-xl border border-slate-800', 'bg-white/85 p-2.5 rounded-xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-900/90 rounded-xl p-4 overflow-y-auto', 'bg-white/85 rounded-xl p-4 overflow-y-auto border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-900 p-2 rounded-xl border border-slate-800', 'bg-white/85 p-2 rounded-xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-900 rounded-2xl border border-slate-800', 'bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-900/90 rounded-xl border border-slate-800/80', 'bg-white/85 rounded-xl border border-amber-200/80 shadow-xs')
    
    # Controls
    $c = $c.Replace('bg-blue-600 hover:bg-blue-500 text-white', 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white')
    $c = $c.Replace('bg-slate-800 hover:bg-slate-700 text-slate-300', 'bg-white/90 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-amber-200/80')
    
    # Canvas
    $c = $c.Replace("ctx.fillStyle = '#0f172a';", "ctx.fillStyle = '#fffefb';")
    
    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    Write-Host "sim_5_$_.js updated successfully!" -ForegroundColor Green
}

Write-Host "=== Phase 2 Complete: Chapters 3, 4, 5 transformed successfully! ===" -ForegroundColor Cyan
