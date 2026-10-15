$file = ".\chapter_6.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

$snip2 = [System.IO.File]::ReadAllText(".\scratch\snippet_6_tab2.html", [System.Text.Encoding]::UTF8)
$snipHerbrand = [System.IO.File]::ReadAllText(".\scratch\snippet_6_tab5_herbrand.html", [System.Text.Encoding]::UTF8)
$snipUnify = [System.IO.File]::ReadAllText(".\scratch\snippet_6_tab5_unify.html", [System.Text.Encoding]::UTF8)

# 1. Tab 2: Insert Section 3
$t1 = "                <!-- Section 3: Horn Clauses & Forward/Backward Chaining -->"
$i1 = $c.IndexOf($t1)
if ($i1 -lt 0) { throw "t1 not found" }

$c = $c.Substring(0, $i1) + $snip2 + "`r`n" + $c.Substring($i1)

# Renumber Horn clauses to 4 and Simulation 6.2 to 5
$idxHornComment = $c.IndexOf("<!-- Section 3: Horn Clauses", $i1 + $snip2.Length)
if ($idxHornComment -ge 0) {
    $c = $c.Substring(0, $idxHornComment) + "<!-- Section 4: Horn Clauses" + $c.Substring($idxHornComment + 28)
}

$idxHornTitle = $c.IndexOf("3. ", $i1 + $snip2.Length)
if ($idxHornTitle -ge 0) {
    $c = $c.Substring(0, $idxHornTitle) + "4. " + $c.Substring($idxHornTitle + 3)
}

$idxSimComment = $c.IndexOf("<!-- Section 4: Interactive Simulation 6.2", $i1 + $snip2.Length)
if ($idxSimComment -ge 0) {
    $c = $c.Substring(0, $idxSimComment) + "<!-- Section 5: Interactive Simulation 6.2" + $c.Substring($idxSimComment + 42)
}

$idxSimTitle = $c.IndexOf("4. ", $idxHornTitle + 10)
if ($idxSimTitle -ge 0) {
    $c = $c.Substring(0, $idxSimTitle) + "5. " + $c.Substring($idxSimTitle + 3)
}

# 2. Tab 5: Herbrand & Semi-Decidability
$tH1 = "                    <!-- Herbrand Theorem -->"
$iH1 = $c.IndexOf($tH1)
if ($iH1 -lt 0) { throw "tH1 not found" }

$tH2 = "                <!-- Section 2: Unification (MGU) & Occurs Check -->"
$iH2 = $c.IndexOf($tH2)
if ($iH2 -lt 0) { throw "tH2 not found" }

$c = $c.Substring(0, $iH1) + $snipHerbrand + "`r`n" + $c.Substring($iH2)

# 3. Tab 5: UNIFY Pseudocode & Occurs Check
$tU = "                    <!-- Unification Examples Table -->"
$iU = $c.IndexOf($tU)
if ($iU -lt 0) { throw "tU not found" }

$c = $c.Substring(0, $iU) + $snipUnify + "`r`n" + $c.Substring($iU)

[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Done apply_6 successfully!"
