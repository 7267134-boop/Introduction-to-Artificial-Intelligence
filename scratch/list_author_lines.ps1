$nirPattern = [char]0x05E0 + [char]0x05D9 + [char]0x05E8 + '\s+' + [char]0x05D0 + [char]0x05D3 + [char]0x05E8
$dvirPattern = [char]0x05D3 + [char]0x05D1 + [char]0x05D9 + [char]0x05E8
$ayeletPattern = [char]0x05D0 + [char]0x05D9 + [char]0x05D9 + [char]0x05DC + [char]0x05EA

1..11 | ForEach-Object {
    $ch = $_
    $file = ".\chapter_$ch.html"
    if (Test-Path $file) {
        $lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
        $found = [System.Collections.Generic.List[string]]::new()
        for ($i = 0; $i -lt $lines.Length; $i++) {
            $line = $lines[$i]
            if ($line -match $nirPattern -or $line -match $dvirPattern -or $line -match $ayeletPattern) {
                $found.Add(("Line {0}: {1}" -f ($i + 1), $line.Trim()))
            }
        }
        Write-Host ("=== Chapter {0}: {1} matches ===" -f $ch, $found.Count)
        foreach ($item in $found) {
            Write-Host $item
        }
    }
}
