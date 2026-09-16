# Pure ASCII Strict Audit Script for Chapter 11
$ErrorActionPreference = 'Stop'
$c11 = [System.IO.File]::ReadAllText('chapter_11.html', [System.Text.Encoding]::UTF8)

Write-Host "========================================"
Write-Host "     STRICT AUDIT REPORT: CHAPTER 11     "
Write-Host "========================================"
Write-Host "File size: $([math]::Round($c11.Length / 1KB, 1)) KB"
Write-Host "Total lines: $($c11.Split("`n").Length)"

# 1. Theme Manager Check
$tmCount = [regex]::Matches($c11, 'theme-manager\.js').Count
Write-Host "theme-manager.js occurrences: $tmCount (Expected: 0)"
if ($tmCount -ne 0) { Write-Error "AUDIT FAILED: theme-manager.js found!" }

# 2. Layout Check
$asideMatch = [regex]::Match($c11, '<aside[^>]*>')
$isAsideFixed = $false
if ($asideMatch.Success) {
    if ($asideMatch.Value.Contains('fixed') -or $asideMatch.Value.Contains('top-0 right-0')) {
        $isAsideFixed = $true
    }
}
$mainMatch = [regex]::Match($c11, '<main[^>]*>')
$isMainMr80 = $false
if ($mainMatch.Success) {
    if ($mainMatch.Value.Contains('mr-80')) {
        $isMainMr80 = $true
    }
}
Write-Host "Layout: Aside fixed = $isAsideFixed, Main mr-80 = $isMainMr80 (Expected: False, False)"
if ($isAsideFixed -or $isMainMr80) { Write-Error "AUDIT FAILED: Layout issue found!" }

# 3. Sidebar Nav & Questions Trigger Buttons
$navBtns = [regex]::Matches($c11, 'id="btn-tab-\d+"').Count
$qBtns = [regex]::Matches($c11, 'showQuestions\(''tab-\d+''').Count
Write-Host "Sidebar Nav buttons: $navBtns, Question triggers: $qBtns (Expected: 6, 6)"
if ($navBtns -ne 6 -or $qBtns -ne 6) { Write-Error "AUDIT FAILED: Sidebar buttons mismatch!" }

# 4. In-Tab Navigation Buttons Check
Write-Host "`n--- In-Tab Navigation Buttons ---"
$expectedNavCounts = @(1, 2, 2, 2, 2, 1)
for ($i = 1; $i -le 6; $i++) {
    $secMatch = [regex]::Match($c11, '(?s)<section id="tab-' + $i + '".*?</section>')
    if ($secMatch.Success) {
        $navs = [regex]::Matches($secMatch.Value, 'showTab\(''tab-\d+''\)').Count
        Write-Host "Tab $i Navigation buttons: $navs (Expected: $($expectedNavCounts[$i-1]))"
        if ($navs -ne $expectedNavCounts[$i-1]) { Write-Error "AUDIT FAILED: Tab $i nav buttons mismatch!" }
    } else {
        Write-Error "AUDIT FAILED: Tab $i section not found!"
    }
}

# 5. Welcome Box Check
Write-Host "`n--- Welcome Boxes ---"
$wbCount = [regex]::Matches($c11, 'welcome-box').Count
Write-Host "welcome-box occurrences: $wbCount (Expected: 6)"
if ($wbCount -ne 6) { Write-Error "AUDIT FAILED: welcome-box count mismatch!" }

# 6. Questions Check in Repos
Write-Host "`n--- Questions Count per Tab ---"
$totalOpen = 0
$totalMcq = 0
for ($i = 1; $i -le 6; $i++) {
    $openPattern = '(?s)<div id="repo-open-tab-' + $i + '"[^>]*>.*?(?=</div>\s*<!--\s*===|<div id="repo-mcq-tab-' + $i + '")'
    $mOpen = [regex]::Match($c11, $openPattern)
    $openCnt = 0
    if ($mOpen.Success) {
        $openCnt = [regex]::Matches($mOpen.Value, '<details\s+class="bg-slate-50|<details\s+class="open-q-item').Count
        if ($openCnt -eq 0) {
            $openCnt = [regex]::Matches($mOpen.Value, '<details').Count
        }
    }

    $mcqPattern = '(?s)<div id="repo-mcq-tab-' + $i + '"[^>]*>.*?(?=</div>\s*<!--\s*===|<div id="repo-open-tab-' + ($i+1) + '"|<!-- External Simulations Scripts -->|\Z)'
    $mMcq = [regex]::Match($c11, $mcqPattern)
    $mcqCnt = 0
    if ($mMcq.Success) {
        $mcqCnt = [regex]::Matches($mMcq.Value, 'class="mcq-card').Count
        if ($mcqCnt -eq 0) {
            $mcqCnt = [regex]::Matches($mMcq.Value, 'handleOptionClick').Count
        }
    }

    Write-Host "Tab $i Questions: Open = $openCnt (Exp: 10), MCQ = $mcqCnt (Exp: 10)"
    if ($openCnt -ne 10 -or $mcqCnt -ne 10) {
        Write-Error "AUDIT FAILED: Tab $i does not have exactly 10 Open and 10 MCQ questions!"
    }
    $totalOpen += $openCnt
    $totalMcq += $mcqCnt
}

Write-Host "TOTAL QUESTIONS: Open = $totalOpen (Exp: 60), MCQ = $totalMcq (Exp: 60)"
if ($totalOpen -ne 60 -or $totalMcq -ne 60) {
    Write-Error "AUDIT FAILED: Total questions mismatch!"
}

# 7. Simulations Check
Write-Host "`n--- Simulations Integrity ---"
for ($i = 1; $i -le 5; $i++) {
    $simScript = "sim_11_$i.js"
    $hasScript = $c11.Contains($simScript)
    $hasContainer = $c11.Contains("sim-11-$i-container")
    Write-Host "Sim 11.$i : Script=$hasScript, Container=$hasContainer"
    if (-not $hasScript -or -not $hasContainer) {
        Write-Error "AUDIT FAILED: Simulation 11.$i missing!"
    }
}

# 8. Interactive Retries Check
$hasRetryText = $c11.Contains('badge-feedback')
Write-Host "Interactive retries supported: $hasRetryText (Expected: True)"
if (-not $hasRetryText) {
    Write-Error "AUDIT FAILED: badge-feedback missing in handleOptionClick!"
}

Write-Host "`n>>> CHAPTER 11 STRICT AUDIT: 100% PERFECT PASS! <<<"
