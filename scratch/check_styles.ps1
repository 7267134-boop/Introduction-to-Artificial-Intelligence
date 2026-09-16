$chapters = 1, 7, 8, 9, 10, 11

foreach ($c in $chapters) {
    $txt = [System.IO.File]::ReadAllText("chapter_$c.html", [System.Text.Encoding]::UTF8)
    
    $hasFontHeebo = $txt.Contains("family=Heebo")
    $hasFontJetBrains = $txt.Contains("family=JetBrains+Mono")
    $hasConceptBox = $txt.Contains(".concept-box")
    $hasWarningBox = $txt.Contains(".warning-box")
    $hasMathBox = $txt.Contains(".math-box")
    $hasInsightBox = $txt.Contains(".insight-box")
    $hasGlassCard = $txt.Contains(".glass-card")
    $hasQOptionBtn = $txt.Contains(".q-option-btn")
    $hasMcqOptionBtn = $txt.Contains(".mcq-option-btn")
    $hasDarkScroll = $txt.Contains(".dark-scroll")
    $hasActiveNav = $txt.Contains(".active-nav")

    Write-Host "CH $c -> Heebo:$hasFontHeebo, JetBrains:$hasFontJetBrains, ConceptBox:$hasConceptBox, WarningBox:$hasWarningBox, MathBox:$hasMathBox, InsightBox:$hasInsightBox, GlassCard:$hasGlassCard, q-option-btn:$hasQOptionBtn, mcq-option-btn:$hasMcqOptionBtn, dark-scroll:$hasDarkScroll, active-nav:$hasActiveNav"
}
