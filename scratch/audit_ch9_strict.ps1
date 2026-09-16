# Strict Audit Script for Chapter 9 (100% Pure ASCII)
$c9 = [System.IO.File]::ReadAllText('chapter_9.html', [System.Text.Encoding]::UTF8)

Write-Host "=========================================="
Write-Host "       STRICT AUDIT: CHAPTER 9            "
Write-Host "=========================================="
Write-Host "File size: $([math]::Round($c9.Length / 1KB, 1)) KB"
Write-Host "Total lines: $($c9.Split("`n").Length)"

# 1. Theme Manager
$tmCount = [regex]::Matches($c9, 'theme-manager\.js').Count
Write-Host "theme-manager.js occurrences: $tmCount (Target: 0)"

# 2. Layout Check
$asideMatch = [regex]::Match($c9, '<aside[^>]*>')
$asideFixed = $asideMatch.Value.Contains('fixed')
$mainMatch = [regex]::Match($c9, '<main[^>]*>')
$mainMr = $mainMatch.Value.Contains('mr-80')
Write-Host "Layout: Aside fixed=$asideFixed, Main mr-80=$mainMr (Target: False, False)"

# 3. Welcome Boxes
$wbMatches = [regex]::Matches($c9, 'welcome-box').Count
Write-Host "Welcome boxes: $wbMatches (Target: 6)"

# 4. In-Tab Navigation Buttons
$navSuccess = $true
$expectedNavs = @(1, 2, 2, 2, 2, 1)
for ($i = 1; $i -le 6; $i++) {
    $secMatch = [regex]::Match($c9, '(?s)<section id="tab-' + $i + '".*?</section>')
    $navCount = [regex]::Matches($secMatch.Value, 'showTab\(''tab-\d+''\)').Count
    $expected = $expectedNavs[$i-1]
    if ($navCount -ne $expected) {
        $navSuccess = $false
        Write-Warning "Tab $i nav count ($navCount) != expected ($expected)"
    } else {
        Write-Host "Tab $i Navigation buttons: $navCount (OK)"
    }
}

# 5. Questions in Repos
$totalOpen = 0
$totalMcq = 0
$qSuccess = $true

for ($i = 1; $i -le 6; $i++) {
    $openPattern = '(?s)<div id="repo-open-tab-' + $i + '"[^>]*>.*?(</div>\s*<!--\s*===|<div id="repo-mcq-tab-' + $i + '")'
    $mOpen = [regex]::Match($c9, $openPattern)
    $openCnt = [regex]::Matches($mOpen.Value, '<details\s+class="bg-slate-50').Count
    if ($openCnt -eq 0) { $openCnt = [regex]::Matches($mOpen.Value, '<details').Count }

    $mcqPattern = '(?s)<div id="repo-mcq-tab-' + $i + '"[^>]*>.*?(</div>\s*<!--\s*===|<div id="repo-open-tab-' + ($i+1) + '"|</div><!-- /questions-repo -->)'
    $mMcq = [regex]::Match($c9, $mcqPattern)
    $mcqCnt = [regex]::Matches($mMcq.Value, 'class="mcq-card').Count

    Write-Host "Tab $i : Open = $openCnt (Target: 10), MCQ = $mcqCnt (Target: 10)"
    if ($openCnt -ne 10 -or $mcqCnt -ne 10) {
        $qSuccess = $false
    }
    $totalOpen += $openCnt
    $totalMcq += $mcqCnt
}

Write-Host "TOTAL QUESTIONS: Open = $totalOpen (Target: 60), MCQ = $totalMcq (Target: 60)"

# 6. Interactive Retries
$hasRetries = $c9.Contains('badge-feedback')
Write-Host "Interactive Retries enabled: $hasRetries (Target: True)"

# 7. Simulations
$allSimsOk = $true
for ($s = 1; $s -le 5; $s++) {
    $scriptTag = "sim_9_$s.js"
    $containerTag = "sim-9-$s-container"
    if (-not ($c9.Contains($scriptTag) -and $c9.Contains($containerTag))) {
        $allSimsOk = $false
        Write-Warning "Sim 9.$s missing!"
    }
}
Write-Host "All Simulations (9.1 to 9.5) present: $allSimsOk (Target: True)"

Write-Host "=========================================="
if ($tmCount -eq 0 -and (-not $asideFixed) -and (-not $mainMr) -and $wbMatches -eq 6 -and $navSuccess -and $totalOpen -eq 60 -and $totalMcq -eq 60 -and $hasRetries -and $allSimsOk) {
    Write-Host ">>> CHAPTER 9 AUDIT: 100% PERFECT PASS! <<<"
} else {
    Write-Warning ">>> CHAPTER 9 AUDIT: SOME CHECKS FAILED! <<<"
}
Write-Host "=========================================="
