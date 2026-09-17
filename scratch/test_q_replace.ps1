$jsonText = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_q_replacements.json", [System.Text.Encoding]::UTF8)
$dict = ConvertFrom-Json $jsonText

$base = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html.bak_before_overhaul", [System.Text.Encoding]::UTF8)

$foundCount = 0
$missing = @()

foreach ($prop in $dict.PSObject.Properties) {
    $oldVal = $prop.Name
    $newVal = $prop.Value
    if ($base.Contains($oldVal)) {
        $foundCount++
    } else {
        $missing += $oldVal
    }
}

Write-Host "Total replacements in JSON: $($dict.PSObject.Properties.Count)"
Write-Host "Found in base HTML: $foundCount"
if ($missing.Count -gt 0) {
    Write-Host "Missing keys count: $($missing.Count)"
}
