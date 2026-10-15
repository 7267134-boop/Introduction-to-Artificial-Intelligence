$pagePattern1 = [char]0x05E2 + [char]0x05DE + "['`]\s*\d+"
$pagePattern2 = [char]0x05E2 + [char]0x05DE + [char]0x05D5 + [char]0x05D3 + '\s*\d+'
$pagePattern3 = [char]0x05E2 + [char]0x05DE + [char]0x05D5 + [char]0x05D3 + [char]0x05D9 + [char]0x05DD + '\s*\d+'

$results = [System.Collections.Generic.List[string]]::new()

1..11 | ForEach-Object {
    $ch = $_
    $file = ".\chapter_$ch.html"
    if (Test-Path $file) {
        $lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
        for ($i = 0; $i -lt $lines.Length; $i++) {
            $line = $lines[$i]
            if ($line -match $pagePattern1 -or $line -match $pagePattern2 -or $line -match $pagePattern3 -or $line -match '(?i)page\s+\d+') {
                $results.Add(("Ch {0} | Line {1}: {2}" -f $ch, ($i + 1), $line.Trim()))
            }
        }
    }
}

[System.IO.File]::WriteAllLines("scratch\page_artifacts_matches.txt", $results, [System.Text.Encoding]::UTF8)
Write-Host "Found $($results.Count) page artifact lines!"
