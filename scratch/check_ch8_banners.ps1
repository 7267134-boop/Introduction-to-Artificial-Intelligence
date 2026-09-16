$c8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

for ($t = 1; $t -le 6; $t++) {
    $secIdx = $c8.IndexOf("<section id=`"tab-$t`"")
    $nextSecIdx = if ($t -lt 6) { $c8.IndexOf("<section id=`"tab-$($t+1)`"") } else { $c8.IndexOf('id="questions-repo"') }
    $chunk = $c8.Substring($secIdx, $nextSecIdx - $secIdx)
    
    $mBanner = [regex]::Match($chunk, '(?s)<div class="[^"]*bg-gradient-to-r from-slate-900.*?</div>\s*</div>')
    if (-not $mBanner.Success) {
        $mBanner = [regex]::Match($chunk, '(?s)<!--\s*Unit Hero Banner\s*-->.*?</div>\s*</div>')
    }
    Write-Host "Tab $t - Hero Banner matched: $($mBanner.Success), length: $($mBanner.Length)"
}
