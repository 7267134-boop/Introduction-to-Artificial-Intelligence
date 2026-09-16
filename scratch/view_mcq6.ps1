$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$mcqIdx = $c7.IndexOf('id="repo-mcq-tab-6"')
$sub = $c7.Substring($mcqIdx, [math]::Min(20000, $c7.Length - $mcqIdx))
$matches = [regex]::Matches($sub, 'שאלה\s+6\.\d+')
Write-Host "Total 'שאלה 6.x' in repo-mcq-tab-6: $($matches.Count)"
foreach ($m in $matches) {
    Write-Host "   $($m.Value)"
}
