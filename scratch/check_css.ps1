[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

8..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Host "=== CH $ch CSS NAV-BTN ===" -ForegroundColor Yellow
    $navIdx = $c.IndexOf(".nav-btn")
    if ($navIdx -ge 0) {
        Write-Host $c.Substring($navIdx, [Math]::Min(500, $c.Length - $navIdx))
    }
}
