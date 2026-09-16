$chapters = 1, 2, 3, 4, 5, 7, 8, 9, 10, 11
foreach ($c in $chapters) {
    $txt = [System.IO.File]::ReadAllText("chapter_$c.html", [System.Text.Encoding]::UTF8)
    $m = [regex]::Match($txt, 'function\s+toggleSidebar[\s\S]*?(?=\n\s*function)')
    Write-Host "=== CH $c toggleSidebar ==="
    if ($m.Success) {
        Write-Host $m.Value.Trim()
    } else {
        Write-Host "NOT FOUND"
    }
}
