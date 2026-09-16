$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

for ($i = 1; $i -le 10; $i++) {
    $needle = "1." + $i + ":"
    $idx = $c8.IndexOf($needle)
    Write-Host "Question 1.$i ($needle) index: $idx"
}

# Also check repo-mcq-tab-1 position
$idxMcq = $c8.IndexOf('id="repo-mcq-tab-1"')
Write-Host "repo-mcq-tab-1 index: $idxMcq"
