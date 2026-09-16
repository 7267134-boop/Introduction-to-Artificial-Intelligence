$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

Write-Host "--- Checking tab-1 in chapter_7.html ---"
$mTab1 = [regex]::Match($c7, '<section id="tab-1"[^>]*>')
Write-Host "Tab-1 start match: $($mTab1.Success), Value: $($mTab1.Value)"

# Find where tab-1 ends or why regex didn't match
$idx1 = $c7.IndexOf('<section id="tab-1"')
$idx2 = $c7.IndexOf('<section id="tab-2"')
Write-Host "tab-1 index: $idx1, tab-2 index: $idx2"
if ($idx1 -ge 0 -and $idx2 -gt $idx1) {
    $tab1Chunk = $c7.Substring($idx1, $idx2 - $idx1)
    $hasEndSection = $tab1Chunk.Contains('</section>')
    Write-Host "tab1Chunk contains </section>: $hasEndSection"
    $navBtns = [regex]::Matches($tab1Chunk, 'showTab\(''tab-\d+''\)').Count
    Write-Host "nav buttons in tab 1: $navBtns"
    
    # Check what closing tag is before tab-2
    $last500 = $tab1Chunk.Substring([Math]::Max(0, $tab1Chunk.Length - 500))
    Write-Host "Last 500 chars of tab-1:"
    Write-Host $last500
}

Write-Host "`n--- Checking welcome boxes in chapter_7.html ---"
for ($t = 1; $t -le 6; $t++) {
    $idxStart = $c7.IndexOf("<section id=""tab-$t""")
    $idxEnd = if ($t -lt 6) { $c7.IndexOf("<section id=""tab-$($t+1)""") } else { $c7.IndexOf("<!-- QUESTIONS REPO") }
    if ($idxEnd -lt 0) { $idxEnd = $c7.IndexOf("<div id=""questions-modal""") }
    if ($idxStart -ge 0 -and $idxEnd -gt $idxStart) {
        $chunk = $c7.Substring($idxStart, $idxEnd - $idxStart)
        $wb = $chunk.Contains('welcome-box')
        Write-Host "Tab $t has welcome-box: $wb"
    } else {
        Write-Host "Tab $t boundaries not found (Start=$idxStart, End=$idxEnd)"
    }
}

Write-Host "`n--- Checking why global audit open q count was 55 in Ch 7 ---"
for ($t = 1; $t -le 6; $t++) {
    $openPattern = '(?s)<div id="repo-open-tab-' + $t + '"[^>]*>.*?(?=</div>\s*<!--\s*===|<div id="repo-mcq-tab-' + $t + '")'
    $mOpen = [regex]::Match($c7, $openPattern)
    if ($mOpen.Success) {
        $cnt1 = [regex]::Matches($mOpen.Value, '<details\s+class="bg-slate-50|<details\s+class="open-q-item').Count
        $cnt2 = [regex]::Matches($mOpen.Value, '<details').Count
        Write-Host "Tab $t - open pattern success, cnt1=$cnt1, cnt2=$cnt2"
    } else {
        Write-Host "Tab $t - open pattern failed to match!"
    }
}
