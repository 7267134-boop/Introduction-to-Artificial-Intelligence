[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

8..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Host "=== CH $ch NEXT CLASSES AFTER TOGGLE ===" -ForegroundColor Yellow
    $idx = $c.IndexOf("#sidebar-toggle-btn")
    $sub = $c.Substring($idx, [Math]::Min(2000, $c.Length - $idx))
    $matches = [regex]::Matches($sub, '(\/\*|\.)[a-zA-Z0-9_\-]+')
    $matches | Select-Object -First 15 | ForEach-Object { Write-Host $_.Value }
}
