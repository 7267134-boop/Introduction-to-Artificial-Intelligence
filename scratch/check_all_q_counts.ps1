$chapters = 7..11

foreach ($c in $chapters) {
    $f = "chapter_$c.html"
    if (-not (Test-Path $f)) { continue }
    $txt = [System.IO.File]::ReadAllText((Resolve-Path $f).Path, [System.Text.Encoding]::UTF8)
    Write-Host "=== CHAPTER $c ==="
    foreach ($i in 1..6) {
        $tab = "tab-$i"
        
        # Check repo-open / questions-tab open
        $openCount = 0
        $mcqCount = 0

        $openMatch = [regex]::Match($txt, "<div\s+id=""(?:repo-open-$tab|questions-$tab)"".*?(?=(?:id=""(?:repo-(?:open|mcq)-tab-|questions-tab-)|\Z))", [System.Text.RegularExpressions.RegexOptions]::Singleline)
        if ($openMatch.Success) {
            $openCount = ([regex]::Matches($openMatch.Value, '<details')).Count
        }

        $mcqMatch = [regex]::Match($txt, "<div\s+id=""repo-mcq-$tab"".*?(?=(?:id=""repo-(?:open|mcq)-tab-|\Z))", [System.Text.RegularExpressions.RegexOptions]::Singleline)
        if ($mcqMatch.Success) {
            $mcqCount = ([regex]::Matches($mcqMatch.Value, 'class="(?:mcq-card|q-item-box)')).Count
        }

        Write-Host "  Tab $i`: Open = $openCount, MCQ = $mcqCount"
    }
}
