$c = [System.IO.File]::ReadAllText("chapter_3.html.bak", [System.Text.Encoding]::UTF8)

$anchors = @(
    "modalSectionName.textContent",
    "<!-- 2. Step-by-Step Numerical Walkthrough: 12 Leaves from Lesson -->",
    "<!-- 2. Move Ordering Impact -->",
    "<!-- 3. Resource-Limited Search and Real World Engineering -->",
    "<!-- Horizon Effect & Quiescence Search -->",
    "<!-- Live Simulation 3.5 Embed Container -->"
)

foreach ($a in $anchors) {
    $idx = $c.IndexOf($a)
    Write-Host ("Anchor '{0}': index {1}" -f $a, $idx)
}
