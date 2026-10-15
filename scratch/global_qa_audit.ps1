Write-Host "=========================================="
Write-Host "GLOBAL CODE QA AUDIT: ALL 11 CHAPTERS"
Write-Host "=========================================="

$allPassed = $true

1..11 | ForEach-Object {
    $ch = $_
    $file = ".\chapter_$ch.html"
    if (Test-Path $file) {
        $out = & .\scratch\check_tags.ps1 -FilePath $file
        $stackMatch = $out | Select-String "Final Stack:\s*(\d+)"
        $stackVal = if ($stackMatch) { $stackMatch.Matches.Groups[1].Value } else { "UNKNOWN" }
        $divMatch = $out | Select-String "open=(\d+),\s*close=(\d+)"
        $openVal = if ($divMatch) { $divMatch.Matches.Groups[1].Value } else { "?" }
        $closeVal = if ($divMatch) { $divMatch.Matches.Groups[2].Value } else { "?" }
        
        $status = if ($stackVal -eq "0") { "PASS (Balanced)" } else { "FAIL (Unbalanced Stack: $stackVal)" }
        if ($stackVal -ne "0") { $allPassed = $false }
        
        Write-Host ("Chapter {0}: {1} | open={2}, close={3}" -f $ch, $status, $openVal, $closeVal)
    } else {
        Write-Host ("Chapter {0}: NOT FOUND" -f $ch)
        $allPassed = $false
    }
}

Write-Host "------------------------------------------"
if ($allPassed) {
    Write-Host "ALL 11 CHAPTERS PASSED CODE QA WITH ZERO UNCLOSED TAGS!" -ForegroundColor Green
} else {
    Write-Host "SOME CHAPTERS FAILED CODE QA!" -ForegroundColor Red
}
Write-Host "=========================================="
