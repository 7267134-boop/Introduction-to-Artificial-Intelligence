$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

for ($t = 1; $t -le 6; $t++) {
    $idxOpen = $c7.IndexOf("<div id=`"repo-open-tab-$t`"")
    $idxMcq = $c7.IndexOf("<div id=`"repo-mcq-tab-$t`"")
    
    # Check what is before $idxMcq
    $beforeMcq = $c7.Substring($idxMcq - 80, 80)
    Write-Host "Tab $t - open starts at $idxOpen, mcq starts at $idxMcq"
    Write-Host "Before mcq: [ $beforeMcq ]"
}

# Check after repo-mcq-tab-6
$idxEnd = $c7.IndexOf('</div><!-- /questions-repo -->')
Write-Host "End of repo index: $idxEnd"
Write-Host "Before end of repo: [ $($c7.Substring($idxEnd - 80, 80)) ]"
