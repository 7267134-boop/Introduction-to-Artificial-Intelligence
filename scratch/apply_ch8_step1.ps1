$ErrorActionPreference = 'Stop'

$ch8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)
$tab7Btn = [System.IO.File]::ReadAllText('scratch/ch8_sidebar_tab7_btn.html', [System.Text.Encoding]::UTF8)

# 1. Replace Quick Cheat-Sheet Card in sidebar
$searchCardStart = '<!-- Quick Cheat-Sheet Card -->'
$searchCardEnd = '</div>' # the closing div of pt-3

$idxCardStart = $ch8.IndexOf($searchCardStart)
if ($idxCardStart -lt 0) { throw "Quick Cheat-Sheet Card not found!" }

# Find the next </div> after the card start that closes pt-3
$idxPt3End = $ch8.IndexOf('</div>' + "`r`n`r`n        </div>`r`n`r`n        <div class=""relative z-10 p-2.5", $idxCardStart)
if ($idxPt3End -lt 0) {
    # try unix line endings
    $idxPt3End = $ch8.IndexOf("</div>\n\n        </div>\n\n        <div class=""relative z-10 p-2.5", $idxCardStart)
}
if ($idxPt3End -lt 0) {
    # Find closing div of pt-3 by counting or finding the footer
    $idxFooter = $ch8.IndexOf('<div class="relative z-10 p-2.5 border-t border-amber-200/70', $idxCardStart)
    if ($idxFooter -lt 0) { throw "Sidebar footer not found!" }
    # Look for last </div> before $idxFooter
    $idxPt3End = $ch8.LastIndexOf('</div>', $idxFooter)
}

$oldCardBlock = $ch8.Substring($idxCardStart, $idxPt3End + 6 - $idxCardStart)
Write-Host "Found old card block length: $($oldCardBlock.Length)"

$ch8 = $ch8.Substring(0, $idxCardStart) + $tab7Btn + $ch8.Substring($idxPt3End + 6)

# 2. Fix <main id="main-content" class="flex-1 overflow-y-auto mr-80 transition-all duration-300 h-full p-4 md:p-8 lg:p-12">
$searchMain = 'class="flex-1 overflow-y-auto mr-80 transition-all duration-300 h-full p-4 md:p-8 lg:p-12"'
$replaceMain = 'class="flex-1 overflow-y-auto scroll-smooth bg-slate-50 relative h-full p-4 md:p-8 lg:p-12"'

if ($ch8.IndexOf($searchMain) -lt 0) {
    throw "Target <main> tag not found!"
}

$ch8 = $ch8.Replace($searchMain, $replaceMain)

[System.IO.File]::WriteAllText('chapter_8.html', $ch8, [System.Text.Encoding]::UTF8)
Write-Host "Step 1 applied successfully: sidebar button updated and mr-80 removed!"
