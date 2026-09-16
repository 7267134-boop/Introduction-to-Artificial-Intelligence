$chapters = 1, 2, 3, 4, 5, 7, 8, 9, 10, 11

foreach ($c in $chapters) {
    $txt = [System.IO.File]::ReadAllText("chapter_$c.html", [System.Text.Encoding]::UTF8)
    
    # Check for grid, flex diagrams, svg, canvas, flowcharts
    $svgCount = ([regex]::Matches($txt, '<svg')).Count
    $canvasCount = ([regex]::Matches($txt, '<canvas')).Count
    $gridCards = ([regex]::Matches($txt, 'grid-cols-')).Count
    
    Write-Host "CH $c -> SVGs:$svgCount, Canvases:$canvasCount, GridCols:$gridCards"
}
