$c10 = [System.IO.File]::ReadAllText('chapter_10.html', [System.Text.Encoding]::UTF8)

$openIdx = $c10.IndexOf('id="repo-open-tab-6"')
$mcqIdx = $c10.IndexOf('id="repo-mcq-tab-6"')
$endIdx = $c10.IndexOf('</div><!-- /questions-repo -->')

Write-Host "repo-open-tab-6 index: $openIdx"
Write-Host "repo-mcq-tab-6 index: $mcqIdx"
Write-Host "end index: $endIdx"

if ($openIdx -gt 0 -and $mcqIdx -gt $openIdx) {
    $openSub = $c10.Substring($openIdx, $mcqIdx - $openIdx)
    Write-Host "=== OPEN TAB 6 CONTENT ==="
    Write-Host $openSub
}

if ($mcqIdx -gt 0 -and $endIdx -gt $mcqIdx) {
    $mcqSub = $c10.Substring($mcqIdx, $endIdx - $mcqIdx)
    Write-Host "=== MCQ TAB 6 CONTENT ==="
    Write-Host $mcqSub
}

