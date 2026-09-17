$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Check question repositories in chapter_8.html
$repos = [regex]::Matches($c, 'id="(repo-[^"]+)"')
foreach ($r in $repos) {
    Write-Host "Repo found: $($r.Groups[1].Value)"
}
