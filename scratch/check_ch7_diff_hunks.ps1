$diff = git diff -U3 chapter_7.html | Out-String
# Find lines with '---' or '@@' or '<body' or '<aside' or '<main' or 'tab-1'
$lines = $diff -split "`n"
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '@@.*@@' -or $lines[$i] -match '<body' -or $lines[$i] -match '<main' -or $lines[$i] -match 'tab-1' -or $lines[$i] -match 'tab-2') {
        $start = [Math]::Max(0, $i - 5)
        $end = [Math]::Min($lines.Length - 1, $i + 15)
        Write-Host "--- Match around line $i ---"
        for ($j = $start; $j -le $end; $j++) {
            Write-Host $lines[$j]
        }
        $i = $end # skip ahead
    }
}
