$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$wbCount = [regex]::Matches($c7, 'welcome-box').Count
Write-Host "Chapter 7 Welcome Boxes count: $wbCount"
$hasRetry = $c7.Contains('badge-feedback')
Write-Host "Chapter 7 badge-feedback: $hasRetry"
