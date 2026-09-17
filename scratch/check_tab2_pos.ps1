$c = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$pos = $c.IndexOf('ch7-svg-tab2')
Write-Host "ch7-svg-tab2 pos: $pos"
if ($pos -ge 0) {
    Write-Host "Snippet:"
    Write-Host $c.Substring($pos, [Math]::Min(500, $c.Length - $pos))
} else {
    Write-Host "Not found!"
}
