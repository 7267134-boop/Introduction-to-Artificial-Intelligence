[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

3..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    $asideIdx = $c.IndexOf("<aside")
    Write-Host "=== CH $ch ASIDE + HEADER ===" -ForegroundColor Green
    if ($asideIdx -ge 0) {
        $sub = $c.Substring($asideIdx, [Math]::Min(900, $c.Length - $asideIdx))
        $lines = $sub -split "`r?`n"
        $lines | Select-Object -First 18 | ForEach-Object { Write-Host $_ }
    } else {
        Write-Host "No <aside found!"
    }
}
