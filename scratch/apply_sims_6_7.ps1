# Pure ASCII script to transform simulations 6.1..6.5 and 7.1..7.5
$ErrorActionPreference = "Stop"

function Backup-File($f) {
    Copy-Item $f "$f.bak" -Force
}

6..7 | ForEach-Object {
    $ch = $_
    1..5 | ForEach-Object {
        $sim = "simulations/sim_${ch}_$_.js"
        Backup-File $sim
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)

        # 1. Outer wrapper with dark framing border
        $c = [regex]::Replace(
            $c,
            '<div class="bg-slate-900 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6 select-none font-sans"(?: dir="rtl")?>',
            '<div class="sim-wrapper bg-gradient-to-br from-[#fffdf8] via-[#fefaf0] to-[#fff3e0] text-stone-800 rounded-3xl p-6 border-2 border-stone-700/80 shadow-2xl space-y-6 select-none font-sans" dir="rtl">'
        )

        # 2. Header & Dividers
        $c = $c.Replace('border-b border-slate-800 pb-4', 'border-b border-amber-200/80 pb-4')
        $c = $c.Replace('border-b border-slate-800', 'border-b border-amber-200/80')
        $c = $c.Replace('text-xl font-black text-white', 'text-xl font-black text-stone-900')
        $c = $c.Replace('text-lg font-black text-white', 'text-lg font-black text-stone-900')
        $c = $c.Replace('text-2xl font-black text-white', 'text-2xl font-black text-stone-900')

        # 3. Tab Switchers
        $c = $c.Replace('bg-slate-800 p-1.5 rounded-2xl border border-slate-700/60', 'bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300')
        $c = $c.Replace('text-slate-400 hover:text-white', 'text-stone-600 hover:text-stone-900 font-bold')

        # 4. Tutor Box
        $c = $c.Replace(
            'p-4 rounded-2xl bg-slate-800/80 border border-slate-700/70 space-y-2',
            'p-4 rounded-2xl bg-amber-50/90 border border-amber-300/80 text-stone-800 space-y-2 shadow-sm'
        )
        $c = $c.Replace('text-amber-400', 'text-amber-950 font-bold')

        # 5. Buttons & Controls
        $c = $c.Replace('bg-slate-800 hover:bg-slate-700 text-slate-300', 'bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300/80 font-bold')
        $c = $c.Replace('bg-slate-800 hover:bg-slate-700 text-white', 'bg-stone-800 hover:bg-stone-900 text-amber-100 font-bold')
        $c = $c.Replace('bg-slate-800 text-slate-300 hover:bg-slate-700', 'bg-amber-100 text-stone-900 hover:bg-amber-200 border border-amber-300/80 font-bold')
        $c = $c.Replace('bg-slate-800 text-slate-400', 'bg-stone-200/70 text-stone-600 font-bold')
        $c = $c.Replace('hover:bg-slate-700', 'hover:bg-amber-200')
        $c = $c.Replace('bg-slate-700 hover:bg-slate-600 text-slate-300', 'bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold')
        $c = $c.Replace('bg-slate-700 hover:bg-slate-600 text-white', 'bg-stone-800 hover:bg-stone-900 text-white font-bold')

        # 6. Inner Dark Cards & Panels
        $c = $c.Replace('bg-slate-950/70 border border-slate-800', 'bg-white/90 border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-950/60 p-4 rounded-2xl border border-slate-800', 'bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-950/60 p-5 rounded-2xl border border-slate-800', 'bg-white/90 p-5 rounded-2xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-950/60 p-4 rounded-2xl', 'bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-950/80 p-6 rounded-2xl border border-slate-800', 'bg-white/90 p-6 rounded-2xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-950/60 border-slate-800', 'bg-stone-100 border-stone-300')
        $c = $c.Replace('bg-slate-950/60 p-3 rounded-xl border border-slate-800', 'bg-white/90 p-3 rounded-xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-950/70 border-2', 'bg-white/90 border-2')
        $c = $c.Replace('bg-slate-950/70 p-4 rounded-2xl border border-slate-800', 'bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-950/70 rounded-2xl', 'bg-white/90 rounded-2xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-950/80 rounded-2xl', 'bg-white/90 rounded-2xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-950 p-2 rounded', 'bg-amber-50/80 p-2 rounded border border-amber-200/60 text-stone-900')
        $c = $c.Replace('bg-slate-950 rounded-lg', 'bg-white/90 border border-amber-200/80 shadow-xs rounded-lg')
        $c = $c.Replace('bg-slate-950 rounded-xl border border-slate-800', 'bg-white/90 border border-amber-200/80 shadow-xs rounded-xl')
        $c = $c.Replace('bg-slate-950 px-2 py-0.5 rounded-full border border-cyan-800', 'bg-sky-100 px-2 py-0.5 rounded-full border border-sky-400 text-sky-950')
        
        $c = $c.Replace('bg-slate-900/60 border-slate-800', 'bg-amber-50/70 border-amber-200/80')
        $c = $c.Replace('bg-slate-900/80 hover:bg-slate-700 text-slate-300 border border-slate-700', 'bg-white/90 hover:bg-amber-100 text-stone-800 border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-900 p-4 rounded-xl border border-slate-800', 'bg-amber-50/70 p-4 rounded-xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-900 p-4 rounded-xl border border-indigo-900/50', 'bg-indigo-50/70 p-4 rounded-xl border border-indigo-200 shadow-xs')
        $c = $c.Replace('bg-slate-900 p-4 rounded-xl border border-emerald-900/50', 'bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 shadow-xs')
        $c = $c.Replace('bg-slate-900 p-2.5 rounded-xl border border-slate-800/80', 'bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-900 rounded-xl border border-slate-800', 'bg-amber-50/70 rounded-xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-900 text-slate-200', 'bg-white/90 text-stone-800 border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-900 border-slate-800 text-slate-500', 'bg-stone-100 border-stone-300 text-stone-500')
        $c = $c.Replace('bg-slate-900 border-2', 'bg-white/90 border-2')
        
        $c = $c.Replace('bg-slate-800/90 p-4 rounded-2xl border border-slate-700', 'bg-white/90 p-4 rounded-2xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('bg-slate-800/60 rounded-2xl border border-slate-700/60', 'bg-white/90 rounded-2xl border border-amber-200/80 shadow-xs')
        $c = $c.Replace('border border-slate-800', 'border border-amber-200/80')
        $c = $c.Replace('border-slate-800', 'border-amber-200/80')
        $c = $c.Replace('border-slate-700', 'border-amber-200/80')

        # 7. Text Contrast
        $c = $c.Replace('text-slate-400', 'text-stone-600')
        $c = $c.Replace('text-slate-300', 'text-stone-700')
        $c = $c.Replace('text-slate-200', 'text-stone-800')
        $c = $c.Replace('text-slate-100', 'text-stone-900')
        $c = $c.Replace('text-cyan-300', 'text-sky-950 font-bold')
        $c = $c.Replace('text-cyan-400', 'text-sky-950 font-bold')
        $c = $c.Replace('text-emerald-300', 'text-emerald-950 font-bold')
        $c = $c.Replace('text-emerald-400', 'text-emerald-950 font-bold')
        $c = $c.Replace('text-rose-300', 'text-rose-950 font-bold')
        $c = $c.Replace('text-rose-400', 'text-rose-950 font-bold')
        $c = $c.Replace('text-amber-300', 'text-amber-950 font-bold')

        # 8. Canvas Backgrounds if any
        $c = $c.Replace("fillStyle = '#0f172a'", "fillStyle = '#fffefb'")
        $c = $c.Replace("fillStyle = '#020617'", "fillStyle = '#fffefb'")
        $c = $c.Replace("fillStyle = '#1e293b'", "fillStyle = '#fffdfa'")

        [System.IO.File]::WriteAllText($sim, $c, [System.Text.Encoding]::UTF8)
        Write-Host "$sim transformed successfully!" -ForegroundColor Green
    }
}
