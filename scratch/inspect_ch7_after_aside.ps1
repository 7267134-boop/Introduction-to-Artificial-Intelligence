$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

$idxAsideEnd = $c7.IndexOf('</aside>')
$idxTab2 = $c7.IndexOf('id="tab-2"')
Write-Host "Index of </aside>: $idxAsideEnd, Index of tab-2: $idxTab2"
if ($idxAsideEnd -ge 0 -and $idxTab2 -gt $idxAsideEnd) {
    $between = $c7.Substring($idxAsideEnd, [Math]::Min(4000, $idxTab2 - $idxAsideEnd))
    Write-Host "Content after </aside> (first 3000 chars):"
    Write-Host $between
}
