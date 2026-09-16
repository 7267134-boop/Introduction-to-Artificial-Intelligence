$orig = git show HEAD:chapter_7.html | Out-String

$idxOpen6 = $orig.IndexOf('id="repo-open-tab-6"')
$idxMcq6 = $orig.IndexOf('id="repo-mcq-tab-6"')
Write-Host "Index of open 6: $idxOpen6, Index of mcq 6: $idxMcq6"
if ($idxOpen6 -ge 0 -and $idxMcq6 -gt $idxOpen6) {
    $chunk = $orig.Substring($idxOpen6, $idxMcq6 - $idxOpen6)
    $dets = [regex]::Matches($chunk, '<details\s+class="bg-slate-50|<details\s+class="open-q-item')
    Write-Host "Open questions in orig tab 6: $($dets.Count)"
    $allDets = [regex]::Matches($chunk, '<details')
    Write-Host "All details in orig tab 6: $($allDets.Count)"
}
