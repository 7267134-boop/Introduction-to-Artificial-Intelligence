$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$lines = $c7.Split("`n")

for ($i = 1910; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '</section>' -or $lines[$i] -match 'questions-modal' -or $lines[$i] -match 'questions-repo') {
        Write-Host "Line $($i+1) : $($lines[$i].Trim())"
    }
}
