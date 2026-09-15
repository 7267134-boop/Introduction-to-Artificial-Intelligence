$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Find tabs in sidebar
$navMatches = [regex]::Matches($c7, '<button[^>]+id="btn-(tab-\d+)"[^>]*>([\s\S]*?)</button>')
Write-Host "=== Chapter 7 Navigation Buttons ==="
foreach ($m in $navMatches) {
    $id = $m.Groups[1].Value
    $text = [regex]::Replace($m.Groups[2].Value, '<[^>]+>', '').Trim()
    Write-Host "  $id : $text"
}

# Find sections
$secMatches = [regex]::Matches($c7, '<section[^>]+id="(tab-\d+)"[^>]*>')
Write-Host "=== Chapter 7 Sections ==="
foreach ($m in $secMatches) {
    Write-Host "  $($m.Groups[1].Value)"
}

# Find repos
$repoMatches = [regex]::Matches($c7, 'id="(repo-(?:open|mcq)-tab-\d+)"')
Write-Host "=== Chapter 7 Repositories ==="
foreach ($m in $repoMatches) {
    Write-Host "  $($m.Groups[1].Value)"
}
