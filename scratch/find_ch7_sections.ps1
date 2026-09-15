$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Find section tag line numbers
$lines = $c7.Split("`n")
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '<section[^>]+id="tab-(\d+)"') {
        Write-Host "Line $($i+1) : $($lines[$i].Trim())"
    }
}
