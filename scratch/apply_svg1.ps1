# Pure ASCII script to relocate and update Diagram 7.1
$ErrorActionPreference = 'Stop'
$ch7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$newSvg = [System.IO.File]::ReadAllText('scratch/ch7_svg1_new.html', [System.Text.Encoding]::UTF8)

# 1. Remove old #ch7-svg-tab1 from pre-banner location
$oldPattern = '(?s)<div id="ch7-svg-tab1".*?</div>\s*</div>\s*</div>'
$m = [regex]::Match($ch7, $oldPattern)
if ($m.Success) {
    $ch7 = $ch7.Remove($m.Index, $m.Length)
    Write-Host "Old ch7-svg-tab1 removed."
} else {
    Write-Error "Could not find old ch7-svg-tab1 pattern!"
}

# 2. Insert new SVG in Section 4 before the conclusion box
$targetMarker = '<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-[#fffdfa] to-orange-50/60 text-stone-900 border border-amber-200/90 text-xs md:text-sm flex items-center justify-between shadow-xs">'
$pos = $ch7.IndexOf($targetMarker)
if ($pos -gt 0) {
    $ch7 = $ch7.Insert($pos, $newSvg + "`r`n`r`n                    ")
    [System.IO.File]::WriteAllText('chapter_7.html', $ch7, [System.Text.Encoding]::UTF8)
    Write-Host "SUCCESS: New SVG 7.1 inserted into Section 4."
} else {
    Write-Error "Could not find targetMarker for Section 4 in Tab 7.1!"
}
