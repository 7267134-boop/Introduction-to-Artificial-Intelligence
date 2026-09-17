$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Find all diagrams or SVG occurrences
$matches = [regex]::Matches($c, '(?i)(<svg|תרשים|ch8-svg)')
Write-Host "Found $($matches.Count) matches for svg/תרשים/ch8-svg"

# Search for diagram titles
$titleMatches = [regex]::Matches($c, 'תרשים[^\n<]+')
foreach ($m in $titleMatches) {
    Write-Host "Diagram title: $($m.Value)"
}

# Search for sim containers
$simMatches = [regex]::Matches($c, 'id="sim-8-[^"]+"')
foreach ($m in $simMatches) {
    Write-Host "Sim container: $($m.Value)"
}

# Check tabs
$tabMatches = [regex]::Matches($c, 'id="tab-[^"]+"')
foreach ($m in $tabMatches) {
    Write-Host "Tab: $($m.Value)"
}
