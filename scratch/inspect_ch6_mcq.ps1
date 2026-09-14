$c = [System.IO.File]::ReadAllText('scratch\ch6_modal_repo.html', [System.Text.Encoding]::UTF8)
$idx = $c.IndexOf('q-item-box')
Write-Host "Found q-item-box at: $idx"
$sub = $c.Substring($idx - 20, 1500)
[System.IO.File]::WriteAllText('scratch\ch6_mcq_sample.txt', $sub, [System.Text.Encoding]::UTF8)
Write-Host "Saved scratch\ch6_mcq_sample.txt"
