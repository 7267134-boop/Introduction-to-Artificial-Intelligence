# Inspect dark containers in chapter_3.html
$ErrorActionPreference = "Stop"

$c = [System.IO.File]::ReadAllText("chapter_3.html", [System.Text.Encoding]::UTF8)
$matches = [regex]::Matches($c, '(?s)<div[^>]*class="[^"]*(?:bg-slate-900|bg-slate-950)[^"]*"[^>]*>.*?(?:<\/div>)')
Write-Host "Found $($matches.Count) dark matches in chapter_3.html"
$matches | ForEach-Object {
    $preview = $_.Value.Substring(0, [Math]::Min(120, $_.Value.Length)) -replace '\s+', ' '
    Write-Host "  $preview"
}
