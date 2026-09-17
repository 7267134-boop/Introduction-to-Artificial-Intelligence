1..5 | ForEach-Object {
    $sim = "simulations/sim_11_$_.js"
    $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)
    $fills = [regex]::Matches($c, "fillStyle\s*=\s*['""][^'""]+['""]")
    Write-Host "=== $sim (Fill count: $($fills.Count)) ==="
    foreach ($f in $fills) {
        Write-Host "   $($f.Value)"
    }
}
