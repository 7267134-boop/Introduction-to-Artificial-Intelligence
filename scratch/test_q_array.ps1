$jsonText = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_q_replacements.json", [System.Text.Encoding]::UTF8)
$items = ConvertFrom-Json $jsonText

$base = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html.bak_before_overhaul", [System.Text.Encoding]::UTF8)

$foundCount = 0
$missing = @()

foreach ($item in $items) {
    if ($base.Contains($item.orig)) {
        $foundCount++
    } else {
        $missing += $item.orig
    }
}

Write-Host "Total items in array: $($items.Count)"
Write-Host "Found in base HTML: $foundCount"
if ($missing.Count -gt 0) {
    Write-Host "Missing count: $($missing.Count)"
}
