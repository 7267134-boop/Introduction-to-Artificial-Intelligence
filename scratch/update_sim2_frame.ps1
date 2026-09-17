# Add dark framing border to Chapter 2 simulations
$ErrorActionPreference = "Stop"

1..5 | ForEach-Object {
    $file = "simulations/sim_2_$_.js"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    
    # Replace outer wrapper border
    $c = $c.Replace('shadow-xl border border-amber-200/90" dir="rtl"', 'shadow-2xl border-2 border-stone-700/80" dir="rtl"')
    
    [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
    Write-Host "Updated sim_2_$_.js outer frame!" -ForegroundColor Green
}
