$q1 = [System.IO.File]::ReadAllText('scratch/ch7_add_q1.html', [System.Text.Encoding]::UTF8)

# Check if it has mcq-card or comment delimiters
Write-Host "Length: $($q1.Length)"
$idxMcq = $q1.IndexOf('class="mcq-card')
Write-Host "Index of first mcq-card: $idxMcq"
if ($idxMcq -ge 0) {
    Write-Host "Before first mcq-card: $($q1.Substring([Math]::Max(0, $idxMcq - 200), 200))"
}
