$nirPattern = [char]0x05E0 + [char]0x05D9 + [char]0x05E8 + '\s+' + [char]0x05D0 + [char]0x05D3 + [char]0x05E8
$dvirPattern = [char]0x05D3 + [char]0x05D1 + [char]0x05D9 + [char]0x05E8
$ayeletPattern = [char]0x05D0 + [char]0x05D9 + [char]0x05D9 + [char]0x05DC + [char]0x05EA

$simFiles = Get-ChildItem -Path .\simulations -Filter "*.js" | Where-Object { -not $_.Name.EndsWith(".bak") }

$mojibakeTotal = 0
$authorTotal = 0

foreach ($f in $simFiles) {
    $lines = [System.IO.File]::ReadAllLines($f.FullName, [System.Text.Encoding]::UTF8)
    for ($i = 0; $i -lt $lines.Length; $i++) {
        $line = $lines[$i]
        if ($line -match '[\u0080-\u009F]') {
            $mojibakeTotal++
            Write-Host ("Mojibake in {0} Line {1}: {2}" -f $f.Name, ($i + 1), $line.Trim())
        }
        if ($line -match $nirPattern -or $line -match $dvirPattern -or $line -match $ayeletPattern) {
            $authorTotal++
            Write-Host ("Author mention in {0} Line {1}: {2}" -f $f.Name, ($i + 1), $line.Trim())
        }
    }
}

Write-Host ("=== Simulations Scan Complete ===")
Write-Host ("Total simulation files checked: {0}" -f $simFiles.Count)
Write-Host ("Total mojibake lines: {0}" -f $mojibakeTotal)
Write-Host ("Total author mentions: {0}" -f $authorTotal)
