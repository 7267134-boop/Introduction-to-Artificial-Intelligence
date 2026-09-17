6..7 | ForEach-Object {
    $ch = $_
    1..5 | ForEach-Object {
        $sim = "simulations/sim_${ch}_$_.js"
        $c = [System.IO.File]::ReadAllText($sim, [System.Text.Encoding]::UTF8)
        $matches = [regex]::Matches($c, 'class="[^"]*bg-slate-[^"]*"')
        Write-Host "=== $sim (Slate count: $($matches.Count)) ==="
        $unique = @{}
        foreach ($m in $matches) {
            $val = $m.Value
            if (-not $unique.ContainsKey($val)) {
                $unique[$val] = $true
                Write-Host "   $val"
            }
        }
    }
}
