$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)
$c9 = [System.IO.File]::ReadAllText('chapter_9.html', [System.Text.Encoding]::UTF8)

$m8 = [regex]::Match($c8, '(?s)function\s+handleOptionClick[^{]*\{.*?\}')
Write-Host "--- Chapter 8 handleOptionClick ---"
Write-Host $m8.Value

$m9 = [regex]::Match($c9, '(?s)function\s+handleOptionClick[^{]*\{.*?\}')
Write-Host "`n--- Chapter 9 handleOptionClick ---"
Write-Host $m9.Value
