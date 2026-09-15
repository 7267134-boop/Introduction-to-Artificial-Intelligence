$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Check location of questions-repo
$repoIdx = $c7.IndexOf('id="questions-repo"')
Write-Host "Index of questions-repo: $repoIdx"

# Check where repo-open-tab-5 and repo-mcq-tab-5 end
$lastRepoIdx = $c7.LastIndexOf('repo-mcq-tab-5')
Write-Host "Last occurrence of repo-mcq-tab-5: $lastRepoIdx"

# Print lines around the end of questions-repo
$lines = $c7.Split("`n")
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'repo-mcq-tab-5') {
        $start = [math]::Max(0, $i - 5)
        $end = [math]::Min($lines.Length - 1, $i + 150)
        Write-Host "=== Lines $start to $end around repo-mcq-tab-5 ==="
        for ($j = $start; $j -le $end; $j++) {
            Write-Host "$($j): $($lines[$j])"
        }
        break
    }
}
