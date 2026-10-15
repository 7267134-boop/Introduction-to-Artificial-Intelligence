# Apply Chapter 3 Additions (Minimax Theorem, Move Ordering math/heuristics, Horizon Effect/Quiescence, 31-Leaf Alpha-Beta Tree)
$ErrorActionPreference = "Stop"

$file = "chapter_3.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# 1. Verify file contains target anchors
if (-not $c.Contains("<!-- 2. Step-by-Step Numerical Walkthrough: 12 Leaves from Lesson -->")) {
    throw "Anchor 1 not found in chapter_3.html!"
}
if (-not $c.Contains("<!-- 2. Move Ordering Impact -->")) {
    throw "Anchor 2 not found in chapter_3.html!"
}
if (-not $c.Contains("<!-- Horizon Effect & Quiescence Search -->")) {
    throw "Anchor 3 not found in chapter_3.html!"
}
if (-not $c.Contains("<!-- Live Simulation 3.5 Embed Container -->")) {
    throw "Anchor 4 not found in chapter_3.html!"
}

Write-Host "All 4 anchors found successfully in chapter_3.html!"
