$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

$sec1 = $c8.IndexOf('<section id="tab-1"')
if ($sec1 -ge 0) {
    Write-Host $c8.Substring($sec1, 1500)
}
