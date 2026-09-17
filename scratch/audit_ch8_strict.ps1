$ErrorActionPreference = 'Stop'

$ch8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

Write-Host "=== AUDIT CHAPTER 8 ==="

# 1. Check open and closing tags of major elements
$elements = @('main', 'aside', 'svg', 'section')
foreach ($el in $elements) {
    $openCount = ([regex]::Matches($ch8, "(?i)<$el(\s|>)")).Count
    $closeCount = ([regex]::Matches($ch8, "(?i)</$el>")).Count
    Write-Host "Tag <$el>: Open = $openCount, Close = $closeCount"
    if ($openCount -ne $closeCount) {
        Write-Warning "Mismatch in <$el>! ($openCount vs $closeCount)"
    }
}

# 2. Check tab sections and buttons
for ($i = 1; $i -le 7; $i++) {
    $tabExists = $ch8.Contains("id=""tab-$i""")
    $btnExists = $ch8.Contains("id=""btn-tab-$i""")
    $repoOpenExists = $ch8.Contains("id=""repo-open-tab-$i""")
    $repoMcqExists = $ch8.Contains("id=""repo-mcq-tab-$i""")
    
    Write-Host "Tab $($i) - Section=$tabExists, Button=$btnExists, RepoOpen=$repoOpenExists, RepoMcq=$repoMcqExists"
}

# 3. Check for mr-80
if ($ch8.Contains('mr-80')) {
    Write-Warning "mr-80 is still present in chapter_8.html!"
} else {
    Write-Host "Clean Layout: mr-80 completely removed!"
}

# 4. Check for old checklist
if ($ch8.Contains('צ''ק-ליסט מהיר לקורס')) {
    Write-Warning "Old checklist is still present in sidebar!"
} else {
    Write-Host "Sidebar: Quick checklist removed, replaced by Tab 8.7!"
}

# 5. Check simulations
$simFiles = @('sim_8_1.js', 'sim_8_2.js', 'sim_8_3.js', 'sim_8_4.js', 'sim_8_5.js')
foreach ($sf in $simFiles) {
    $content = [System.IO.File]::ReadAllText("simulations/$sf", [System.Text.Encoding]::UTF8)
    $stoneCount = ([regex]::Matches($content, 'text-stone-')).Count
    Write-Host "$($sf) - Remaining text-stone- occurrences = $stoneCount"
}

Write-Host "=== AUDIT COMPLETE ==="
