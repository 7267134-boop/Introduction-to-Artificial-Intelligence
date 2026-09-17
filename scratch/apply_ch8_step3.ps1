$ErrorActionPreference = 'Stop'

$ch8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)
$tab7Content = [System.IO.File]::ReadAllText('scratch/ch8_tab7_content.html', [System.Text.Encoding]::UTF8)
$tab7Repos = [System.IO.File]::ReadAllText('scratch/ch8_tab7_repos.html', [System.Text.Encoding]::UTF8)

# 1. Insert Tab 7 content after Tab 6 </section>
$tab6Start = $ch8.IndexOf('id="tab-6"')
if ($tab6Start -lt 0) { throw "Tab 6 not found!" }

$tab6SecClose = $ch8.IndexOf('</section>', $tab6Start)
if ($tab6SecClose -lt 0) { throw "Tab 6 </section> not found!" }

$insertContentPos = $tab6SecClose + 10 # after </section>

$ch8 = $ch8.Substring(0, $insertContentPos) + "`r`n`r`n" + $tab7Content + $ch8.Substring($insertContentPos)
Write-Host "Inserted Tab 7 content into main!"

# 2. Insert Tab 7 repos right before </div><!-- /questions-repo -->
$searchRepoEnd = "</div><!-- /questions-repo -->"
$idxRepoEnd = $ch8.IndexOf($searchRepoEnd)
if ($idxRepoEnd -lt 0) {
    throw "Target </div><!-- /questions-repo --> not found!"
}

$ch8 = $ch8.Substring(0, $idxRepoEnd) + $tab7Repos + "`r`n    " + $ch8.Substring($idxRepoEnd)
Write-Host "Inserted Tab 7 open & MCQ repos into questions-repo!"

[System.IO.File]::WriteAllText('chapter_8.html', $ch8, [System.Text.Encoding]::UTF8)
Write-Host "Step 3 applied successfully: Tab 8.7 and repos are fully in place!"
