$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)

# Check Box 6 in t6
$box6Start = $t6.IndexOf('<div id="pedagogy-box-tab-6"')
$box6End = $t6.IndexOf('<div id="svg-diagram-tab-6"')
$box6Sub = $t6.Substring($box6Start, $box6End - $box6Start)

$opensB6 = [regex]::Matches($box6Sub, '<div(\s|>)').Count
$closesB6 = [regex]::Matches($box6Sub, '</div>').Count
Write-Host "Box 6 in t6: Opens=$opensB6, Closes=$closesB6, Diff=$($opensB6 - $closesB6)"

# Check SVG 6 in t6
$svg6Start = $t6.IndexOf('<div id="svg-diagram-tab-6"')
$svg6End = $t6.IndexOf('<!-- Root Category: Supervised Learning -->', $svg6Start)
$svg6Sub = $t6.Substring($svg6Start, $svg6End - $svg6Start)

$opensS6 = [regex]::Matches($svg6Sub, '<div(\s|>)').Count
$closesS6 = [regex]::Matches($svg6Sub, '</div>').Count
Write-Host "SVG 6 in t6: Opens=$opensS6, Closes=$closesS6, Diff=$($opensS6 - $closesS6)"

# Check rest of t6 after SVG 6
$restSub = $t6.Substring($svg6End)
$opensRest = [regex]::Matches($restSub, '<div(\s|>)').Count
$closesRest = [regex]::Matches($restSub, '</div>').Count
Write-Host "Rest of t6: Opens=$opensRest, Closes=$closesRest, Diff=$($opensRest - $closesRest)"

# Check top of t6 before Box 6
$topSub = $t6.Substring(0, $box6Start)
$opensTop = [regex]::Matches($topSub, '<div(\s|>)').Count
$closesTop = [regex]::Matches($topSub, '</div>').Count
Write-Host "Top of t6: Opens=$opensTop, Closes=$closesTop, Diff=$($opensTop - $closesTop)"
