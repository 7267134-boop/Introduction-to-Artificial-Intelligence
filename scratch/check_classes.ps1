$bak = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html.bak_before_overhaul", [System.Text.Encoding]::UTF8)

# Check MCQs in bak
$mcqMatches = [regex]::Matches($bak, '<div[^>]*id="repo-mcq-tab-1".*?</div>\s*</div>\s*</div>', [System.Text.RegularExpressions.RegexOptions]::Singleline)
Write-Host "Bak has repo-mcq-tab-1: $($mcqMatches.Count)"
if ($mcqMatches.Count -gt 0) {
    Write-Host "First 300 chars of repo-mcq-tab-1:"
    Write-Host $mcqMatches[0].Value.Substring(0, 300)
}

# Check Tab 6 expanded file directly
$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)
Write-Host "Tab 6 expanded file length: $($t6.Length)"
Write-Host "Tab 6 contains 'ID3 vs C4.5': $($t6.Contains('ID3 vs C4.5'))"
Write-Host "Tab 6 contains 'trap': $($t6.Contains('trap'))"
Write-Host "Tab 6 contains 'glossary': $($t6.Contains('glossary'))"
Write-Host "Tab 6 contains 'bridge': $($t6.Contains('bridge'))"
