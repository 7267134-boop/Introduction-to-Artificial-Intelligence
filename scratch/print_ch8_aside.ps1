[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$c8 = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)
$aside8 = $c8.IndexOf("<aside")
$aside8End = $c8.IndexOf("</aside>")
Write-Host $c8.Substring($aside8, $aside8End - $aside8 + 8)
