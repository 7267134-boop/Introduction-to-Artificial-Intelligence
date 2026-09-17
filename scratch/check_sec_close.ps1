$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)
$tab6Start = $c.IndexOf('id="tab-6"')
$tab6SecClose = $c.IndexOf('</section>', $tab6Start)
$sub = $c.Substring($tab6SecClose - 20, 60)
Write-Host "Bytes:" ($sub.ToCharArray() | ForEach-Object { [int]$_ }) -join ' '
Write-Host "String:"
Write-Host $sub
