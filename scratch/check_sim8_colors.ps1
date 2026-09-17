$simFiles = @('sim_8_1.js', 'sim_8_2.js', 'sim_8_3.js', 'sim_8_4.js', 'sim_8_5.js')

foreach ($f in $simFiles) {
    $path = "simulations/$f"
    if (Test-Path $path) {
        $c = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
        Write-Host "=== $f (Length: $($c.Length)) ==="
        
        # Check suspicious low-contrast classes
        $suspicious = @('text-white', 'text-stone-', 'text-slate-400', 'text-slate-300', 'text-gray-400', 'text-amber-200', 'bg-amber-500', 'bg-orange-500', 'bg-slate-900', 'bg-slate-800')
        foreach ($pattern in $suspicious) {
            $count = ([regex]::Matches($c, [regex]::Escape($pattern))).Count
            if ($count -gt 0) {
                Write-Host "  Pattern '$pattern': $count occurrences"
            }
        }
    }
}
