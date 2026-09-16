$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

for ($t = 1; $t -le 6; $t++) {
    $idxOpen = $c8.IndexOf("<div id=`"repo-open-tab-$t`"")
    $idxMcq = $c8.IndexOf("<div id=`"repo-mcq-tab-$t`"")
    $idxNext = if ($t -lt 6) { $c8.IndexOf("<div id=`"repo-open-tab-$($t+1)`"") } else { $c8.IndexOf('</div><!-- /questions-repo -->') }
    
    Write-Host "Tab $t - Open: $idxOpen, MCQ: $idxMcq, NextTab: $idxNext"
}
