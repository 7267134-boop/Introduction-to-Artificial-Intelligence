[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$c7 = [System.IO.File]::ReadAllText("chapter_7.html", [System.Text.Encoding]::UTF8)
$idx7 = $c7.IndexOf("#sidebar-toggle-btn")
Write-Host "=== CH 7 CSS FROM TOGGLE ===" -ForegroundColor Yellow
Write-Host $c7.Substring($idx7, 1000)

$c8 = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)
$idx8 = $c8.IndexOf("#sidebar-toggle-btn")
Write-Host "=== CH 8 CSS FROM TOGGLE ===" -ForegroundColor Yellow
Write-Host $c8.Substring($idx8, 1000)
