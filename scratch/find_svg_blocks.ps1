$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Find each diagram container and print line numbers
$matches = [regex]::Matches($c, '(?s)<div class="p-6 rounded-3xl bg-gradient-to-br from-amber-50/90.*?תרשים.*?</div>\s*</div>')
for ($i = 0; $i -lt $matches.Count; $i++) {
    Write-Host "Diagram $i index: $($matches[$i].Index), Length: $($matches[$i].Length)"
}
