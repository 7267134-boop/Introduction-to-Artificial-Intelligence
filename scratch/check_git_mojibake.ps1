@(3, 4, 5) | ForEach-Object {
    $ch = $_
    $content = git show "HEAD:chapter_$ch.html"
    $lines = $content -split "`r?`n"
    $count = 0
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match '[\u0080-\u009F]') {
            $count++
        }
    }
    Write-Host ("git HEAD:chapter_{0}.html : {1} lines with mojibake" -f $ch, $count)
}
