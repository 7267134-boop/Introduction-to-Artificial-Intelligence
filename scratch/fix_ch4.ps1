$bakPath = ".\chapter_4.html.bak"
$ch4Path = ".\chapter_4.html"

# Load clean base
$content = [System.IO.File]::ReadAllText($bakPath, [System.Text.Encoding]::UTF8)

# Load clean snippet
$snip = [System.IO.File]::ReadAllText(".\scratch\clean_ch4_snippet.html", [System.Text.Encoding]::UTF8)

$anchor = "<!-- 3. Evolution: AC-3 -> AC-4 -> AC-2001 -->"
$idx = $content.IndexOf($anchor)

if ($idx -lt 0) {
    Write-Error "Anchor in chapter 4 not found!"
    exit 1
}

$newContent = $content.Substring(0, $idx) + $snip + "`r`n`r`n                    " + $content.Substring($idx)
[System.IO.File]::WriteAllText($ch4Path, $newContent, [System.Text.Encoding]::UTF8)
Write-Host "chapter_4.html fixed successfully with clean UTF-8."
