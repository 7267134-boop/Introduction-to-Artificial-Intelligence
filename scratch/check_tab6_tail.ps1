$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)
$mcqIdx = $c7.IndexOf('id="repo-mcq-tab-6"')
$tail = $c7.Substring($mcqIdx, [math]::Min(35000, $c7.Length - $mcqIdx))
$cards = [regex]::Matches($tail, 'class="mcq-card').Count
Write-Host "Total mcq-card in tail from repo-mcq-tab-6 to EOF: $cards"

$lines = $tail.Split("`n")
for ($i = 0; $i -lt [math]::Min(50, $lines.Length); $i++) {
    if ($lines[$i] -match 'mcq-card' -or $lines[$i] -match 'repo' -or $lines[$i] -match '</div') {
        Write-Host "Line $i : $($lines[$i].Trim())"
    }
}
