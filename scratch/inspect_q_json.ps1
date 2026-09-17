$jsonText = [System.IO.File]::ReadAllText("$PSScriptRoot\ch11_q_replacements.json", [System.Text.Encoding]::UTF8)
Write-Host "Raw JSON length: $($jsonText.Length)"
Write-Host "First 300 chars of JSON:"
Write-Host $jsonText.Substring(0, 300)
