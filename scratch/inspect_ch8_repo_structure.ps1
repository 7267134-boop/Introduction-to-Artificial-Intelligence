$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Check all id="repo-..." in chapter_8.html
$matches = [regex]::Matches($c8, 'id="repo-[^"]*"')
Write-Host "Repo IDs in Chapter 8:"
foreach ($m in $matches) {
    Write-Host $m.Value
}

# Check how questions 1 to 10 are titled in Tab 1 of Chapter 8
$idx1 = $c8.IndexOf('id="repo-open-tab-1"')
$idx2 = $c8.IndexOf('id="repo-open-tab-2"')
if ($idx1 -ge 0 -and $idx2 -gt $idx1) {
    $chunk = $c8.Substring($idx1, $idx2 - $idx1)
    $summaries = [regex]::Matches($chunk, '<summary[^>]*>(.*?)</summary>')
    Write-Host "`nSummaries between repo-open-tab-1 and repo-open-tab-2 ($($summaries.Count)):"
    foreach ($s in $summaries) {
        Write-Host $s.Groups[1].Value.Trim()
    }
}
