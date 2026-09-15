# QA Script for Chapter 11
$utf8 = New-Object System.Text.UTF8Encoding($false)
$content = [System.IO.File]::ReadAllText("chapter_11.html", $utf8)

Write-Host "=== 1. HTML Tag Balance Check ==="
$tags = @("div", "section", "details", "summary", "button", "aside", "main", "table", "tbody", "tr", "th", "td", "script")
$hasTagError = $false

foreach ($tag in $tags) {
    # Match opening tags like <div or <div class="..." but not self-closing or comments
    $openRegex = "<$tag(\s+[^>]*)?>"
    $closeRegex = "</$tag>"
    
    $openMatches = [regex]::Matches($content, $openRegex, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $closeMatches = [regex]::Matches($content, $closeRegex, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    
    $openCount = $openMatches.Count
    $closeCount = $closeMatches.Count
    
    if ($openCount -ne $closeCount) {
        Write-Host "MISMATCH for <$tag>: Open=$openCount, Close=$closeCount" -ForegroundColor Red
        $hasTagError = $true
    } else {
        Write-Host "BALANCED <$tag>: $openCount" -ForegroundColor Green
    }
}

Write-Host "`n=== 2. Banned Words Check ==="
function Make-Word($charCodes) {
    return -join ($charCodes | ForEach-Object { [char]$_ })
}

# דברי המורה הפרטי
$bannedTeacher = Make-Word @(0x05d3, 0x05d1, 0x05e8, 0x05d9, 0x0020, 0x05d4, 0x05de, 0x05d5, 0x05e8, 0x05d4, 0x0020, 0x05d4, 0x05e4, 0x05e8, 0x05d8, 0x05d9)

# שקפים, משקפים, שקפי הקורס
$bannedSlides1 = Make-Word @(0x05e9, 0x05e7, 0x05e4, 0x05d9, 0x05dd)
$bannedSlides2 = Make-Word @(0x05de, 0x05e9, 0x05e7, 0x05e4, 0x05d9, 0x05dd)
$bannedSlides3 = Make-Word @(0x05e9, 0x05e7, 0x05e4, 0x05d9, 0x0020, 0x05d4, 0x05e7, 0x05d5, 0x05e8, 0x05e1)

# קובץ שיעור
$bannedLesson = Make-Word @(0x05e7, 0x05d5, 0x05d1, 0x05e5, 0x0020, 0x05e9, 0x05d9, 0x05e2, 0x05d5, 0x05e8)

# מבחן, מבחנים
$bannedExam1 = Make-Word @(0x05de, 0x05d1, 0x05d7, 0x05df)
$bannedExam2 = Make-Word @(0x05de, 0x05d1, 0x05d7, 0x05e0, 0x05d9, 0x05dd)

$bannedList = @(
    @{ Name = "Teacher words"; Pattern = $bannedTeacher },
    @{ Name = "Slides (shkaphim)"; Pattern = $bannedSlides1 },
    @{ Name = "Slides (mishkaphim)"; Pattern = $bannedSlides2 },
    @{ Name = "Slides (course slides)"; Pattern = $bannedSlides3 },
    @{ Name = "Lesson file"; Pattern = $bannedLesson },
    @{ Name = "Exam (mivchan)"; Pattern = $bannedExam1 },
    @{ Name = "Exams (mivchanim)"; Pattern = $bannedExam2 }
)

$hasBannedWord = $false
foreach ($item in $bannedList) {
    # Note: "קבוצת מבחן" or "נתוני מבחן" (Test Set) in Machine Learning is standard academic terminology (like "מבחן בינארי").
    # But let's check for provenance occurrences of exam questions / slides / teacher remarks!
    $matches = [regex]::Matches($content, $item.Pattern)
    if ($matches.Count -gt 0) {
        Write-Host "Found $($matches.Count) occurrences of $($item.Name)" -ForegroundColor Yellow
        # Print snippet context
        foreach ($m in $matches) {
            $start = [Math]::Max(0, $m.Index - 40)
            $len = [Math]::Min(100, $content.Length - $start)
            $snip = $content.Substring($start, $len).Replace("`n", " ").Replace("`r", " ")
            Write-Host "  Context: ...$snip..."
        }
    } else {
        Write-Host "Zero occurrences of $($item.Name)" -ForegroundColor Green
    }
}

Write-Host "`n=== 3. Simulation Scripts & Containers Check ==="
for ($i = 1; $i -le 5; $i++) {
    $containerId = "sim-11-$i-container"
    $initFn = "initChap11Sim$i"
    
    $hasContainer = $content.Contains("id=""$containerId""")
    $hasInit = $content.Contains($initFn)
    
    if ($hasContainer -and $hasInit) {
        Write-Host "Simulation 11.$i OK (Container + InitFn found)" -ForegroundColor Green
    } else {
        Write-Host "Simulation 11.$i Issue: Container=$hasContainer, Init=$hasInit" -ForegroundColor Red
    }
}
