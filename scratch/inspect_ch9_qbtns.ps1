$c9 = [System.IO.File]::ReadAllText('chapter_9.html', [System.Text.Encoding]::UTF8)
$matches = [regex]::Matches($c9, 'showQuestions\([^)]*\)')
Write-Host "showQuestions calls: $($matches.Count)"
foreach ($m in $matches) {
    Write-Host "  $($m.Value)"
}
