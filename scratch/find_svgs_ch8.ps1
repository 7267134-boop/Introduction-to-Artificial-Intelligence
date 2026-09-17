$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Find all <svg occurrences with line numbers
$lines = $c -split "`r?`n"
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '<svg') {
        Write-Host "Line $($i+1): $($lines[$i].Trim())"
        for ($j = [Math]::Max(0, $i-2); $j -le [Math]::Min($lines.Length-1, $i+5); $j++) {
            Write-Host "   $($j+1): $($lines[$j])"
        }
    }
}
