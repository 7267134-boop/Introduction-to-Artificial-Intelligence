$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

Write-Host "=== AUDIT CHAPTER 7 ==="
Write-Host "File size: $([math]::Round($c7.Length / 1KB, 1)) KB"
Write-Host "theme-manager.js count: $([regex]::Matches($c7, 'theme-manager\.js').Count)"

# Check sidebar questions buttons
$qTriggers = [regex]::Matches($c7, 'showQuestions\(''tab-\d+''').Count
Write-Host "Sidebar Question buttons: $qTriggers (Expected 6)"

# Check in-tab navigation
for ($i = 1; $i -le 6; $i++) {
    $secMatch = [regex]::Match($c7, '(?s)<section id="tab-' + $i + '".*?</section>')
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
    $mOpen = [regex]::Match($c7, $openPattern)
    $openCnt = 0
    if ($mOpen.Success) {
        # Count only root details in this repo (details with class bg-slate-50)
        $openCnt = [regex]::Matches($mOpen.Value, '<details\s+class="bg-slate-50').Count
    }

    $mcqPattern = '(?s)<div id="repo-mcq-tab-' + $i + '"[^>]*>.*?(</div>\s*<!--\s*===|</div>\s*</div><!-- /questions-repo -->|\Z)'
    $mMcq = [regex]::Match($c7, $mcqPattern)
    $mcqCnt = 0
    if ($mMcq.Success) {
        $mcqCnt = [regex]::Matches($mMcq.Value, 'class="mcq-card').Count
    }

    Write-Host "Tab $i Questions: Open = $openCnt, MCQ = $mcqCnt"
    $totalOpen += $openCnt
    $totalMcq += $mcqCnt
}

Write-Host "TOTAL QUESTIONS: Open = $totalOpen, MCQ = $totalMcq (Expected: 60 Open, 60 MCQ)"
