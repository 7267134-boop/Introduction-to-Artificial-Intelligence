[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$content = [System.IO.File]::ReadAllText("chapter_9.html", [System.Text.Encoding]::UTF8)
$forbidden = @(
    "דברי המורה הפרטי",
    "שקפים",
    "משקפים",
    "שקפי הקורס",
    "קובץ שיעור",
    "מבחן"
)

$foundAny = $false
foreach ($w in $forbidden) {
    if ($content.Contains($w)) {
        Write-Output "FOUND FORBIDDEN: $w"
        $foundAny = $true
    } else {
        Write-Output "CLEAN: $w"
    }
}

if (-not $foundAny) {
    Write-Output "ALL FORBIDDEN WORDS PASSED: ZERO OCCURRENCES!"
}
