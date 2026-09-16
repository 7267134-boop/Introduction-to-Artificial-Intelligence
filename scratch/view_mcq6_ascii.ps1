$c11 = [System.IO.File]::ReadAllText('chapter_11.html', [System.Text.Encoding]::UTF8)
$mcqIdx = $c11.IndexOf('id="repo-mcq-tab-6"')
$nextDivider = $c11.IndexOf('<!-- External Simulations Scripts -->', $mcqIdx)
Write-Host "mcqIdx: $mcqIdx, nextDivider: $nextDivider"
if ($mcqIdx -gt 0 -and $nextDivider -gt $mcqIdx) {
    # The last </div></div> inside repo-mcq-tab-6
    $lastDiv = $c11.LastIndexOf('</div>', $nextDivider)
    $secondLastDiv = $c11.LastIndexOf('</div>', $lastDiv - 1)
    $thirdLastDiv = $c11.LastIndexOf('</div>', $secondLastDiv - 1)
    Write-Host "lastDiv: $lastDiv, 2nd: $secondLastDiv, 3rd: $thirdLastDiv"
    Write-Host "Context around thirdLastDiv:"
    Write-Host $c11.Substring($thirdLastDiv - 100, 200)
}


