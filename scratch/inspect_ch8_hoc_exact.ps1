$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

$idx = $c8.IndexOf('function handleOptionClick')
Write-Host "Index of handleOptionClick: $idx"
if ($idx -ge 0) {
    Write-Host $c8.Substring($idx, [Math]::Min(1500, $c8.Length - $idx))
}
