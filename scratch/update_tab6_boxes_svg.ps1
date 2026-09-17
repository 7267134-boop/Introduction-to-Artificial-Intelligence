$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)
$boxes = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_boxes.html", [System.Text.Encoding]::UTF8)
$svgs = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_svgs.html", [System.Text.Encoding]::UTF8)

# Extract Box 6
$box6Start = $boxes.IndexOf('<div id="pedagogy-box-tab-6"')
$box6Content = $boxes.Substring($box6Start).Trim()

# Extract SVG 6
$svg6Start = $svgs.IndexOf('<div id="svg-diagram-tab-6"')
$svg6Content = $svgs.Substring($svg6Start).Trim()

# In tab6 expanded, replace old pedagogy-box-tab-6
$oldBoxStart = $t6.IndexOf('<div id="pedagogy-box-tab-6"')
$oldBoxEnd = $t6.IndexOf('<!-- ============================================================== -->', $oldBoxStart)
if ($oldBoxEnd -lt 0) { $oldBoxEnd = $t6.IndexOf('<div id="svg-diagram-tab-6"', $oldBoxStart) }

# Replace old SVG 6
$oldSvgStart = $t6.IndexOf('<div id="svg-diagram-tab-6"')
$oldSvgEnd = $t6.IndexOf('<!-- Root Category: Supervised Learning -->', $oldSvgStart)

Write-Host "Old Box 6 range: $oldBoxStart to $oldBoxEnd"
Write-Host "Old SVG 6 range: $oldSvgStart to $oldSvgEnd"

# Cut and assemble
$part1 = $t6.Substring(0, $oldBoxStart)
$part2 = $t6.Substring($oldSvgEnd)

$newT6 = "$part1$box6Content`n`n$svg6Content`n`n$part2"
[System.IO.File]::WriteAllText("$PSScriptRoot\ch11_tab6_expanded.html", $newT6, [System.Text.Encoding]::UTF8)
Write-Host "Successfully updated ch11_tab6_expanded.html with new light-mode Box 6 and SVG 6!"
