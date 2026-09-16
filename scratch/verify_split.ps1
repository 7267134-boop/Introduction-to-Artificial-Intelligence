for ($i = 1; $i -le 6; $i++) {
    $path = "scratch/ch11_add_q$i.html"
    $content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
    $splitMarker = "<!-- Additional MCQs"
    if ($content.Contains($splitMarker)) {
        $parts = $content.Split(@($splitMarker), [System.StringSplitOptions]::None)
        $openPart = $parts[0]
        $mcqPart = $splitMarker + $parts[1]
        
        $openDetails = [regex]::Matches($openPart, '<details').Count
        $mcqCards = [regex]::Matches($mcqPart, 'class="mcq-card').Count
        Write-Host "Tab $i`: Open Questions = $openDetails, MCQs = $mcqCards"
    } else {
        Write-Host "Tab $i`: Split marker not found!"
    }
}
