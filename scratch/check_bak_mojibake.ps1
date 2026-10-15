@(3, 4, 5) | ForEach-Object {
    $ch = $_
    $bakFile = ".\chapter_$ch.html.bak"
    if (Test-Path $bakFile) {
        $lines = [System.IO.File]::ReadAllLines($bakFile, [System.Text.Encoding]::UTF8)
        $count = 0
        for ($i = 0; $i -lt $lines.Length; $i++) {
            if ($lines[$i] -match '[\u0080-\u009F]') {
                $count++
            }
        }
        Write-Host ("chapter_{0}.html.bak: {1} lines with mojibake" -f $ch, $count)
    } else {
        Write-Host ("chapter_{0}.html.bak NOT FOUND" -f $ch)
    }
}
