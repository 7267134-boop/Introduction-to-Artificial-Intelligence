$c9 = [System.IO.File]::ReadAllText('chapter_9.html', [System.Text.Encoding]::UTF8)
$lines = $c9.Split("`n")
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'showQuestions\(''tab-') {
        Write-Host "Line $($i+1): $($lines[$i].Trim())"
    }
}
