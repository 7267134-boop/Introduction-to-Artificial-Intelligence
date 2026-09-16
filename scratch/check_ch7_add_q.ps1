for ($t = 1; $t -le 6; $t++) {
    $f = "scratch/ch7_add_q$t.html"
    if (Test-Path $f) {
        $txt = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        $openCnt = [regex]::Matches($txt, '<details').Count
        $mcqCnt = [regex]::Matches($txt, 'class="mcq-card').Count
        Write-Host "File $f - Open details: $openCnt, MCQ cards: $mcqCnt"
    } else {
        Write-Host "File $f NOT FOUND!"
    }
}
