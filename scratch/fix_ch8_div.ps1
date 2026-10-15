$file = ".\chapter_8.html"
$c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
$target = "                <!-- 2. Conditional Independence & The Magic of Bayes' Rule -->"
$idx = $c.IndexOf($target)
if ($idx -lt 0) { throw "target not found" }
$c = $c.Substring(0, $idx) + "                </div>`r`n`r`n" + $c.Substring($idx)
[System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
Write-Host "Fixed unclosed div in chapter_8.html successfully!"
