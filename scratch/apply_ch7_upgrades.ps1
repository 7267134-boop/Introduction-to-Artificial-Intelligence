$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

# Read SVGs
$svgs = [System.IO.File]::ReadAllText('scratch/ch7_svgs.html', [System.Text.Encoding]::UTF8)

# Read Tab 6 Questions Repo
$tab6Repo = [System.IO.File]::ReadAllText('scratch/ch7_tab6_repo.html', [System.Text.Encoding]::UTF8)

# Extract each SVG block
$svg1 = [regex]::Match($svgs, '<div id="ch7-svg-tab1"[\s\S]*?</div>\s*</div>').Value
$svg2 = [regex]::Match($svgs, '<div id="ch7-svg-tab2"[\s\S]*?</div>\s*</div>').Value
$svg3 = [regex]::Match($svgs, '<div id="ch7-svg-tab3"[\s\S]*?</div>\s*</div>').Value
$svg4 = [regex]::Match($svgs, '<div id="ch7-svg-tab4"[\s\S]*?</div>\s*</div>').Value
$svg5 = [regex]::Match($svgs, '<div id="ch7-svg-tab5"[\s\S]*?</div>\s*</div>').Value

Write-Host "SVG 1 length: $($svg1.Length)"
Write-Host "SVG 2 length: $($svg2.Length)"
Write-Host "SVG 3 length: $($svg3.Length)"
Write-Host "SVG 4 length: $($svg4.Length)"
Write-Host "SVG 5 length: $($svg5.Length)"

# 1. Inject SVG 1 into Tab 1 (after its header banner)
$tab1Marker = '<section id="tab-1" class="tab-content active space-y-8">'
$c7 = $c7.Replace($tab1Marker, "$tab1Marker`n$svg1")

# 2. Inject SVG 2 into Tab 2
$tab2Marker = '<section id="tab-2" class="tab-content space-y-8">'
$c7 = $c7.Replace($tab2Marker, "$tab2Marker`n$svg2")

# 3. Inject SVG 3 into Tab 3
$tab3Marker = '<section id="tab-3" class="tab-content space-y-8">'
$c7 = $c7.Replace($tab3Marker, "$tab3Marker`n$svg3")

# 4. Inject SVG 4 into Tab 4
$tab4Marker = '<section id="tab-4" class="tab-content space-y-8">'
$c7 = $c7.Replace($tab4Marker, "$tab4Marker`n$svg4")

# 5. Inject SVG 5 into Tab 5
$tab5Marker = '<section id="tab-5" class="tab-content space-y-8">'
$c7 = $c7.Replace($tab5Marker, "$tab5Marker`n$svg5")

# 6. Inject Tab 6 questions into questions-repo before closing tag
$repoCloseMarker = '</div><!-- /questions-repo -->'
if (-not $c7.Contains($repoCloseMarker)) {
    Write-Error "Could not find $repoCloseMarker"
    exit 1
}
$c7 = $c7.Replace($repoCloseMarker, "$tab6Repo`n$repoCloseMarker")

# Write out updated chapter_7.html
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText('chapter_7.html', $c7, $utf8NoBom)
Write-Host "Successfully upgraded chapter_7.html! New length: $($c7.Length) chars ($([math]::Round($c7.Length / 1KB, 1)) KB)"
