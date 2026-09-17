$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

Write-Host "Around tab-6 close:"
Write-Host $c.Substring(158800, 100)

Write-Host "`nAround mcq-6 close:"
Write-Host $c.Substring(334550, 100)
