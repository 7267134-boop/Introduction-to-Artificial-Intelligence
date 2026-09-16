for ($ch = 7; $ch -le 11; $ch++) {
    $c = [System.IO.File]::ReadAllText("chapter_$ch.html", [System.Text.Encoding]::UTF8)
    $hasMathJax = $c.Contains('mathjax') -or $c.Contains('MathJax')
    $hasTailwind = $c.Contains('cdn.tailwindcss.com')
    $hasFontAwesome = $c.Contains('font-awesome') -or $c.Contains('fontawesome')
    
    # Check simulations scripts
    $simMatches = [regex]::Matches($c, 'src="simulations/[^"]*"')
    $simList = @()
    foreach ($m in $simMatches) { $simList += $m.Value }
    
    Write-Host "Chapter $ch -> MathJax: $hasMathJax, Tailwind: $hasTailwind | Sims count: $($simMatches.Count)"
}
