$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Check what element contains the content of the first tab
$idx2 = $c7.IndexOf('id="tab-2"')
$sub = $c7.Substring(0, $idx2)
# Search for div or section with class tab-pane or tab-content or active
$matches = [regex]::Matches($sub, '<(?:div|section)[^>]+(?:tab|active)[^>]*>')
Write-Host "Matches before tab-2 with tab or active:"
foreach ($m in $matches) {
    Write-Host $m.Value
}

# Also search for '7.1' or first tab title
$idxMain = $c7.IndexOf('<main')
Write-Host "Index of <main: $idxMain"
if ($idxMain -ge 0) {
    $mainPart = $c7.Substring($idxMain, [Math]::Min(2000, $idx2 - $idxMain))
    Write-Host "First 1500 chars after <main:"
    Write-Host $mainPart.Substring(0, [Math]::Min(1500, $mainPart.Length))
}
