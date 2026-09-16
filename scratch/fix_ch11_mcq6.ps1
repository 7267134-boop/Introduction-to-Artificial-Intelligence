# Pure ASCII script to inject Tab 6 MCQs into chapter_11.html
$ErrorActionPreference = 'Stop'
$c11 = [System.IO.File]::ReadAllText('chapter_11.html', [System.Text.Encoding]::UTF8)

$addPath = "scratch/ch11_add_q6.html"
$addText = [System.IO.File]::ReadAllText($addPath, [System.Text.Encoding]::UTF8)
$splitMarker = "<!-- Additional MCQs"
$parts = $addText.Split(@($splitMarker), [System.StringSplitOptions]::None)
$mcqAdd = ($splitMarker + $parts[1]).Trim()

$mcqIdx = $c11.IndexOf('id="repo-mcq-tab-6"')
$nextDivider = $c11.IndexOf('<!-- External Simulations Scripts -->', $mcqIdx)

if ($mcqIdx -gt 0 -and $nextDivider -gt $mcqIdx) {
    if (-not $c11.Contains('q6_6')) {
        $lastDiv = $c11.LastIndexOf('</div>', $nextDivider)
        $secondLastDiv = $c11.LastIndexOf('</div>', $lastDiv - 1)
        $thirdLastDiv = $c11.LastIndexOf('</div>', $secondLastDiv - 1)

        $c11 = $c11.Insert($thirdLastDiv, "`n$mcqAdd`n")
        $utf8NoBom = [System.Text.UTF8Encoding]::new($false)
        [System.IO.File]::WriteAllText('chapter_11.html', $c11, $utf8NoBom)
        Write-Host "Tab 6 MCQs successfully injected!"
    } else {
        Write-Host "Tab 6 MCQs already present."
    }
} else {
    Write-Error "Could not find repo-mcq-tab-6 or nextDivider!"
}
