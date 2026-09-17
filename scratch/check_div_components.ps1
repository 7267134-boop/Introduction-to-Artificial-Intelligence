$boxes = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_boxes.html", [System.Text.Encoding]::UTF8)
$svgs = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_svgs.html", [System.Text.Encoding]::UTF8)
$t6 = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_tab6_expanded.html", [System.Text.Encoding]::UTF8)
$repo = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_repo_tab6.html", [System.Text.Encoding]::UTF8)

function Check-Divs($name, $str) {
    $opens = [regex]::Matches($str, '<div(\s|>)').Count
    $closes = [regex]::Matches($str, '</div>').Count
    Write-Host "$name : Opens=$opens, Closes=$closes, Diff=$($opens - $closes)"
}

Check-Divs "Boxes" $boxes
Check-Divs "SVGs" $svgs
Check-Divs "Tab6 Expanded" $t6
Check-Divs "Repo" $repo
