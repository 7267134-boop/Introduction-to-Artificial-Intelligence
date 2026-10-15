$workspace = "c:\Users\72671\Desktop\מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\סיכום"

$report = @()

1..11 | ForEach-Object {
    $chNum = $_
    $file = Join-Path $workspace "chapter_$chNum.html"
    if (Test-Path $file) {
        $content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
        
        $titleMatch = [regex]::Match($content, "<title>(.*?)</title>")
        $title = if ($titleMatch.Success) { $titleMatch.Groups[1].Value.Trim() } else { "Chapter $chNum" }
        
        $report += "=================================================="
        $report += "CHAPTER $chNum : $title"
        $report += "=================================================="
        
        # Sidebar tabs
        $matches = [regex]::Matches($content, '<button[^>]*onclick="showTab\(''([^'']+)''\)"[^>]*>[\s\S]*?<span>([\s\S]*?)</span>')
        foreach ($m in $matches) {
            $tabId = $m.Groups[1].Value
            $tabLabel = [regex]::Replace($m.Groups[2].Value, '<[^>]+>', '').Trim()
            $report += "  [$tabId] $tabLabel"
        }
        
        # Simulations
        $simMatches = [regex]::Matches($content, 'src="simulations/(sim_[^"]+\.js)"')
        $sims = @()
        foreach ($sm in $simMatches) { $sims += $sm.Groups[1].Value }
        if ($sims.Count -gt 0) {
            $report += "  Simulations: " + ($sims -join ", ")
        }
        $report += ""
    }
}

[System.IO.File]::WriteAllLines((Join-Path $workspace "scratch\all_11_chapters_tabs.txt"), $report, [System.Text.Encoding]::UTF8)
Write-Host "Done! Saved to scratch\all_11_chapters_tabs.txt"
