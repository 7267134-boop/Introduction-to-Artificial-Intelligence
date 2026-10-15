$lines = [System.IO.File]::ReadAllLines(".\chapter_3.html.bak", [System.Text.Encoding]::UTF8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '[\u0080-\u009F]') {
        Write-Host ("Line {0}: {1}" -f ($i + 1), $lines[$i])
    }
}
