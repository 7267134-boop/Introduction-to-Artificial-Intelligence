$c9 = [System.IO.File]::ReadAllText('chapter_9.html', [System.Text.Encoding]::UTF8)
$idx = $c9.IndexOf('function handleOptionClick')
if ($idx -ge 0) {
    Write-Host $c9.Substring($idx, 900)
} else {
    Write-Host "handleOptionClick not found"
}
