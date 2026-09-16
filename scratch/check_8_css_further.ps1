[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$c8 = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)
$idx8 = $c8.IndexOf("#sidebar-toggle-icon")
Write-Host "=== CH 8 CSS FROM TOGGLE-ICON ===" -ForegroundColor Yellow
Write-Host $c8.Substring($idx8, 500)
