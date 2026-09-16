$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

$idxBody = $c7.IndexOf('<body')
$idxTab2 = $c7.IndexOf('id="tab-2"')
Write-Host "Index of body: $idxBody, Index of tab-2: $idxTab2"
if ($idxBody -ge 0 -and $idxTab2 -gt $idxBody) {
    $headerToTab2 = $c7.Substring($idxBody, [Math]::Min(3000, $idxTab2 - $idxBody))
    Write-Host "First 3000 chars of body:"
    Write-Host $headerToTab2
}
