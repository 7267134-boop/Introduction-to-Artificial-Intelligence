$c = [System.IO.File]::ReadAllText('chapter_5.html', [System.Text.Encoding]::UTF8)
$idx = $c.IndexOf('id="questions-repo"')
Write-Host "Found questions-repo at: $idx"
$sub = $c.Substring($idx, 3000)
Write-Host $sub
