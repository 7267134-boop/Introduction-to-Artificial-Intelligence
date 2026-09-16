$chapters = 1, 2, 3, 4, 5, 7, 8, 9, 10, 11
$out = @()

foreach ($c in $chapters) {
    $f = "chapter_$c.html"
    $txt = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

    # Sidebar bottom chapter links
    $bottomMatch = [regex]::Match($txt, '<aside[\s\S]*?<\/aside>')
    $bottomLinks = @()
    if ($bottomMatch.Success) {
        $links = [regex]::Matches($bottomMatch.Value, '<a\s+href="([^"]+)"')
        foreach ($l in $links) {
            $bottomLinks += $l.Groups[1].Value
        }
    }

    # Sidebar toggle button
    $hasToggleBtn = $txt.Contains('id="sidebar-toggle-btn"')

    # In-tab buttons inside <section class="tab-content">
    $tabSections = [regex]::Matches($txt, '<section\s+id="([^"]+)"\s+class="([^"]*tab-content[^"]*)"[\s\S]*?<\/section>')
    $tabNavSummary = @()
    foreach ($ts in $tabSections) {
        $tId = $ts.Groups[1].Value
        $tBody = $ts.Value
        
        $showTabMatches = [regex]::Matches($tBody, 'showTab\(''tab-[^'']+\''\)')
        $tabNavSummary += "$tId(NavCalls:$($showTabMatches.Count))"
    }

    $out += [PSCustomObject]@{
        Ch = $c
        SidebarBottomLinks = ($bottomLinks -join ", ")
        ToggleBtn = $hasToggleBtn
        TabSectionsCount = $tabSections.Count
        InTabNav = ($tabNavSummary -join "; ")
    }
}

$out | Format-List | Out-String | Write-Host
