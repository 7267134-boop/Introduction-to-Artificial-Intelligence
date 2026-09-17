# Pure ASCII script to transform chapter_6.html
$ErrorActionPreference = "Stop"

$f = "chapter_6.html"
Copy-Item $f "$f.bak" -Force
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# 1. Table headers
$c = $c.Replace(
    '<thead class="bg-slate-900 text-white font-bold">',
    '<thead class="bg-stone-800 text-amber-100 font-bold">'
)
$c = $c.Replace(
    '<thead class="bg-slate-900 text-white font-bold text-center">',
    '<thead class="bg-stone-800 text-amber-100 font-bold text-center">'
)
$c = $c.Replace(
    'border border-slate-700">P<',
    'border border-stone-700">P<'
)
$c = $c.Replace(
    'border border-slate-700">Q<',
    'border border-stone-700">Q<'
)
$c = $c.Replace(
    'border border-slate-700 text-rose-400">',
    'border border-stone-700 text-rose-300 font-bold">'
)
$c = $c.Replace(
    'border border-slate-700 text-cyan-400">',
    'border border-stone-700 text-sky-300 font-bold">'
)
$c = $c.Replace(
    'border border-slate-700 text-emerald-400">',
    'border border-stone-700 text-emerald-300 font-bold">'
)
$c = $c.Replace(
    'border border-slate-700 text-amber-400">',
    'border border-stone-700 text-amber-300 font-bold">'
)
$c = $c.Replace(
    'border border-slate-700 text-purple-400">',
    'border border-stone-700 text-purple-300 font-bold">'
)

# 2. DPLL Pseudocode box (line 1399)
$c = $c.Replace(
    '<div class="bg-slate-900 text-slate-200 p-5 rounded-2xl font-mono text-xs overflow-x-auto space-y-2 dir-ltr text-left">',
    '<div class="p-5 md:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 font-mono text-xs overflow-x-auto space-y-2 dir-ltr text-left shadow-md">'
)
$c = $c.Replace(
    '<div class="text-slate-500 font-sans font-bold text-[11px] uppercase tracking-wider">Pseudo-code: DPLL Algorithm</div>',
    '<div class="text-amber-950 font-sans font-bold text-[11px] uppercase tracking-wider">Pseudo-code: DPLL Algorithm</div>'
)
$c = $c.Replace(
    '<pre class="text-emerald-400">function DPLL-SATISFIABLE?',
    '<pre class="text-emerald-900 font-bold">function DPLL-SATISFIABLE?'
)

# 3. CNF KB rules box (line 1955)
$c = $c.Replace(
    '<div class="p-3.5 rounded-2xl bg-slate-900 text-slate-200 space-y-1.5">',
    '<div class="p-5 rounded-3xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-800 border border-amber-200/90 space-y-2 shadow-md">'
)
$c = $c.Replace(
    '<div class="text-slate-400 font-sans font-bold">',
    '<div class="text-amber-950 font-sans font-bold">'
)
$c = $c.Replace(
    '<div class="text-purple-300">',
    '<div class="text-purple-950 font-medium">'
)
$c = $c.Replace(
    '<div class="text-cyan-300">',
    '<div class="text-sky-950 font-medium">'
)
$c = $c.Replace(
    '<div class="text-rose-400 font-bold border-t border-slate-800 pt-1">',
    '<div class="text-rose-900 font-bold border-t border-amber-200/90 pt-1">'
)

[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "chapter_6.html updated successfully!" -ForegroundColor Green
