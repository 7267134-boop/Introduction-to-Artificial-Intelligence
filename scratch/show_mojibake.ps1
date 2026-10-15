@(3, 4, 5) | ForEach-Object {
    $ch = $_
    $file = ".\chapter_$ch.html"
    $lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
    Write-Host "=== CHAPTER $ch SAMPLE MOJIBAKE LINES ==="
    $count = 0
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match '[\u0080-\u009F]') {
            $count++
            if ($count -le 5) {
                Write-Host ("Line {0}: {1}" -f ($i + 1), $lines[$i].Trim())
            }
        }
    }
    Write-Host "Total lines with mojibake in Chapter $ch : $count"
}
