[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

8..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    $idx = $c.IndexOf("</aside>")
    Write-Host "=== CH $ch ===" -ForegroundColor Green
    $start = [Math]::Max(0, $idx - 1200)
    $sub = $c.Substring($start, $idx - $start)
    $lines = $sub -split "`r?`n"
    $lines | Select-Object -Last 35 | ForEach-Object { Write-Host $_ }
}
