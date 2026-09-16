$c7 = [System.IO.File]::ReadAllText('chapter_7.html', [System.Text.Encoding]::UTF8)

for ($t = 1; $t -le 6; $t++) {
    $secIdx = $c7.IndexOf("<section id=`"tab-$t`"")
    $nextSecIdx = if ($t -lt 6) { $c7.IndexOf("<section id=`"tab-$($t+1)`"") } else { $c7.IndexOf('id="questions-repo"') }
    $chunk = $c7.Substring($secIdx, $nextSecIdx - $secIdx)
    
    # Search for Unit Hero Banner or bg-gradient-to-r from-slate-900
    $mBanner = [regex]::Match($chunk, '(?s)<!--\s*Unit Hero Banner\s*-->.*?</div>\s*</div>')
    if (-not $mBanner.Success) {
        $mBanner = [regex]::Match($chunk, '(?s)<div class="[^"]*bg-gradient-to-r from-slate-900.*?</div>\s*</div>')
    }
    Write-Host "Tab $t - Hero Banner matched: $($mBanner.Success), length: $($mBanner.Length)"
}
