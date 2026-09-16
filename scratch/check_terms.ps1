$patterns = [System.IO.File]::ReadAllLines("scratch/patterns.txt", [System.Text.Encoding]::UTF8)
$chapters = 1, 2, 3, 4, 5, 7, 8, 9, 10, 11

$labels = @(
    "Dilemma",
    "Intuition",
    "MathAlgo",
    "Traps",
    "BottomLine",
    "DeepDiveMCQ",
    "HowToUseSim",
    "HandsOnSim",
    "ForbiddenBook",
    "ForbiddenMental"
)

foreach ($c in $chapters) {
    $txt = [System.IO.File]::ReadAllText("chapter_$c.html", [System.Text.Encoding]::UTF8)
    $line = "CH $c -> "
    for ($i = 0; $i -lt $patterns.Count; $i++) {
        $p = $patterns[$i]
        $cnt = ([regex]::Matches($txt, [regex]::Escape($p))).Count
        $lbl = $labels[$i]
        $line += "$lbl`:$cnt, "
    }
    Write-Host $line
}
