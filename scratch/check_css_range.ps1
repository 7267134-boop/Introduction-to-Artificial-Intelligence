[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

8..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Host "=== CH $ch CSS AFTER TOGGLE ===" -ForegroundColor Cyan
    $idx = $c.IndexOf("#sidebar-toggle-btn")
    $sub = $c.Substring($idx, [Math]::Min(1200, $c.Length - $idx))
    $lines = $sub -split "`r?`n"
    $lines | Select-Object -First 30 | ForEach-Object { Write-Host $_ }
}
