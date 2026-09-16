[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$c7 = [System.IO.File]::ReadAllText("chapter_7.html", [System.Text.Encoding]::UTF8)
$idx7 = $c7.IndexOf("#sidebar-toggle-btn")
Write-Host "=== CH 7 CSS FROM TOGGLE + 1000 ===" -ForegroundColor Yellow
Write-Host $c7.Substring($idx7 + 700, 700)
