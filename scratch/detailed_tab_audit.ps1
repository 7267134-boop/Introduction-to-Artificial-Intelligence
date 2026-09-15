$chapters = @('chapter_7.html', 'chapter_8.html', 'chapter_9.html', 'chapter_10.html', 'chapter_11.html')

foreach ($ch in $chapters) {
    if (-not (Test-Path $ch)) { continue }
    $content = [System.IO.File]::ReadAllText($ch, [System.Text.Encoding]::UTF8)
    $chNum = [regex]::Match($ch, '\d+').Value
    Write-Host "================== Chapter $chNum ($ch) =================="
    
    # Check tabs
    for ($t = 1; $t -le 6; $t++) {
        # Check tab content
        $hasTab = $content -match "id=""tab-$chNum-$t"""
        if (-not $hasTab) { $hasTab = $content -match "id=""tab-$t""" }
        
        # Check repo open
        $hasOpen = $content -match "id=""repo-open-tab-$chNum-$t"""
        if (-not $hasOpen) { $hasOpen = $content -match "id=""repo-open-tab-$t""" }
        if (-not $hasOpen) { $hasOpen = $content -match "id=""questions-tab-$t""" }
        
        # Count open details in that repo tab if present
        $openQCount = 0
        if ($content -match "id=""(?:repo-open-tab-(?:$chNum-)?$t|questions-tab-$t)""[\s\S]*?(?=<div id=""(?:repo-open-tab|repo-mcq-tab|questions-tab)|</section>|</div>\s*</div>\s*</div>)") {
            $matchedChunk = $Matches[0]
            $openQCount = ([regex]::Matches($matchedChunk, '<details')).Count
        }
        
        # Check repo mcq
        $hasMcq = $content -match "id=""repo-mcq-tab-$chNum-$t"""
        if (-not $hasMcq) { $hasMcq = $content -match "id=""repo-mcq-tab-$t""" }
        
        $mcqCount = 0
        if ($content -match "id=""repo-mcq-tab-(?:$chNum-)?$t""[\s\S]*?(?=<div id=""repo-mcq-tab|</section>|</div>\s*</div>\s*</div>)") {
            $matchedChunk = $Matches[0]
            $mcqCount = ([regex]::Matches($matchedChunk, 'class="[^"]*(?:mcq-card|q-item-box)[^"]*"')).Count
        }
        
        Write-Host "  Tab $chNum.$t : Content=$hasTab | OpenRepo=$hasOpen (details=$openQCount) | McqRepo=$hasMcq (mcqs=$mcqCount)"
    }
}
