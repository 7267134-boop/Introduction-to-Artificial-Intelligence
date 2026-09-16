$txt = [System.IO.File]::ReadAllText("index.html", [System.Text.Encoding]::UTF8)
$divOpen = ([regex]::Matches($txt, '<div\b')).Count
$divClose = ([regex]::Matches($txt, '</div>')).Count
$svgOpen = ([regex]::Matches($txt, '<svg\b')).Count
$svgClose = ([regex]::Matches($txt, '</svg>')).Count
$aOpen = ([regex]::Matches($txt, '<a\b')).Count
$aClose = ([regex]::Matches($txt, '</a>')).Count
$btnOpen = ([regex]::Matches($txt, '<button\b')).Count
$btnClose = ([regex]::Matches($txt, '</button>')).Count

Write-Host "div:  $divOpen open, $divClose close"
Write-Host "svg:  $svgOpen open, $svgClose close"
Write-Host "a:    $aOpen open, $aClose close"
Write-Host "btn:  $btnOpen open, $btnClose close"
