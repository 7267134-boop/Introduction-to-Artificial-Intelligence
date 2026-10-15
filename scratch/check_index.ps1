$file = "index.html"
$lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
$mojibake = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '[\u0080-\u009F]') {
        $mojibake++
    }
}
Write-Host "index.html mojibake lines: $mojibake"

$nirPattern = [char]0x05E0 + [char]0x05D9 + [char]0x05E8 + '\s+' + [char]0x05D0 + [char]0x05D3 + [char]0x05E8
$dvirPattern = [char]0x05D3 + [char]0x05D1 + [char]0x05D9 + [char]0x05E8
$ayeletPattern = [char]0x05D0 + [char]0x05D9 + [char]0x05D9 + [char]0x05DC + [char]0x05EA

$authors = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match $nirPattern -or $lines[$i] -match $dvirPattern -or $lines[$i] -match $ayeletPattern) {
        Write-Host ("index.html author mention Line {0}: {1}" -f ($i + 1), $lines[$i].Trim())
        $authors++
    }
}
Write-Host "index.html author mentions: $authors"

powershell -ExecutionPolicy Bypass -File .\scratch\check_tags.ps1 index.html
