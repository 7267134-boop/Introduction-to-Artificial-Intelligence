$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)

$idx1 = $t6.IndexOf("<!-- Root Category: Supervised Learning -->")
$idx2 = $t6.IndexOf("<!-- Formula Cheat-Sheet Section")

Write-Host "Leftover block length: $($idx2 - $idx1)"
$leftover = $t6.Substring($idx1, $idx2 - $idx1)

# Remove this leftover block
$newT6 = $t6.Substring(0, $idx1) + $t6.Substring($idx2)

[System.IO.File]::WriteAllText("$PSScriptRoot\ch11_tab6_expanded.html", $newT6, [System.Text.Encoding]::UTF8)

# Check new div balance
$opens = [regex]::Matches($newT6, '<div(\s|>)').Count
$closes = [regex]::Matches($newT6, '</div>').Count
Write-Host "New Tab6 Expanded Divs: Opens=$opens, Closes=$closes, Diff=$($opens - $closes)"
