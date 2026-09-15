$raw = [System.IO.File]::ReadAllBytes("chapter_9.html")
$c = [System.Text.Encoding]::UTF8.GetString($raw)

$tags = @("div", "section", "button", "details", "summary", "table", "aside", "main", "span", "p", "tbody", "thead", "tr", "th", "td")
$allBalanced = $true
foreach ($t in $tags) {
    $op = ([regex]::Matches($c, "<$t(\s|>)")).Count
    $cl = ([regex]::Matches($c, "</$t>")).Count
    if ($op -ne $cl) {
        Write-Output "MISMATCH: $t (opens=$op, closes=$cl)"
        $allBalanced = $false
    } else {
        Write-Output "BALANCED: $t ($op)"
    }
}

if ($allBalanced) {
    Write-Output "ALL TAGS PERFECTLY BALANCED!"
}
