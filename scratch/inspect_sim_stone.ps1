$simFiles = @('sim_8_1.js', 'sim_8_2.js', 'sim_8_3.js', 'sim_8_4.js', 'sim_8_5.js')

foreach ($f in $simFiles) {
    $path = "simulations/$f"
    $lines = [System.IO.File]::ReadAllLines($path, [System.Text.Encoding]::UTF8)
    Write-Host "=== $f sample stone classes ==="
    $count = 0
    foreach ($line in $lines) {
        if ($line -match 'text-stone-') {
            $count++
            if ($count -le 5) {
                Write-Host "   $($line.Trim())"
            }
        }
    }
}
