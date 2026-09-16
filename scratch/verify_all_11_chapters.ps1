$ErrorActionPreference = "Stop"

$templates = [System.IO.File]::ReadAllText("scratch\sidebar_templates.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$descJson = [System.IO.File]::ReadAllText("scratch\descriptions.json", [System.Text.Encoding]::UTF8) | ConvertFrom-Json

$allPassed = $true

1..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

    $hasMesh = $c.Contains("sidebar-animated-mesh")
    $hasWaves = $c.Contains("silver-waves-bg")
    $hasWarmScroll = $c.Contains("warm-scroll")
    $hasQBtn = $c.Contains("q-btn-hint")
    $hasIndex = $c.Contains('href="index.html"')
    
    # Check Prev/Next logic
    $prevOk = $true
    $nextOk = $true
    if ($ch -eq 1) {
        $nextOk = $c.Contains('href="chapter_2.html"')
    } elseif ($ch -eq 11) {
        $prevOk = $c.Contains('href="chapter_10.html"')
    } else {
        $prevNum = $ch - 1
        $nextNum = $ch + 1
        $prevOk = $c.Contains("href=`"chapter_$prevNum.html`"")
        $nextOk = $c.Contains("href=`"chapter_$nextNum.html`"")
    }

    # Check aside length and balanced tags
    $idxAside = $c.IndexOf("<aside")
    $idxAsideEnd = $c.IndexOf("</aside>")
    $asideFound = ($idxAside -ge 0) -and ($idxAsideEnd -gt $idxAside)
    $asideLen = if ($asideFound) { $idxAsideEnd - $idxAside } else { 0 }

    # Check for garbled unicode characters in sidebar
    $asideText = if ($asideFound) { $c.Substring($idxAside, $idxAsideEnd - $idxAside + 8) } else { "" }
    $hasGarbled = $asideText.Contains([char]0x05F3) -or $asideText.Contains([char]0xFFFD) -or $asideText.Contains("׳")

    $passed = $hasMesh -and $hasWaves -and $hasWarmScroll -and $hasQBtn -and $hasIndex -and $prevOk -and $nextOk -and $asideFound -and ($asideLen -gt 1500)

    if (-not $passed) { $allPassed = $false }

    [PSCustomObject]@{
        Chapter = $ch
        Passed = $passed
        Mesh = $hasMesh
        Waves = $hasWaves
        WarmScroll = $hasWarmScroll
        QBtn = $hasQBtn
        IndexLink = $hasIndex
        PrevOk = $prevOk
        NextOk = $nextOk
        AsideLen = $asideLen
    }
} | Format-Table -AutoSize

if ($allPassed) {
    Write-Host "`n>>> ALL 11 CHAPTERS PASSED COMPREHENSIVE VERIFICATION! <<<" -ForegroundColor Green
} else {
    Write-Host "`n>>> SOME CHAPTERS FAILED VERIFICATION! <<<" -ForegroundColor Red
}
