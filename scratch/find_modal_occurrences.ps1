Get-ChildItem scratch\ch6*.html | ForEach-Object {
    $c = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    if ($c.Contains('questions-modal')) {
        Write-Host "Found questions-modal in: $($_.Name)"
    }
}
