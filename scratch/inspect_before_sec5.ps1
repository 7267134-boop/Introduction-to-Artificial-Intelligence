$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

$idx5 = $c7.IndexOf('<!-- 5. SCRIPTS & SIMULATION INITIALIZATION')
Write-Host "Index of section 5: $idx5"
if ($idx5 -ge 0) {
    Write-Host "500 chars before section 5:"
    Write-Host $c7.Substring($idx5 - 500, 500)
}
