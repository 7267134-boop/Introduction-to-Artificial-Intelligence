# Inspect sample dark containers from chapters 2, 4, 7, 8, 10
$ErrorActionPreference = "Stop"

$sampleChapters = @(2, 4, 7, 8, 10)
foreach ($ch in $sampleChapters) {
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    $matches = [regex]::Matches($c, '(?s)<div[^>]*class="[^"]*(?:bg-slate-900|bg-slate-950|bg-darker)[^"]*"[^>]*>')
    $dark = $matches | Where-Object { 
        $t = $_.Value
        -not ($t.Contains('sidebar') -or $t.Contains('modal') -or $t.Contains('fixed inset-0'))
    }
    Write-Host "=== Chapter $ch (Total: $($dark.Count)) ===" -ForegroundColor Yellow
    foreach ($m in ($dark | Select-Object -First 3)) {
        $idx = $m.Index
        $snippet = $c.Substring($idx, [Math]::Min(250, $c.Length - $idx))
        Write-Host "--- Snippet: ---" -ForegroundColor Cyan
        Write-Host $snippet
    }
}
