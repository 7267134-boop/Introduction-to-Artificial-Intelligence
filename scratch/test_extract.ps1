$boxes = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_boxes.html", [System.Text.Encoding]::UTF8)
$svgs = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_svgs.html", [System.Text.Encoding]::UTF8)

Write-Host "Boxes length: $($boxes.Length)"
Write-Host "SVGs length: $($svgs.Length)"

for ($i = 1; $i -le 5; $i++) {
    $boxStart = $boxes.IndexOf("<div id=""pedagogy-box-tab-$i""")
    $nextBoxStart = if ($i -lt 6) { $boxes.IndexOf("<div id=""pedagogy-box-tab-$($i+1)""") } else { $boxes.Length }
    $boxLen = $nextBoxStart - $boxStart
    $boxContent = $boxes.Substring($boxStart, $boxLen).Trim()
    
    $svgStart = $svgs.IndexOf("<div id=""svg-diagram-tab-$i""")
    $nextSvgStart = if ($i -lt 6) { $svgs.IndexOf("<div id=""svg-diagram-tab-$($i+1)""") } else { $svgs.Length }
    $svgLen = $nextSvgStart - $svgStart
    $svgContent = $svgs.Substring($svgStart, $svgLen).Trim()
    
    Write-Host "Tab $i - Box len: $($boxContent.Length), SVG len: $($svgContent.Length)"
}
