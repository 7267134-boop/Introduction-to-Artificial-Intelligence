$orig = git show HEAD:chapter_7.html | Out-String

Write-Host "=== ORIGINAL CHAPTER 7 METRICS ==="
# Questions count in original
for ($t = 1; $t -le 6; $t++) {
    $openPattern = '(?s)<div id="repo-open-tab-' + $t + '"[^>]*>.*?(</div>\s*<!--\s*===|\Z)'
    $mOpen = [regex]::Match($orig, $openPattern)
    $openCnt = if ($mOpen.Success) { [regex]::Matches($mOpen.Value, '<details').Count } else { 0 }

    $mcqPattern = '(?s)<div id="repo-mcq-tab-' + $t + '"[^>]*>.*?(</div>\s*<!--\s*===|</div>\s*</div><!-- /questions-repo -->|\Z)'
    $mMcq = [regex]::Match($orig, $mcqPattern)
    $mcqCnt = if ($mMcq.Success) { [regex]::Matches($mMcq.Value, 'class="mcq-card').Count } else { 0 }

    Write-Host "Original Tab $t - Open: $openCnt, MCQ: $mcqCnt"
}

# In-tab nav in original
for ($t = 1; $t -le 6; $t++) {
    $secMatch = [regex]::Match($orig, '(?s)<section id="tab-' + $t + '".*?</section>')
    $navs = if ($secMatch.Success) { [regex]::Matches($secMatch.Value, 'showTab\(''tab-\d+''\)').Count } else { -1 }
    Write-Host "Original Tab $t Nav buttons: $navs"
}
