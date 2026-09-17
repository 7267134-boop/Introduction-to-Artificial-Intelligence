$c = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

for ($i = 1; $i -le 6; $i++) {
    $tabStart = $c.IndexOf("id=""tab-$($i)""")
    if ($tabStart -lt 0) { throw "Tab $i not found!" }
    
    # Find the closing of the header banner div
    $bannerDiv = $c.IndexOf('<!-- Header Banner -->', $tabStart)
    if ($bannerDiv -lt 0) { throw "Banner for Tab $i not found!" }
    
    # Find the closing </div></div> of the banner
    $pattern = '(?s)<!-- Header Banner -->.*?</div>\s*</div>'
    $m = [regex]::Match($c.Substring($tabStart), $pattern)
    if ($m.Success) {
        $bannerEnd = $tabStart + $m.Index + $m.Length
        Write-Host "Tab $i banner end index: $bannerEnd"
        Write-Host "Next 80 chars:"
        Write-Host $c.Substring($bannerEnd, [Math]::Min(80, $c.Length - $bannerEnd)).Trim()
    } else {
        Write-Host "Tab $i banner regex failed!"
    }
}
