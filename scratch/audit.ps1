$workspace = "c:\Users\72671\Desktop\מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\סיכום"
$chapters = 1, 2, 3, 4, 5, 7, 8, 9, 10, 11

$results = @()

foreach ($ch in $chapters) {
    $filePath = Join-Path $workspace "chapter_$ch.html"
    if (-not (Test-Path $filePath)) {
        continue
    }

    $rawBytes = [System.IO.File]::ReadAllBytes($filePath)
    $content = [System.Text.Encoding]::UTF8.GetString($rawBytes)
    $lines = $content -split "`r?`n"

    $titleMatch = [regex]::Match($content, "<title>(.*?)</title>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $title = if ($titleMatch.Success) { $titleMatch.Groups[1].Value.Trim() } else { "N/A" }

    $hasThemeManager = $content.Contains("theme-manager.js")
    $hasMathJax = $content.ToLower().Contains("mathjax")
    $hasSidebarToggle = $content.Contains('id="sidebar-toggle-btn"')

    # Tab matches
    $tabMatches = [regex]::Matches($content, '<section\s+id=["''](tab-[^"'']+)["'']\s+class=["''][^"'']*tab-content')
    $tabs = @()
    foreach ($tm in $tabMatches) { $tabs += $tm.Groups[1].Value }

    # Sim scripts
    $simMatches = [regex]::Matches($content, 'src=["''](simulations/sim_[^"'']+)["'']')
    $sims = @()
    foreach ($sm in $simMatches) { $sims += $sm.Groups[1].Value }

    # Question buttons in sidebar
    $qBtnMatches = [regex]::Matches($content, 'showQuestions\([^\)]+\)')
    $qBtnCount = $qBtnMatches.Count

    # Bottom chapter links in sidebar
    $linkMatches = [regex]::Matches($content, '<a\s+href=["''](chapter_[^"'']+)["''][^>]*>(.*?)</a>', [System.Text.RegularExpressions.RegexOptions]::Singleline)
    $links = @()
    foreach ($lm in $linkMatches) {
        $cleanText = [regex]::Replace($lm.Groups[2].Value, '<[^>]+>', '').Trim()
        $links += "$($lm.Groups[1].Value): $cleanText"
    }

    # Questions modal & repo
    $hasModal = $content.Contains('id="questions-modal"')
    $hasRepo = $content.Contains('id="questions-repo"')

    # Isolated selectors in showQuestions
    $hasIsolatedOpen = $content.Contains(".open-questions-list > details")
    $hasIsolatedMcq = $content.Contains(".mcq-questions-list > .q-item-box")

    # In-tab buttons: check if each tab has buttons with showTab
    $tabBtnStats = @()
    foreach ($tabId in $tabs) {
        $tabSectionMatch = [regex]::Match($content, "<section\s+id=[""']$tabId[""'].*?</section>", [System.Text.RegularExpressions.RegexOptions]::Singleline)
        if ($tabSectionMatch.Success) {
            $tb = $tabSectionMatch.Value
            $showTabCalls = [regex]::Matches($tb, 'showTab\([^\)]+\)')
            $tabBtnStats += "$tabId`: $($showTabCalls.Count) nav calls"
        } else {
            $tabBtnStats += "$tabId`: NOT CLOSED PROPERLY"
        }
    }

    # Repo breakdown
    $repoStart = $content.IndexOf('id="questions-repo"')
    $repoText = if ($repoStart -ge 0) { $content.Substring($repoStart) } else { "" }

    $qTabMatches = [regex]::Matches($repoText, 'id=["'']questions-(tab-[^"'']+)["'']')
    $qTabStats = @()
    foreach ($qtm in $qTabMatches) {
        $qtab = $qtm.Groups[1].Value
        $qTabSectionMatch = [regex]::Match($repoText, "id=[""']questions-$qtab[""'].*?(?=(?:id=[""']questions-tab-|\Z))", [System.Text.RegularExpressions.RegexOptions]::Singleline)
        if ($qTabSectionMatch.Success) {
            $qtb = $qTabSectionMatch.Value
            $openDetailsCount = [regex]::Matches($qtb, '<details').Count
            $mcqBoxCount = [regex]::Matches($qtb, 'class=["''][^"'']*q-item-box').Count
            $mcqOptionsCount = [regex]::Matches($qtb, 'handleOptionClick\(').Count
            $qTabStats += "$qtab (OpenDetails:$openDetailsCount, MCQBoxes:$mcqBoxCount, OptClicks:$mcqOptionsCount)"
        }
    }

    # Forbidden items
    $mermaidCount = [regex]::Matches($content, 'class=["'']mermaid["'']').Count
    $fastBookCount = [regex]::Matches($content, 'הספר המהיר').Count

    # Simulation containers in HTML
    $simContainers = [regex]::Matches($content, 'id=["'']sim-container-[^"'']+["'']')

    $obj = [PSCustomObject]@{
        Chapter = $ch
        Title = $title
        Lines = $lines.Count
        SizeKB = [math]::Round($rawBytes.Length / 1024, 1)
        ThemeManager = $hasThemeManager
        MathJax = $hasMathJax
        SidebarToggle = $hasSidebarToggle
        Tabs = ($tabs -join ", ")
        QBtnCount = $qBtnCount
        Links = ($links -join " | ")
        SimScripts = ($sims -join ", ")
        SimContainers = $simContainers.Count
        HasModal = $hasModal
        HasRepo = $hasRepo
        IsolatedOpen = $hasIsolatedOpen
        IsolatedMcq = $hasIsolatedMcq
        TabButtons = ($tabBtnStats -join "; ")
        QTabStats = ($qTabStats -join "; ")
        MermaidCount = $mermaidCount
    }
    $results += $obj
}

$results | ConvertTo-Json -Depth 4 | Out-File -FilePath (Join-Path $workspace "scratch\audit_results.json") -Encoding UTF8
Write-Host "Done"
