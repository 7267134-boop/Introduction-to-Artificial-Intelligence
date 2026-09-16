[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

8..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Host "=== CH $ch AFTER sidebar-collapsed ===" -ForegroundColor Yellow
    $idx = $c.LastIndexOf("sidebar-collapsed")
    if ($idx -ge 0) {
        $sub = $c.Substring($idx, [Math]::Min(600, $c.Length - $idx))
        Write-Host $sub
    }
}
