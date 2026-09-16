$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

Write-Host "Pristine Ch7 Size: $([math]::Round($c7.Length / 1KB, 1)) KB, Lines: $($c7.Split("`n").Length)"
Write-Host "theme-manager.js count: $([regex]::Matches($c7, 'theme-manager\.js').Count)"

# Nav buttons in each tab
$navCounts = @()
for ($t = 1; $t -le 6; $t++) {
    $secMatch = [regex]::Match($c7, '(?s)<section id="tab-' + $t + '".*?</section>')
    if ($secMatch.Success) {
        $cnt = [regex]::Matches($secMatch.Value, 'showTab\(''tab-\d+''\)').Count
        $navCounts += $cnt
    } else {
        $navCounts += -1
    }
}
Write-Host "In-Tab Nav Buttons: $($navCounts -join ', ')"

# Check questions
for ($t = 1; $t -le 6; $t++) {
    $openPattern = '(?s)<div id="repo-open-tab-' + $t + '"[^>]*>.*?(?=</div>\s*<!--\s*===|<div id="repo-mcq-tab-' + $t + '")'
    $mOpen = [regex]::Match($c7, $openPattern)
    $openCnt = if ($mOpen.Success) { [regex]::Matches($mOpen.Value, '<details\s+class="bg-slate-50|<details\s+class="open-q-item').Count } else { 0 }

    $mcqPattern = '(?s)<div id="repo-mcq-tab-' + $t + '"[^>]*>.*?(?=</div>\s*<!--\s*===|<div id="repo-open-tab-' + ($t+1) + '"|<!-- External Simulations Scripts -->|</div><!-- /questions-repo -->|\Z)'
    $mMcq = [regex]::Match($c7, $mcqPattern)
    $mcqCnt = if ($mMcq.Success) { [regex]::Matches($mMcq.Value, 'class="mcq-card').Count } else { 0 }

    Write-Host "Tab $t - Open: $openCnt, MCQ: $mcqCnt"
}

# Check Hero banners in tabs
for ($t = 1; $t -le 6; $t++) {
    $secMatch = [regex]::Match($c7, '(?s)<section id="tab-' + $t + '".*?</section>')
    $hasBanner = if ($secMatch.Success) { $secMatch.Value.Contains('Unit Hero Banner') -or $secMatch.Value.Contains('bg-gradient-to-r from-slate-900') } else { $false }
    Write-Host "Tab $t - Hero Banner: $hasBanner"
}
