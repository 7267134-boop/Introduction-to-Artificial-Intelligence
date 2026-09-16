$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

$matches = [regex]::Matches($c7, '(?i)</?aside[^>]*>')
Write-Host "Aside tags count: $($matches.Count)"
foreach ($m in $matches) {
    Write-Host "Index: $($m.Index), Value: $($m.Value)"
}
