$orig = git show HEAD:chapter_7.html | Out-String

$openPattern = '(?s)<div id="repo-open-tab-6"[^>]*>(.*?)</div>\s*<!--\s*==='
$mOpen = [regex]::Match($orig, $openPattern)
if ($mOpen.Success) {
    $dets = [regex]::Matches($mOpen.Groups[1].Value, '<details\s+class="bg-slate-50')
    Write-Host "Original Tab 6 root open questions (class bg-slate-50): $($dets.Count)"
    $allDets = [regex]::Matches($mOpen.Groups[1].Value, '<details')
    Write-Host "Original Tab 6 all details: $($allDets.Count)"
} else {
    Write-Host "Tab 6 open repo not matched!"
}

$mcqPattern = '(?s)<div id="repo-mcq-tab-6"[^>]*>(.*?)</div>\s*</div><!-- /questions-repo -->'
$mMcq = [regex]::Match($orig, $mcqPattern)
if ($mMcq.Success) {
    $mcqs = [regex]::Matches($mMcq.Groups[1].Value, 'class="mcq-card')
    Write-Host "Original Tab 6 mcq-cards: $($mcqs.Count)"
} else {
    Write-Host "Tab 6 mcq repo not matched!"
}
