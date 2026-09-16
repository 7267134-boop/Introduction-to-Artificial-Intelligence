$c10 = [System.IO.File]::ReadAllText('chapter_10.html', [System.Text.Encoding]::UTF8)

for ($t = 1; $t -le 6; $t++) {
    $bannerPattern = '(?s)(<section id="tab-' + $t + '"[^>]*>.*?</div>\s*</div>)'
    $m = [regex]::Match($c10, $bannerPattern)
    if ($m.Success) {
        Write-Host "Tab $t Banner found at Index $($m.Index), Length $($m.Length)"
    } else {
        Write-Host "Tab $t Banner NOT FOUND"
    }
}
