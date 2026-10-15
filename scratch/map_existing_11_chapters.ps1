$workspace = "c:\Users\72671\Desktop\מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\סיכום"
$output = @()

for ($i = 1; $i -le 11; $i++) {
    $file = Join-Path $workspace "chapter_$i.html"
    if (Test-Path $file) {
        $content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
        
        $titleMatch = [regex]::Match($content, "<title>(.*?)</title>")
        $title = if ($titleMatch.Success) { $titleMatch.Groups[1].Value } else { "Chapter $i" }
        
        $tabMatches = [regex]::Matches($content, '<button[^>]*onclick="switchTab\(''([^'']+)''\)"[^>]*>(.*?)</button>')
        $tabs = @()
        foreach ($tm in $tabMatches) {
            $tId = $tm.Groups[1].Value
            $tName = [regex]::Replace($tm.Groups[2].Value, '<[^>]+>', '').Trim()
            $tabs += "$tId: $tName"
        }
        
        $h2Matches = [regex]::Matches($content, '<h2[^>]*>(.*?)</h2>')
        $h2s = @()
        foreach ($hm in $h2Matches) {
            $hName = [regex]::Replace($hm.Groups[1].Value, '<[^>]+>', '').Trim()
            if ($hName.Length -gt 0 -and $hName -notmatch "שאלות") {
                $h2s += $hName
            }
        }
        
        $h3Matches = [regex]::Matches($content, '<h3[^>]*>(.*?)</h3>')
        $h3s = @()
        foreach ($hm in $h3Matches) {
            $hName = [regex]::Replace($hm.Groups[1].Value, '<[^>]+>', '').Trim()
            if ($hName.Length -gt 0) {
                $h3s += $hName
            }
        }
        
        $simMatches = [regex]::Matches($content, 'src="simulations/(sim_[^"]+\.js)"')
        $sims = @()
        foreach ($sm in $simMatches) {
            $sims += $sm.Groups[1].Value
        }

        $obj = [PSCustomObject]@{
            Chapter = $i
            Title = $title
            Tabs = $tabs
            H2 = $h2s
            H3Count = $h3s.Count
            H3Sample = ($h3s | Select-Object -First 10)
            Simulations = $sims
        }
        $output += $obj
    }
}

$output | ConvertTo-Json -Depth 5 | Out-File -FilePath (Join-Path $workspace "scratch\existing_chapters_map.json") -Encoding UTF8
Write-Host "Mapping completed."
