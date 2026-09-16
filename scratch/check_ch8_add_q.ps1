for ($t = 1; $t -le 6; $t++) {
    $f = "scratch/ch8_add_q$t.html"
    if (Test-Path $f) {
        $txt = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
        $dets = [regex]::Matches($txt, '<details').Count
        $mcqs = [regex]::Matches($txt, 'class="mcq-card').Count
        Write-Host "File $f exists, length: $($txt.Length), details: $dets, mcqs: $mcqs"
    } else {
        Write-Host "File $f NOT FOUND!"
    }
}
