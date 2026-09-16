$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)
$wbMatches = [regex]::Matches($c8, 'welcome-box')
Write-Host "welcome-box count in chapter_8: $($wbMatches.Count)"
