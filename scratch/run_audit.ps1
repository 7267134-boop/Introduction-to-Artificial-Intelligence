$chapters = 1,2,3,4,5,7,8,9,10,11
$out = @()
foreach ($c in $chapters) {
    $f = "chapter_$c.html"
    if (-not (Test-Path $f)) { continue }
    $txt = [System.IO.File]::ReadAllText((Resolve-Path $f).Path, [System.Text.Encoding]::UTF8)
    $lines = ($txt -split "`n").Count
    $sims = ([regex]::Matches($txt, 'src="simulations/sim_[^"]+"')).Count
    $tabs = ([regex]::Matches($txt, '<section\s+id="tab-[^"]+"\s+class="[^"]*tab-content')).Count
    $qBtns = ([regex]::Matches($txt, 'showQuestions\(')).Count
    $hasModal = $txt.Contains('id="questions-modal"')
    $hasRepo = $txt.Contains('id="questions-repo"')
    $hasIsoOpen = $txt.Contains('.open-questions-list > details')
    $hasIsoMcq = $txt.Contains('.mcq-questions-list > .q-item-box')
    $mermaid = ([regex]::Matches($txt, 'class="mermaid"')).Count
    $theme = $txt.Contains('theme-manager.js')
    $sideToggle = $txt.Contains('id="sidebar-toggle-btn"')
    
    $repoIdx = $txt.IndexOf('id="questions-repo"')
    $repoTxt = if ($repoIdx -ge 0) { $txt.Substring($repoIdx) } else { "" }
    $qTabs = ([regex]::Matches($repoTxt, 'id="questions-tab-[^"]+"')).Count
    $openDetails = ([regex]::Matches($repoTxt, '<details')).Count
    $mcqBoxes = ([regex]::Matches($repoTxt, 'class="[^"]*q-item-box')).Count

    $out += [PSCustomObject]@{
        Ch = $c
        Lines = $lines
        SizeKB = [math]::Round((Get-Item $f).Length / 1KB, 1)
        Tabs = $tabs
        Sims = $sims
        QBtns = $qBtns
        Modal = $hasModal
        Repo = $hasRepo
        QTabs = $qTabs
        OpenQ = $openDetails
        MCQQ = $mcqBoxes
        IsoOpen = $hasIsoOpen
        IsoMCQ = $hasIsoMcq
        Mermaid = $mermaid
        Theme = $theme
        Toggle = $sideToggle
    }
}
$out | Format-Table -AutoSize | Out-String | Write-Host
