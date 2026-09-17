# Pure ASCII script to transform chapter_7.html
$ErrorActionPreference = "Stop"

$f = "chapter_7.html"
Copy-Item $f "$f.bak" -Force
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# 1. SVG 1: Horn Forward Chaining DAG
$c = $c.Replace(
    '<div id="ch7-svg-tab1" class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 my-6">',
    '<div id="ch7-svg-tab1" class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 border border-amber-200/90 space-y-4 my-6 shadow-md">'
)
$c = $c.Replace('<span class="text-blue-400">Vector SVG</span>', '<span class="text-amber-900 font-bold">Vector SVG</span>')
$c = [regex]::Replace($c, 'fill="#38bdf8"(\s*/>\s*</marker>)', 'fill="#b45309"$1')

$c = $c.Replace('<circle cx="80" cy="70" r="28" fill="#1e293b" stroke="#10b981" stroke-width="2.5" />', '<circle cx="80" cy="70" r="28" fill="#ecfdf5" stroke="#059669" stroke-width="2.5" />')
$c = $c.Replace('<text x="80" y="75" fill="#34d399" font-size="14" font-weight="bold" text-anchor="middle" font-family="monospace">P</text>', '<text x="80" y="75" fill="#065f46" font-size="14" font-weight="bold" text-anchor="middle" font-family="monospace">P</text>')
$c = $c.Replace('<text x="80" y="115" fill="#94a3b8"', '<text x="80" y="115" fill="#78350f" font-weight="bold"')
$c = $c.Replace('<circle cx="80" cy="160" r="28" fill="#1e293b" stroke="#10b981" stroke-width="2.5" />', '<circle cx="80" cy="160" r="28" fill="#ecfdf5" stroke="#059669" stroke-width="2.5" />')
$c = $c.Replace('<text x="80" y="165" fill="#34d399" font-size="14" font-weight="bold" text-anchor="middle" font-family="monospace">Q</text>', '<text x="80" y="165" fill="#065f46" font-size="14" font-weight="bold" text-anchor="middle" font-family="monospace">Q</text>')
$c = $c.Replace('<text x="80" y="205" fill="#94a3b8"', '<text x="80" y="205" fill="#78350f" font-weight="bold"')
$c = $c.Replace('<rect x="220" y="95" width="130" height="45" rx="10" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2" />', '<rect x="220" y="95" width="130" height="45" rx="10" fill="#eff6ff" stroke="#2563eb" stroke-width="2" />')
$c = $c.Replace('text x="285" y="122" fill="#ffffff"', 'text x="285" y="122" fill="#1e3a8a"')
$c = $c.Replace('<circle cx="430" cy="117" r="30" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5" />', '<circle cx="430" cy="117" r="30" fill="#fef3c7" stroke="#d97706" stroke-width="2.5" />')
$c = $c.Replace('<text x="430" y="122" fill="#fbbf24"', '<text x="430" y="122" fill="#78350f"')
$c = $c.Replace('<text x="430" y="162" fill="#cbd5e1"', '<text x="430" y="162" fill="#92400e" font-weight="bold"')
$c = $c.Replace('<rect x="490" y="97" width="80" height="40" rx="8" fill="#312e81" stroke="#818cf8" stroke-width="2" />', '<rect x="490" y="97" width="80" height="40" rx="8" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2" />')
$c = $c.Replace('text x="530" y="122" fill="#e0e7ff"', 'text x="530" y="122" fill="#4c1d95"')

# 2. SVG 2: Wumpus World 4x4 Grid
$c = $c.Replace(
    '<div id="ch7-svg-tab2" class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 my-6">',
    '<div id="ch7-svg-tab2" class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 border border-amber-200/90 space-y-4 my-6 shadow-md">'
)
$c = $c.Replace('<span class="text-amber-400">Vector SVG</span>', '<span class="text-amber-900 font-bold">Vector SVG</span>')
$c = $c.Replace('<g stroke="#334155" stroke-width="2" fill="#1e293b">', '<g stroke="#cbd5e1" stroke-width="2" fill="#fffefb">')
$c = $c.Replace('<rect x="80" y="80" width="55" height="55" rx="6" fill="#450a0a" stroke="#dc2626" />', '<rect x="80" y="80" width="55" height="55" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="2" />')
$c = $c.Replace('<rect x="200" y="80" width="55" height="55" rx="6" fill="#78350f" stroke="#f59e0b" />', '<rect x="200" y="80" width="55" height="55" rx="6" fill="#fef3c7" stroke="#f59e0b" stroke-width="2" />')
$c = $c.Replace('<rect x="140" y="140" width="55" height="55" rx="6" fill="#1e1b4b" stroke="#6366f1" />', '<rect x="140" y="140" width="55" height="55" rx="6" fill="#e0e7ff" stroke="#6366f1" stroke-width="2" />')
$c = $c.Replace('<rect x="80" y="200" width="55" height="55" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="2.5" />', '<rect x="80" y="200" width="55" height="55" rx="6" fill="#d1fae5" stroke="#10b981" stroke-width="2.5" />')
$c = $c.Replace('<rect x="200" y="200" width="55" height="55" rx="6" fill="#020617" stroke="#94a3b8" />', '<rect x="200" y="200" width="55" height="55" rx="6" fill="#f1f5f9" stroke="#64748b" stroke-width="2" />')

$c = $c.Replace('<text x="107" y="248" fill="#a7f3d0"', '<text x="107" y="248" fill="#065f46"')
$c = $c.Replace('<text x="107" y="172" fill="#f87171"', '<text x="107" y="172" fill="#991b1b"')
$c = $c.Replace('<text x="107" y="128" fill="#fca5a5"', '<text x="107" y="128" fill="#991b1b"')
$c = $c.Replace('<text x="167" y="232" fill="#60a5fa"', '<text x="167" y="232" fill="#1e40af"')
$c = $c.Replace('<text x="227" y="248" fill="#cbd5e1"', '<text x="227" y="248" fill="#334155"')
$c = $c.Replace('<text x="227" y="128" fill="#fde68a"', '<text x="227" y="128" fill="#92400e"')

$c = $c.Replace('<rect x="340" y="30" width="310" height="210" rx="14" fill="#0f172a" stroke="#475569" stroke-width="1.5" />', '<rect x="340" y="30" width="310" height="210" rx="14" fill="#fffdfa" stroke="#fcd34d" stroke-width="1.5" />')
$c = $c.Replace('<text x="360" y="65" fill="#38bdf8" font-size="14" font-weight="black" font-family="sans-serif">', '<text x="360" y="65" fill="#78350f" font-size="14" font-weight="black" font-family="sans-serif">')
$c = $c.Replace('<text x="360" y="95" fill="#cbd5e1"', '<text x="360" y="95" fill="#1c1917" font-weight="bold"')
$c = $c.Replace('<text x="360" y="120" fill="#94a3b8"', '<text x="360" y="120" fill="#451a03"')
$c = $c.Replace('<text x="360" y="140" fill="#34d399"', '<text x="360" y="140" fill="#065f46"')
$c = $c.Replace('<text x="360" y="170" fill="#cbd5e1"', '<text x="360" y="170" fill="#1c1917" font-weight="bold"')
$c = $c.Replace('<text x="360" y="195" fill="#f87171"', '<text x="360" y="195" fill="#991b1b"')
$c = $c.Replace('<text x="360" y="220" fill="#fbbf24"', '<text x="360" y="220" fill="#92400e"')

# 3. SVG 3: DPLL Search Tree
$c = $c.Replace(
    '<div id="ch7-svg-tab3" class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 my-6">',
    '<div id="ch7-svg-tab3" class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 border border-amber-200/90 space-y-4 my-6 shadow-md">'
)
$c = $c.Replace('<span class="text-indigo-400">Vector SVG</span>', '<span class="text-amber-900 font-bold">Vector SVG</span>')
$c = $c.Replace('stroke="#64748b"', 'stroke="#78716c"')
$c = $c.Replace('<text x="245" y="65" fill="#93c5fd"', '<text x="245" y="65" fill="#1e40af" font-weight="bold"')
$c = $c.Replace('<text x="435" y="65" fill="#fca5a5"', '<text x="435" y="65" fill="#991b1b" font-weight="bold"')
$c = $c.Replace('<rect x="130" y="90" width="140" height="36" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />', '<rect x="130" y="90" width="140" height="36" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="2" />')
$c = $c.Replace('<text x="200" y="112" fill="#38bdf8"', '<text x="200" y="112" fill="#0369a1"')
$c = $c.Replace('<rect x="420" y="90" width="120" height="36" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="2" />', '<rect x="420" y="90" width="120" height="36" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="2" />')
$c = $c.Replace('<text x="480" y="112" fill="#fca5a5"', '<text x="480" y="112" fill="#991b1b"')
$c = $c.Replace('<text x="145" y="150" fill="#cbd5e1"', '<text x="145" y="150" fill="#44403c" font-weight="bold"')
$c = $c.Replace('<text x="250" y="150" fill="#cbd5e1"', '<text x="250" y="150" fill="#44403c" font-weight="bold"')
$c = $c.Replace('<rect x="75" y="175" width="110" height="35" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="2.5" />', '<rect x="75" y="175" width="110" height="35" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="2.5" />')
$c = $c.Replace('<text x="130" y="197" fill="#34d399"', '<text x="130" y="197" fill="#065f46"')
$c = $c.Replace('<rect x="230" y="175" width="80" height="35" rx="8" fill="#1e293b" stroke="#475569" />', '<rect x="230" y="175" width="80" height="35" rx="8" fill="#f5f5f4" stroke="#78716c" stroke-width="1.5" />')
$c = $c.Replace('<text x="270" y="197" fill="#94a3b8"', '<text x="270" y="197" fill="#57534e" font-weight="bold"')
$c = $c.Replace('<text x="430" y="175" fill="#f87171"', '<text x="430" y="175" fill="#e11d48"')

# 4. SVG 4: FOL Quantifiers & De Morgan Duality
$c = $c.Replace(
    '<div id="ch7-svg-tab4" class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 my-6">',
    '<div id="ch7-svg-tab4" class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 border border-amber-200/90 space-y-4 my-6 shadow-md">'
)
$c = $c.Replace('<span class="text-purple-400">Vector SVG</span>', '<span class="text-amber-900 font-bold">Vector SVG</span>')
$c = $c.Replace('<rect x="30" y="25" width="290" height="180" rx="14" fill="#1e293b" stroke="#3b82f6" stroke-width="2" />', '<rect x="30" y="25" width="290" height="180" rx="14" fill="#f8fafc" stroke="#3b82f6" stroke-width="2" />')
$c = $c.Replace('<text x="175" y="55" fill="#93c5fd"', '<text x="175" y="55" fill="#1e40af"')
$c = $c.Replace('<text x="175" y="155" fill="#a7f3d0"', '<text x="175" y="155" fill="#065f46" font-weight="bold"')
$c = $c.Replace('<text x="175" y="180" fill="#38bdf8"', '<text x="175" y="180" fill="#1e40af"')
$c = $c.Replace('<rect x="360" y="25" width="290" height="180" rx="14" fill="#1e293b" stroke="#ec4899" stroke-width="2" />', '<rect x="360" y="25" width="290" height="180" rx="14" fill="#fdf2f8" stroke="#db2777" stroke-width="2" />')
$c = $c.Replace('<text x="505" y="55" fill="#fbcfe8"', '<text x="505" y="55" fill="#9d174d"')
$c = $c.Replace('<text x="505" y="155" fill="#fca5a5"', '<text x="505" y="155" fill="#991b1b"')
$c = $c.Replace('<text x="505" y="180" fill="#f472b6"', '<text x="505" y="180" fill="#9d174d"')

# 5. SVG 5: FOL Resolution Refutation Tree
$c = $c.Replace(
    '<div id="ch7-svg-tab5" class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 my-6">',
    '<div id="ch7-svg-tab5" class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 border border-amber-200/90 space-y-4 my-6 shadow-md">'
)
$c = $c.Replace('<span class="text-cyan-400">Vector SVG</span>', '<span class="text-amber-900 font-bold">Vector SVG</span>')
$c = $c.Replace('<rect x="60" y="25" width="220" height="40" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />', '<rect x="60" y="25" width="220" height="40" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="2" />')
$c = $c.Replace('<text x="170" y="50" fill="#e0f2fe"', '<text x="170" y="50" fill="#0c4a6e"')
$c = $c.Replace('<rect x="400" y="25" width="200" height="40" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />', '<rect x="400" y="25" width="200" height="40" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="2" />')
$c = $c.Replace('<text x="500" y="50" fill="#e0f2fe"', '<text x="500" y="50" fill="#0c4a6e"')
$c = $c.Replace('stroke="#94a3b8" stroke-width="2"', 'stroke="#78716c" stroke-width="2"')
$c = $c.Replace('<rect x="250" y="90" width="180" height="30" rx="6" fill="#1e1b4b" stroke="#818cf8" />', '<rect x="250" y="90" width="180" height="30" rx="6" fill="#f5f3ff" stroke="#7c3aed" stroke-width="1.5" />')
$c = $c.Replace('<text x="340" y="110" fill="#c7d2fe"', '<text x="340" y="110" fill="#4c1d95"')
$c = $c.Replace('<rect x="230" y="130" width="220" height="35" rx="8" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2" />', '<rect x="230" y="130" width="220" height="35" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2" />')
$c = [regex]::Replace($c, 'text x="340" y="152" fill="#ffffff"', 'text x="340" y="152" fill="#1e3a8a"')
$c = $c.Replace('<rect x="500" y="130" width="160" height="35" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="2" />', '<rect x="500" y="130" width="160" height="35" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="2" />')
$c = $c.Replace('<text x="580" y="152" fill="#fca5a5"', '<text x="580" y="152" fill="#991b1b"')
$c = $c.Replace('<circle cx="440" cy="195" r="20" fill="#020617" stroke="#f43f5e" stroke-width="3" />', '<circle cx="440" cy="195" r="20" fill="#fef2f2" stroke="#dc2626" stroke-width="3" />')
$c = $c.Replace('<text x="440" y="202" fill="#f43f5e"', '<text x="440" y="202" fill="#dc2626"')
$c = $c.Replace('<text x="515" y="200" fill="#34d399"', '<text x="515" y="200" fill="#065f46"')

# 6. Global Dark Containers in chapter_7.html
$c = $c.Replace(
    '<div class="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 space-y-3 font-mono text-xs md:text-sm" dir="ltr">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 space-y-3 font-mono text-xs md:text-sm shadow-md" dir="ltr">'
)
$c = $c.Replace(
    '<div class="p-5 rounded-2xl bg-slate-900 text-slate-200 border border-slate-800 space-y-3">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 space-y-3 shadow-md">'
)
$c = $c.Replace(
    '<div class="p-4 rounded-xl bg-slate-900 text-slate-200 border border-slate-800 space-y-1">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 space-y-1 shadow-xs">'
)
$c = $c.Replace(
    '<div class="p-4 rounded-2xl bg-slate-900 text-slate-200 text-xs md:text-sm flex items-center justify-between">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 text-xs md:text-sm flex items-center justify-between shadow-xs">'
)
$c = $c.Replace(
    '<div class="bg-slate-900 text-slate-200 p-3 rounded-xl border border-slate-800 text-xs font-mono space-y-1">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 text-xs font-mono space-y-1 shadow-xs">'
)
$c = $c.Replace(
    '<div class="p-3 bg-slate-900 text-slate-200 rounded-xl border border-slate-800">',
    '<div class="p-3.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 rounded-2xl border border-amber-200/90 shadow-xs">'
)
$c = $c.Replace(
    '<div class="p-4 rounded-2xl bg-slate-900 text-slate-200 font-mono text-xs md:text-sm space-y-1" dir="ltr">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 font-mono text-xs md:text-sm space-y-1 shadow-xs" dir="ltr">'
)
$c = $c.Replace(
    '<div class="p-4 bg-slate-900 text-slate-200 rounded-2xl font-mono text-xs md:text-sm space-y-2" dir="ltr">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 font-mono text-xs md:text-sm space-y-2 shadow-xs" dir="ltr">'
)
$c = $c.Replace(
    '<div class="p-4 bg-slate-900 text-slate-200 rounded-2xl space-y-2 text-xs">',
    '<div class="p-5 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 space-y-2 text-xs shadow-md">'
)
$c = $c.Replace(
    '<div class="p-3 bg-slate-950 rounded-xl border border-slate-800">',
    '<div class="p-3.5 bg-amber-100/80 rounded-2xl border border-amber-300/80 text-stone-900 shadow-xs">'
)
$c = $c.Replace(
    '<div class="p-3.5 bg-slate-900 text-slate-200 rounded-xl border border-slate-800 space-y-1">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 space-y-1 shadow-xs">'
)
$c = $c.Replace(
    '<div class="p-4 rounded-xl bg-slate-950/60 border border-indigo-900/50 space-y-1.5">',
    '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 space-y-1.5 shadow-xs">'
)

# Table header
$c = $c.Replace(
    '<thead class="bg-slate-900 text-white font-bold">',
    '<thead class="bg-stone-800 text-amber-100 font-bold">'
)
$c = $c.Replace('<th class="p-3.5 border-b border-slate-800">', '<th class="p-3.5 border-b border-stone-700">')

# Text color adjustments
$c = $c.Replace('class="text-amber-400 font-sans font-bold text-xs"', 'class="text-amber-950 font-sans font-black text-xs"')
$c = $c.Replace('class="text-cyan-300 font-bold"', 'class="text-sky-950 font-black"')
$c = $c.Replace('class="text-slate-300"', 'class="text-stone-800"')
$c = $c.Replace('class="text-xs text-blue-400 font-bold uppercase tracking-wider block font-sans"', 'class="text-xs text-blue-950 font-black uppercase tracking-wider block font-sans"')
$c = $c.Replace('class="text-xs text-emerald-400 font-bold uppercase tracking-wider block font-sans"', 'class="text-xs text-emerald-950 font-black uppercase tracking-wider block font-sans"')
$c = $c.Replace('class="text-amber-400 font-bold font-sans block"', 'class="text-amber-950 font-black font-sans block"')
$c = $c.Replace('class="font-bold text-amber-400 font-sans block"', 'class="font-black text-amber-950 font-sans block"')
$c = $c.Replace('class="font-black text-cyan-300 block"', 'class="font-black text-sky-950 block"')
$c = $c.Replace('class="text-slate-400 text-[11px]"', 'class="text-stone-600 font-medium text-[11px]"')

[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "chapter_7.html updated successfully!" -ForegroundColor Green
