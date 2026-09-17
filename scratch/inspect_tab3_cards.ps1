$c = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_11.html", [System.Text.Encoding]::UTF8)

# Inspect around 110000 - 114000
$sub = $c.Substring(108000, 5000)
Write-Host $sub
