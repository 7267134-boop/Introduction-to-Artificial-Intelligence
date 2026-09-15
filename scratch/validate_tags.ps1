param([string]$file = 'chapter_8.html')

$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

$tags = @('div', 'section', 'button', 'details', 'summary', 'table', 'span', 'p', 'tbody', 'thead', 'tr', 'th', 'td', 'svg', 'aside', 'main')

Write-Host "=== Tag Validation for $file ==="
$allBalanced = $true

foreach ($t in $tags) {
    # Match opening tags (not self-closing)
    $opens = [regex]::Matches($content, "<$t(\s+[^>]*)?>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    # Match closing tags
    $closes = [regex]::Matches($content, "</$t>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    
    if ($opens -eq $closes) {
        Write-Host "  [OK] <$t> : $opens open, $closes close" -ForegroundColor Green
    } else {
        Write-Host "  [MISMATCH] <$t> : $opens open, $closes close (diff: $($opens - $closes))" -ForegroundColor Red
        $allBalanced = $false
    }
}

if ($allBalanced) {
    Write-Host ">>> ALL TAGS 100% BALANCED! <<<" -ForegroundColor Green
} else {
    Write-Host ">>> TAG IMBALANCE DETECTED! <<<" -ForegroundColor Red
}
