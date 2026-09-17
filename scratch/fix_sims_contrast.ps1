$files = Get-ChildItem "simulations\sim_10_*.js"
foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    
    # Precise contrast upgrades
    $c = $c.Replace("text-stone-800", "text-slate-900")
    $c = $c.Replace("text-stone-700", "text-slate-800")
    $c = $c.Replace("text-stone-900", "text-slate-950")
    $c = $c.Replace("text-stone-600", "text-slate-700")
    $c = $c.Replace("border-stone-700/80", "border-slate-600/80")
    $c = $c.Replace("bg-stone-300", "bg-slate-200")
    $c = $c.Replace("bg-stone-100", "bg-slate-100")
    $c = $c.Replace("stone-", "slate-")
    
    [System.IO.File]::WriteAllText($f.FullName, $c, [System.Text.Encoding]::UTF8)
    Write-Host ("Updated " + $f.Name + " with high-contrast slate classes.")
}
