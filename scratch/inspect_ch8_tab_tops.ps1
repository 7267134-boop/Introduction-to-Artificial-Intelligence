$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

for ($i = 1; $i -le 6; $i++) {
    $tabId = "id=""tab-$i"""
    $idx = $c.IndexOf($tabId)
    if ($idx -ge 0) {
        Write-Host "=== Tab $i at $idx ==="
        $snippet = $c.Substring($idx, [Math]::Min(1200, $c.Length - $idx))
        Write-Host $snippet
        Write-Host "=========================================="
    }
}
