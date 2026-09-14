$c = [System.IO.File]::ReadAllText('scratch\ch6_head_sidebar.html', [System.Text.Encoding]::UTF8)
$lines = $c -split "`n"
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i].Contains('questions-modal')) {
        Write-Host "Line $($i+1): $($lines[$i].Trim())"
    }
}
