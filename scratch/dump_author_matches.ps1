$nirPattern = [char]0x05E0 + [char]0x05D9 + [char]0x05E8 + '\s+' + [char]0x05D0 + [char]0x05D3 + [char]0x05E8
$dvirPattern = [char]0x05D3 + [char]0x05D1 + [char]0x05D9 + [char]0x05E8
$ayeletPattern = [char]0x05D0 + [char]0x05D9 + [char]0x05D9 + [char]0x05DC + [char]0x05EA

$report = [System.Collections.Generic.List[string]]::new()

1..11 | ForEach-Object {
    $ch = $_
    $file = ".\chapter_$ch.html"
    if (Test-Path $file) {
        $lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
        for ($i = 0; $i -lt $lines.Length; $i++) {
            $line = $lines[$i]
            if ($line -match $nirPattern -or $line -match $dvirPattern -or $line -match $ayeletPattern) {
                $report.Add(("Ch {0} | Line {1}: {2}" -f $ch, ($i + 1), $line.Trim()))
            }
        }
    }
}

[System.IO.File]::WriteAllLines("scratch\author_matches_clean.txt", $report, [System.Text.Encoding]::UTF8)
Write-Host "Wrote author_matches_clean.txt with $($report.Count) matches!"
