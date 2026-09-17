$base = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html.bak_before_overhaul", [System.Text.Encoding]::UTF8)

$mAside = [regex]::Match($base, '(?s)<aside.*?</aside>')
Write-Host "Aside length: $($mAside.Length)"
Write-Host "Aside start (first 300 chars):"
Write-Host $mAside.Value.Substring(0, 300)

Write-Host "Looking for nav-group-title or tab-6 in aside:"
$lines = $mAside.Value -split "`n"
foreach ($line in $lines) {
    if ($line -match 'tab-6|nav-group|סיכום|11\.6') {
        Write-Host $line.Trim()
    }
}
