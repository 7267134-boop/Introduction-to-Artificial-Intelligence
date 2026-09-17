$ErrorActionPreference = 'Stop'

$ch8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Load boxes
$boxes = @{}
for ($i = 1; $i -le 6; $i++) {
    $boxes[$i] = [System.IO.File]::ReadAllText("scratch/ch8_boxes_tab$($i).html", [System.Text.Encoding]::UTF8)
}

# Apply in reverse order (6 to 1) so offsets don't invalidate
for ($i = 6; $i -ge 1; $i--) {
    $tabStart = $ch8.IndexOf("id=""tab-$($i)""")
    if ($tabStart -lt 0) { throw "Tab $i not found!" }
    
    $pattern = '(?s)<!-- Header Banner -->.*?</div>\s*</div>'
    $m = [regex]::Match($ch8.Substring($tabStart), $pattern)
    if (-not $m.Success) { throw "Banner regex for tab $i failed!" }
    
    $insertPos = $tabStart + $m.Index + $m.Length
    
    # Insert with clean indentation and newline
    $ch8 = $ch8.Substring(0, $insertPos) + "`r`n`r`n" + $boxes[$i] + "`r`n" + $ch8.Substring($insertPos)
    Write-Host "Inserted boxes for Tab $i at position $insertPos"
}

[System.IO.File]::WriteAllText('chapter_8.html', $ch8, [System.Text.Encoding]::UTF8)
Write-Host "All 6 pedagogical boxes inserted successfully into chapter_8.html!"
