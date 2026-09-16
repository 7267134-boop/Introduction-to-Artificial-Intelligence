$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

$chunk = $c8.Substring(167247, 204240 - 167247)
$dets = [regex]::Matches($chunk, '<details').Count
$mcqs = [regex]::Matches($chunk, 'class="mcq-card').Count

Write-Host "In chunk between repo-mcq-tab-1 and repo-open-tab-2:"
Write-Host "Total details: $dets, Total mcqs: $mcqs"
