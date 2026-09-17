$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)

Write-Host "Length: $($t6.Length)"

# Let's find all comment markers or section titles
$comments = [regex]::Matches($t6, '<!--\s*(.*?)\s*-->')
foreach ($c in $comments) {
    if ($c.Groups[1].Value.Length -lt 80) {
        Write-Host "Comment: $($c.Groups[1].Value)"
    }
}
