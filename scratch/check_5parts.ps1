$chapters = 1, 2, 3, 4, 5, 7, 8, 9, 10, 11
foreach ($c in $chapters) {
    $txt = [System.IO.File]::ReadAllText("chapter_$c.html", [System.Text.Encoding]::UTF8)
    $part1 = ([regex]::Matches($txt, 'שאלת הרקע והדילמה|שאלת הרקע')).Count
    $part2 = ([regex]::Matches($txt, 'רקע והסבר אינטואיטיבי|הסבר אינטואיטיבי')).Count
    $part3 = ([regex]::Matches($txt, 'ניתוח אלגוריתמי ומתמטי|ניתוח אלגוריתמי')).Count
    $part4 = ([regex]::Matches($txt, 'מלכודות נפוצות ומקרי קצה|מלכודות נפוצות')).Count
    $part5 = ([regex]::Matches($txt, 'שורה תחתונה ומסקנה טכנית|שורה תחתונה')).Count
    Write-Host "CH $c -> P1(Dilemma):$part1, P2(Intuition):$part2, P3(Math/Algo):$part3, P4(Traps):$part4, P5(BottomLine):$part5"
}
