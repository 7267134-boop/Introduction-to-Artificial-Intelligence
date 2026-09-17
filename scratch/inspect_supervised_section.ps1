$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)

$idx1 = $t6.IndexOf("<!-- Root Category: Supervised Learning -->")
$idx2 = $t6.IndexOf("<!-- Formula Cheat-Sheet Section")

Write-Host $t6.Substring($idx1, $idx2 - $idx1)
