param([string]$file = 'chapter_8.html')

$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# Banned words in Unicode
$banned = @(
    [string][char[]]@(0x05D3, 0x05D1, 0x05E8, 0x05D9, 0x0020, 0x05D4, 0x05DE, 0x05D5, 0x05E8, 0x05D4, 0x0020, 0x05D4, 0x05E4, 0x05E8, 0x05D8, 0x05D9), # דברי המורה הפרטי
    [string][char[]]@(0x05E9, 0x05E7, 0x05E4, 0x05D9, 0x05DD), # שקפים
    [string][char[]]@(0x05DE, 0x05E9, 0x05E7, 0x05E4, 0x05D9, 0x05DD), # משקפים
    [string][char[]]@(0x05E9, 0x05E7, 0x05E4, 0x05D9, 0x0020, 0x05D4, 0x05E7, 0x05D5, 0x05E8, 0x05E1), # שקפי הקורס
    [string][char[]]@(0x05E7, 0x05D5, 0x05D1, 0x05E5, 0x0020, 0x05E9, 0x05D9, 0x05E2, 0x05D5, 0x05E8) # קובץ שיעור
)

Write-Host "=== Banned Words Check for $file ==="
$foundAny = $false

foreach ($b in $banned) {
    $matches = [regex]::Matches($content, [regex]::Escape($b))
    if ($matches.Count -gt 0) {
        Write-Host "  [FOUND] '$b' appears $($matches.Count) times!" -ForegroundColor Red
        $foundAny = $true
    }
}

if (-not $foundAny) {
    Write-Host ">>> 0 BANNED WORDS FOUND! 100% CLEAN! <<<" -ForegroundColor Green
}
