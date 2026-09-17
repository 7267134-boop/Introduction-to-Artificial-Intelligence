# Scan all 11 chapters for dark diagrams, graphs, and SVGs
$ErrorActionPreference = "Stop"

1..11 | ForEach-Object {
    $ch = $_
    $file = "chapter_$ch.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    
    # 1. SVGs
    $svgMatches = [regex]::Matches($c, '(?s)<svg[^>]*>.*?</svg>')
    $svgDiagrams = $svgMatches | Where-Object { -not ($_.Value.Contains('id="sidebar-toggle-icon"') -or $_.Value.Contains('sidebar') -or $_.Value.Contains('w-4') -or $_.Value.Contains('w-5')) }
    
    # 2. Dark card blocks (bg-slate-900, bg-slate-950, bg-darker) excluding modals and sidebar
    $cardMatches = [regex]::Matches($c, '(?s)<div[^>]*class="[^"]*(?:bg-slate-900|bg-slate-950|bg-darker)[^"]*"[^>]*>')
    $darkCards = $cardMatches | Where-Object { 
        $t = $_.Value
        -not ($t.Contains('sidebar') -or $t.Contains('modal') -or $t.Contains('fixed inset-0'))
    }
    
    Write-Host "Chapter $ch : $($darkCards.Count) dark containers, $($svgDiagrams.Count) SVG diagrams"
}
