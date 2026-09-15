$c8 = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)

$matches = [regex]::Matches($c8, '<section[^>]+id="tab-(\d+)"[^>]*>([\s\S]*?)(?=</section>)')
Write-Host "Total tabs in ch8: $($matches.Count)"

foreach ($m in $matches) {
    $num = $m.Groups[1].Value
    $content = $m.Groups[2].Value
    $titleMatch = [regex]::Match($content, '<h2[^>]*>([\s\S]*?)</h2>')
    $title = ""
    if ($titleMatch.Success) {
        $title = [regex]::Replace($titleMatch.Groups[1].Value, '<[^>]+>', '').Trim()
    }
    Write-Host "Tab 8.$num : $title | Length: $($content.Length) chars"
}

$repoMatch = [regex]::Match($c8, '<div id="questions-repo"[\s\S]*')
if ($repoMatch.Success) {
    Write-Host "Repo text length: $($repoMatch.Value.Length) chars"
} else {
    Write-Host "Repo text not found"
}
