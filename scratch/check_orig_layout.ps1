$orig = git show HEAD:chapter_7.html | Out-String

$asideMatch = [regex]::Match($orig, '<aside[^>]*>')
Write-Host "Aside tag: $($asideMatch.Value)"
$mainMatch = [regex]::Match($orig, '<main[^>]*>')
Write-Host "Main tag: $($mainMatch.Value)"
