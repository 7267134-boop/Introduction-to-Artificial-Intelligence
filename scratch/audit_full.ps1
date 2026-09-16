$chapters = 1, 2, 3, 4, 5, 7, 8, 9, 10, 11
$results = @()

foreach ($ch in $chapters) {
    $f = "chapter_$ch.html"
    if (-not (Test-Path $f)) { continue }
    $rawBytes = [System.IO.File]::ReadAllBytes((Resolve-Path $f).Path)
    $txt = [System.Text.Encoding]::UTF8.GetString($rawBytes)
    $lines = ($txt -split "`n").Count

    $hasTheme = $txt.Contains("theme-manager.js")
    $hasMath = $txt.ToLower().Contains("mathjax")
    $hasToggle = $txt.Contains('id="sidebar-toggle-btn"')
    $hasModal = $txt.Contains('id="questions-modal"')
    $hasRepo = $txt.Contains('id="questions-repo"')
    $hasIsoOpen = $txt.Contains('.open-questions-list > details')
    $hasIsoMcq = $txt.Contains('.mcq-questions-list > .q-item-box')

    $tabCount = ([regex]::Matches($txt, '<section\s+id="tab-')).Count
    $qBtnCount = ([regex]::Matches($txt, 'showQuestions\(')).Count
    $simCount = ([regex]::Matches($txt, 'src="simulations/sim_')).Count

    $repoStart = $txt.IndexOf('id="questions-repo"')
    $repoText = if ($repoStart -ge 0) { $txt.Substring($repoStart) } else { "" }
    
    $openCount = ([regex]::Matches($repoText, '<details')).Count
    $mcqCount = ([regex]::Matches($repoText, 'class="[^"]*q-item-box')).Count
    $mcqClicks = ([regex]::Matches($repoText, 'handleOptionClick\(')).Count
    
    $qTabsMatches = [regex]::Matches($repoText, 'id="(questions-tab-[^"]+|repo-(?:open|mcq)-tab-[^"]+)"')
    $qTabIds = @()
    foreach ($m in $qTabsMatches) { $qTabIds += $m.Groups[1].Value }

    $results += [PSCustomObject]@{
        Ch = $ch
        Lines = $lines
        SizeKB = [math]::Round($rawBytes.Length / 1KB, 1)
        Theme = $hasTheme
        Toggle = $hasToggle
        Tabs = $tabCount
        QBtns = $qBtnCount
        Sims = $simCount
        Modal = $hasModal
        Repo = $hasRepo
        IsoOpen = $hasIsoOpen
        IsoMcq = $hasIsoMcq
        OpenQ = $openCount
        MCQ = $mcqCount
        Clicks = $mcqClicks
        QTabIDs = ($qTabIds -join ",")
    }
}

$results | ConvertTo-Json | Out-File -FilePath "scratch/audit_out.json" -Encoding ASCII
Write-Host "AUDIT_FINISHED"
