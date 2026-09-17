# Pure ASCII script to move and replace all Chapter 7 diagrams
$ErrorActionPreference = 'Stop'

$ch7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$svg1New = [System.IO.File]::ReadAllText('scratch/ch7_svg1_new.html', [System.Text.Encoding]::UTF8)
$svg2New = [System.IO.File]::ReadAllText('scratch/ch7_svg2_new.html', [System.Text.Encoding]::UTF8)

# Function to extract an SVG block by id and remove it from its original spot
function Extract-SvgBlock([ref]$content, [string]$id) {
    $startTag = '<div id="' + $id + '"'
    $idxStart = $content.Value.IndexOf($startTag)
    if ($idxStart -lt 0) {
        throw "Could not find start of $id"
    }
    $endTag = "</svg>`r`n    </div>`r`n</div>"
    $idxEnd = $content.Value.IndexOf($endTag, $idxStart)
    if ($idxEnd -lt 0) {
        # Try alternate line endings
        $endTag = "</svg>`n    </div>`n</div>"
        $idxEnd = $content.Value.IndexOf($endTag, $idxStart)
    }
    if ($idxEnd -lt 0) {
        # Try finding </svg> then </div></div>
        $svgClose = "</svg>"
        $idxSvgClose = $content.Value.IndexOf($svgClose, $idxStart)
        $idxFirstDiv = $content.Value.IndexOf("</div>", $idxSvgClose)
        $idxSecondDiv = $content.Value.IndexOf("</div>", $idxFirstDiv + 6)
        $idxEnd = $idxSecondDiv
        $endTag = "</div>"
    }
    $fullEnd = $idxEnd + $endTag.Length
    $block = $content.Value.Substring($idxStart, $fullEnd - $idxStart)
    # Remove block and any following blank lines
    $content.Value = $content.Value.Substring(0, $idxStart) + $content.Value.Substring($fullEnd).TrimStart("`r`n")
    Write-Host "Extracted and removed $id (Length: $($block.Length))"
    return $block
}

# 1. Extract SVG 3, 4, 5 before making other changes
$contentRef = [ref]$ch7
$svg3Block = Extract-SvgBlock $contentRef "ch7-svg-tab3"
$svg4Block = Extract-SvgBlock $contentRef "ch7-svg-tab4"
$svg5Block = Extract-SvgBlock $contentRef "ch7-svg-tab5"

# 2. Extract and discard old SVG 1 and SVG 2
$oldSvg1 = Extract-SvgBlock $contentRef "ch7-svg-tab1"
$oldSvg2 = Extract-SvgBlock $contentRef "ch7-svg-tab2"
$ch7 = $contentRef.Value

# 3. Insert SVG 1 into Tab 1 Section 4 above pedagogical conclusion box
$marker1 = '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 text-xs md:text-sm flex items-center justify-between shadow-xs">'
$idx1 = $ch7.IndexOf($marker1)
if ($idx1 -lt 0) { throw "Marker 1 not found!" }
$ch7 = $ch7.Substring(0, $idx1) + $svg1New + "`r`n`r`n                    " + $ch7.Substring($idx1)
Write-Host "Inserted SVG 1 into Tab 1 Section 4."

# 4. Insert SVG 2 into Tab 2 Section 1 under Variable Definition Table
$marker2 = "                <!-- Section 2: Knowledge Base & CNF -->"
$idx2 = $ch7.IndexOf($marker2)
if ($idx2 -lt 0) { throw "Marker 2 not found!" }
# Find the closing </div> of Section 1 just before marker 2
$idxSection1Close = $ch7.LastIndexOf("</div>", $idx2)
if ($idxSection1Close -lt 0) { throw "Section 1 closing div not found!" }
$ch7 = $ch7.Substring(0, $idxSection1Close) + $svg2New + "`r`n                " + $ch7.Substring($idxSection1Close)
Write-Host "Inserted SVG 2 into Tab 2 Section 1."

# 5. Insert SVG 3 into Tab 7.3 Section 4 under the heuristics cards
$marker3 = "                <!-- Section 5: Simulation 7.3 Container -->"
$idx3 = $ch7.IndexOf($marker3)
if ($idx3 -lt 0) { throw "Marker 3 not found!" }
$idxSection4Close = $ch7.LastIndexOf("</div>", $idx3)
if ($idxSection4Close -lt 0) { throw "Section 4 closing div in tab 3 not found!" }
$ch7 = $ch7.Substring(0, $idxSection4Close) + $svg3Block + "`r`n                " + $ch7.Substring($idxSection4Close)
Write-Host "Inserted SVG 3 into Tab 3 Section 4."

# 6. Insert SVG 4 into Tab 7.4 Section 3 under Quantifier Order Table
$marker4 = "                <!-- Section 4: Simulation 7.4 Container -->"
$idx4 = $ch7.IndexOf($marker4)
if ($idx4 -lt 0) { throw "Marker 4 not found!" }
$idxSection3Close = $ch7.LastIndexOf("</div>", $idx4)
if ($idxSection3Close -lt 0) { throw "Section 3 closing div in tab 4 not found!" }
$ch7 = $ch7.Substring(0, $idxSection3Close) + $svg4Block + "`r`n                " + $ch7.Substring($idxSection3Close)
Write-Host "Inserted SVG 4 into Tab 4 Section 3."

# 7. Insert SVG 5 into Tab 7.5 Section 4 above conclusion box
$marker5 = '<div class="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold">'
$idx5 = $ch7.IndexOf($marker5)
if ($idx5 -lt 0) { throw "Marker 5 not found!" }
$ch7 = $ch7.Substring(0, $idx5) + $svg5Block + "`r`n`r`n                    " + $ch7.Substring($idx5)
Write-Host "Inserted SVG 5 into Tab 5 Section 4."

[System.IO.File]::WriteAllText('chapter_7.html', $ch7, [System.Text.Encoding]::UTF8)
Write-Host "All diagrams moved and updated successfully!"
