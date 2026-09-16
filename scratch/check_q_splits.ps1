for ($t = 1; $t -le 6; $t++) {
    $f = "scratch/ch7_add_q$t.html"
    $txt = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $splitIdx = $txt.IndexOf("<!-- Additional MCQs Tab 7.$t")
    if ($splitIdx -lt 0) {
        $splitIdx = $txt.IndexOf('class="mcq-card')
    }
    $openPart = $txt.Substring(0, $splitIdx)
    $mcqPart = $txt.Substring($splitIdx)
    
    $openCnt = [regex]::Matches($openPart, '<details\s+class="bg-slate-50|<details\s+class="open-q-item').Count
    if ($openCnt -eq 0) { $openCnt = [regex]::Matches($openPart, '<summary').Count }
    $mcqCnt = [regex]::Matches($mcqPart, 'class="mcq-card').Count
    
    Write-Host "Tab $t file $f - Open questions: $openCnt, MCQ cards: $mcqCnt"
}
