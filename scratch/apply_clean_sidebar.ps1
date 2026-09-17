# Pure ASCII script to apply clean sidebar and MCQ feedback
$ErrorActionPreference = 'Stop'
$ch7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$cleanNav = [System.IO.File]::ReadAllText('scratch/clean_ch7_sidebar.html', [System.Text.Encoding]::UTF8)

# 1. Replace sidebar
$startMarker = '<!-- Navigation Links List -->'
$endMarker = '<div class="relative z-10 p-2.5 border-t border-amber-200/70 bg-white/50 backdrop-blur-md space-y-1.5 mt-auto">'

$idxStart = $ch7.IndexOf($startMarker)
$idxEnd = $ch7.IndexOf($endMarker)

if ($idxStart -ge 0 -and $idxEnd -gt $idxStart) {
    $ch7 = $ch7.Substring(0, $idxStart) + $cleanNav + "`r`n`r`n        " + $ch7.Substring($idxEnd)
    Write-Host "Sidebar replaced cleanly."
} else {
    Write-Error "Markers not found! idxStart=$idxStart, idxEnd=$idxEnd"
}

# 2. Replace MCQ feedback using Regex
$patternCorrect = "(badge\.className\s*=\s*'text-emerald-600 font-bold mr-2 badge-feedback';\s*badge\.textContent\s*=\s*)'.*?';"
$subCorrect = "`$1'\u2713 \u05EA\u05E9\u05D5\u05D1\u05D4 \u05E0\u05DB\u05D5\u05E0\u05D4!';"
$ch7 = [System.Text.RegularExpressions.Regex]::Replace($ch7, $patternCorrect, $subCorrect)

$patternWrong = "(badge\.className\s*=\s*'text-rose-600 font-bold mr-2 badge-feedback';\s*badge\.textContent\s*=\s*)'.*?';"
$subWrong = "`$1'\u2717 \u05E9\u05D2\u05D5\u05D9 (\u05E0\u05E1\u05D5 \u05E9\u05D5\u05D1)';"
$ch7 = [System.Text.RegularExpressions.Regex]::Replace($ch7, $patternWrong, $subWrong)

[System.IO.File]::WriteAllText('chapter_7.html', $ch7, [System.Text.Encoding]::UTF8)
Write-Host "chapter_7.html updated successfully."
