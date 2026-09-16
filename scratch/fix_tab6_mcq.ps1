$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Read scratch/ch7_add_q6.html
$q6 = [System.IO.File]::ReadAllText('scratch/ch7_add_q6.html', [System.Text.Encoding]::UTF8)
$splitMarker = "<!-- Additional MCQs"
$parts = $q6.Split(@($splitMarker), [System.StringSplitOptions]::None)
$mcq6Add = $splitMarker + $parts[1]

$mcq6Id = 'id="repo-mcq-tab-6"'
$idx = $c7.IndexOf($mcq6Id)
if ($idx -gt 0) {
    # Check if 6.6 already present in repo-mcq-tab-6
    $tail = $c7.Substring($idx)
    if (-not $tail.Contains('mcq-6-6')) {
        # Find closing tag of questions-repo
        $repoClose = '</div><!-- /questions-repo -->'
        $repoCloseIdx = $c7.IndexOf($repoClose, $idx)
        if ($repoCloseIdx -gt 0) {
            # Find the last </div> before $repoCloseIdx
            $lastDivIdx = $c7.LastIndexOf('</div>', $repoCloseIdx - 1)
            if ($lastDivIdx -gt $idx) {
                # Insert before $lastDivIdx
                $c7 = $c7.Insert($lastDivIdx, "`n$mcq6Add`n")
                $utf8NoBom = [System.Text.UTF8Encoding]::new($false)
                [System.IO.File]::WriteAllText('chapter_7.html', $c7, $utf8NoBom)
                Write-Host "MCQs 6.6 to 6.10 injected successfully into repo-mcq-tab-6!"
            }
        }
    } else {
        Write-Host "mcq-6-6 already in repo-mcq-tab-6!"
    }
}
