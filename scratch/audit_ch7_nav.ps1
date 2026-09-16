$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

for ($i = 1; $i -le 6; $i++) {
    $tab = "tab-$i"
    $pattern = '(?s)<section id="' + $tab + '".*?</section>'
    $m = [regex]::Match($c7, $pattern)
    if ($m.Success) {
        $sec = $m.Value
        $prevBtns = [regex]::Matches($sec, 'showTab\(''tab-\d+''\)').Value
        Write-Host "Tab $i has navigation calls:"
        foreach ($p in $prevBtns) {
            Write-Host "   $p"
        }
    }
}
