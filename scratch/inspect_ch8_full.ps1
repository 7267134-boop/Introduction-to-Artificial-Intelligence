$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

Write-Host "=== AUDIT CHAPTER 8 ==="
Write-Host "File size: $([math]::Round($c8.Length / 1KB, 1)) KB"
Write-Host "Total lines: $($c8.Split("`n").Length)"
Write-Host "theme-manager.js count: $([regex]::Matches($c8, 'theme-manager\.js').Count)"

# Check Layout
$asideMatch = [regex]::Match($c8, '<aside[^>]*>')
if ($asideMatch.Success) {
    Write-Host "Aside tag: $($asideMatch.Value)"
}
$mainMatch = [regex]::Match($c8, '<main[^>]*>')
if ($mainMatch.Success) {
    Write-Host "Main tag: $($mainMatch.Value)"
}

# Check Sidebar Tab buttons and Question buttons
$navBtns = [regex]::Matches($c8, 'id="btn-tab-\d+"').Count
$qBtns = [regex]::Matches($c8, 'showQuestions\(''tab-\d+''').Count
Write-Host "Sidebar Nav buttons: $navBtns, Question triggers: $qBtns"

# Check in-tab navigation buttons
for ($i = 1; $i -le 6; $i++) {
    $secMatch = [regex]::Match($c8, '(?s)<section id="tab-' + $i + '".*?</section>')
    if ($secMatch.Success) {
        $navs = [regex]::Matches($secMatch.Value, 'showTab\(''tab-\d+''\)').Count
        Write-Host "Tab $i Navigation buttons: $navs"
        $calls = [regex]::Matches($secMatch.Value, 'showTab\(''tab-\d+''\)').Value
        foreach ($c in $calls) {
            Write-Host "    $c"
        }
    } else {
        Write-Host "Tab $i section not found!"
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
        if ($mcqCnt -eq 0) {
            $mcqCnt = [regex]::Matches($mMcq.Value, 'handleOptionClick').Count
        }
    }

    Write-Host "Tab $i Questions: Open = $openCnt, MCQ = $mcqCnt"
    $totalOpen += $openCnt
    $totalMcq += $mcqCnt
}

Write-Host "TOTAL QUESTIONS: Open = $totalOpen, MCQ = $totalMcq"

# Check Simulations
for ($i = 1; $i -le 5; $i++) {
    $simScript = "sim_8_$i.js"
    $hasScript = $c8.Contains($simScript)
    $hasContainer = $c8.Contains("sim-8-$i-container")
    Write-Host "Sim 8.$i : Script=$hasScript, Container=$hasContainer"
}
