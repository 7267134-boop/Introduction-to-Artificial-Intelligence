$raw = [System.IO.File]::ReadAllBytes("chapter_9.html")
$c = [System.Text.Encoding]::UTF8.GetString($raw)

# 1. Tag Balancing Check
$tags = @("div", "section", "button", "details", "summary", "table", "aside", "main", "span", "p", "tbody", "thead", "tr", "th", "td")
foreach ($t in $tags) {
    $op = ([regex]::Matches($c, "<$t(\s|>)")).Count
    $cl = ([regex]::Matches($c, "</$t>")).Count
    if ($op -eq $cl) {
        Write-Output "Tag $t is balanced: $op"
    } else {
        Write-Output "Tag $t MISMATCH: $op opens vs $cl closes"
    }
}

# 2. Banned Words Check
$bannedWords = @(
    "דברי המורה הפרטי",
    "שקפים",
    "משקפים",
    "שקפי הקורס",
    "קובץ שיעור",
    "מבחן"
)

$hasBanned = $false
foreach ($w in $bannedWords) {
    # Check UTF-8 byte search
    $wb = [System.Text.Encoding]::UTF8.GetBytes($w)
    $ws = [System.Text.Encoding]::UTF8.GetString($wb)
    $idx = $c.IndexOf($ws)
    if ($idx -ge 0) {
        Write-Output "FOUND BANNED WORD: '$w' at position $idx"
        $hasBanned = $true
    } else {
        Write-Output "Clean: '$w'"
    }
}

if (-not $hasBanned) {
    Write-Output "SUCCESS: Zero banned words found!"
}

Write-Output "Total characters: $($c.Length)"
