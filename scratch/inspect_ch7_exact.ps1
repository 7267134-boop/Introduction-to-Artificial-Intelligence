$f = "chapter_7.html"
$txt = [System.IO.File]::ReadAllText((Resolve-Path $f).Path, [System.Text.Encoding]::UTF8)
Write-Host "File size: $($txt.Length) chars"
Write-Host "Lines: $(($txt -split "`n").Count)"
Write-Host "Has theme-manager: $($txt.Contains('theme-manager.js'))"

$sections = [regex]::Matches($txt, '<section\s+id="([^"]+)"')
foreach ($s in $sections) {
    Write-Host "Section: $($s.Groups[1].Value)"
}

$repoOpen = [regex]::Matches($txt, 'id="repo-open-([^"]+)"')
Write-Host "repo-open tabs: $(($repoOpen | ForEach-Object { $_.Groups[1].Value }) -join ', ')"

$repoMcq = [regex]::Matches($txt, 'id="repo-mcq-([^"]+)"')
Write-Host "repo-mcq tabs: $(($repoMcq | ForEach-Object { $_.Groups[1].Value }) -join ', ')"

$qTabs = [regex]::Matches($txt, 'id="questions-tab-([^"]+)"')
Write-Host "questions-tab IDs: $(($qTabs | ForEach-Object { $_.Groups[1].Value }) -join ', ')"

$welcomeBoxes = [regex]::Matches($txt, 'class="[^"]*welcome-box[^"]*"')
Write-Host "welcome-box count: $($welcomeBoxes.Count)"

$svgs = [regex]::Matches($txt, '<svg')
Write-Host "SVG count: $($svgs.Count)"

$simContainers = [regex]::Matches($txt, 'id="sim-[^"]+-container"')
Write-Host "Sim containers: $(($simContainers | ForEach-Object { $_.Value }) -join ', ')"
