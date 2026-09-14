for ($t = 3; $t -le 6; $t++) {
    Write-Host "=== TAB $t ==="
    $c = [System.IO.File]::ReadAllText("scratch\ch6_tab$t.html", [System.Text.Encoding]::UTF8)
    $m = [regex]::Matches($c, '<h[234][^>]*>([\s\S]*?)</h[234]>')
    foreach ($h in $m) {
        Write-Host ($h.Groups[1].Value.Trim() -replace '\s+', ' ')
    }
}
