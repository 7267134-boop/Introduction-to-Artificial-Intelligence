$content = [System.IO.File]::ReadAllText("$PSScriptRoot\..\chapter_2.html", [System.Text.Encoding]::UTF8)
$m = [regex]::Match($content, '(?s)(<section id="tab-4".*?</section>)')
$lines = $m.Value -split "`r?`n"
$stack = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    $o = ([regex]::Matches($line, '<div\b')).Count
    $c = ([regex]::Matches($line, '</div>')).Count
    $stack += ($o - $c)
    if ($o -ne $c) {
        Write-Host "$($i+1) [stack=$stack diff=$($o-$c)]: $line"
    }
}
