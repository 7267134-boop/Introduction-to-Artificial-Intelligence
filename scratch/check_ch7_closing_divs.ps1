$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

for ($t = 1; $t -le 6; $t++) {
    $idxOpen = $c7.IndexOf("<div id=`"repo-open-tab-$t`"")
    $idxMcq = $c7.IndexOf("<div id=`"repo-mcq-tab-$t`"")
    $idxNextOpen = if ($t -lt 6) { $c7.IndexOf("<div id=`"repo-open-tab-$($t+1)`"") } else { $c7.IndexOf('</div><!-- /questions-repo -->') }
    
    # In open repo: find the last </div> before $idxMcq
    $chunkOpen = $c7.Substring($idxOpen, $idxMcq - $idxOpen)
    $lastDivOpen = $chunkOpen.LastIndexOf('</div>')
    Write-Host "Tab $t Open Repo: length=$($chunkOpen.Length), last </div> at $lastDivOpen"
    
    # In mcq repo: find the last </div> before $idxNextOpen
    $chunkMcq = $c7.Substring($idxMcq, $idxNextOpen - $idxMcq)
    $lastDivMcq = $chunkMcq.LastIndexOf('</div>')
    Write-Host "Tab $t MCQ Repo: length=$($chunkMcq.Length), last </div> at $lastDivMcq"
}
