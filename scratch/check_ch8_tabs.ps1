[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$c8 = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)
$idx = $c8.IndexOf("btn-tab-1")
Write-Host "=== CH 8 TABS ===" -ForegroundColor Cyan
Write-Host $c8.Substring([Math]::Max(0, $idx - 100), 500)
