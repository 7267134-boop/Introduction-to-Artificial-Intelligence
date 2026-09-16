$chapters = 7, 8, 9, 10, 11
foreach ($c in $chapters) {
    $txt = [System.IO.File]::ReadAllText("chapter_$c.html", [System.Text.Encoding]::UTF8)
    $idx = $txt.IndexOf('id="questions-repo"')
    Write-Host "=== CH $c ==="
    if ($idx -ge 0) {
        $snippet = $txt.Substring($idx, [Math]::Min(1000, $txt.Length - $idx))
        Write-Host $snippet
    } else {
        Write-Host "NOT FOUND"
    }
    Write-Host "`n-----------------------------------------`n"
}
