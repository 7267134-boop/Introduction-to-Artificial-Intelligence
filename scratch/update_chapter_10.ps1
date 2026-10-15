$ch10Path = ".\chapter_10.html"
$content = [System.IO.File]::ReadAllText($ch10Path, [System.Text.Encoding]::UTF8)

# 1. Insert snippet 10 tab 4 (Item 7.1)
$snipTab4 = [System.IO.File]::ReadAllText(".\scratch\snippet_10_tab4_mdp.html", [System.Text.Encoding]::UTF8)
$anchorTab4 = "<!-- Instructional Box for Simulation 10.4 -->"
$idxTab4 = $content.IndexOf($anchorTab4)

if ($idxTab4 -lt 0) {
    Write-Error "Anchor tab 4 not found!"
    exit 1
}

$content = $content.Substring(0, $idxTab4) + $snipTab4 + "`r`n`r`n                " + $content.Substring($idxTab4)
Write-Host "Inserted Item 7.1 into tab-4 successfully."

# 2. Insert snippet 10 tab 5 (Item 7.2)
$snipTab5 = [System.IO.File]::ReadAllText(".\scratch\snippet_10_tab5_planning.html", [System.Text.Encoding]::UTF8)
$anchorTab5 = "<!-- 4. Instructional Box for Simulation 10.5 -->"
$idxTab5 = $content.IndexOf($anchorTab5)

if ($idxTab5 -lt 0) {
    Write-Error "Anchor tab 5 not found!"
    exit 1
}

$replacementTab5 = $snipTab5 + "`r`n`r`n                <!-- 5. Instructional Box for Simulation 10.5 -->"
$content = $content.Substring(0, $idxTab5) + $replacementTab5 + $content.Substring($idxTab5 + $anchorTab5.Length)
Write-Host "Inserted Item 7.2 into tab-5 successfully."

# Save updated chapter_10.html
[System.IO.File]::WriteAllText($ch10Path, $content, [System.Text.Encoding]::UTF8)
Write-Host "Updated chapter_10.html saved successfully."
