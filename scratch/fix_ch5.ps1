$ErrorActionPreference = "Stop"

$base = [System.IO.File]::ReadAllText("chapter_5.html.bak", [System.Text.Encoding]::UTF8)
$snippet = [System.IO.File]::ReadAllText("scratch\clean_ch5_snippet.html", [System.Text.Encoding]::UTF8)

$anchor = "<!-- Embedded Interactive Simulation 5.5 -->"
$idx = $base.IndexOf($anchor)
if ($idx -lt 0) { throw "anchor not found in chapter_5.html.bak!" }

$merged = $base.Substring(0, $idx) + $snippet + "`n" + $base.Substring($idx)
[System.IO.File]::WriteAllText("chapter_5.html", $merged, [System.Text.Encoding]::UTF8)
Write-Host "Injected clean Case Study 3 into chapter_5.html successfully!"

# Check tags
powershell -ExecutionPolicy Bypass -File .\scratch\check_tags.ps1 chapter_5.html

# Check mojibake
$lines = [System.IO.File]::ReadAllLines("chapter_5.html", [System.Text.Encoding]::UTF8)
$mojibakeCount = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '[\u0080-\u009F]') {
        $mojibakeCount++
    }
}
Write-Host "Chapter 5 mojibake lines: $mojibakeCount"
