for ($i = 1; $i -le 6; $i++) {
    $path = "scratch/ch7_add_q$i.html"
    if (Test-Path $path) {
        $content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
        $openMatches = [regex]::Matches($content, '<details')
        $mcqMatches = [regex]::Matches($content, 'class="mcq-card')
        Write-Host "File $path : Open=$($openMatches.Count), MCQ=$($mcqMatches.Count)"
    } else {
        Write-Host "File $path missing!"
    }
}
