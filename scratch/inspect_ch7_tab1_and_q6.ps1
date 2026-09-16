$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Search for section tags in chapter_7.html before tab-2
$idx2 = $c7.IndexOf('id="tab-2"')
Write-Host "tab-2 is at index: $idx2"
$beforeTab2 = $c7.Substring(0, $idx2)
$sections = [regex]::Matches($beforeTab2, '<section[^>]*>')
Write-Host "Sections before tab-2: $($sections.Count)"
foreach ($s in $sections) {
    Write-Host "Section tag: $($s.Value)"
}

# Check if there is tab-1 or something like id="tab1" or class="tab-content"
$tabs = [regex]::Matches($c7, 'id="tab[^"]*"')
foreach ($t in $tabs) {
    Write-Host "Found tab id: $($t.Value)"
}

# Check Tab 6 questions in chapter_7.html
$idxOpen6 = $c7.IndexOf('id="repo-open-tab-6"')
$idxMcq6 = $c7.IndexOf('id="repo-mcq-tab-6"')
Write-Host "`nOpen repo 6 index: $idxOpen6, Mcq repo 6 index: $idxMcq6"
if ($idxOpen6 -ge 0 -and $idxMcq6 -gt $idxOpen6) {
    $chunkOpen6 = $c7.Substring($idxOpen6, $idxMcq6 - $idxOpen6)
    $detCount = [regex]::Matches($chunkOpen6, '<details').Count
    Write-Host "Details in open repo 6: $detCount"
}

# Check what scratch/ch7_add_q6.html contains
if (Test-Path 'scratch/ch7_add_q6.html') {
    $q6Text = [System.IO.File]::ReadAllText('scratch/ch7_add_q6.html', [System.Text.Encoding]::UTF8)
    $openAdd = [regex]::Matches($q6Text, '<details').Count
    $mcqAdd = [regex]::Matches($q6Text, 'class="mcq-card').Count
    Write-Host "scratch/ch7_add_q6.html: open details=$openAdd, mcq-cards=$mcqAdd"
}
