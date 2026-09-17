$c = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html", [System.Text.Encoding]::UTF8)

# Find where 'remainder' appears
$pattern = '(?i)remainder'
$matches = [regex]::Matches($c, $pattern)
Write-Host "Matches for 'remainder': $($matches.Count)"

foreach ($m in $matches) {
    $start = [Math]::Max(0, $m.Index - 150)
    $len = [Math]::Min(300, $c.Length - $start)
    Write-Host "--- Match at $($m.Index) ---"
    Write-Host $c.Substring($start, $len)
}
