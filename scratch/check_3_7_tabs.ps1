[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

3..7 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Host "=== CH $ch TABS SNIPPET ===" -ForegroundColor Cyan
    $idx = $c.IndexOf("btn-tab-1")
    if ($idx -ge 0) {
        $start = [Math]::Max(0, $idx - 80)
        Write-Host $c.Substring($start, [Math]::Min(350, $c.Length - $start))
    }
}
