$ch10 = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_10.html", [System.Text.Encoding]::UTF8)

$mBody = [regex]::Match($ch10, '<body[^>]*>')
Write-Host "Ch10 body: $($mBody.Value)"

$mAside = [regex]::Match($ch10, '<aside[^>]*>')
Write-Host "Ch10 aside: $($mAside.Value)"

$mMain = [regex]::Match($ch10, '<main[^>]*>')
Write-Host "Ch10 main: $($mMain.Value)"

$mNavTitles = [regex]::Matches($ch10, '<div class="nav-group-title">.*?</div>')
foreach ($nt in $mNavTitles) {
    Write-Host "Ch10 nav title: $($nt.Value)"
}
