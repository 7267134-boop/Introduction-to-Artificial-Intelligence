$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Find all <svg ... </svg>
$matches = [regex]::Matches($c, '(?s)<svg.*?</svg>')
for ($i = 0; $i -lt $matches.Count; $i++) {
    $svg = $matches[$i].Value
    Write-Host "=== SVG $i (Length: $($svg.Length)) ==="
    # Print first few lines
    $lines = $svg -split "`r?`n"
    for ($j = 0; $j -lt [Math]::Min(12, $lines.Length); $j++) {
        Write-Host $lines[$j]
    }
    Write-Host "..."
}
