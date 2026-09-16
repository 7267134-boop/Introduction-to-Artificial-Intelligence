$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Find where the questions repo ends
$idxEndRepo = $c7.IndexOf('questions-repo')
Write-Host "Index of questions-repo: $idxEndRepo"
if ($idxEndRepo -ge 0) {
    Write-Host $c7.Substring([Math]::Max(0, $idxEndRepo - 300), 500)
}
