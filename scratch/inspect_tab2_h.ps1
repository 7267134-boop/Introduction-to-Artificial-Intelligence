$c = [System.IO.File]::ReadAllText('scratch\ch6_tab2.html', [System.Text.Encoding]::UTF8)
$m = [regex]::Matches($c, '<h[234][^>]*>([\s\S]*?)</h[234]>')
foreach ($h in $m) {
    Write-Host ($h.Groups[1].Value.Trim() -replace '\s+', ' ')
}
