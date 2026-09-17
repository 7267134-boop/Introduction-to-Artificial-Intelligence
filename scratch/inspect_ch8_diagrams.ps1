$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Check SVGs 3 to 6
$svgRegex = '(?s)<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90.*?תרשים.*?</div>\s*</div>'
$matches = [regex]::Matches($c, '<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90')
Write-Host "Found $($matches.Count) diagrams containers"

for ($i = 0; $i -lt $matches.Count; $i++) {
    $idx = $matches[$i].Index
    Write-Host "=== Diagram container $i at $idx ==="
    Write-Host $c.Substring($idx, [Math]::Min(500, $c.Length - $idx))
    Write-Host "----------------------------------"
}
