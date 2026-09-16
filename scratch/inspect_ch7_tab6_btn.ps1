$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

$idxTab6 = $c7.IndexOf('btn-tab-6')
Write-Host "Index of btn-tab-6: $idxTab6"
if ($idxTab6 -ge 0) {
    Write-Host $c7.Substring($idxTab6 - 100, 500)
}
