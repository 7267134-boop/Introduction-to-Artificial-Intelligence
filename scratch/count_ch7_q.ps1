$f = "chapter_7.html"
$txt = [System.IO.File]::ReadAllText((Resolve-Path $f).Path, [System.Text.Encoding]::UTF8)

foreach ($i in 1..6) {
    $tab = "tab-$i"
    $openMatch = [regex]::Match($txt, "<div\s+id=""repo-open-$tab"".*?</div>\s*<!--\s*===", [System.Text.RegularExpressions.RegexOptions]::Singleline)
    $openTxt = if ($openMatch.Success) { $openMatch.Value } else { "" }
    $openCount = ([regex]::Matches($openTxt, '<details')).Count
    
    $mcqMatch = [regex]::Match($txt, "<div\s+id=""repo-mcq-$tab"".*?</div>\s*<!--\s*===", [System.Text.RegularExpressions.RegexOptions]::Singleline)
    $mcqTxt = if ($mcqMatch.Success) { $mcqMatch.Value } else { "" }
    $mcqCount = ([regex]::Matches($mcqTxt, 'class="mcq-card')).Count

    Write-Host "Tab $i`: Open Questions = $openCount, MCQs = $mcqCount"
}
