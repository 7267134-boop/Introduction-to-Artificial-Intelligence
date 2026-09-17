# Fix remaining items in Phase 2
$ErrorActionPreference = "Stop"

# 1. chapter_3.html lines 1391 & 1424
$f3 = "chapter_3.html"
$c3 = [System.IO.File]::ReadAllText($f3, [System.Text.Encoding]::UTF8)
$c3 = $c3.Replace(
    'class="p-3.5 bg-slate-900 text-white rounded-xl font-mono text-xs md:text-sm">',
    'class="p-3.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 rounded-xl font-mono text-xs md:text-sm border border-amber-200/90 shadow-xs">'
)
$c3 = $c3.Replace(
    'class="p-3.5 bg-slate-900 text-white rounded-xl font-mono text-xs md:text-sm text-center">',
    'class="p-3.5 bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 rounded-xl font-mono text-xs md:text-sm text-center border border-amber-200/90 shadow-xs">'
)
[System.IO.File]::WriteAllText($f3, $c3, [System.Text.Encoding]::UTF8)
Write-Host "chapter_3.html remaining boxes fixed!" -ForegroundColor Green

# 2. chapter_4.html lines 1112-1115, 1428, 1732, 1739
$f4 = "chapter_4.html"
$c4 = [System.IO.File]::ReadAllText($f4, [System.Text.Encoding]::UTF8)
$c4 = $c4.Replace(
    '<div class="bg-slate-950 p-1.5 rounded border border-slate-800">',
    '<div class="bg-amber-50/90 p-1.5 rounded border border-amber-200/90 text-stone-900 font-bold">'
)
$c4 = $c4.Replace(
    '<div class="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">',
    '<div class="p-3 bg-amber-50/90 rounded-xl border border-amber-200/90 space-y-2 text-stone-900">'
)
$c4 = $c4.Replace(
    '<div class="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">',
    '<div class="p-3 bg-amber-50/90 rounded-xl border border-amber-200/90 space-y-1 text-stone-900">'
)
[System.IO.File]::WriteAllText($f4, $c4, [System.Text.Encoding]::UTF8)
Write-Host "chapter_4.html remaining boxes fixed!" -ForegroundColor Green

# 3. sim_5_1 to sim_5_5 outer wrappers and inner cards
1..5 | ForEach-Object {
    $file = "simulations/sim_5_$_.js"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    
    # Outer wrapper with dir="rtl"
    $c = $c.Replace(
        '<div class="bg-slate-900 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6 select-none font-sans" dir="rtl">',
        '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">'
    )
    $c = $c.Replace(
        '<div class="bg-slate-900 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6 select-none font-sans">',
        '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">'
    )
    
    # Inner boxes
    $c = $c.Replace('bg-slate-800/80 p-4 rounded-2xl border border-slate-700/70', 'bg-white/85 p-4 rounded-2xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-800/80 rounded-2xl border border-slate-700/70', 'bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60', 'bg-white/85 p-4 rounded-2xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-800 p-1.5 rounded-2xl border border-slate-700/60', 'bg-white/85 p-1.5 rounded-2xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-900/90 rounded-2xl border border-slate-800', 'bg-white/85 rounded-2xl border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-900/80 border border-slate-800/80', 'bg-white/85 border border-amber-200/80 shadow-xs')
    $c = $c.Replace('bg-slate-900 border border-slate-800', 'bg-white/85 border border-amber-200/80 shadow-xs')
    $c = $c.Replace('text-white', 'text-stone-900')
    $c = $c.Replace('text-slate-300', 'text-stone-700')
    $c = $c.Replace('text-slate-400', 'text-stone-600')
    
    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    Write-Host "sim_5_$_.js polished!" -ForegroundColor Green
}

# 4. Also clean remaining minor slates in sim_3 and sim_4
3..4 | ForEach-Object {
    $ch = $_
    1..5 | ForEach-Object {
        $file = "simulations/sim_${ch}_$_.js"
        $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
        $c = $c.Replace('bg-slate-900 text-slate-100', 'bg-white text-stone-800')
        $c = $c.Replace('bg-slate-900/80', 'bg-amber-50/80')
        $c = $c.Replace('bg-slate-900/60', 'bg-amber-50/60')
        $c = $c.Replace('bg-slate-900', 'bg-amber-50')
        $c = $c.Replace('bg-slate-950', 'bg-white')
        [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    }
}
Write-Host "sim_3 and sim_4 minor slates cleaned!" -ForegroundColor Green
