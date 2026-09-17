$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)

# Check the sections in the rest of t6
$sections = @(
    "<!-- Root Category: Supervised Learning -->",
    "<!-- Formula Cheat-Sheet Section",
    "<!-- Algorithm Comparison Matrix -->",
    "<!-- 10 Critical Exam Traps & Pitfalls -->",
    "<!-- Professional Glossary -->",
    "<!-- Pedagogical Bridge to Next Horizons -->"
)

for ($i = 0; $i -lt $sections.Count; $i++) {
    $sName = $sections[$i]
    $idx1 = $t6.IndexOf($sName)
    $idx2 = if ($i -lt $sections.Count - 1) { $t6.IndexOf($sections[$i+1]) } else { $t6.Length }
    
    $sub = $t6.Substring($idx1, $idx2 - $idx1)
    $opens = [regex]::Matches($sub, '<div(\s|>)').Count
    $closes = [regex]::Matches($sub, '</div>').Count
    Write-Host "$sName : Opens=$opens, Closes=$closes, Diff=$($opens - $closes)"
}
