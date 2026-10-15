$file = ".\chapter_8.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

$snipInf = [System.IO.File]::ReadAllText(".\scratch\snippet_8_tab3_inference.html", [System.Text.Encoding]::UTF8)
$snipDsep = [System.IO.File]::ReadAllText(".\scratch\snippet_8_tab4_dseparation.html", [System.Text.Encoding]::UTF8)

# 1. Tab 3: Insert exact inference before Markov Blanket
$tMB = "                    <!-- Markov Blanket Deep Dive -->"
$iMB = $c.IndexOf($tMB)
if ($iMB -lt 0) { throw "tMB not found" }

$c = $c.Substring(0, $iMB) + $snipInf + "`r`n`r`n" + $c.Substring($iMB)

# 2. Tab 4: Insert Dvir 4-step d-separation before Simulation 8.4
$tSim84 = "                <!-- Simulation 8.4 Interactive Frame -->"
$iSim84 = $c.IndexOf($tSim84)
if ($iSim84 -lt 0) { throw "tSim84 not found" }

$c = $c.Substring(0, $iSim84) + $snipDsep + "`r`n`r`n" + $c.Substring($iSim84)

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Done apply_8 successfully!"
