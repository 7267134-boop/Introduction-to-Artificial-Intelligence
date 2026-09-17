$ErrorActionPreference = 'Stop'

$ch8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)
$svg1New = [System.IO.File]::ReadAllText('scratch/ch8_svg1_new.html', [System.Text.Encoding]::UTF8)
$svg2New = [System.IO.File]::ReadAllText('scratch/ch8_svg2_new.html', [System.Text.Encoding]::UTF8)

# 1. Replace Diagram 8.1
$d1StartMarker = '<!-- INLINE SVG DIAGRAM 1: Probability Space, Atomic Worlds and Overlap -->'
$d1EndMarker = '<!-- Rigorous Proofs Section -->'

$idx1Start = $ch8.IndexOf($d1StartMarker)
if ($idx1Start -lt 0) { throw "Diagram 1 start not found!" }
$idx1End = $ch8.IndexOf($d1EndMarker, $idx1Start)
if ($idx1End -lt 0) { throw "Diagram 1 end not found!" }

# Find the last </div> before $idx1End
$idx1Close = $ch8.LastIndexOf('</div>', $idx1End)
$ch8 = $ch8.Substring(0, $idx1Start) + $svg1New + "`r`n`r`n                    " + $ch8.Substring($idx1Close + 6)
Write-Host "Replaced Diagram 8.1 successfully!"

# 2. Replace Diagram 8.2
$d2StartMarker = '<!-- INLINE SVG DIAGRAM 2: Dentist Slice & Normalization -->'
$d2EndMarker = '<!-- 2. Conditional Independence & The Magic of Bayes'' Rule -->'

$idx2Start = $ch8.IndexOf($d2StartMarker)
if ($idx2Start -lt 0) { throw "Diagram 2 start not found!" }
$idx2End = $ch8.IndexOf($d2EndMarker, $idx2Start)
if ($idx2End -lt 0) { throw "Diagram 2 end not found!" }

$idx2Close = $ch8.LastIndexOf('</div>', $idx2End)
$ch8 = $ch8.Substring(0, $idx2Start) + $svg2New + "`r`n`r`n                " + $ch8.Substring($idx2Close + 6)
Write-Host "Replaced Diagram 8.2 successfully!"

# 3. Refine Diagram 8.3 (Markov Blanket text)
$ch8 = $ch8.Replace('x="110" y="70" fill="#94a3b8"', 'x="110" y="70" fill="#78350f" font-weight="bold"')
Write-Host "Refined Diagram 8.3!"

# 4. Refine Diagram 8.5 (VE factors)
$ch8 = $ch8.Replace('x="100" y="87" fill="#cbd5e1"', 'x="100" y="87" fill="#f8fafc" font-weight="bold"')
$ch8 = $ch8.Replace('x="245" y="87" fill="#cbd5e1"', 'x="245" y="87" fill="#f8fafc" font-weight="bold"')
Write-Host "Refined Diagram 8.5!"

# 5. Refine Diagram 8.6 (Pearl's ladder text)
# In Rung 1, 2, 3 replace pale #cbd5e1 with crisp #f1f5f9 font-weight="500"
$idxRung = $ch8.IndexOf('<!-- Rung 1 -->')
if ($idxRung -ge 0) {
    $idxRungEnd = $ch8.IndexOf('</svg>', $idxRung)
    if ($idxRungEnd -gt $idxRung) {
        $rungBlock = $ch8.Substring($idxRung, $idxRungEnd - $idxRung)
        $newRungBlock = $rungBlock.Replace('fill="#cbd5e1"', 'fill="#f1f5f9" font-weight="500"')
        $ch8 = $ch8.Substring(0, $idxRung) + $newRungBlock + $ch8.Substring($idxRungEnd)
        Write-Host "Refined Diagram 8.6 Pearl's ladder contrast!"
    }
}

[System.IO.File]::WriteAllText('chapter_8.html', $ch8, [System.Text.Encoding]::UTF8)
Write-Host "Step 4 applied successfully: all diagrams upgraded!"
