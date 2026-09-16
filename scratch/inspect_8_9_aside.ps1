[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$c8 = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)
$aside8 = $c8.IndexOf("<aside")
$aside8End = $c8.IndexOf("</aside>")
Write-Host "=== CHAPTER 8 FULL ASIDE ===" -ForegroundColor Yellow
Write-Host $c8.Substring($aside8, $aside8End - $aside8 + 8)

$c9 = [System.IO.File]::ReadAllText("chapter_9.html", [System.Text.Encoding]::UTF8)
$aside9 = $c9.IndexOf("<aside")
$aside9End = $c9.IndexOf("</aside>")
Write-Host "=== CHAPTER 9 FULL ASIDE ===" -ForegroundColor Yellow
Write-Host $c9.Substring($aside9, $aside9End - $aside9 + 8)
