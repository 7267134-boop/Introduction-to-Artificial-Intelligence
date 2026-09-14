$c = [System.IO.File]::ReadAllText('chapter_5.html', [System.Text.Encoding]::UTF8)
$idx = $c.IndexOf('class="mcq-questions-list')
Write-Host "Found mcq-questions-list at: $idx"
$sub = $c.Substring($idx, 4000)
[System.IO.File]::WriteAllText('scratch\sample_ch5_mcq_html.txt', $sub, [System.Text.Encoding]::UTF8)
Write-Host "Saved scratch\sample_ch5_mcq_html.txt"
