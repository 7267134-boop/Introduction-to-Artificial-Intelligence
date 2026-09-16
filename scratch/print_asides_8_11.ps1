[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

8..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    $asideIdx = $c.IndexOf("<aside")
    $asideEnd = $c.IndexOf("</aside>")
    Write-Host "==================== CHAPTER $ch ASIDE ====================" -ForegroundColor Green
    Write-Host $c.Substring($asideIdx, $asideEnd - $asideIdx + 8)
}
