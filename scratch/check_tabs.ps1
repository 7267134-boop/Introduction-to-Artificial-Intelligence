$content = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_2.html", [System.Text.Encoding]::UTF8)
1..7 | ForEach-Object {
    $tabId = "tab-$_"
    $pattern = '(?s)<section id="' + $tabId + '".*?</section>'
    $m = [regex]::Match($content, $pattern)
    if ($m.Success) {
        $sec = $m.Value
        $o = ([regex]::Matches($sec, '<div\b')).Count
        $c = ([regex]::Matches($sec, '</div>')).Count
        Write-Host "tab $_ : open=$o, close=$c, diff=$($o - $c)"
    } else {
        Write-Host "tab $_ : NOT FOUND"
    }
}
