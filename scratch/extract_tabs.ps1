$files = Get-ChildItem -Path . -Filter "chapter_*.html" | Sort-Object { [int]($_.BaseName -replace '\D','') }

foreach ($f in $files) {
    Write-Host "FILE: $($f.Name)"
    $lines = Get-Content $f.FullName -Encoding UTF8
    foreach ($line in $lines) {
        if ($line -match 'onclick="showTab\(''([^'']+)''\)"' -and $line -match '<button') {
            # extract button text
            $clean = $line -replace '<[^>]+>', ''
            $clean = $clean.Trim()
            if ($clean -and $clean.Length -lt 80) {
                Write-Host "   $clean"
            }
        }
    }
}
