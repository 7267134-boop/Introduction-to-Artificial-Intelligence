$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

$idx1 = $c8.IndexOf('id="repo-open-tab-1"')
$idxMcq1 = $c8.IndexOf('id="repo-mcq-tab-1"')
Write-Host "repo-open-tab-1 idx: $idx1, repo-mcq-tab-1 idx: $idxMcq1"
if ($idx1 -ge 0 -and $idxMcq1 -gt $idx1) {
    $chunk = $c8.Substring($idx1, $idxMcq1 - $idx1)
    Write-Host "Length of open-tab-1: $($chunk.Length)"
    Write-Host "First 1000 chars of open-tab-1:"
    Write-Host $chunk.Substring(0, [Math]::Min(1000, $chunk.Length))
}
