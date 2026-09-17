$simFiles = @('sim_8_1.js', 'sim_8_2.js', 'sim_8_3.js', 'sim_8_4.js', 'sim_8_5.js')

foreach ($f in $simFiles) {
    $path = "simulations/$f"
    if (-not (Test-Path $path)) { continue }
    
    $c = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
    
    # 1. Fix active button text: bg-*-600 text-stone-900 -> bg-*-600 text-white font-black
    $c = [regex]::Replace($c, '(bg-[a-z]+-600\s+)text-stone-900', '$1text-white font-black')
    
    # 2. Fix inactive tab text: text-stone-600 hover:text-stone-900
    $c = $c.Replace('text-stone-600 hover:text-stone-900 font-bold', 'text-slate-700 hover:text-slate-900 font-bold bg-white/80 border border-slate-200')
    $c = $c.Replace('text-stone-600 hover:text-stone-900', 'text-slate-700 hover:text-slate-900 font-bold')
    
    # 3. Fix outer wrapper border
    $c = $c.Replace('border-2 border-stone-700/80', 'border-2 border-amber-200/90')
    $c = $c.Replace('border-stone-700', 'border-slate-300')
    $c = $c.Replace('border-stone-600', 'border-slate-300')
    
    # 4. Fix general stone text on light containers
    $c = $c.Replace('text-stone-900', 'text-slate-900')
    $c = $c.Replace('text-stone-800', 'text-slate-900')
    $c = $c.Replace('text-stone-700', 'text-slate-800')
    $c = $c.Replace('text-stone-600', 'text-slate-700')
    $c = $c.Replace('text-stone-500', 'text-slate-600')
    
    # 5. Fix text-amber-200 on light/amber backgrounds
    $c = $c.Replace('text-amber-200', 'text-amber-950 font-bold')
    
    [System.IO.File]::WriteAllText($path, $c, [System.Text.Encoding]::UTF8)
    Write-Host "Updated contrast in $f successfully!"
}
