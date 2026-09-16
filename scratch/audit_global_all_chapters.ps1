# Pure ASCII Master Global Audit Script for Chapters 7 to 11
$ErrorActionPreference = 'Stop'

Write-Host "============================================================"
Write-Host "       MASTER GLOBAL AUDIT: CHAPTERS 7 THROUGH 11           "
Write-Host "============================================================"

$allPassed = $true

for ($ch = 7; $ch -le 11; $ch++) {
    $fileName = "chapter_$ch.html"
    if (-not (Test-Path $fileName)) {
        Write-Error "File $fileName does not exist!"
        $allPassed = $false
        continue
    }

    $c = [System.IO.File]::ReadAllText($fileName, [System.Text.Encoding]::UTF8)
    $sizeKb = [math]::Round($c.Length / 1KB, 1)
    $lines = $c.Split("`n").Length
    
    # 1. Theme manager check
    $tm = [regex]::Matches($c, 'theme-manager\.js').Count
    
    # 2. Layout check
    $asideMatch = [regex]::Match($c, '<aside[^>]*>')
    $isAsideFixed = $false
    if ($asideMatch.Success -and ($asideMatch.Value.Contains('fixed') -or $asideMatch.Value.Contains('top-0 right-0'))) {
        $isAsideFixed = $true
    }
    $mainMatch = [regex]::Match($c, '<main[^>]*>')
    $isMainMr80 = $false
    if ($mainMatch.Success -and $mainMatch.Value.Contains('mr-80')) {
        $isMainMr80 = $true
    }
    
    # 3. In-tab nav buttons
    $navCounts = @()
    for ($t = 1; $t -le 6; $t++) {
        $secMatch = [regex]::Match($c, '(?s)<section id="tab-' + $t + '".*?</section>')
        if ($secMatch.Success) {
            $cnt = [regex]::Matches($secMatch.Value, 'showTab\(''tab-\d+''\)').Count
            $navCounts += $cnt
        } else {
            $navCounts += -1
        }
    }
    $navStr = $navCounts -join ", "
    $expectedNavStr = "1, 2, 2, 2, 2, 1"
    $navValid = ($navStr -eq $expectedNavStr)
    
    # 4. Welcome boxes
    $wbCount = [regex]::Matches($c, 'welcome-box').Count
    
    # 5. Questions count
    $totalOpen = 0
    $totalMcq = 0
    $tabDetails = @()
    for ($t = 1; $t -le 6; $t++) {
        $idxOpen = $c.IndexOf("<div id=`"repo-open-tab-$t`"")
        $idxMcq = $c.IndexOf("<div id=`"repo-mcq-tab-$t`"")
        $idxNext = if ($t -lt 6) { $c.IndexOf("<div id=`"repo-open-tab-$($t+1)`"") } else { [Math]::Max($c.IndexOf('questions-repo'), $c.IndexOf('simulations/')) }
        if ($idxNext -lt 0) { $idxNext = $c.IndexOf('<!-- External Simulations') }
        if ($idxNext -lt 0) { $idxNext = $c.IndexOf('<!-- 5. SCRIPTS') }
        if ($idxNext -lt 0) { $idxNext = $c.Length }
        
        $openCnt = 0
        $mcqCnt = 0
        
        if ($idxOpen -ge 0 -and $idxMcq -gt $idxOpen) {
            $openChunk = $c.Substring($idxOpen, $idxMcq - $idxOpen)
            $openCnt = [regex]::Matches($openChunk, '<details\s+class="bg-slate-50|<details\s+class="open-q-item').Count
            if ($openCnt -eq 0) {
                $openCnt = [regex]::Matches($openChunk, '<summary').Count
            }
        }
        
        if ($idxMcq -ge 0 -and $idxNext -gt $idxMcq) {
            $mcqChunk = $c.Substring($idxMcq, $idxNext - $idxMcq)
            $mcqCnt = [regex]::Matches($mcqChunk, 'class="mcq-card').Count
        }
        
        $totalOpen += $openCnt
        $totalMcq += $mcqCnt
        $tabDetails += ("T" + $t + ":O=" + $openCnt + "/M=" + $mcqCnt)
    }
    $tabDetailStr = $tabDetails -join " | "
    
    # 6. Interactive retries check
    $hasRetry = $c.Contains('badge-feedback')
    
    Write-Host "`n--- CHAPTER $ch ---"
    Write-Host "Size: $sizeKb KB, Lines: $lines"
    Write-Host "theme-manager.js: $tm (Exp: 0)"
    Write-Host "Layout: AsideFixed=$isAsideFixed, MainMr80=$isMainMr80 (Exp: False, False)"
    Write-Host "In-Tab Nav Buttons: [$navStr] (Exp: [$expectedNavStr])"
    Write-Host "Welcome Boxes: $wbCount (Exp: 6)"
    Write-Host "Questions: Open=$totalOpen (Exp: 60), MCQ=$totalMcq (Exp: 60)"
    Write-Host "Per-Tab Questions: $tabDetailStr"
    Write-Host "Interactive Retries: $hasRetry (Exp: True)"
    
    $chOk = ($tm -eq 0) -and (-not $isAsideFixed) -and (-not $isMainMr80) -and $navValid -and ($wbCount -eq 6) -and ($totalOpen -eq 60) -and ($totalMcq -eq 60) -and $hasRetry
    if ($chOk) {
        Write-Host ">>> CHAPTER $ch - PASS! <<<" -ForegroundColor Green
    } else {
        Write-Host ">>> CHAPTER $ch - FAILED! <<<" -ForegroundColor Red
        $allPassed = $false
    }
}

Write-Host "`n============================================================"
if ($allPassed) {
    Write-Host "   GRAND TOTAL RESULT: ALL CHAPTERS 7-11 100% PERFECT!      " -ForegroundColor Green
} else {
    Write-Host "   GRAND TOTAL RESULT: ISSUES DETECTED!                     " -ForegroundColor Red
}
Write-Host "============================================================"
