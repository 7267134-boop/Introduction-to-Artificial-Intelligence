$repoPath = "$PSScriptRoot\ch11_repo_tab6.html"
$repo = [System.IO.File]::ReadAllText($repoPath, [System.Text.Encoding]::UTF8)

# Replace 'class="p-5 rounded-2xl bg-slate-50' with 'class="mcq-card p-5 rounded-2xl bg-slate-50'
$newRepo = $repo -replace 'class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3" id="mcq-6-', 'class="mcq-card p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3" id="mcq-6-'

[System.IO.File]::WriteAllText($repoPath, $newRepo, [System.Text.Encoding]::UTF8)

$mcqCardCount = [regex]::Matches($newRepo, 'class="mcq-card').Count
Write-Host "Updated ch11_repo_tab6.html: mcq-card count = $mcqCardCount"
