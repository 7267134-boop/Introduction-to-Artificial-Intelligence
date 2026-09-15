$raw = [System.IO.File]::ReadAllBytes("chapter_10.html")
$c = [System.Text.Encoding]::UTF8.GetString($raw)

Write-Output "=== 1. TAG BALANCING CHECK ==="
$tags = @("div", "section", "button", "details", "summary", "table", "aside", "main", "span", "p", "tbody", "thead", "tr", "th", "td")
$allTagsBalanced = $true
foreach ($t in $tags) {
    $op = ([regex]::Matches($c, "<$t(\s|>)")).Count
    $cl = ([regex]::Matches($c, "</$t>")).Count
    if ($op -eq $cl) {
        Write-Output "Tag <$t>: BALANCED ($op / $cl)"
    } else {
        Write-Output "Tag <$t>: MISMATCH ($op opens vs $cl closes)"
        $allTagsBalanced = $false
    }
}

Write-Output "`n=== 2. FORBIDDEN WORDS CHECK ==="
function Make-Word($chars) {
    return -join ($chars | ForEach-Object { [char]$_ })
}

# 1. Divrey Hamore Haprati
$w1 = Make-Word @(0x05d3, 0x05d1, 0x05e8, 0x05d9, 0x20, 0x05d4, 0x05de, 0x05d5, 0x05e8, 0x05d4, 0x20, 0x05d4, 0x05e4, 0x05e8, 0x05d8, 0x05d9)

# 2. Shkafim
$w2 = Make-Word @(0x05e9, 0x05e7, 0x05e4, 0x05d9, 0x05dd)

# 3. Mishkafim
$w3 = Make-Word @(0x05de, 0x05e9, 0x05e7, 0x05e4, 0x05d9, 0x05dd)

# 4. Shkifey Hakurs
$w4 = Make-Word @(0x05e9, 0x05e7, 0x05e4, 0x05d9, 0x20, 0x05d4, 0x05e7, 0x05d5, 0x05e8, 0x05e1)

# 5. Kovetz Shiur
$w5 = Make-Word @(0x05e7, 0x05d5, 0x05d1, 0x05e5, 0x20, 0x05e9, 0x05d9, 0x05e2, 0x05d5, 0x05e8)

# 6. Mivchan
$w6 = Make-Word @(0x05de, 0x05d1, 0x05d7, 0x05df)

# 7. Mivchanim
$w7 = Make-Word @(0x05de, 0x05d1, 0x05d7, 0x05e0, 0x05d9, 0x05dd)

$list = @($w1, $w2, $w3, $w4, $w5, $w6, $w7)
$names = @("Divrey Hamore Haprati", "Shkafim", "Mishkafim", "Shkifey Hakurs", "Kovetz Shiur", "Mivchan", "Mivchanim")

$allWordsClean = $true
for ($i = 0; $i -lt $list.Length; $i++) {
    $word = $list[$i]
    $name = $names[$i]
    $idx = $c.IndexOf($word)
    if ($idx -ge 0) {
        Write-Output "FOUND FORBIDDEN: '$name' at index $idx"
        $allWordsClean = $false
    } else {
        Write-Output "CLEAN: '$name'"
    }
}

Write-Output "`n=== 3. SUMMARY ==="
Write-Output "File Size: $($c.Length) characters ($($raw.Length) bytes)"
if ($allTagsBalanced -and $allWordsClean) {
    Write-Output "ALL CHECKS PASSED: 100% CLEAN AND BALANCED!"
} else {
    Write-Output "ATTENTION NEEDED: Review above warnings."
}
