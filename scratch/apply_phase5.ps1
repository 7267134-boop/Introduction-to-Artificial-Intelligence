# Pure ASCII script to apply Phase 5: Chapters 10 & 11 (HTML + Simulations)
$ErrorActionPreference = "Stop"

function Backup-File($f) {
    Copy-Item $f "$f.bak" -Force
}

Write-Host "=== Starting Phase 5 Transformation ==="

# =========================================================================
# 1. chapter_10.html
# =========================================================================
$f10 = "chapter_10.html"
Backup-File $f10
$c10 = [System.IO.File]::ReadAllText($f10, [System.Text.Encoding]::UTF8)

# Formula boxes
$c10 = $c10.Replace(
    '<div class="p-4 rounded-2xl bg-slate-900 text-slate-100 font-mono text-center text-sm md:text-base shadow-inner">',
    '<div class="p-4 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 font-mono text-center text-sm md:text-base border border-amber-200/90 shadow-md">'
)
$c10 = $c10.Replace(
    '<div class="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-center text-sm md:text-base shadow-inner">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 font-mono text-center text-sm md:text-base border border-amber-200/90 shadow-sm">'
)
$c10 = $c10.Replace(
    '<div class="p-4 rounded-2xl bg-slate-900 text-slate-100 font-mono text-xs md:text-sm space-y-1.5 shadow-inner">',
    '<div class="p-4 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 font-mono text-xs md:text-sm space-y-1.5 border border-amber-200/90 shadow-md">'
)
$c10 = $c10.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-slate-100 font-mono text-xs md:text-sm space-y-2 shadow-inner">',
    '<div class="p-5 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 font-mono text-xs md:text-sm space-y-2 border border-amber-200/90 shadow-md">'
)

$c10 = $c10.Replace(
    '<div class="p-3 rounded-xl bg-slate-900 text-indigo-300 font-mono text-center text-sm">',
    '<div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-indigo-950 font-bold font-mono text-center text-sm border border-amber-200/90 shadow-xs">'
)
$c10 = $c10.Replace(
    '<div class="p-3 rounded-xl bg-slate-900 text-amber-300 font-mono text-center text-sm">',
    '<div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-amber-950 font-bold font-mono text-center text-sm border border-amber-200/90 shadow-xs">'
)
$c10 = $c10.Replace(
    '<div class="p-3 rounded-xl bg-slate-900 text-amber-300 font-mono text-xs space-y-1">',
    '<div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-amber-950 font-bold font-mono text-xs space-y-1 border border-amber-200/90 shadow-xs">'
)
$c10 = $c10.Replace(
    '<div class="p-3 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs space-y-1">',
    '<div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 font-mono text-xs space-y-1 border border-amber-200/90 shadow-xs">'
)
$c10 = $c10.Replace(
    '<div class="p-3 rounded-xl bg-slate-900 text-purple-300 font-mono text-center text-xs md:text-sm">',
    '<div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-purple-950 font-bold font-mono text-center text-xs md:text-sm border border-amber-200/90 shadow-xs">'
)
$c10 = $c10.Replace(
    '<div class="p-4 rounded-xl bg-slate-900 text-rose-300 font-mono text-center text-sm md:text-base shadow-inner">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-rose-950 font-bold font-mono text-center text-sm md:text-base border border-amber-200/90 shadow-sm">'
)

# Dark containers with colored border
$c10 = [regex]::Replace(
    $c10,
    '<div class="p-4 rounded-2xl bg-slate-950/70 border border-([a-z]+)-400/20 space-y-2 text-xs text-slate-300">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 border border-$1-300 space-y-2 text-xs text-stone-800 shadow-xs">'
)

[System.IO.File]::WriteAllText($f10, $c10, [System.Text.Encoding]::UTF8)
Write-Host "chapter_10.html updated successfully!"

# =========================================================================
# 2. chapter_11.html
# =========================================================================
$f11 = "chapter_11.html"
Backup-File $f11
$c11 = [System.IO.File]::ReadAllText($f11, [System.Text.Encoding]::UTF8)

# Line 570: Sidebar toggle button
$c11 = $c11.Replace(
    'class="bg-slate-900 text-slate-300 hover:text-white border border-slate-700/80 shadow-2xl p-2.5 rounded-2xl flex items-center justify-center transition-all duration-300 hover:bg-slate-800 cursor-pointer"',
    'class="bg-amber-950 text-amber-200 hover:text-white border border-amber-800/80 shadow-2xl p-2.5 rounded-2xl flex items-center justify-center transition-all duration-300 hover:bg-amber-900 cursor-pointer"'
)

# Table headers
$c11 = $c11.Replace(
    '<thead class="bg-slate-900 text-slate-100 font-bold">',
    '<thead class="bg-stone-800 text-amber-100 font-bold">'
)

# Card at 2189
$c11 = $c11.Replace(
    '<div class="p-5 md:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">',
    '<div class="p-5 md:p-6 bg-gradient-to-r from-amber-800 via-stone-800 to-amber-900 text-amber-50 flex items-center justify-between border-b border-amber-900/40">'
)

# Formula and info cards
$c11 = $c11.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-slate-100 space-y-3 font-mono text-xs md:text-sm">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 space-y-3 font-mono text-xs md:text-sm shadow-md">'
)
$c11 = $c11.Replace(
    '<div class="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl overflow-x-auto">',
    '<div class="p-4 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-emerald-950 font-mono text-xs rounded-2xl border border-amber-200/90 overflow-x-auto shadow-xs">'
)
$c11 = $c11.Replace(
    '<div class="rounded-2xl bg-slate-950 p-5 border border-slate-800 text-slate-200 font-mono text-xs md:text-sm overflow-x-auto">',
    '<div class="rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 p-5 border border-amber-200/90 text-stone-900 font-mono text-xs md:text-sm overflow-x-auto shadow-md">'
)
$c11 = $c11.Replace(
    '<div class="p-6 rounded-2xl bg-slate-900 text-slate-100 space-y-4">',
    '<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 space-y-4 shadow-md">'
)
$c11 = $c11.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-slate-100 font-mono text-center space-y-2">',
    '<div class="p-5 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 font-mono text-center space-y-2 border border-amber-200/90 shadow-md">'
)
$c11 = $c11.Replace(
    '<div class="p-3 bg-slate-900 text-slate-200 font-mono text-xs rounded-xl space-y-1">',
    '<div class="p-3.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 font-mono text-xs rounded-2xl border border-amber-200/90 space-y-1 shadow-xs">'
)
$c11 = $c11.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-slate-100 space-y-4">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 space-y-4 shadow-md">'
)
$c11 = $c11.Replace(
    '<div class="p-4 bg-slate-950 rounded-xl text-center font-mono text-base md:text-xl text-cyan-300">',
    '<div class="p-4 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-sky-950 font-bold rounded-2xl text-center font-mono text-base md:text-xl border border-amber-200/90 shadow-xs">'
)
$c11 = $c11.Replace(
    '<div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 space-y-1">',
    '<div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 border border-amber-200/90 text-xs text-stone-800 space-y-1 shadow-xs">'
)
$c11 = $c11.Replace(
    '<div class="p-3 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl space-y-1">',
    '<div class="p-3.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 font-mono text-xs rounded-2xl border border-amber-200/90 space-y-1 shadow-xs">'
)
$c11 = $c11.Replace(
    '<div class="p-5 rounded-2xl bg-slate-950 text-slate-200 font-mono text-xs md:text-sm space-y-2">',
    '<div class="p-5 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 font-mono text-xs md:text-sm space-y-2 border border-amber-200/90 shadow-md">'
)
$c11 = $c11.Replace(
    '<div class="p-4 rounded-2xl bg-slate-900 text-slate-100 space-y-2">',
    '<div class="p-4 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 space-y-2 shadow-xs">'
)
$c11 = $c11.Replace(
    '<div class="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl">',
    '<div class="p-3.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-emerald-950 font-bold font-mono text-xs rounded-2xl border border-amber-200/90 shadow-xs">'
)

[System.IO.File]::WriteAllText($f11, $c11, [System.Text.Encoding]::UTF8)
Write-Host "chapter_11.html updated successfully!"

# =========================================================================
# 3. simulations/sim_10_1.js to sim_10_5.js
# =========================================================================
1..5 | ForEach-Object {
    $s = $_
    $sim = "simulations/sim_10_${s}.js"
    Backup-File $sim
    $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)

    # Wrapper
    $c = [regex]::Replace(
        $c,
        '<div class="bg-slate-900 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6"(?: dir="rtl")?>',
        '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6" dir="rtl">'
    )

    # Header & Tabs
    $c = $c.Replace('border-b border-slate-800 pb-4', 'border-b border-amber-200/80 pb-4')
    $c = $c.Replace('border-b border-slate-800', 'border-b border-amber-200/80')
    $c = $c.Replace('text-xl font-black text-white', 'text-xl font-black text-stone-900')
    $c = $c.Replace('text-lg font-black text-white', 'text-lg font-black text-stone-900')
    $c = $c.Replace('text-white', 'text-stone-900')
    $c = $c.Replace('text-slate-400', 'text-stone-600')
    $c = $c.Replace('text-slate-300', 'text-stone-700')
    $c = $c.Replace('text-slate-200', 'text-stone-800')

    # Slider background
    $c = $c.Replace('bg-slate-700 rounded-lg', 'bg-stone-300 rounded-lg')
    $c = $c.Replace('bg-slate-800/60', 'bg-white/90 shadow-xs')
    $c = $c.Replace('bg-slate-800', 'bg-stone-100')
    $c = $c.Replace('border-slate-700/60', 'border-amber-200/80')
    $c = $c.Replace('border-slate-700/50', 'border-amber-200/60')
    $c = $c.Replace('border-slate-800', 'border-amber-200/80')
    $c = $c.Replace('bg-slate-700 hover:bg-slate-600', 'bg-amber-100 hover:bg-amber-200 text-stone-900')

    # Canvas Grid Cell Fills
    $c = $c.Replace("ctx.fillStyle = '#1e293b'", "ctx.fillStyle = '#fffefb'")
    $c = $c.Replace("ctx.fillStyle = '#0f172a'", "ctx.fillStyle = '#e2e8f0'")
    $c = $c.Replace("ctx.fillStyle = '#090d16'", "ctx.fillStyle = '#fffefb'")
    $c = $c.Replace("ctx.strokeStyle = '#334155'", "ctx.strokeStyle = '#cbd5e1'")

    [System.IO.File]::WriteAllText($sim, $c, [System.Text.Encoding]::UTF8)
    Write-Host "$sim transformed successfully!"
}

# =========================================================================
# 4. simulations/sim_11_1.js to sim_11_5.js
# =========================================================================
1..5 | ForEach-Object {
    $s = $_
    $sim = "simulations/sim_11_${s}.js"
    Backup-File $sim
    $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)

    # Wrapper
    $c = [regex]::Replace(
        $c,
        '<div class="bg-slate-900/95 p-6 rounded-3xl border border-[a-z]+-500/30 text-white font-sans shadow-2xl space-y-6"(?: dir="rtl")?>',
        '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 font-sans" dir="rtl">'
    )

    # Header & Tabs
    $c = $c.Replace('border-b border-slate-800 pb-4', 'border-b border-amber-200/80 pb-4')
    $c = $c.Replace('border-b border-slate-800', 'border-b border-amber-200/80')
    $c = $c.Replace('text-xl font-black text-white', 'text-xl font-black text-stone-900')
    $c = $c.Replace('text-lg font-black text-white', 'text-lg font-black text-stone-900')
    $c = $c.Replace('text-white', 'text-stone-900')
    $c = $c.Replace('text-slate-400', 'text-stone-600')
    $c = $c.Replace('text-slate-300', 'text-stone-700')
    $c = $c.Replace('text-slate-200', 'text-stone-800')

    # Inner panels
    $c = [regex]::Replace($c, 'bg-slate-950/\d+', 'bg-white/90')
    $c = $c.Replace('bg-slate-950', 'bg-amber-50/80')
    $c = [regex]::Replace($c, 'bg-slate-900/\d+', 'bg-amber-50/80')
    $c = $c.Replace('bg-slate-900', 'bg-white/90')
    $c = $c.Replace('bg-slate-800', 'bg-stone-100')
    $c = $c.Replace('border-slate-800', 'border-amber-200/80')
    $c = $c.Replace('border-slate-700', 'border-amber-200/80')

    # Canvas fills
    $c = $c.Replace("fillStyle = '#1e293b'", "fillStyle = '#fffefb'")
    $c = $c.Replace("fillStyle = '#0f172a'", "fillStyle = '#fffefb'")
    $c = $c.Replace("fillStyle = '#020617'", "fillStyle = '#fffefb'")

    [System.IO.File]::WriteAllText($sim, $c, [System.Text.Encoding]::UTF8)
    Write-Host "$sim transformed successfully!"
}

Write-Host "=== Phase 5 Transformation Completed Successfully! ==="
