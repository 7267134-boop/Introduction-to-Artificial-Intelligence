$repo = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_repo_tab6.html", [System.Text.Encoding]::UTF8)

Write-Host "Repo length: $($repo.Length)"
$mcqCardCount = [regex]::Matches($repo, 'class="mcq-card').Count
Write-Host "Repo 'class=""mcq-card""': $mcqCardCount"

# Look for class attribute in mcq section
$mMcqSection = [regex]::Match($repo, '(?s)<div id="repo-mcq-tab-6">.*')
if ($mMcqSection.Success) {
    Write-Host "Repo MCQ section start (500 chars):"
    Write-Host $mMcqSection.Value.Substring(0, 500)
}
