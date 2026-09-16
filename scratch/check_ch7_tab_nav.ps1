$f = "chapter_7.html"
$txt = [System.IO.File]::ReadAllText((Resolve-Path $f).Path, [System.Text.Encoding]::UTF8)

foreach ($i in 1..6) {
    $tab = "tab-$i"
    $match = [regex]::Match($txt, "<section\s+id=""$tab"".*?</section>", [System.Text.RegularExpressions.RegexOptions]::Singleline)
    if ($match.Success) {
        $body = $match.Value
        $calls = [regex]::Matches($body, 'showTab\(''tab-\d+''\)')
        $calledTabs = ($calls | ForEach-Object { $_.Value }) -join ', '
        Write-Host "Tab $i contains $($calls.Count) showTab calls: $calledTabs"
    } else {
        Write-Host "Tab $i`: Not found"
    }
}
