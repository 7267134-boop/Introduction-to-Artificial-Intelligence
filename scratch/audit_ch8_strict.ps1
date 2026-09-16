$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

Write-Host "=== AUDIT CHAPTER 8 STRICT ==="
Write-Host "File size: $([math]::Round($c8.Length / 1KB, 1)) KB"
Write-Host "theme-manager.js count: $([regex]::Matches($c8, 'theme-manager\.js').Count)"

# Check Layout
$asideFixed = $c8.Contains('fixed top-0 right-0')
$mainMr = $c8.Contains('mr-80')
Write-Host "Layout Check: asideFixed=$asideFixed (expected False), mainMr=$mainMr (expected False)"

# Check sidebar questions buttons
$qTriggers = [regex]::Matches($c8, 'showQuestions\(''tab-\d+''').Count
Write-Host "Sidebar Question buttons: $qTriggers (Expected 6)"

# Check in-tab navigation
for ($i = 1; $i -le 6; $i++) {
    $secMatch = [regex]::Match($c8, '(?s)<section id="tab-' + $i + '".*?</section>')
    if ($secMatch.Success) {
        $navs = [regex]::Matches($secMatch.Value, 'showTab\(''tab-\d+''\)').Count
        Write-Host "Tab $i navigation buttons count: $navs"
    }
}

# Check Questions per tab in repos
$totalOpen = 0
$totalMcq = 0
for ($i = 1; $i -le 6; $i++) {
    $openPattern = '(?s)<div id="repo-open-tab-' + $i + '"[^>]*>.*?(</div>\s*<!--\s*===|\Z)'
    $mOpen = [regex]::Match($c8, $openPattern)
    $openCnt = 0
    if ($mOpen.Success) {
        $openCnt = [regex]::Matches($mOpen.Value, '<details\s+class="bg-slate-50').Count
        if ($openCnt -eq 0) {
            $openCnt = [regex]::Matches($mOpen.Value, '<details').Count
        }
    }

    $mcqPattern = '(?s)<div id="repo-mcq-tab-' + $i + '"[^>]*>.*?(</div>\s*<!--\s*===|</div>\s*</div><!-- /questions-repo -->|\Z)'
    $mMcq = [regex]::Match($c8, $mcqPattern)
    $mcqCnt = 0
    if ($mMcq.Success) {
        $mcqCnt = [regex]::Matches($mMcq.Value, 'class="mcq-card').Count
    }

    Write-Host "Tab $i Questions: Open = $openCnt, MCQ = $mcqCnt"
    $totalOpen += $openCnt
    $totalMcq += $mcqCnt
}

Write-Host "TOTAL QUESTIONS: Open = $totalOpen, MCQ = $totalMcq (Expected: 60 Open, 60 MCQ)"
