[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
1..11 | ForEach-Object {
    $fn = "chapter_$_.html"
    if (Test-Path $fn) {
        $raw = [System.IO.File]::ReadAllText($fn, [System.Text.Encoding]::UTF8)
        $len = [Math]::Min(20000, $raw.Length)
        $sub = $raw.Substring(0, $len)
        $t = ""
        if ($sub -match "<title>(.*?)</title>") { $t = $matches[1] }
        $h = ""
        if ($sub -match "(פרק \d+:[^<]+)") { $h = $matches[1] }
        Write-Host "Chapter $_ -> Title: $t | Header: $h"
    }
}
