[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$c10 = [System.IO.File]::ReadAllText("chapter_10.html", [System.Text.Encoding]::UTF8)
$aside10 = $c10.IndexOf("<aside")
$aside10End = $c10.IndexOf("</aside>")
Write-Host $c10.Substring($aside10, $aside10End - $aside10 + 8)
