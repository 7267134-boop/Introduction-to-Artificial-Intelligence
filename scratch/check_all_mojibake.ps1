1..11 | ForEach-Object {
    $ch = $_
    $file = ".\chapter_$ch.html"
    $lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
    $count = 0
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match '[\u0080-\u009F]') {
            $count++
        }
    }
    Write-Host ("Chapter {0}: {1} lines with mojibake" -f $ch, $count)
}
