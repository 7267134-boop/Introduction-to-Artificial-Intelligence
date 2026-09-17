# Pure ASCII script to apply Phase 4: Chapters 8 & 9 (HTML + Simulations)
$ErrorActionPreference = "Stop"

function Backup-File($f) {
    Copy-Item $f "$f.bak" -Force
}

Write-Host "=== Starting Phase 4 Transformation ==="

# =========================================================================
# 1. chapter_8.html
# =========================================================================
$f8 = "chapter_8.html"
Backup-File $f8
$c8 = [System.IO.File]::ReadAllText($f8, [System.Text.Encoding]::UTF8)

# 6 SVG containers
$c8 = $c8.Replace(
    '<div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">',
    '<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 border border-amber-200/90 space-y-4 my-6 shadow-md">'
)
$c8 = $c8.Replace('<span class="text-blue-400">Vector SVG</span>', '<span class="text-amber-900 font-bold">Vector SVG</span>')
$c8 = $c8.Replace('<span class="text-indigo-400">Vector SVG</span>', '<span class="text-amber-900 font-bold">Vector SVG</span>')
$c8 = $c8.Replace('<span class="text-emerald-400">Vector SVG</span>', '<span class="text-amber-900 font-bold">Vector SVG</span>')

# SVG 1 Sample Space colors
$c8 = $c8.Replace('<stop offset="0%" stop-color="#0f172a" />', '<stop offset="0%" stop-color="#fffdf8" />')
$c8 = $c8.Replace('<stop offset="100%" stop-color="#1e293b" />', '<stop offset="100%" stop-color="#fefaf0" />')
$c8 = $c8.Replace('fill="url(#gradSample)" stroke="#334155"', 'fill="url(#gradSample)" stroke="#d97706"')
$c8 = $c8.Replace('<text x="45" y="55" fill="#94a3b8"', '<text x="45" y="55" fill="#78350f"')
$c8 = $c8.Replace('<text x="205" y="145" fill="#93c5fd"', '<text x="205" y="145" fill="#1e40af"')
$c8 = $c8.Replace('<text x="445" y="145" fill="#a7f3d0"', '<text x="445" y="145" fill="#065f46"')
$c8 = $c8.Replace('<text x="315" y="145" fill="#fef08a"', '<text x="315" y="145" fill="#78350f"')
$c8 = $c8.Replace('<text x="298" y="170" fill="#fef9c3"', '<text x="298" y="170" fill="#92400e"')

# SVG 2 Dentist Slice colors
$c8 = $c8.Replace('<rect x="30" y="30" width="280" height="180" rx="12" fill="#1e293b" stroke="#334155" stroke-width="2" />', '<rect x="30" y="30" width="280" height="180" rx="12" fill="#fffdfa" stroke="#cbd5e1" stroke-width="2" />')
$c8 = $c8.Replace('<text x="50" y="55" fill="#94a3b8"', '<text x="50" y="55" fill="#1c1917"')
$c8 = $c8.Replace('<rect x="40" y="70" width="260" height="60" rx="8" fill="#3b82f6" fill-opacity="0.25" stroke="#60a5fa" stroke-width="1.5" />', '<rect x="40" y="70" width="260" height="60" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5" />')
$c8 = $c8.Replace('<text x="55" y="95" fill="#93c5fd"', '<text x="55" y="95" fill="#1e40af"')
$c8 = $c8.Replace('<text x="55" y="115" fill="#cbd5e1"', '<text x="55" y="115" fill="#1e293b" font-weight="bold"')
$c8 = $c8.Replace('<rect x="40" y="140" width="260" height="60" rx="8" fill="#0f172a" stroke="#1e293b" stroke-dasharray="4 4" />', '<rect x="40" y="140" width="260" height="60" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4 4" />')
$c8 = $c8.Replace('<text x="55" y="175" fill="#475569"', '<text x="55" y="175" fill="#64748b"')
$c8 = $c8.Replace('<rect x="430" y="45" width="220" height="150" rx="12" fill="#064e3b" fill-opacity="0.3" stroke="#10b981" stroke-width="2" />', '<rect x="430" y="45" width="220" height="150" rx="12" fill="#ecfdf5" stroke="#059669" stroke-width="2" />')
$c8 = $c8.Replace('<text x="450" y="75" fill="#34d399"', '<text x="450" y="75" fill="#065f46"')
$c8 = $c8.Replace('<text x="450" y="110" fill="#ffffff"', '<text x="450" y="110" fill="#065f46"')
$c8 = $c8.Replace('<text x="450" y="140" fill="#94a3b8"', '<text x="450" y="140" fill="#1e293b"')
$c8 = $c8.Replace('<text x="450" y="175" fill="#a7f3d0"', '<text x="450" y="175" fill="#065f46" font-weight="bold"')

# SVG 3 Pearl Alarm Network
$c8 = $c8.Replace('<rect x="90" y="20" width="500" height="290" rx="30" fill="#1e3a8a" fill-opacity="0.15" stroke="#3b82f6" stroke-dasharray="6 6" stroke-width="2" />', '<rect x="90" y="20" width="500" height="290" rx="30" fill="#fffbeb" stroke="#f59e0b" stroke-dasharray="6 6" stroke-width="2" />')
$c8 = $c8.Replace('<text x="110" y="50" fill="#60a5fa"', '<text x="110" y="50" fill="#78350f"')
$c8 = $c8.Replace('<circle cx="200" cy="110" r="36" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5" />', '<circle cx="200" cy="110" r="36" fill="#fef3c7" stroke="#d97706" stroke-width="2.5" />')
$c8 = $c8.Replace('<text x="200" y="115" fill="#ffffff"', '<text x="200" y="115" fill="#78350f"')
$c8 = $c8.Replace('<text x="200" y="130" fill="#fcd34d"', '<text x="200" y="130" fill="#92400e" font-weight="bold"')
$c8 = $c8.Replace('<circle cx="480" cy="110" r="36" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5" />', '<circle cx="480" cy="110" r="36" fill="#fef3c7" stroke="#d97706" stroke-width="2.5" />')
$c8 = $c8.Replace('<text x="480" y="115" fill="#ffffff"', '<text x="480" y="115" fill="#78350f"')
$c8 = $c8.Replace('<text x="480" y="130" fill="#fcd34d"', '<text x="480" y="130" fill="#92400e" font-weight="bold"')
$c8 = $c8.Replace('<circle cx="340" cy="200" r="42" fill="#2563eb" stroke="#60a5fa" stroke-width="3" />', '<circle cx="340" cy="200" r="42" fill="#eff6ff" stroke="#2563eb" stroke-width="3" />')
$c8 = $c8.Replace('<text x="340" y="205" fill="#ffffff"', '<text x="340" y="205" fill="#1e40af"')
$c8 = $c8.Replace('<text x="340" y="222" fill="#bfdbfe"', '<text x="340" y="222" fill="#1e3a8a" font-weight="bold"')
$c8 = $c8.Replace('<circle cx="220" cy="275" r="32" fill="#1e293b" stroke="#10b981" stroke-width="2" />', '<circle cx="220" cy="275" r="32" fill="#ecfdf5" stroke="#059669" stroke-width="2" />')

# General SVGs rect/circle cleanup in ch8
$c8 = $c8.Replace('fill="#1e293b" stroke="#334155"', 'fill="#fffdfa" stroke="#cbd5e1"')
$c8 = $c8.Replace('text x="120" y="45" fill="#e2e8f0"', 'text x="120" y="45" fill="#1c1917"')
$c8 = $c8.Replace('text x="340" y="45" fill="#e2e8f0"', 'text x="340" y="45" fill="#1c1917"')

# 5 Simulation placeholders in chapter_8.html
$c8 = [regex]::Replace(
    $c8,
    '<div id="sim-8-(\d+)-container" class="rounded-2xl border border-slate-800 bg-slate-950 p-4 min-h-\[500px\]"></div>',
    '<div id="sim-8-$1-container" class="min-h-[500px]"></div>'
)

# Header at 2088
$c8 = $c8.Replace(
    '<div class="p-5 md:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">',
    '<div class="p-5 md:p-6 bg-gradient-to-r from-amber-800 via-stone-800 to-amber-900 text-amber-50 flex items-center justify-between border-b border-amber-900/40">'
)

[System.IO.File]::WriteAllText($f8, $c8, [System.Text.Encoding]::UTF8)
Write-Host "chapter_8.html updated successfully!"

# =========================================================================
# 2. chapter_9.html
# =========================================================================
$f9 = "chapter_9.html"
Backup-File $f9
$c9 = [System.IO.File]::ReadAllText($f9, [System.Text.Encoding]::UTF8)

# 5 Simulation placeholders in chapter_9.html
$c9 = [regex]::Replace(
    $c9,
    '<div id="sim-9-(\d+)-container" class="rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-2xl"></div>',
    '<div id="sim-9-$1-container" class="min-h-[500px]"></div>'
)

# Formula boxes
$c9 = $c9.Replace(
    '<div class="p-3 bg-slate-900 text-cyan-300 font-mono text-[11px] rounded-lg">',
    '<div class="p-3 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-sky-950 font-mono text-[11px] rounded-2xl border border-amber-200/90 shadow-xs">'
)
$c9 = $c9.Replace(
    '<div class="p-3 bg-slate-900 text-purple-300 font-mono text-[11px] rounded-lg">',
    '<div class="p-3 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-purple-950 font-mono text-[11px] rounded-2xl border border-amber-200/90 shadow-xs">'
)
$c9 = $c9.Replace(
    '<div class="p-4 bg-slate-900 text-cyan-300 rounded-xl font-mono text-xs md:text-sm text-center">',
    '<div class="p-4 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-sky-950 rounded-2xl font-mono text-xs md:text-sm text-center border border-amber-200/90 shadow-xs">'
)
$c9 = $c9.Replace(
    '<div class="p-3 bg-slate-900 text-emerald-300 rounded-xl font-mono text-xs md:text-sm text-center">',
    '<div class="p-3 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-emerald-950 rounded-2xl font-mono text-xs md:text-sm text-center border border-amber-200/90 shadow-xs">'
)
$c9 = $c9.Replace(
    '<div class="p-3 bg-slate-900 text-teal-300 rounded-xl font-mono text-center text-xs md:text-sm">',
    '<div class="p-3 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-teal-950 rounded-2xl font-mono text-center text-xs md:text-sm border border-amber-200/90 shadow-xs">'
)
$c9 = $c9.Replace(
    '<div class="p-2.5 bg-slate-900 text-cyan-300 font-mono text-[11px] rounded-lg">',
    '<div class="p-2.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-sky-950 font-mono text-[11px] rounded-2xl border border-amber-200/90 shadow-xs">'
)
$c9 = $c9.Replace(
    '<div class="p-2.5 bg-slate-900 text-amber-300 font-mono text-[11px] rounded-lg">',
    '<div class="p-2.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-amber-950 font-mono text-[11px] rounded-2xl border border-amber-200/90 shadow-xs">'
)
$c9 = $c9.Replace(
    '<div class="space-y-3 bg-slate-950/60 p-5 rounded-2xl border border-slate-800">',
    '<div class="space-y-3 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 p-5 rounded-3xl border border-amber-200/90 text-stone-800 shadow-md">'
)

[System.IO.File]::WriteAllText($f9, $c9, [System.Text.Encoding]::UTF8)
Write-Host "chapter_9.html updated successfully!"

# =========================================================================
# 3. simulations/sim_8_1.js to sim_8_5.js
# =========================================================================
1..5 | ForEach-Object {
    $s = $_
    $sim = "simulations/sim_8_${s}.js"
    Backup-File $sim
    $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)

    # Wrapper
    $c = [regex]::Replace(
        $c,
        '<div class="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-7 text-white space-y-6 shadow-2xl"(?: dir="rtl")?>',
        '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-5 md:p-7 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">'
    )

    # Header & Tabs
    $c = $c.Replace('border-b border-slate-800 pb-5', 'border-b border-amber-200/80 pb-5')
    $c = $c.Replace('border-b border-slate-800', 'border-b border-amber-200/80')
    $c = $c.Replace('text-base md:text-lg font-black text-white', 'text-base md:text-lg font-black text-stone-900')
    $c = $c.Replace('text-lg font-black text-white', 'text-lg font-black text-stone-900')
    $c = $c.Replace('bg-slate-950 rounded-2xl border border-slate-800', 'bg-stone-200/70 rounded-2xl border border-stone-300')
    $c = $c.Replace('text-slate-400 hover:text-white', 'text-stone-600 hover:text-stone-900 font-bold')

    # Inner Cards
    $c = [regex]::Replace($c, 'bg-slate-950/\d+', 'bg-white/90')
    $c = $c.Replace('bg-slate-950', 'bg-amber-50/80')
    $c = [regex]::Replace($c, 'bg-slate-900/\d+', 'bg-amber-50/80')
    $c = $c.Replace('bg-slate-900', 'bg-white/90')
    $c = $c.Replace('bg-slate-800', 'bg-stone-100')
    $c = $c.Replace('border-slate-800', 'border-amber-200/80')
    $c = $c.Replace('border-slate-700', 'border-amber-200/80')

    # Text Contrast
    $c = $c.Replace('text-white', 'text-stone-900')
    $c = $c.Replace('text-slate-400', 'text-stone-600')
    $c = $c.Replace('text-slate-300', 'text-stone-700')
    $c = $c.Replace('text-slate-200', 'text-stone-800')
    $c = $c.Replace('text-amber-400', 'text-amber-950 font-bold')
    $c = $c.Replace('text-blue-400', 'text-sky-950 font-bold')
    $c = $c.Replace('text-emerald-400', 'text-emerald-950 font-bold')

    # Canvas
    $c = $c.Replace("fillStyle = '#0f172a'", "fillStyle = '#fffefb'")
    $c = $c.Replace("fillStyle = '#020617'", "fillStyle = '#fffefb'")
    $c = $c.Replace("fillStyle = '#1e293b'", "fillStyle = '#fffdfa'")

    [System.IO.File]::WriteAllText($sim, $c, [System.Text.Encoding]::UTF8)
    Write-Host "$sim transformed successfully!"
}

# =========================================================================
# 4. simulations/sim_9_1.js to sim_9_5.js
# =========================================================================
1..5 | ForEach-Object {
    $s = $_
    $sim = "simulations/sim_9_${s}.js"
    Backup-File $sim
    $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)

    # Wrapper
    $c = [regex]::Replace(
        $c,
        '<div class="flex flex-col h-full bg-slate-950 text-slate-100 rounded-2xl overflow-hidden font-sans border border-slate-800 select-none"(?: dir="rtl")?>',
        '<div class="sim-wrapper flex flex-col h-full bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl overflow-hidden font-sans border-2 border-stone-700/80 shadow-2xl select-none" dir="rtl">'
    )

    # Header Bar
    $c = $c.Replace(
        '<div class="flex flex-wrap items-center justify-between p-4 border-b border-slate-800 bg-slate-900/90 gap-3">',
        '<div class="flex flex-wrap items-center justify-between p-4 border-b border-amber-200/80 bg-amber-50/90 gap-3">'
    )
    $c = $c.Replace('border-b border-slate-800', 'border-b border-amber-200/80')
    $c = $c.Replace('text-white', 'text-stone-900')
    $c = $c.Replace('text-slate-400', 'text-stone-600')
    $c = $c.Replace('text-slate-300', 'text-stone-700')
    $c = $c.Replace('text-slate-100', 'text-stone-900')

    # Mode switcher
    $c = $c.Replace('bg-slate-950 p-1 rounded-xl border border-slate-800', 'bg-stone-200/70 p-1 rounded-xl border border-stone-300')
    $c = $c.Replace('text-slate-400 hover:text-white', 'text-stone-600 hover:text-stone-900 font-bold')

    # Canvas & SVG background
    $c = $c.Replace('bg-slate-950 rounded-xl border border-slate-800/60', 'bg-[#fffefb] rounded-xl border border-amber-200/80 shadow-inner')
    $c = $c.Replace('bg-slate-950 rounded-2xl border border-slate-800', 'bg-[#fffefb] rounded-2xl border border-amber-200/80 shadow-inner')

    # Inner panels
    $c = [regex]::Replace($c, 'bg-slate-950/\d+', 'bg-white/90')
    $c = $c.Replace('bg-slate-950', 'bg-amber-50/80')
    $c = [regex]::Replace($c, 'bg-slate-900/\d+', 'bg-amber-50/80')
    $c = $c.Replace('bg-slate-900', 'bg-white/90')
    $c = $c.Replace('bg-slate-800', 'bg-stone-100')
    $c = $c.Replace('border-slate-800', 'border-amber-200/80')
    $c = $c.Replace('border-slate-700', 'border-amber-200/80')

    # Text Contrast
    $c = $c.Replace('text-amber-400', 'text-amber-950 font-bold')
    $c = $c.Replace('text-blue-400', 'text-sky-950 font-bold')
    $c = $c.Replace('text-emerald-400', 'text-emerald-950 font-bold')
    $c = $c.Replace('text-cyan-400', 'text-sky-950 font-bold')

    # Canvas fills
    $c = $c.Replace("fillStyle = '#0f172a'", "fillStyle = '#fffefb'")
    $c = $c.Replace("fillStyle = '#020617'", "fillStyle = '#fffefb'")
    $c = $c.Replace("fillStyle = '#1e293b'", "fillStyle = '#fffdfa'")

    [System.IO.File]::WriteAllText($sim, $c, [System.Text.Encoding]::UTF8)
    Write-Host "$sim transformed successfully!"
}

Write-Host "=== Phase 4 Transformation Completed Successfully! ===" -ForegroundColor Green
