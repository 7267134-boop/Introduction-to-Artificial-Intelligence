$orig = git show HEAD:chapter_7.html | Out-String
Write-Host "Original chapter_7.html size: $($orig.Length) chars"
Write-Host "Original theme-manager.js: $([regex]::Matches($orig, 'theme-manager\.js').Count)"

for ($t = 1; $t -le 6; $t++) {
    $hasTab = $orig.Contains("id=`"tab-$t`"")
    $hasOpen = $orig.Contains("id=`"repo-open-tab-$t`"")
    $hasMcq = $orig.Contains("id=`"repo-mcq-tab-$t`"")
    Write-Host "Tab $t - tab: $hasTab, open: $hasOpen, mcq: $hasMcq"
}
