$file = ".\chapter_7.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

$snipFred = [System.IO.File]::ReadAllText(".\scratch\snippet_7_tab4_fred.html", [System.Text.Encoding]::UTF8)
$snipDvir = [System.IO.File]::ReadAllText(".\scratch\snippet_7_tab5_dvir.html", [System.Text.Encoding]::UTF8)
$snipNir = [System.IO.File]::ReadAllText(".\scratch\snippet_7_tab6_nir_adar.html", [System.Text.Encoding]::UTF8)

# 1. Tab 4: Insert Fred & Sam before Simulation 7.4
$tSim74 = "                <!-- Section 4: Simulation 7.4 Container -->"
$iSim74 = $c.IndexOf($tSim74)
if ($iSim74 -lt 0) { throw "tSim74 not found" }

$c = $c.Substring(0, $iSim74) + $snipFred + "`r`n" + $c.Substring($iSim74)

# Renumber Simulation 7.4 to Section 5
$idxSim74Comment = $c.IndexOf("<!-- Section 4: Simulation 7.4 Container", $iSim74 + $snipFred.Length)
if ($idxSim74Comment -ge 0) {
    $c = $c.Substring(0, $idxSim74Comment) + "<!-- Section 5: Simulation 7.4 Container" + $c.Substring($idxSim74Comment + 40)
}
$idxSim74Title = $c.IndexOf("4. ", $iSim74 + $snipFred.Length)
if ($idxSim74Title -ge 0) {
    $c = $c.Substring(0, $idxSim74Title) + "5. " + $c.Substring($idxSim74Title + 3)
}

# 2. Tab 5: Insert Dvir before Simulation 7.5
$tSim75 = "                <!-- Section 5: Simulation 7.5 Container -->"
$iSim75 = $c.IndexOf($tSim75)
if ($iSim75 -lt 0) { throw "tSim75 not found" }

$c = $c.Substring(0, $iSim75) + $snipDvir + "`r`n" + $c.Substring($iSim75)

# Renumber Simulation 7.5 to Section 6
$idxSim75Comment = $c.IndexOf("<!-- Section 5: Simulation 7.5 Container", $iSim75 + $snipDvir.Length)
if ($idxSim75Comment -ge 0) {
    $c = $c.Substring(0, $idxSim75Comment) + "<!-- Section 6: Simulation 7.5 Container" + $c.Substring($idxSim75Comment + 40)
}
$idxSim75Title = $c.IndexOf("5. ", $iSim75 + $snipDvir.Length)
if ($idxSim75Title -ge 0) {
    $c = $c.Substring(0, $idxSim75Title) + "6. " + $c.Substring($idxSim75Title + 3)
}

# 3. Tab 6: Insert Nir Adar 7.1.6 before Glossary
$tGlossary = "                <!-- Section 3: Comprehensive Hebrew-English Glossary -->"
$iGlossary = $c.IndexOf($tGlossary)
if ($iGlossary -lt 0) { throw "tGlossary not found" }

$c = $c.Substring(0, $iGlossary) + $snipNir + "`r`n" + $c.Substring($iGlossary)

# Renumber Glossary to 4
$idxGlossaryComment = $c.IndexOf("<!-- Section 3: Comprehensive", $iGlossary + $snipNir.Length)
if ($idxGlossaryComment -ge 0) {
    $c = $c.Substring(0, $idxGlossaryComment) + "<!-- Section 4: Comprehensive" + $c.Substring($idxGlossaryComment + 29)
}
$idxGlossaryTitle = $c.IndexOf("3. ", $iGlossary + $snipNir.Length)
if ($idxGlossaryTitle -ge 0) {
    $c = $c.Substring(0, $idxGlossaryTitle) + "4. " + $c.Substring($idxGlossaryTitle + 3)
}

# Renumber Bridge to 5
$idxBridgeComment = $c.IndexOf("<!-- Section 4: Bridge to Chapter 8", $iGlossary + $snipNir.Length)
if ($idxBridgeComment -ge 0) {
    $c = $c.Substring(0, $idxBridgeComment) + "<!-- Section 5: Bridge to Chapter 8" + $c.Substring($idxBridgeComment + 35)
}

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Done apply_7 successfully!"
