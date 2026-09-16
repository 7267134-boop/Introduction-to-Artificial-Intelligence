$orig = git show HEAD:chapter_7.html | Out-String

for ($t = 1; $t -le 6; $t++) {
    $btn = $orig.Contains("btn-tab-$t")
    $qBtn = $orig.Contains("showQuestions('tab-$t'")
    Write-Host "Original Sidebar Tab $t - btn: $btn, qBtn: $qBtn"
}
