$ch11Path = ".\chapter_11.html"
$content = [System.IO.File]::ReadAllText($ch11Path, [System.Text.Encoding]::UTF8)

# 1. Insert snippet 11 tab 2 (Item 8.1 - 5 Challenges)
$snipTab2 = [System.IO.File]::ReadAllText(".\scratch\snippet_11_tab2_challenges.html", [System.Text.Encoding]::UTF8)
$anchorTab2 = "<!-- Simulation Container 11.2 -->"
$idxTab2 = $content.IndexOf($anchorTab2)

if ($idxTab2 -lt 0) {
    Write-Error "Anchor tab 2 not found!"
    exit 1
}

$content = $content.Substring(0, $idxTab2) + $snipTab2 + "`r`n`r`n                " + $content.Substring($idxTab2)
Write-Host "Inserted Item 8.1 into tab-2 successfully."

# 2. Insert snippet 11 tab 3 (Item 8.3 - Dairy Dessert Exam Exercise)
$snipTab3 = [System.IO.File]::ReadAllText(".\scratch\snippet_11_tab3_dairy.html", [System.Text.Encoding]::UTF8)
$anchorTab3 = "<!-- Simulation Container 11.3 -->"
$idxTab3 = $content.IndexOf($anchorTab3)

if ($idxTab3 -lt 0) {
    Write-Error "Anchor tab 3 not found!"
    exit 1
}

$content = $content.Substring(0, $idxTab3) + $snipTab3 + "`r`n`r`n                " + $content.Substring($idxTab3)
Write-Host "Inserted Item 8.3 into tab-3 successfully."

# 3. Insert snippet 11 tab 5 (Item 8.2 - IBL & IB3 Algorithm)
$snipTab5 = [System.IO.File]::ReadAllText(".\scratch\snippet_11_tab5_ibl_ib3.html", [System.Text.Encoding]::UTF8)
$anchorTab5 = "<!-- Simulation Container 11.5 -->"
$idxTab5 = $content.IndexOf($anchorTab5)

if ($idxTab5 -lt 0) {
    Write-Error "Anchor tab 5 not found!"
    exit 1
}

$content = $content.Substring(0, $idxTab5) + $snipTab5 + "`r`n`r`n                " + $content.Substring($idxTab5)
Write-Host "Inserted Item 8.2 into tab-5 successfully."

# Save updated chapter_11.html
[System.IO.File]::WriteAllText($ch11Path, $content, [System.Text.Encoding]::UTF8)
Write-Host "Updated chapter_11.html saved successfully."
