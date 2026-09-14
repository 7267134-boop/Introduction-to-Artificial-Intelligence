Get-ChildItem scratch\ch6_tab*.html | ForEach-Object {
    $c = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    $matches = [regex]::Matches($c, '<button[^>]*showTab[^>]*>([\s\S]*?)</button>')
    Write-Host "=== $($_.Name) ==="
    foreach ($m in $matches) {
        Write-Host ($m.Value -replace '\s+', ' ')
    }
}
