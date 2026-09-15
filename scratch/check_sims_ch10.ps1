$simFiles = @(
    "simulations/sim_10_1.js",
    "simulations/sim_10_2.js",
    "simulations/sim_10_3.js",
    "simulations/sim_10_4.js",
    "simulations/sim_10_5.js"
)

function Make-Word($chars) {
    return -join ($chars | ForEach-Object { [char]$_ })
}

$w1 = Make-Word @(0x05d3, 0x05d1, 0x05e8, 0x05d9, 0x20, 0x05d4, 0x05de, 0x05d5, 0x05e8, 0x05d4, 0x20, 0x05d4, 0x05e4, 0x05e8, 0x05d8, 0x05d9)
$w2 = Make-Word @(0x05e9, 0x05e7, 0x05e4, 0x05d9, 0x05dd)
$w3 = Make-Word @(0x05de, 0x05e9, 0x05e7, 0x05e4, 0x05d9, 0x05dd)
$w4 = Make-Word @(0x05e9, 0x05e7, 0x05e4, 0x05d9, 0x20, 0x05d4, 0x05e7, 0x05d5, 0x05e8, 0x05e1)
$w5 = Make-Word @(0x05e7, 0x05d5, 0x05d1, 0x05e5, 0x20, 0x05e9, 0x05d9, 0x05e2, 0x05d5, 0x05e8)
$w6 = Make-Word @(0x05de, 0x05d1, 0x05d7, 0x05df)
$w7 = Make-Word @(0x05de, 0x05d1, 0x05d7, 0x05e0, 0x05d9, 0x05dd)

$list = @($w1, $w2, $w3, $w4, $w5, $w6, $w7)
$names = @("Divrey Hamore Haprati", "Shkafim", "Mishkafim", "Shkifey Hakurs", "Kovetz Shiur", "Mivchan", "Mivchanim")

foreach ($f in $simFiles) {
    $raw = [System.IO.File]::ReadAllBytes($f)
    $c = [System.Text.Encoding]::UTF8.GetString($raw)
    Write-Output "Checking $f..."
    for ($i = 0; $i -lt $list.Length; $i++) {
        $idx = $c.IndexOf($list[$i])
        if ($idx -ge 0) {
            Write-Output "  FOUND in $($f) : $($names[$i]) at index $idx"
        }
    }
}
Write-Output "Simulations check finished."
