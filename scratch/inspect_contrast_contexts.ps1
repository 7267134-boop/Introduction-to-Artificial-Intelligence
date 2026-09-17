$c = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html", [System.Text.Encoding]::UTF8)

# Check the specific matches
$indices = @(107896, 116119, 143287, 174451)
foreach ($idx in $indices) {
    $start = [Math]::Max(0, $idx - 50)
    $len = [Math]::Min(700, $c.Length - $start)
    Write-Host "================== Context around $idx =================="
    Write-Host $c.Substring($start, $len)
}
