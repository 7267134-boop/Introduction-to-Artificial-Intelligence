$ErrorActionPreference = "Stop"

$base = [System.IO.File]::ReadAllText("chapter_3.html.bak", [System.Text.Encoding]::UTF8)

# 1. Fix Modal JS
$modalSnippet = [System.IO.File]::ReadAllText("scratch\clean_ch3_modal_js.html", [System.Text.Encoding]::UTF8)
$anchorModalStart = "                if (modalSectionName) {"
$anchorModalEnd = "                if (window.MathJax && typeof MathJax.typesetPromise === 'function' && feedbackEl) {"
$idxM1 = $base.IndexOf($anchorModalStart)
$idxM2 = $base.IndexOf($anchorModalEnd)
if ($idxM1 -lt 0 -or $idxM2 -lt 0) { throw "Modal JS anchors not found!" }
$base = $base.Substring(0, $idxM1) + $modalSnippet + "`n" + $base.Substring($idxM2)
Write-Host "Replaced modal JS with clean UTF-8!"

# 2. Central Minimax Theorem in Tab 5
$minimaxSnippet = [System.IO.File]::ReadAllText("scratch\clean_ch3_minimax.html", [System.Text.Encoding]::UTF8)
$anchor1 = "<!-- 2. Step-by-Step Numerical Walkthrough: 12 Leaves from Lesson -->"
$idx1 = $base.IndexOf($anchor1)
if ($idx1 -lt 0) { throw "anchor1 not found!" }
$base = $base.Substring(0, $idx1) + $minimaxSnippet + "`n" + $base.Substring($idx1)
Write-Host "Injected Central Minimax Theorem into Tab 5!"

# 3. Move Ordering in Tab 6 Section 2
$moveOrderingSnippet = [System.IO.File]::ReadAllText("scratch\clean_ch3_move_ordering.html", [System.Text.Encoding]::UTF8)
$anchor2_start = "<!-- 2. Move Ordering Impact -->"
$anchor2_end = "<!-- 3. Resource-Limited Search and Real World Engineering -->"
$idx2_s = $base.IndexOf($anchor2_start)
$idx2_e = $base.IndexOf($anchor2_end)
if ($idx2_s -lt 0 -or $idx2_e -lt 0) { throw "anchor2 not found!" }
$base = $base.Substring(0, $idx2_s) + $moveOrderingSnippet + "`n`n                        " + $base.Substring($idx2_e)
Write-Host "Replaced Move Ordering section with clean UTF-8!"

# 4. Horizon Effect in Tab 6 Section 3
$horizonSnippet = [System.IO.File]::ReadAllText("scratch\clean_ch3_horizon.html", [System.Text.Encoding]::UTF8)
$anchor3_start = "<!-- Horizon Effect & Quiescence Search -->"
$idx3_s = $base.IndexOf($anchor3_start)
if ($idx3_s -lt 0) { throw "anchor3_start not found!" }
$idx3_p = $base.IndexOf("</p>", $idx3_s)
$idx3_end_div = $base.IndexOf("</div>", $idx3_p) + 6
$base = $base.Substring(0, $idx3_s) + $horizonSnippet + $base.Substring($idx3_end_div)
Write-Host "Replaced Horizon Effect section with clean UTF-8!"

# 5. 31-Leaf Game Tree Trace in Tab 6 Section 4
$treeSnippet = [System.IO.File]::ReadAllText("scratch\clean_ch3_31leaf.html", [System.Text.Encoding]::UTF8)
$anchor4 = "<!-- Live Simulation 3.5 Embed Container -->"
$idx4 = $base.IndexOf($anchor4)
if ($idx4 -lt 0) { throw "anchor4 not found!" }
$base = $base.Substring(0, $idx4) + $treeSnippet + "`n`n                    " + $base.Substring($idx4)
Write-Host "Injected 31-Leaf Game Tree Trace into Tab 6!"

# Save to chapter_3.html
[System.IO.File]::WriteAllText("chapter_3.html", $base, [System.Text.Encoding]::UTF8)
Write-Host "Saved chapter_3.html successfully!"

# Check tags
powershell -ExecutionPolicy Bypass -File .\scratch\check_tags.ps1 chapter_3.html

# Check mojibake
$lines = [System.IO.File]::ReadAllLines("chapter_3.html", [System.Text.Encoding]::UTF8)
$mojibakeCount = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '[\u0080-\u009F]') {
        $mojibakeCount++
    }
}
Write-Host "Chapter 3 mojibake lines: $mojibakeCount"
