$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

$svgMatches = [regex]::Matches($c7, '<svg[\s\S]*?</svg>')
Write-Host "Found $($svgMatches.Count) SVGs in chapter_7.html"
for ($i = 0; $i -lt $svgMatches.Count; $i++) {
    $sub = $svgMatches[$i].Value.Substring(0, [math]::Min(100, $svgMatches[$i].Value.Length))
    Write-Host "  SVG $i : $sub..."
}
