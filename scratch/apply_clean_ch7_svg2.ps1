# Pure ASCII script to replace ch7-svg-tab2 with clean hybrid layout
$ErrorActionPreference = 'Stop'

$ch7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$svg2New = [System.IO.File]::ReadAllText('scratch/ch7_svg2_new.html', [System.Text.Encoding]::UTF8)

$startMarker = '<div id="ch7-svg-tab2"'
$endMarker = '                <!-- Section 2: Knowledge Base & CNF -->'

$idxStart = $ch7.IndexOf($startMarker)
if ($idxStart -lt 0) { throw "Start marker for ch7-svg-tab2 not found!" }

$idxEnd = $ch7.IndexOf($endMarker, $idxStart)
if ($idxEnd -lt 0) { throw "End marker for Section 2 not found!" }

# Find the closing </div> of Section 1 right before Section 2
$idxSection1Close = $ch7.LastIndexOf("</div>", $idxEnd)
if ($idxSection1Close -lt 0 -or $idxSection1Close -lt $idxStart) {
    throw "Section 1 closing div not found!"
}

# In between $idxStart and $idxSection1Close is the entire old #ch7-svg-tab2!
$oldBlock = $ch7.Substring($idxStart, $idxSection1Close - $idxStart)
Write-Host "Found old block (Length: $($oldBlock.Length))"

$ch7 = $ch7.Substring(0, $idxStart) + $svg2New + "`r`n                " + $ch7.Substring($idxSection1Close)

[System.IO.File]::WriteAllText('chapter_7.html', $ch7, [System.Text.Encoding]::UTF8)
Write-Host "Replaced ch7-svg-tab2 successfully!"
