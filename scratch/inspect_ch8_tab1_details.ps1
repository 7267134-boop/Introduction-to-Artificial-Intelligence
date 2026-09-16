$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

$idx1 = $c8.IndexOf('id="repo-open-tab-1"')
$idxMcq1 = $c8.IndexOf('id="repo-mcq-tab-1"')
$chunk = $c8.Substring($idx1, $idxMcq1 - $idx1)

$cntDetails = [regex]::Matches($chunk, '<details').Count
$cntSummary = [regex]::Matches($chunk, '<summary').Count
$cntBgSlate = [regex]::Matches($chunk, '<details\s+class="bg-slate-50').Count
$cntOpenQItem = [regex]::Matches($chunk, '<details\s+class="open-q-item').Count
$cntAllClass = [regex]::Matches($chunk, '<details\s+class="[^"]*"').Count

Write-Host "In repo-open-tab-1:"
Write-Host "Total <details: $cntDetails"
Write-Host "Total <summary: $cntSummary"
Write-Host "class bg-slate-50: $cntBgSlate"
Write-Host "class open-q-item: $cntOpenQItem"
Write-Host "All <details class: $cntAllClass"

$matches = [regex]::Matches($chunk, '<details[^>]*>')
foreach ($m in $matches) {
    Write-Host "Detail tag: $($m.Value)"
}
