$files = @('chapter_1.html', 'chapter_2.html', 'chapter_3.html', 'chapter_7.html', 'chapter_8.html', 'chapter_9.html', 'chapter_10.html', 'chapter_11.html')

foreach ($f in $files) {
    if (-not (Test-Path $f)) { continue }
    $c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $qItem = ([regex]::Matches($c, 'class="[^"]*q-item-box[^"]*"')).Count
    $mcqCard = ([regex]::Matches($c, 'class="[^"]*mcq-card[^"]*"')).Count
    $totalDetails = ([regex]::Matches($c, '<details')).Count
    $mcqDetails = ([regex]::Matches($c, 'class="[^"]*mcq-explanation[^"]*"')).Count
    $openQDetails = $totalDetails - $mcqDetails
    
    # Check repo tabs
    $repoTabs = ([regex]::Matches($c, 'id="questions-tab-\d+"')).Count
    $repoOpenTabs = ([regex]::Matches($c, 'id="repo-open-tab-\d+"')).Count
    $repoMcqTabs = ([regex]::Matches($c, 'id="repo-mcq-tab-\d+"')).Count
    
    # Simulations count
    $simMatches = [regex]::Matches($c, 'sim_\d+_\d+\.js')
    $uniqueSims = ($simMatches | ForEach-Object { $_.Value } | Select-Object -Unique).Count

    # SVGs (excluding small 16-24 icons)
    $allSvgs = ([regex]::Matches($c, '<svg')).Count

    Write-Host "================ $f ================"
    Write-Host "Size: $([math]::Round($c.Length / 1KB, 1)) KB"
    Write-Host "Total Details: $totalDetails | MCQ Explanations: $mcqDetails | Open Q Details: $openQDetails"
    Write-Host "Q-Item-Boxes (MCQs): $qItem | mcq-cards: $mcqCard"
    Write-Host "Repo Tab IDs: questions-tab-X ($repoTabs), repo-open ($repoOpenTabs), repo-mcq ($repoMcqTabs)"
    Write-Host "Unique Sims referenced: $uniqueSims | Total SVGs: $allSvgs"
}
