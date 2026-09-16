# Universal Question Counting Test for Chapters 7 to 11
for ($ch = 7; $ch -le 11; $ch++) {
    $c = [System.IO.File]::ReadAllText("chapter_$ch.html", [System.Text.Encoding]::UTF8)
    $totOpen = 0
    $totMcq = 0
    $tabStats = @()
    
    for ($t = 1; $t -le 6; $t++) {
        $idxOpen = $c.IndexOf("<div id=`"repo-open-tab-$t`"")
        $idxMcq = $c.IndexOf("<div id=`"repo-mcq-tab-$t`"")
        $idxNext = if ($t -lt 6) { $c.IndexOf("<div id=`"repo-open-tab-$($t+1)`"") } else { [Math]::Max($c.IndexOf('questions-repo'), $c.IndexOf('simulations/')) }
        if ($idxNext -lt 0) { $idxNext = $c.IndexOf('<!-- External Simulations') }
        if ($idxNext -lt 0) { $idxNext = $c.IndexOf('<!-- 5. SCRIPTS') }
        if ($idxNext -lt 0) { $idxNext = $c.Length }
        
        $openCnt = 0
        $mcqCnt = 0
        
        if ($idxOpen -ge 0 -and $idxMcq -gt $idxOpen) {
            $openChunk = $c.Substring($idxOpen, $idxMcq - $idxOpen)
            $openCnt = [regex]::Matches($openChunk, '<details\s+class="bg-slate-50|<details\s+class="open-q-item').Count
            if ($openCnt -eq 0) {
                $openCnt = [regex]::Matches($openChunk, '<summary').Count
            }
        }
        
        if ($idxMcq -ge 0 -and $idxNext -gt $idxMcq) {
            $mcqChunk = $c.Substring($idxMcq, $idxNext - $idxMcq)
            $mcqCnt = [regex]::Matches($mcqChunk, 'class="mcq-card').Count
        }
        
        $totOpen += $openCnt
        $totMcq += $mcqCnt
        $tabStats += ("T" + $t + "=(" + $openCnt + "/" + $mcqCnt + ")")
    }
    
    $statStr = $tabStats -join ' '
    Write-Host "Chapter $ch -> Total Open: $totOpen, Total MCQ: $totMcq | Details: $statStr"
}
