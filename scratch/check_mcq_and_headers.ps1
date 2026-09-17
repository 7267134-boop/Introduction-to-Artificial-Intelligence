$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)

# Count mcq-card in updated chapter_11.html
$html = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html", [System.Text.Encoding]::UTF8)
$mcqCards = [regex]::Matches($html, 'class="mcq-card').Count
Write-Host "Total 'class=""mcq-card""' in chapter_11.html: $mcqCards"

# Find headers in Tab 6
$headers = [regex]::Matches($t6, '<h[234][^>]*>(.*?)</h[234]>')
Write-Host "Tab 6 Headers count: $($headers.Count)"
foreach ($h in $headers) {
    # Print clean ASCII representation or length
    Write-Host "Header length: $($h.Groups[1].Value.Length)"
}
