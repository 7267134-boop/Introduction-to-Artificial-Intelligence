$orig = git show HEAD:chapter_8.html | Out-String

Write-Host "Original Chapter 8 size: $($orig.Length)"
for ($t = 1; $t -le 6; $t++) {
    $idxOpen = $orig.IndexOf("<div id=`"repo-open-tab-$t`"")
    $idxMcq = $orig.IndexOf("<div id=`"repo-mcq-tab-$t`"")
    $idxNext = if ($t -lt 6) { $orig.IndexOf("<div id=`"repo-open-tab-$($t+1)`"") } else { $orig.IndexOf('</div><!-- /questions-repo -->') }
    
    $openChunk = $orig.Substring($idxOpen, $idxMcq - $idxOpen)
    $mcqChunk = $orig.Substring($idxMcq, $idxNext - $idxMcq)
    
    $openCnt = [regex]::Matches($openChunk, '<details\s+class="bg-slate-50|<details\s+class="open-q-item').Count
    $mcqCnt = [regex]::Matches($mcqChunk, 'class="mcq-card').Count
    Write-Host "Original Tab $t - Open: $openCnt, MCQ: $mcqCnt"
}
